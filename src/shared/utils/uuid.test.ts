import { describe, it, expect } from 'vitest'
import { generateUuid, isUuid } from './uuid'

describe('uuid utils', () => {
  it('generates valid RFC-4122 v4 UUIDs', () => {
    const id1 = generateUuid()
    const id2 = generateUuid()

    expect(isUuid(id1)).toBe(true)
    expect(isUuid(id2)).toBe(true)
    expect(id1).not.toBe(id2)
  })

  it('rejects non-UUID strings such as nanoid or empty strings', () => {
    expect(isUuid('FXnorpMc4XleS-S_t0X9A')).toBe(false)
    expect(isUuid('')).toBe(false)
    expect(isUuid('   ')).toBe(false)
    expect(isUuid(null)).toBe(false)
    expect(isUuid(undefined)).toBe(false)
  })
})
