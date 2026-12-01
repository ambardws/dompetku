/**
 * Pure Financial Alerts Generator
 * Derives deterministic, bilingual notifications from overdue/due-soon bill reminders
 * and warning/exceeded monthly budgets.
 */
import type { UpcomingReminder } from '~modules/reminders/domain/entities/BillReminder'
import type { BudgetOverviewItem } from '~modules/budgets/application/use-cases/GetMonthlyBudgetOverviewUseCase'
import type { Locale } from '~shared/i18n/types'
import { formatCurrency } from './formatters'

export interface FinancialAlert {
  id: string
  title: string
  message: string
  type: 'warning' | 'error'
  route: '/reminders' | '/budgets'
  timestamp: Date
}

export function buildFinancialAlerts(
  upcomingReminders: readonly UpcomingReminder[],
  budgetItems: readonly BudgetOverviewItem[],
  locale: Locale,
  now: Date = new Date()
): FinancialAlert[] {
  const alerts: FinancialAlert[] = []

  for (const item of upcomingReminders) {
    const { reminder, daysUntilDue, isOverdue } = item
    if (!reminder.isActive) continue

    if (isOverdue) {
      const overdueDays = Math.abs(daysUntilDue)
      alerts.push({
        id: `reminder-overdue:${reminder.id}`,
        title: locale === 'id' ? `Tagihan terlambat: ${reminder.title}` : `Overdue bill: ${reminder.title}`,
        message:
          locale === 'id'
            ? `${formatCurrency(reminder.amount)} terlambat ${overdueDays} hari.`
            : `${formatCurrency(reminder.amount)} is ${overdueDays} day(s) overdue.`,
        type: 'error',
        route: '/reminders',
        timestamp: now
      })
    } else if (daysUntilDue <= reminder.reminderDays) {
      const duePhrase =
        locale === 'id'
          ? daysUntilDue === 0
            ? 'jatuh tempo hari ini'
            : daysUntilDue === 1
              ? 'jatuh tempo besok'
              : `jatuh tempo dalam ${daysUntilDue} hari`
          : daysUntilDue === 0
            ? 'is due today'
            : daysUntilDue === 1
              ? 'is due tomorrow'
              : `is due in ${daysUntilDue} days`

      alerts.push({
        id: `reminder-due:${reminder.id}`,
        title: locale === 'id' ? `Pengingat tagihan: ${reminder.title}` : `Upcoming bill: ${reminder.title}`,
        message: `${formatCurrency(reminder.amount)} ${duePhrase}.`,
        type: 'warning',
        route: '/reminders',
        timestamp: now
      })
    }
  }

  for (const item of budgetItems) {
    const { budget, category, budgetStatus } = item
    if (budgetStatus.percentage >= 100) {
      alerts.push({
        id: `budget-exceeded:${budget.id}`,
        title: locale === 'id' ? `Anggaran terlampaui: ${category.name}` : `Budget exceeded: ${category.name}`,
        message:
          locale === 'id'
            ? `Terpakai ${budgetStatus.percentage}% (${formatCurrency(budgetStatus.spent)} / ${formatCurrency(budget.amount)}).`
            : `Used ${budgetStatus.percentage}% (${formatCurrency(budgetStatus.spent)} / ${formatCurrency(budget.amount)}).`,
        type: 'error',
        route: '/budgets',
        timestamp: now
      })
    } else if (budgetStatus.percentage >= 80) {
      alerts.push({
        id: `budget-warning:${budget.id}`,
        title: locale === 'id' ? `Anggaran hampir penuh: ${category.name}` : `Budget nearing limit: ${category.name}`,
        message:
          locale === 'id'
            ? `Sudah mencapai ${budgetStatus.percentage}% dari batas ${formatCurrency(budget.amount)}.`
            : `Reached ${budgetStatus.percentage}% of your ${formatCurrency(budget.amount)} limit.`,
        type: 'warning',
        route: '/budgets',
        timestamp: now
      })
    }
  }

  // Critical errors first, then warnings
  return alerts.sort((a, b) => (a.type === b.type ? 0 : a.type === 'error' ? -1 : 1))
}
