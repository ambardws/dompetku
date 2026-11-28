import { describe, it, expect } from 'vitest'
import { ParseReceiptTextUseCase } from './ParseReceiptTextUseCase'

describe('ParseReceiptTextUseCase', () => {
  const parser = new ParseReceiptTextUseCase()
  const refDate = new Date('2026-11-27T10:00:00Z')

  it('extracts merchant, total, DD/MM/YYYY date, and groceries category from Indonesian minimarket receipt', () => {
    const raw = `
      PT. INDOMARCO PRISMATAMA
      INDOMARET SUDIRMAN
      Jl. Jend Sudirman No 10
      15/11/2026 14:22
      SUSU UHT 1L       18.500
      ROTI TAWAR        16.500
      TOTAL             Rp 35.000
      TUNAI             50.000
      KEMBALIAN         15.000
    `
    const result = parser.execute(raw, refDate)

    expect(result.merchant).toBe('INDOMARET SUDIRMAN')
    expect(result.total).toBe(35000)
    expect(result.date).toBe('2026-11-15')
    expect(result.category).toBe('groceries')
  })

  it('parses named Indonesian month dates and infers cafe/food category', () => {
    const raw = `
      Starbucks Reserve Jakarta
      Tanggal: 5 Agu 2026
      Caramel Macchiato
      Grand Total Rp 68.000
    `
    const result = parser.execute(raw, refDate)

    expect(result.merchant).toBe('Starbucks Reserve Jakarta')
    expect(result.total).toBe(68000)
    expect(result.date).toBe('2026-08-05')
    expect(result.category).toBe('food')
  })

  it('infers transport, health, bills, and shopping categories accurately', () => {
    expect(parser.execute('SPBU Pertamina 34.12\nTotal 100.000', refDate).category).toBe('transport')
    expect(parser.execute('Apotek Kimia Farma\nTotal 45.000', refDate).category).toBe('health')
    expect(parser.execute('Indihome Fiber\nTagihan Rp 350.000', refDate).category).toBe('bills')
    expect(parser.execute('Tokopedia Official\nTotal Rp 120.000', refDate).category).toBe('shopping')
  })

  it('falls back cleanly to Unknown Store, 0 total, and referenceDate when OCR text is sparse', () => {
    const result = parser.execute('123456\n---', refDate)

    expect(result.merchant).toBe('Unknown Store')
    expect(result.total).toBe(0)
    expect(result.date).toBe('2026-11-27')
    expect(result.category).toBe('other')
  })
})
