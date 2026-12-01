import { describe, it, expect } from 'vitest'
import { buildFinancialAlerts } from './financialAlerts'
import type { UpcomingReminder } from '../../modules/reminders/domain/entities/BillReminder'
import type { BudgetOverviewItem } from '../../modules/budgets/application/use-cases/GetMonthlyBudgetOverviewUseCase'

describe('buildFinancialAlerts', () => {
  it('generates prioritized alerts for overdue bills, due-soon bills, and warning/exceeded budgets', () => {
    const reminders: UpcomingReminder[] = [
      {
        reminder: {
          id: 'r-overdue',
          userId: 'u1',
          title: 'Internet',
          amount: 400000,
          frequency: 'monthly',
          nextDueDate: new Date('2026-11-28'),
          reminderDays: 3,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        daysUntilDue: -2,
        isOverdue: true
      },
      {
        reminder: {
          id: 'r-soon',
          userId: 'u1',
          title: 'Listrik',
          amount: 250000,
          frequency: 'monthly',
          nextDueDate: new Date('2026-12-02'),
          reminderDays: 3,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        daysUntilDue: 1,
        isOverdue: false
      },
      {
        reminder: {
          id: 'r-far',
          userId: 'u1',
          title: 'Asuransi',
          amount: 500000,
          frequency: 'monthly',
          nextDueDate: new Date('2026-12-20'),
          reminderDays: 3,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        daysUntilDue: 19,
        isOverdue: false
      }
    ]

    const budgets: BudgetOverviewItem[] = [
      {
        budget: { id: 'b-exceed', userId: 'u1', categoryId: 'c1', amount: 1000000, period: 'monthly', createdAt: new Date(), updatedAt: new Date() },
        category: { id: 'c1', userId: 'u1', name: 'Food & Dining', icon: '🍔', color: '#f00', type: 'expense', isDefault: true, createdAt: new Date(), updatedAt: new Date() },
        budgetStatus: { budget: {} as any, spent: 1200000, remaining: -200000, percentage: 120, status: 'exceeded' }
      },
      {
        budget: { id: 'b-warn', userId: 'u1', categoryId: 'c2', amount: 500000, period: 'monthly', createdAt: new Date(), updatedAt: new Date() },
        category: { id: 'c2', userId: 'u1', name: 'Shopping', icon: '🛍️', color: '#0f0', type: 'expense', isDefault: true, createdAt: new Date(), updatedAt: new Date() },
        budgetStatus: { budget: {} as any, spent: 425000, remaining: 75000, percentage: 85, status: 'warning' }
      },
      {
        budget: { id: 'b-safe', userId: 'u1', categoryId: 'c3', amount: 500000, period: 'monthly', createdAt: new Date(), updatedAt: new Date() },
        category: { id: 'c3', userId: 'u1', name: 'Transport', icon: '🚗', color: '#00f', type: 'expense', isDefault: true, createdAt: new Date(), updatedAt: new Date() },
        budgetStatus: { budget: {} as any, spent: 100000, remaining: 400000, percentage: 20, status: 'safe' }
      }
    ]

    const alertsId = buildFinancialAlerts(reminders, budgets, 'id')
    expect(alertsId).toHaveLength(4)
    expect(alertsId[0]!.type).toBe('error')
    expect(alertsId[1]!.type).toBe('error')
    expect(alertsId[2]!.type).toBe('warning')
    expect(alertsId[3]!.type).toBe('warning')
    expect(alertsId.map(a => a.id)).toEqual([
      'reminder-overdue:r-overdue',
      'budget-exceeded:b-exceed',
      'reminder-due:r-soon',
      'budget-warning:b-warn'
    ])

    const alertsEn = buildFinancialAlerts(reminders, budgets, 'en')
    expect(alertsEn[0]!.title).toContain('Overdue bill')
    expect(alertsEn[1]!.route).toBe('/budgets')
  })
})
