import type { Locale } from '~shared/i18n/types'

/**
 * Pure financial and date formatters shared across the entire application.
 * Single source of truth for IDR currency and localized relative dates.
 */

export function formatCurrency(amount: number, options?: { signed?: boolean; type?: 'income' | 'expense' }): string {
  const rounded = Math.round(Math.abs(amount))
  const formatted = rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')

  if (options?.type === 'income') return `+Rp ${formatted}`
  if (options?.type === 'expense') return `-Rp ${formatted}`
  if (options?.signed) {
    if (amount < 0) return `-Rp ${formatted}`
    if (amount > 0) return `+Rp ${formatted}`
  }

  return amount < 0 ? `-Rp ${formatted}` : `Rp ${formatted}`
}

export function formatCurrencyCompact(amount: number, locale: Locale = 'id'): string {
  const abs = Math.abs(amount)
  const sign = amount < 0 ? '-' : ''

  if (abs >= 1_000_000_000) {
    const val = (abs / 1_000_000_000).toFixed(1).replace(/\.0$/, '')
    return `${sign}Rp ${locale === 'id' ? val.replace('.', ',') + 'M' : val + 'B'}`
  }
  if (abs >= 1_000_000) {
    const val = (abs / 1_000_000).toFixed(1).replace(/\.0$/, '')
    return `${sign}Rp ${locale === 'id' ? val.replace('.', ',') + 'jt' : val + 'M'}`
  }
  if (abs >= 1_000) {
    const val = Math.round(abs / 1_000).toString()
    return `${sign}Rp ${val}${locale === 'id' ? 'rb' : 'k'}`
  }
  return `${sign}Rp ${Math.round(abs)}`
}

export function formatRelativeDate(dateInput: Date | string, locale: Locale = 'id', nowInput: Date = new Date()): string {
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput)
  const startOfToday = new Date(nowInput.getFullYear(), nowInput.getMonth(), nowInput.getDate())
  const startOfDate = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const diffDays = Math.round((startOfToday.getTime() - startOfDate.getTime()) / (1000 * 60 * 60 * 24))

  if (diffDays === 0) return locale === 'id' ? 'Hari ini' : 'Today'
  if (diffDays === 1) return locale === 'id' ? 'Kemarin' : 'Yesterday'
  if (diffDays > 1 && diffDays < 7) {
    return locale === 'id' ? `${diffDays} hari lalu` : `${diffDays} days ago`
  }

  return date.toLocaleDateString(locale === 'id' ? 'id-ID' : 'en-US', {
    day: 'numeric',
    month: 'short',
    year: date.getFullYear() !== nowInput.getFullYear() ? 'numeric' : undefined
  })
}

export function formatRelativeTimestamp(timestamp: Date, locale: Locale = 'id', now: Date = new Date()): string {
  const diffSec = Math.floor((now.getTime() - timestamp.getTime()) / 1000)
  const diffMin = Math.floor(diffSec / 60)
  const diffHour = Math.floor(diffMin / 60)

  if (diffSec < 60) return locale === 'id' ? 'Baru saja' : 'Just now'
  if (diffMin < 60) return locale === 'id' ? `${diffMin} menit lalu` : `${diffMin}m ago`
  if (diffHour < 24) return locale === 'id' ? `${diffHour} jam lalu` : `${diffHour}h ago`
  return formatRelativeDate(timestamp, locale, now)
}

export function formatMonthYear(date: Date, locale: Locale = 'id'): string {
  return date.toLocaleDateString(locale === 'id' ? 'id-ID' : 'en-US', {
    month: 'long',
    year: 'numeric'
  })
}
