import type { Transaction } from '../../modules/transactions/domain/entities/Transaction'

export interface LedgerSummary {
  income: number
  expense: number
  balance: number
  savingsRate: number
  incomePct: number
  expensePct: number
}

export interface CategoryBreakdownItem {
  name: string
  amount: number
  percentage: number
}

export interface TransactionFilterCriteria {
  type?: 'all' | 'income' | 'expense'
  categoryId?: string
  categoryName?: string
  query?: string
}

/**
 * Pure calculation seam for income, expense, net balance, savings rate,
 * and cashflow proportion percentages.
 */
export function computeLedgerSummary(items: Transaction[]): LedgerSummary {
  const income = items.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0)
  const expense = items.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0)
  const balance = income - expense
  const savingsRate = income > 0 ? Math.max(0, Math.min(100, Math.round((balance / income) * 100))) : 0

  const totalFlow = income + expense
  const incomePct = totalFlow > 0 ? Math.round((income / totalFlow) * 100) : 0
  const expensePct = totalFlow > 0 ? 100 - incomePct : 0

  return { income, expense, balance, savingsRate, incomePct, expensePct }
}

/**
 * Pure expense breakdown grouped by category name, sorted descending.
 */
export function computeTopExpenseCategories(
  items: Transaction[],
  limit = 4
): CategoryBreakdownItem[] {
  const expenses = items.filter(tx => tx.type === 'expense')
  const total = expenses.reduce((sum, tx) => sum + tx.amount, 0)
  if (total === 0) return []

  const map = new Map<string, number>()
  for (const tx of expenses) {
    const label = tx.category || 'Lainnya'
    map.set(label, (map.get(label) || 0) + tx.amount)
  }

  return Array.from(map.entries())
    .map(([name, amount]) => ({
      name,
      amount,
      percentage: Math.round((amount / total) * 100)
    }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, limit)
}

/**
 * Pure transaction filter predicate supporting type, category (both categoryId
 * and legacy text-only category fallback), and case-insensitive search query.
 */
export function filterTransactions(
  items: Transaction[],
  criteria: TransactionFilterCriteria
): Transaction[] {
  const q = criteria.query?.trim().toLowerCase() || ''
  const targetCategoryName = criteria.categoryName?.trim().toLowerCase() || ''

  return items.filter((item) => {
    if (criteria.type && criteria.type !== 'all' && item.type !== criteria.type) {
      return false
    }

    if (criteria.categoryId) {
      const idMatch = item.categoryId === criteria.categoryId
      const legacyNameMatch =
        !item.categoryId &&
        targetCategoryName !== '' &&
        item.category.toLowerCase() === targetCategoryName
      if (!idMatch && !legacyNameMatch) return false
    }

    if (q) {
      const hay = `${item.category} ${item.note || ''}`.toLowerCase()
      if (!hay.includes(q)) return false
    }

    return true
  })
}
