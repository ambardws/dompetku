import { describe, it, expect, vi } from 'vitest'
import { GetMonthlyBudgetOverviewUseCase } from './GetMonthlyBudgetOverviewUseCase'
import type { BudgetRepository } from '../../domain/repositories/BudgetRepository'
import type { TransactionRepository } from '../../../transactions/domain/repositories/TransactionRepository'
import type { CategoryRepository } from '../../../categories/domain/repositories/CategoryRepository'

describe('GetMonthlyBudgetOverviewUseCase', () => {
  const now = new Date('2026-11-15T10:00:00Z')

  const makeDeps = () => {
    const budgetRepo = {
      getByUserId: vi.fn().mockResolvedValue([
        { id: 'b1', userId: 'u1', categoryId: 'c1', amount: 1_000_000, period: 'monthly', createdAt: now, updatedAt: now },
        { id: 'b2', userId: 'u1', categoryId: 'c2', amount: 500_000, period: 'monthly', createdAt: now, updatedAt: now },
        { id: 'b3', userId: 'u1', categoryId: 'c3', amount: 200_000, period: 'monthly', createdAt: now, updatedAt: now }
      ])
    } as unknown as BudgetRepository

    const categoryRepo = {
      getByUserId: vi.fn().mockResolvedValue([
        { id: 'c1', userId: 'u1', name: 'Food', icon: '🍔', color: '#059669', type: 'expense', isDefault: true, createdAt: now, updatedAt: now },
        { id: 'c2', userId: 'u1', name: 'Bills', icon: '💡', color: '#0284C7', type: 'expense', isDefault: true, createdAt: now, updatedAt: now },
        { id: 'c3', userId: 'u1', name: 'Coffee', icon: '☕', color: '#C2410C', type: 'expense', isDefault: false, createdAt: now, updatedAt: now }
      ])
    } as unknown as CategoryRepository

    const txRepo = {
      getByPeriod: vi.fn().mockResolvedValue([
        { id: 't1', userId: 'u1', type: 'expense', amount: 300_000, category: 'Food', categoryId: 'c1', transactionDate: now, createdAt: now },
        { id: 't2', userId: 'u1', type: 'expense', amount: 450_000, category: 'Bills', transactionDate: now, createdAt: now },
        { id: 't3', userId: 'u1', type: 'expense', amount: 250_000, category: 'Coffee', categoryId: 'c3', transactionDate: now, createdAt: now },
        { id: 't4', userId: 'u1', type: 'income', amount: 5_000_000, category: 'Food', categoryId: 'c1', transactionDate: now, createdAt: now }
      ])
    } as unknown as TransactionRepository

    return { budgetRepo, categoryRepo, txRepo }
  }

  it('computes safe, warning, exceeded statuses and totals using only 1 period query (no N+1)', async () => {
    const { budgetRepo, categoryRepo, txRepo } = makeDeps()
    const useCase = new GetMonthlyBudgetOverviewUseCase(budgetRepo, txRepo, categoryRepo)

    const overview = await useCase.execute({ userId: 'u1', referenceDate: now })

    expect(txRepo.getByPeriod).toHaveBeenCalledTimes(1)
    expect(overview.items).toHaveLength(3)
    expect(overview.items[0]!.budgetStatus).toMatchObject({ spent: 300_000, percentage: 30, status: 'safe' })
    expect(overview.items[1]!.budgetStatus).toMatchObject({ spent: 450_000, percentage: 90, status: 'warning' })
    expect(overview.items[2]!.budgetStatus).toMatchObject({ spent: 250_000, percentage: 125, status: 'exceeded' })
    expect(overview.totalBudget).toBe(1_700_000)
    expect(overview.totalSpent).toBe(1_000_000)
    expect(overview.totalRemaining).toBe(700_000)
    expect(overview.overallPercentage).toBe(59)
  })

  it('respects optional limit while preserving full aggregate totals', async () => {
    const { budgetRepo, categoryRepo, txRepo } = makeDeps()
    const useCase = new GetMonthlyBudgetOverviewUseCase(budgetRepo, txRepo, categoryRepo)

    const overview = await useCase.execute({ userId: 'u1', referenceDate: now, limit: 2 })

    expect(overview.items).toHaveLength(2)
    expect(overview.totalBudget).toBe(1_700_000)
  })
})
