import { ref, computed, onMounted } from 'vue'

export type ThemePaletteId = 'emerald' | 'ocean' | 'violet' | 'terracotta' | 'monochrome'

export interface ThemePaletteOption {
  id: ThemePaletteId
  label: {
    id: string
    en: string
  }
  swatch: string
  themeColor: string
}

export const THEME_PALETTES: readonly ThemePaletteOption[] = [
  {
    id: 'emerald',
    label: { id: 'Zamrud', en: 'Emerald' },
    swatch: '#0C5742',
    themeColor: '#0C5742'
  },
  {
    id: 'ocean',
    label: { id: 'Samudra', en: 'Ocean' },
    swatch: '#0284C7',
    themeColor: '#0C4A6E'
  },
  {
    id: 'violet',
    label: { id: 'Violet', en: 'Violet' },
    swatch: '#7C3AED',
    themeColor: '#4C1D95'
  },
  {
    id: 'terracotta',
    label: { id: 'Terakota', en: 'Terracotta' },
    swatch: '#C2410C',
    themeColor: '#7C2D12'
  },
  {
    id: 'monochrome',
    label: { id: 'Monokrom', en: 'Monochrome' },
    swatch: '#18181B',
    themeColor: '#18181B'
  }
] as const

const STORAGE_KEY = 'dompetku_theme_palette'
const VALID_IDS = new Set<string>(THEME_PALETTES.map(p => p.id))

export function isValidThemePalette(value: string | null | undefined): value is ThemePaletteId {
  return typeof value === 'string' && VALID_IDS.has(value)
}

// Singleton reactive theme palette shared across App Shell & all pages
const currentPalette = ref<ThemePaletteId>('emerald')
let initialized = false

function applyPaletteToDom(paletteId: ThemePaletteId) {
  if (typeof document === 'undefined') return

  if (paletteId === 'emerald') {
    document.documentElement.removeAttribute('data-theme')
  } else {
    document.documentElement.setAttribute('data-theme', paletteId)
  }

  const preset = THEME_PALETTES.find(p => p.id === paletteId)
  if (preset) {
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) {
      meta.setAttribute('content', preset.themeColor)
    }
  }
}

export function useThemePalette() {
  const initPalette = () => {
    if (initialized || typeof window === 'undefined') return
    initialized = true

    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (isValidThemePalette(stored)) {
      currentPalette.value = stored
    }
    applyPaletteToDom(currentPalette.value)
  }

  const setPalette = (next: ThemePaletteId) => {
    if (!isValidThemePalette(next)) return
    currentPalette.value = next
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, next)
    }
    applyPaletteToDom(next)
  }

  const activePreset = computed(
    () => THEME_PALETTES.find(p => p.id === currentPalette.value) || THEME_PALETTES[0]!
  )

  onMounted(() => {
    initPalette()
  })

  return {
    palette: currentPalette,
    palettes: THEME_PALETTES,
    activePreset,
    setPalette
  }
}
