import { describe, it, expect, vi, beforeEach } from 'vitest'
import { ManageRecurringTransactionsUseCase } from './ManageRecurringTransactionsUseCase'
import type { RecurringTransactionRepository } from '../../domain/repositories/RecurringTransactionRepository'

function createMockRepo(): RecurringTransactionRepository {
  return {
    add: vi.fn().mockResolvedValue(undefined),
    getByUserId: vi.fn().mockResolvedValue([]),
    getActiveByUserId: vi.fn().mockResolvedValue([]),
    getById: vi.fn().mockResolvedValue(null),
    update: vi.fn().mockResolvedValue(undefined),
    delete: vi.fn().mockResolvedValue(undefined)
  }
}

describe('ManageRecurringTransactionsUseCase', () => {
  let repo: RecurringTransactionRepository
  let manager: ManageRecurringTransactionsUseCase

  beforeEach(() => {
    repo = createMockRepo()
    manager = new ManageRecurringTransactionsUseCase(repo)
  })

  it('validates updates before forwarding to repository', async () => {
    await expect(manager.update('', { amount: 50000 })).rejects.toThrow('Recurring transaction ID is required')
    await expect(manager.update('rec-1', { amount: -10 })).rejects.toThrow('Amount must be greater than 0')
    await expect(manager.update('rec-1', { category: '  ' })).rejects.toThrow('Category is required')
    await expect(manager.update('rec-1', { frequency: 'yearly' as any })).rejects.toThrow('Invalid frequency')

    await manager.update('rec-1', { amount: 120000, frequency: 'monthly' })
    expect(repo.update).toHaveBeenCalledWith(
      'rec-1',
      expect.objectContaining({
        amount: 120000,
        frequency: 'monthly',
        updatedAt: expect.any(Date)
      })
    )
  })

  it('toggles active state and deletes through validated domain methods', async () => {
    await manager.toggleActive('rec-1', false)
    expect(repo.update).toHaveBeenCalledWith(
      'rec-1',
      expect.objectContaining({ isActive: false, updatedAt: expect.any(Date) })
    )

    await expect(manager.delete('')).rejects.toThrow('Recurring transaction ID is required')
    await manager.delete('rec-1')
    expect(repo.delete).toHaveBeenCalledWith('rec-1')
  })
})
