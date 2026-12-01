/**
 * Notifications & Live Financial Alerts Composable
 * Request-isolated Nuxt useState store fed by overdue/due-soon bill reminders
 * and warning/exceeded budgets behind one narrow interface.
 */
import { computed } from 'vue'
import { useState } from '#imports'
import { GetUpcomingRemindersUseCase } from '~modules/reminders/application/use-cases/GetUpcomingRemindersUseCase'
import { GetMonthlyBudgetOverviewUseCase } from '~modules/budgets/application/use-cases/GetMonthlyBudgetOverviewUseCase'
import { useRepositories } from './useRepositories'
import { buildFinancialAlerts } from '~shared/utils/financialAlerts'
import type { Locale } from '~shared/i18n/types'

export interface Notification {
  id: string
  title: string
  message: string
  type: 'success' | 'info' | 'warning' | 'error'
  route?: string
  timestamp: Date
  read: boolean
  icon?: string
}

export const useNotifications = () => {
  const notifications = useState<Notification[]>('app-notifications', () => [])
  const dismissedIds = useState<string[]>('app-notifications-dismissed', () => [])
  const lastSyncKey = useState<string>('app-notifications-sync-key', () => '')

  const unreadCount = computed(() => {
    return notifications.value.filter(n => !n.read).length
  })

  const addNotification = (notification: Omit<Notification, 'id' | 'timestamp' | 'read'> & { id?: string }) => {
    const id = notification.id || `notif-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
    if (dismissedIds.value.includes(id)) return null

    const existing = notifications.value.find(n => n.id === id)
    if (existing) {
      existing.title = notification.title
      existing.message = notification.message
      existing.type = notification.type
      existing.route = notification.route
      return existing
    }

    const newNotification: Notification = {
      id,
      timestamp: new Date(),
      read: false,
      ...notification
    }

    notifications.value.unshift(newNotification)
    if (notifications.value.length > 50) {
      notifications.value = notifications.value.slice(0, 50)
    }

    return newNotification
  }

  /**
   * Synchronizes real financial alerts (overdue/due-soon bills & warning/exceeded budgets)
   * idempotently into the notification center, preserving read/dismissed states.
   */
  const syncFinancialAlerts = async (userId: string, locale: Locale, force = false) => {
    if (!import.meta.client || !userId) return
    const syncKey = `${userId}:${locale}`
    if (!force && lastSyncKey.value === syncKey) return

    try {
      const repos = useRepositories()
      const upcomingUseCase = new GetUpcomingRemindersUseCase(repos.reminders)
      const budgetOverviewUseCase = new GetMonthlyBudgetOverviewUseCase(
        repos.budgets,
        repos.transactions,
        repos.categories
      )

      const [upcoming, overview] = await Promise.all([
        upcomingUseCase.execute({ userId, days: 14 }),
        budgetOverviewUseCase.execute({ userId, referenceDate: new Date() })
      ])

      const derived = buildFinancialAlerts(upcoming, overview.items, locale)
      const derivedIds = new Set(derived.map(a => a.id))

      // Remove stale derived alerts that have since been resolved
      const existingById = new Map(notifications.value.map(n => [n.id, n]))
      const manual = notifications.value.filter(
        n => !n.id.startsWith('reminder-') && !n.id.startsWith('budget-')
      )

      const nextDerived: Notification[] = []
      for (const alert of derived) {
        if (dismissedIds.value.includes(alert.id)) continue
        const prev = existingById.get(alert.id)
        nextDerived.push({
          id: alert.id,
          title: alert.title,
          message: alert.message,
          type: alert.type,
          route: alert.route,
          timestamp: prev?.timestamp || alert.timestamp,
          read: prev?.read ?? false
        })
      }

      // Drop dismissed ids for alerts that no longer exist
      dismissedIds.value = dismissedIds.value.filter(
        id => (!id.startsWith('reminder-') && !id.startsWith('budget-')) || derivedIds.has(id)
      )

      notifications.value = [...nextDerived, ...manual]
      lastSyncKey.value = syncKey
    } catch {
      // Non-blocking background alert refresh
    }
  }

  const markAsRead = (id: string) => {
    const notification = notifications.value.find(n => n.id === id)
    if (notification) {
      notification.read = true
    }
  }

  const markAllAsRead = () => {
    notifications.value.forEach(n => {
      n.read = true
    })
  }

  const removeNotification = (id: string) => {
    if (!dismissedIds.value.includes(id)) {
      dismissedIds.value.push(id)
    }
    const index = notifications.value.findIndex(n => n.id === id)
    if (index !== -1) {
      notifications.value.splice(index, 1)
    }
  }

  const clearAll = () => {
    for (const n of notifications.value) {
      if (!dismissedIds.value.includes(n.id)) {
        dismissedIds.value.push(n.id)
      }
    }
    notifications.value = []
  }

  const reset = () => {
    notifications.value = []
    dismissedIds.value = []
    lastSyncKey.value = ''
  }

  return {
    notifications: computed(() => notifications.value),
    unreadCount,
    addNotification,
    syncFinancialAlerts,
    markAsRead,
    markAllAsRead,
    removeNotification,
    clearAll,
    reset
  }
}
