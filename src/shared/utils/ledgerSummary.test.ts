import { describe, it, expect } from 'vitest'
import {
  computeLedgerSummary,
  computeTopExpenseCategories,
  filterTransactions
} from './ledgerSummary'
import type { Transaction } from '../../modules/transactions/domain/entities/Transaction'

const makeTx = (
  type: 'income' | 'expense',
  amount: number,
  overrides: Partial<Transaction> = {}
): Transaction => ({
  id: crypto.randomUUID(),
  userId: 'u-1',
  type,
  amount,
  category: type === 'income' ? 'Gaji' : 'Makan',
  transactionDate: new Date(),
  createdAt: new Date(),
  ...overrides
})

describe('ledgerSummary analytics utilities', () => {
  it('computes income, expense, balance, savings rate, and cashflow split', () => {
    const result = computeLedgerSummary([
      makeTx('income', 10_000_000),
      makeTx('expense', 2_500_000),
      makeTx('expense', 1_500_000)
    ])

    expect(result).toEqual({
      income: 10_000_000,
      expense: 4_000_000,
      balance: 6_000_000,
      savingsRate: 60,
      incomePct: 71,
      expensePct: 29
    })
  })

  it('clamps savings rate to 0 when expenses exceed income', () => {
    const result = computeLedgerSummary([
      makeTx('income', 1_000_000),
      makeTx('expense', 1_500_000)
    ])

    expect(result.balance).toBe(-500_000)
    expect(result.savingsRate).toBe(0)
    expect(result.incomePct).toBe(40)
    expect(result.expensePct).toBe(60)
  })

  it('returns zeroes for an empty ledger', () => {
    expect(computeLedgerSummary([])).toEqual({
      income: 0,
      expense: 0,
      balance: 0,
      savingsRate: 0,
      incomePct: 0,
      expensePct: 0
    })
  })

  it('computes top expense categories sorted descending with percentages', () => {
    const breakdown = computeTopExpenseCategories([
      makeTx('income', 5_000_000, { category: 'Salary' }),
      makeTx('expense', 300_000, { category: 'Food' }),
      makeTx('expense', 500_000, { category: 'Rent' }),
      makeTx('expense', 200_000, { category: 'Food' })
    ], 2)

    expect(breakdown).toHaveLength(2)
    expect(breakdown[0]).toEqual({ name: 'Food', amount: 500_000, percentage: 50 })
    expect(breakdown[1]).toEqual({ name: 'Rent', amount: 500_000, percentage: 50 })
  })

  it('filters transactions by type, categoryId or legacy category name, and search query', () => {
    const items = [
      makeTx('expense', 50_000, { category: 'Food & Dining', categoryId: 'cat-food', note: 'Kopi susu' }),
      makeTx('expense', 35_000, { category: 'Food & Dining', categoryId: undefined, note: 'Nasi padang' }),
      makeTx('income', 5_000_000, { category: 'Salary', categoryId: 'cat-sal', note: 'Monthly' })
    ]

    // Matches BOTH new categoryId and legacy text-only transaction
    const byCat = filterTransactions(items, {
      type: 'expense',
      categoryId: 'cat-food',
      categoryName: 'Food & Dining'
    })
    expect(byCat).toHaveLength(2)

    const byQuery = filterTransactions(items, { query: 'kopi' })
    expect(byQuery).toHaveLength(1)
    expect(byQuery[0]!.note).toBe('Kopi susu')
  })
})
