import { ref, computed, onMounted } from 'vue'
import { id } from '~shared/i18n/id'
import { en } from '~shared/i18n/en'
import type { Locale, Translations } from '~shared/i18n/types'
import {
  formatCurrency,
  formatCurrencyCompact,
  formatRelativeDate,
  formatRelativeTimestamp,
  formatMonthYear
} from '~shared/utils/formatters'

const STORAGE_KEY = 'dompetku_locale'
const dictionaries: Record<Locale, Translations> = { id, en }

// Singleton reactive locale shared across client app; initialized inside onMounted to prevent SSR hydration mismatch
const currentLocale = ref<Locale>('id')
let initialized = false

function applyHtmlLang(locale: Locale) {
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('lang', locale)
  }
}

export function useLocale() {
  const initLocale = () => {
    if (initialized || typeof window === 'undefined') return
    initialized = true
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (stored === 'id' || stored === 'en') {
      currentLocale.value = stored
    }
    applyHtmlLang(currentLocale.value)
  }

  onMounted(() => {
    initLocale()
  })

  const t = computed<Translations>(() => dictionaries[currentLocale.value])

  const setLocale = (next: Locale) => {
    currentLocale.value = next
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, next)
    }
    applyHtmlLang(next)
  }

  const toggleLocale = () => {
    setLocale(currentLocale.value === 'id' ? 'en' : 'id')
  }

  return {
    locale: currentLocale,
    t,
    setLocale,
    toggleLocale,
    formatMoney: formatCurrency,
    formatMoneyCompact: (amount: number) => formatCurrencyCompact(amount, currentLocale.value),
    formatDate: (date: Date | string) => formatRelativeDate(date, currentLocale.value),
    formatTimestamp: (date: Date) => formatRelativeTimestamp(date, currentLocale.value),
    formatMonth: (date: Date) => formatMonthYear(date, currentLocale.value)
  }
}
