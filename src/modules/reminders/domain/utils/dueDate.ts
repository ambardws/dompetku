/**
 * Single source of truth for bill reminder due-date math.
 * Normalizes both dates to local midnight so day deltas never drift
 * across time-of-day or between cards and domain use-cases.
 */
export function calculateDaysUntilDue(nextDueDate: Date | string, referenceDate: Date = new Date()): number {
  const today = new Date(referenceDate)
  today.setHours(0, 0, 0, 0)

  const due = new Date(nextDueDate)
  due.setHours(0, 0, 0, 0)

  const diffMs = due.getTime() - today.getTime()
  return Math.floor(diffMs / (1000 * 60 * 60 * 24))
}

export function isReminderOverdue(nextDueDate: Date | string, referenceDate: Date = new Date()): boolean {
  return calculateDaysUntilDue(nextDueDate, referenceDate) < 0
}
