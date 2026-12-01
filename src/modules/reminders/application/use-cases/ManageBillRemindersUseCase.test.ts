import { describe, it, expect, vi, beforeEach } from 'vitest'
import { ManageBillRemindersUseCase } from './ManageBillRemindersUseCase'
import { calculateDaysUntilDue, isReminderOverdue } from '../../domain/utils/dueDate'
import type { BillReminderRepository } from '../../domain/repositories/BillReminderRepository'

function createMockRepo(): BillReminderRepository {
  return {
    add: vi.fn().mockResolvedValue(undefined),
    getByUserId: vi.fn().mockResolvedValue([]),
    getById: vi.fn().mockResolvedValue(null),
    getActiveByUserId: vi.fn().mockResolvedValue([]),
    getByDateRange: vi.fn().mockResolvedValue([]),
    update: vi.fn().mockResolvedValue(undefined),
    delete: vi.fn().mockResolvedValue(undefined)
  }
}

describe('ManageBillRemindersUseCase & dueDate utils', () => {
  let repo: BillReminderRepository
  let manager: ManageBillRemindersUseCase

  beforeEach(() => {
    repo = createMockRepo()
    manager = new ManageBillRemindersUseCase(repo)
  })

  it('calculates daysUntilDue consistently at local midnight regardless of clock time', () => {
    const refMorning = new Date(2026, 10, 15, 8, 15, 0)
    const refNight = new Date(2026, 10, 15, 23, 45, 0)
    const dueSameDay = new Date(2026, 10, 15, 0, 0, 0)
    const dueTomorrow = new Date(2026, 10, 16, 12, 0, 0)
    const dueYesterday = new Date(2026, 10, 14, 18, 0, 0)

    expect(calculateDaysUntilDue(dueSameDay, refMorning)).toBe(0)
    expect(calculateDaysUntilDue(dueSameDay, refNight)).toBe(0)
    expect(calculateDaysUntilDue(dueTomorrow, refMorning)).toBe(1)
    expect(calculateDaysUntilDue(dueYesterday, refMorning)).toBe(-1)
    expect(isReminderOverdue(dueYesterday, refMorning)).toBe(true)
    expect(isReminderOverdue(dueSameDay, refMorning)).toBe(false)
  })

  it('validates updates before forwarding to repository with trimmed title and updatedAt', async () => {
    await expect(manager.update('', { title: 'WiFi' })).rejects.toThrow('Reminder ID is required')
    await expect(manager.update('r-1', { title: '   ' })).rejects.toThrow('Title is required')
    await expect(manager.update('r-1', { amount: 0 })).rejects.toThrow('Amount must be greater than 0')
    await expect(manager.update('r-1', { reminderDays: -1 })).rejects.toThrow('Reminder days cannot be negative')

    await manager.update('r-1', { title: '  Fiber WiFi  ', amount: 350000 })
    expect(repo.update).toHaveBeenCalledWith(
      'r-1',
      expect.objectContaining({
        title: 'Fiber WiFi',
        amount: 350000,
        updatedAt: expect.any(Date)
      })
    )
  })

  it('toggles active state and deletes through validated domain methods', async () => {
    await manager.toggleActive('r-1', false)
    expect(repo.update).toHaveBeenCalledWith(
      'r-1',
      expect.objectContaining({ isActive: false, updatedAt: expect.any(Date) })
    )

    await expect(manager.delete('')).rejects.toThrow('Reminder ID is required')
    await manager.delete('r-1')
    expect(repo.delete).toHaveBeenCalledWith('r-1')
  })
})
