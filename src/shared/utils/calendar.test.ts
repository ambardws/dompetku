import { describe, it, expect } from 'vitest'
import {
  formatLocalIsoDate,
  parseLocalIsoDate,
  buildMonthGrid,
  normalizeDateRange,
  defaultMonthToDatePeriod,
  getQuickPeriodPresets,
  formatDisplayRange
} from './calendar'

describe('calendar utilities', () => {
  it('parses and formats YYYY-MM-DD in local time without UTC midnight shift', () => {
    const parsed = parseLocalIsoDate('2026-03-01')
    expect(parsed).not.toBeNull()
    expect(parsed!.getFullYear()).toBe(2026)
    expect(parsed!.getMonth()).toBe(2)
    expect(parsed!.getDate()).toBe(1)
    expect(parsed!.getHours()).toBe(0)
    expect(formatLocalIsoDate(parsed!)).toBe('2026-03-01')
  })

  it('builds leap-year February grid with accurate range flags', () => {
    const grid = buildMonthGrid(2024, 1, {
      rangeStartIso: '2024-02-10',
      rangeEndIso: '2024-02-12',
      today: new Date(2024, 1, 11)
    })

    expect(grid.days).toHaveLength(29)
    expect(grid.firstDayOfWeek).toBe(new Date(2024, 1, 1).getDay())
    expect(grid.days[9]!.isRangeStart).toBe(true)
    expect(grid.days[10]!.isInRange).toBe(true)
    expect(grid.days[10]!.isToday).toBe(true)
    expect(grid.days[11]!.isRangeEnd).toBe(true)
    expect(grid.days[12]!.isInRange).toBe(false)
  })

  it('normalizes inverted ranges and applies start/end of day boundaries', () => {
    const range = normalizeDateRange('2026-11-25', '2026-11-05')
    expect(range).not.toBeNull()
    expect(formatLocalIsoDate(range!.from)).toBe('2026-11-05')
    expect(formatLocalIsoDate(range!.to)).toBe('2026-11-25')
    expect(range!.from.getHours()).toBe(0)
    expect(range!.to.getHours()).toBe(23)
    expect(range!.to.getMinutes()).toBe(59)
  })

  it('computes default MTD period, localized display range, and presets', () => {
    const ref = new Date(2026, 4, 20) // May 20, 2026
    const mtd = defaultMonthToDatePeriod(ref)
    expect(formatLocalIsoDate(mtd.from)).toBe('2026-05-01')
    expect(formatLocalIsoDate(mtd.to)).toBe('2026-05-20')
    expect(formatDisplayRange(mtd.from, mtd.to, 'id')).toBe('1 Mei 2026 → 20 Mei 2026')
    expect(formatDisplayRange(mtd.from, mtd.to, 'en')).toBe('1 May 2026 → 20 May 2026')

    const presets = getQuickPeriodPresets('id', ref)
    expect(presets).toHaveLength(4)
    expect(formatLocalIsoDate(presets[3]!.from)).toBe('2026-04-01')
    expect(formatLocalIsoDate(presets[3]!.to)).toBe('2026-04-30')
  })
})
