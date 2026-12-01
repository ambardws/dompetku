/**
 * Deep Transaction Ledger Module
 * Owns request-isolated Nuxt useState ledger state, period fetching, cache deduplication,
 * income/expense/balance/savings math, client-only singleton Supabase Realtime subscription,
 * and multi-listener invalidation callbacks behind one narrow interface.
 */
import { computed, onUnmounted } from 'vue'
import { useState, useSupabaseClient } from '#imports'
import type { RealtimeChannel } from '@supabase/supabase-js'
import type { Transaction } from '~modules/transactions/domain/entities/Transaction'
import type { TransactionRepository } from '~modules/transactions/domain/repositories/TransactionRepository'
import { GetTransactionsByPeriodUseCase } from '~modules/transactions/application/use-cases/GetTransactionsByPeriodUseCase'
import { useRepositories } from './useRepositories'
import { computeLedgerSummary, type LedgerSummary } from '~shared/utils/ledgerSummary'
import { defaultMonthToDatePeriod } from '~shared/utils/calendar'

export type { LedgerSummary }
export { computeLedgerSummary }

export interface LedgerPeriod {
  from: Date
  to: Date
}

// Client-only singleton realtime channel (never touched during SSR)
let realtimeUserId: string | null = null
let realtimeChannel: RealtimeChannel | null = null
const changeListeners = new Set<() => void>()

function teardownRealtimeChannel() {
  if (!import.meta.client) return
  if (realtimeChannel) {
    try {
      const supabase = useSupabaseClient()
      supabase.removeChannel(realtimeChannel)
    } catch {
      // Ignore cleanup errors during teardown
    }
    realtimeChannel = null
  }
  realtimeUserId = null
}

export function useTransactionLedger(customRepo?: TransactionRepository) {
  const transactions = useState<Transaction[]>('ledger-transactions', () => [])
  const isLoading = useState<boolean>('ledger-loading', () => false)
  const loadedKey = useState<string>('ledger-loaded-key', () => '')
  const currentPeriod = useState<LedgerPeriod>('ledger-period', () => defaultMonthToDatePeriod())

  const getRepo = () => customRepo || useRepositories().transactions
  const summary = computed<LedgerSummary>(() => computeLedgerSummary(transactions.value))

  const load = async (userId: string, options?: { force?: boolean; period?: LedgerPeriod }) => {
    if (!userId) return transactions.value

    if (options?.period) {
      currentPeriod.value = options.period
    }

    const fromDate = new Date(currentPeriod.value.from)
    const toDate = new Date(currentPeriod.value.to)
    const key = `${userId}:${fromDate.getTime()}-${toDate.getTime()}`
    if (!options?.force && loadedKey.value === key && transactions.value.length > 0) {
      return transactions.value
    }

    isLoading.value = true
    try {
      const useCase = new GetTransactionsByPeriodUseCase(getRepo())
      transactions.value = await useCase.execute({
        userId,
        from: fromDate,
        to: toDate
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

  const ensureRealtime = (userId: string, onChange?: () => void) => {
    if (!import.meta.client || !userId) return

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
    currentPeriod.value = defaultMonthToDatePeriod()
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
