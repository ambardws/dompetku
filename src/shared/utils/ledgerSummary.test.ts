import { describe, it, expect } from 'vitest'
import { computeLedgerSummary } from './ledgerSummary'
import type { Transaction } from '../../modules/transactions/domain/entities/Transaction'

const makeTx = (type: 'income' | 'expense', amount: number): Transaction => ({
  id: crypto.randomUUID(),
  userId: 'u-1',
  type,
  amount,
  category: type === 'income' ? 'Gaji' : 'Makan',
  transactionDate: new Date(),
  createdAt: new Date()
})

describe('computeLedgerSummary', () => {
  it('computes income, expense, balance, and savings rate accurately', () => {
    const result = computeLedgerSummary([
      makeTx('income', 10_000_000),
      makeTx('expense', 2_500_000),
      makeTx('expense', 1_500_000)
    ])

    expect(result).toEqual({
      income: 10_000_000,
      expense: 4_000_000,
      balance: 6_000_000,
      savingsRate: 60
    })
  })

  it('clamps savings rate to 0 when expenses exceed income', () => {
    const result = computeLedgerSummary([
      makeTx('income', 1_000_000),
      makeTx('expense', 1_500_000)
    ])

    expect(result.balance).toBe(-500_000)
    expect(result.savingsRate).toBe(0)
  })

  it('returns zeroes for an empty ledger', () => {
    expect(computeLedgerSummary([])).toEqual({
      income: 0,
      expense: 0,
      balance: 0,
      savingsRate: 0
    })
  })
})
