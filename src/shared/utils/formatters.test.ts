import { describe, it, expect } from 'vitest'
import {
  formatCurrency,
  formatCurrencyCompact,
  formatRelativeDate,
  formatRelativeTimestamp
} from './formatters'

describe('formatters', () => {
  describe('formatCurrency', () => {
    it('formats positive and negative IDR amounts with dot separators', () => {
      expect(formatCurrency(8420500)).toBe('Rp 8.420.500')
      expect(formatCurrency(-250000)).toBe('-Rp 250.000')
      expect(formatCurrency(0)).toBe('Rp 0')
    })

    it('formats signed income and expense prefixes', () => {
      expect(formatCurrency(150000, { type: 'income' })).toBe('+Rp 150.000')
      expect(formatCurrency(45000, { type: 'expense' })).toBe('-Rp 45.000')
      expect(formatCurrency(10000, { signed: true })).toBe('+Rp 10.000')
    })
  })

  describe('formatCurrencyCompact', () => {
    it('formats compact Indonesian currency labels', () => {
      expect(formatCurrencyCompact(2500000, 'id')).toBe('Rp 2,5jt')
      expect(formatCurrencyCompact(450000, 'id')).toBe('Rp 450rb')
      expect(formatCurrencyCompact(800, 'id')).toBe('Rp 800')
    })

    it('formats compact English currency labels', () => {
      expect(formatCurrencyCompact(2500000, 'en')).toBe('Rp 2.5M')
      expect(formatCurrencyCompact(450000, 'en')).toBe('Rp 450k')
    })
  })

  describe('formatRelativeDate', () => {
    const now = new Date(2026, 10, 27, 14, 0, 0)

    it('returns localized today, yesterday, and recent days', () => {
      expect(formatRelativeDate(new Date(2026, 10, 27, 9, 0), 'id', now)).toBe('Hari ini')
      expect(formatRelativeDate(new Date(2026, 10, 27, 9, 0), 'en', now)).toBe('Today')
      expect(formatRelativeDate(new Date(2026, 10, 26, 18, 0), 'id', now)).toBe('Kemarin')
      expect(formatRelativeDate(new Date(2026, 10, 26, 18, 0), 'en', now)).toBe('Yesterday')
      expect(formatRelativeDate(new Date(2026, 10, 24, 12, 0), 'id', now)).toBe('3 hari lalu')
      expect(formatRelativeDate(new Date(2026, 10, 24, 12, 0), 'en', now)).toBe('3 days ago')
    })
  })

  describe('formatRelativeTimestamp', () => {
    const now = new Date(2026, 10, 27, 14, 0, 0)

    it('returns localized relative minutes and hours', () => {
      expect(formatRelativeTimestamp(new Date(2026, 10, 27, 13, 59, 40), 'id', now)).toBe('Baru saja')
      expect(formatRelativeTimestamp(new Date(2026, 10, 27, 13, 59, 40), 'en', now)).toBe('Just now')
      expect(formatRelativeTimestamp(new Date(2026, 10, 27, 13, 45, 0), 'id', now)).toBe('15 menit lalu')
      expect(formatRelativeTimestamp(new Date(2026, 10, 27, 12, 0, 0), 'en', now)).toBe('2h ago')
    })
  })
})
