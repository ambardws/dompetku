/**
 * Deep Transaction Ledger Module
 * Hides period fetching, cache deduplication, income/expense/balance/savings math,
 * realtime invalidation, and export data synchronization behind one narrow interface.
 */
import { ref, computed } from 'vue'
import type { Transaction } from '~modules/transactions/domain/entities/Transaction'
import type { TransactionRepository } from '~modules/transactions/domain/repositories/TransactionRepository'
import { GetTransactionsByPeriodUseCase } from '~modules/transactions/application/use-cases/GetTransactionsByPeriodUseCase'
import { useRepositories } from './useRepositories'
import { useTransactionRealtime } from './useTransactionRealtime'
import { computeLedgerSummary, type LedgerSummary } from '~shared/utils/ledgerSummary'

export type { LedgerSummary }
export { computeLedgerSummary }

export interface LedgerPeriod {
  from: Date
  to: Date
}

// Shared reactive ledger state across Home, Transactions, and Export
const transactions = ref<Transaction[]>([])
const isLoading = ref(false)
const loadedKey = ref('')
const currentPeriod = ref<LedgerPeriod>({
  from: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  to: new Date()
})

let realtimeUserId: string | null = null

export function useTransactionLedger(customRepo?: TransactionRepository) {
  const getRepo = () => customRepo || useRepositories().transactions
  const { subscribe } = useTransactionRealtime()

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

  const ensureRealtime = (userId: string, onChange?: () => void) => {
    if (!userId || realtimeUserId === userId) return
    realtimeUserId = userId

    const refresh = async () => {
      await load(userId, { force: true })
      onChange?.()
    }

    subscribe(userId, {
      onInsert: refresh,
      onUpdate: refresh,
      onDelete: refresh
    })
  }

  const reset = () => {
    transactions.value = []
    loadedKey.value = ''
    realtimeUserId = null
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
