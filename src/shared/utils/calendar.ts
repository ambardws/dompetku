/**
 * Deep Pure Calendar Grid & Date-Range Module
 * Single source of truth for local-timezone ISO parsing/formatting,
 * month grid generation, range normalization, and quick period presets.
 */
import type { Locale } from '~shared/i18n/types'

export interface DateRangePeriod {
  from: Date
  to: Date
}

export interface CalendarDayCell {
  day: number
  iso: string
  date: Date
  isToday: boolean
  isSelected: boolean
  isInRange: boolean
  isRangeStart: boolean
  isRangeEnd: boolean
}

export interface MonthGrid {
  firstDayOfWeek: number
  days: CalendarDayCell[]
}

export interface QuickPeriodPreset {
  label: string
  value: string
  from: Date
  to: Date
}

const MONTH_NAMES: Record<Locale, readonly string[]> = {
  id: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
}

const WEEKDAY_NAMES: Record<Locale, readonly string[]> = {
  id: ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'],
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
}

export function getMonthNames(locale: Locale): readonly string[] {
  return MONTH_NAMES[locale]
}

export function getWeekdayNames(locale: Locale): readonly string[] {
  return WEEKDAY_NAMES[locale]
}

export function formatLocalIsoDate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/**
 * Parses YYYY-MM-DD into a local-midnight Date (avoids UTC midnight day-shift bug).
 */
export function parseLocalIsoDate(iso: string | undefined | null): Date | null {
  if (!iso) return null
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso.trim())
  if (!match) {
    const fallback = new Date(iso)
    if (Number.isNaN(fallback.getTime())) return null
    return new Date(fallback.getFullYear(), fallback.getMonth(), fallback.getDate(), 0, 0, 0, 0)
  }
  const year = Number(match[1])
  const month = Number(match[2]) - 1
  const day = Number(match[3])
  return new Date(year, month, day, 0, 0, 0, 0)
}

export function formatDisplayDate(date: Date, locale: Locale): string {
  const months = getMonthNames(locale)
  return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`
}

export function formatDisplayRange(from: Date, to: Date, locale: Locale): string {
  return `${formatDisplayDate(from, locale)} → ${formatDisplayDate(to, locale)}`
}

export function defaultMonthToDatePeriod(referenceDate: Date = new Date()): DateRangePeriod {
  return {
    from: new Date(referenceDate.getFullYear(), referenceDate.getMonth(), 1, 0, 0, 0, 0),
    to: new Date(referenceDate)
  }
}

export function normalizeDateRange(startIso: string, endIso: string): DateRangePeriod | null {
  const start = parseLocalIsoDate(startIso)
  const end = parseLocalIsoDate(endIso)
  if (!start || !end) return null

  const [earlier, later] = start.getTime() <= end.getTime() ? [start, end] : [end, start]
  return {
    from: new Date(earlier.getFullYear(), earlier.getMonth(), earlier.getDate(), 0, 0, 0, 0),
    to: new Date(later.getFullYear(), later.getMonth(), later.getDate(), 23, 59, 59, 999)
  }
}

export function buildMonthGrid(
  year: number,
  month: number,
  options: {
    selectedIso?: string | null
    rangeStartIso?: string | null
    rangeEndIso?: string | null
    today?: Date
  } = {}
): MonthGrid {
  const firstDayOfWeek = new Date(year, month, 1).getDay()
  const totalDays = new Date(year, month + 1, 0).getDate()

  const todayRef = options.today ? new Date(options.today) : new Date()
  todayRef.setHours(0, 0, 0, 0)
  const todayTime = todayRef.getTime()

  const selectedTime = parseLocalIsoDate(options.selectedIso)?.getTime() ?? null
  const rangeStartTime = parseLocalIsoDate(options.rangeStartIso)?.getTime() ?? null
  const rangeEndTime = parseLocalIsoDate(options.rangeEndIso)?.getTime() ?? null

  const days: CalendarDayCell[] = Array.from({ length: totalDays }, (_, i) => {
    const day = i + 1
    const date = new Date(year, month, day, 0, 0, 0, 0)
    const time = date.getTime()

    const isRangeStart = rangeStartTime !== null && time === rangeStartTime
    const isRangeEnd = rangeEndTime !== null && time === rangeEndTime
    const isInRange =
      rangeStartTime !== null &&
      rangeEndTime !== null &&
      time >= rangeStartTime &&
      time <= rangeEndTime
    const isSelected =
      (selectedTime !== null && time === selectedTime) || isRangeStart || isRangeEnd

    return {
      day,
      iso: formatLocalIsoDate(date),
      date,
      isToday: time === todayTime,
      isSelected,
      isInRange,
      isRangeStart,
      isRangeEnd
    }
  })

  return { firstDayOfWeek, days }
}

export function getQuickPeriodPresets(
  locale: Locale,
  referenceDate: Date = new Date()
): QuickPeriodPreset[] {
  const now = new Date(referenceDate)
  const sevenDaysAgo = new Date(now)
  sevenDaysAgo.setDate(now.getDate() - 7)

  const thirtyDaysAgo = new Date(now)
  thirtyDaysAgo.setDate(now.getDate() - 30)

  return [
    {
      label: locale === 'id' ? '7 Hari' : '7 Days',
      value: '7-days',
      from: sevenDaysAgo,
      to: new Date(now)
    },
    {
      label: locale === 'id' ? '30 Hari' : '30 Days',
      value: '30-days',
      from: thirtyDaysAgo,
      to: new Date(now)
    },
    {
      label: locale === 'id' ? 'Bulan Ini' : 'This Month',
      value: 'mtd',
      from: new Date(now.getFullYear(), now.getMonth(), 1),
      to: new Date(now)
    },
    {
      label: locale === 'id' ? 'Bulan Lalu' : 'Last Month',
      value: 'last-month',
      from: new Date(now.getFullYear(), now.getMonth() - 1, 1),
      to: new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59)
    }
  ]
}
