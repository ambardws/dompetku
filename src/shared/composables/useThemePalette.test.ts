import { describe, it, expect } from 'vitest'
import { THEME_PALETTES, isValidThemePalette } from './useThemePalette'

describe('useThemePalette presets', () => {
  it('exposes 5 curated palettes with valid hex swatches and bilingual labels', () => {
    expect(THEME_PALETTES).toHaveLength(5)
    const ids = THEME_PALETTES.map(p => p.id)
    expect(ids).toEqual(['emerald', 'ocean', 'violet', 'terracotta', 'monochrome'])

    for (const preset of THEME_PALETTES) {
      expect(preset.swatch).toMatch(/^#[0-9A-F]{6}$/i)
      expect(preset.themeColor).toMatch(/^#[0-9A-F]{6}$/i)
      expect(preset.label.id.length).toBeGreaterThan(0)
      expect(preset.label.en.length).toBeGreaterThan(0)
    }
  })

  it('validates palette IDs strictly', () => {
    expect(isValidThemePalette('emerald')).toBe(true)
    expect(isValidThemePalette('ocean')).toBe(true)
    expect(isValidThemePalette('violet')).toBe(true)
    expect(isValidThemePalette('terracotta')).toBe(true)
    expect(isValidThemePalette('monochrome')).toBe(true)

    expect(isValidThemePalette('neon')).toBe(false)
    expect(isValidThemePalette('')).toBe(false)
    expect(isValidThemePalette(null)).toBe(false)
    expect(isValidThemePalette(undefined)).toBe(false)
  })
})
