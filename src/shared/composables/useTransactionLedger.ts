/**
 * Deep Transaction Ledger Module
 * Owns period fetching, cache deduplication, income/expense/balance/savings math,
 * singleton Supabase Realtime subscription (surviving page navigations), multi-listener
 * invalidation callbacks, and export data synchronization behind one narrow interface.
 */
import { ref, computed, onUnmounted } from 'vue'
import { useSupabaseClient } from '#imports'
import type { RealtimeChannel } from '@supabase/supabase-js'
import type { Transaction } from '~modules/transactions/domain/entities/Transaction'
import type { TransactionRepository } from '~modules/transactions/domain/repositories/TransactionRepository'
import { GetTransactionsByPeriodUseCase } from '~modules/transactions/application/use-cases/GetTransactionsByPeriodUseCase'
import { useRepositories } from './useRepositories'
import { computeLedgerSummary, type LedgerSummary } from '~shared/utils/ledgerSummary'

export type { LedgerSummary }
export { computeLedgerSummary }

export interface LedgerPeriod {
  from: Date
  to: Date
}

// Shared reactive ledger state across Home, Transactions, Budgets, and Export
const transactions = ref<Transaction[]>([])
const isLoading = ref(false)
const loadedKey = ref('')
const currentPeriod = ref<LedgerPeriod>({
  from: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  to: new Date()
})

// Singleton realtime channel owned by the Ledger module (not torn down on page unmount)
let realtimeUserId: string | null = null
let realtimeChannel: RealtimeChannel | null = null
const changeListeners = new Set<() => void>()

function teardownRealtimeChannel() {
  if (realtimeChannel) {
    try {
      const supabase = useSupabaseClient()
      supabase.removeChannel(realtimeChannel)
    } catch {
      // Ignore cleanup errors during SSR/teardown
    }
    realtimeChannel = null
  }
  realtimeUserId = null
}

export function useTransactionLedger(customRepo?: TransactionRepository) {
  const getRepo = () => customRepo || useRepositories().transactions

  const summary = computed<LedgerSummary>(() => computeLedgerSummary(transactions.value))

  const load = async (userId: string, options?: { force?: boolean; period?: LedgerPeriod }) => {
    if (!userId) return transactions.value

    if (options?.period) {
      currentPeriod.value = options.period
    }

    const key = `${userId}:${currentPeriod.value.from.getTime()}-${currentPeriod.value.to.getTime()}`
    if (!options?.force && loadedKey.value === key && transactions.value.length > 0) {
      return transactions.value
    }

    isLoading.value = true
    try {
      const useCase = new GetTransactionsByPeriodUseCase(getRepo())
      transactions.value = await useCase.execute({
        userId,
        from: currentPeriod.value.from,
        to: currentPeriod.value.to
      })
      loadedKey.value = key
      return transactions.value
    } finally {
      isLoading.value = false
    }
  }

  const remove = async (userId: string, transactionId: string) => {
    await getRepo().delete(transactionId)
    await load(userId, { force: true })
  }

  /**
   * Ensures a single persistent Supabase Realtime subscription for `userId`.
   * Optional `onChange` listener is automatically unregistered when the calling component
   * unmounts, while the underlying realtime channel stays alive across route navigations
   * until `reset()` (logout) or a different `userId` connects.
   */
  const ensureRealtime = (userId: string, onChange?: () => void) => {
    if (!userId) return

    if (onChange) {
      changeListeners.add(onChange)
      onUnmounted(() => {
        changeListeners.delete(onChange)
      })
    }

    if (realtimeUserId === userId && realtimeChannel) return

    teardownRealtimeChannel()
    realtimeUserId = userId

    const supabase = useSupabaseClient()
    const handleChange = async () => {
      await load(userId, { force: true })
      for (const listener of changeListeners) {
        try {
          listener()
        } catch {
          // Isolate secondary listener failures
        }
      }
    }

    realtimeChannel = supabase
      .channel(`transactions:user_id=eq.${userId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'transactions', filter: `user_id=eq.${userId}` },
        handleChange
      )
      .subscribe()
  }

  const reset = () => {
    teardownRealtimeChannel()
    changeListeners.clear()
    transactions.value = []
    loadedKey.value = ''
  }

  return {
    transactions,
    currentPeriod,
    summary,
    isLoading,
    load,
    remove,
    ensureRealtime,
    reset
  }
}
