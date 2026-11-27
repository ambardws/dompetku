import type { Transaction } from '../../modules/transactions/domain/entities/Transaction'

export interface LedgerSummary {
  income: number
  expense: number
  balance: number
  savingsRate: number
}

/**
 * Pure calculation seam for income, expense, net balance, and savings rate.
 */
export function computeLedgerSummary(items: Transaction[]): LedgerSummary {
  const income = items.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0)
  const expense = items.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0)
  const balance = income - expense
  const savingsRate = income > 0 ? Math.max(0, Math.min(100, Math.round((balance / income) * 100))) : 0

  return { income, expense, balance, savingsRate }
}
