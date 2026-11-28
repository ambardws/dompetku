/**
 * ParseReceiptTextUseCase
 * Pure domain module for extracting structured Indonesian/English receipt fields
 * (merchant, total amount, transaction date, inferred category) from raw OCR text.
 */
import type { ScannedReceipt } from '../../domain/entities/ScannedReceipt'

const SKIP_MERCHANT_KEYWORDS = [
  'total', 'jumlah', 'grand', 'amount', 'tagihan', 'bayar', 'tunai',
  'debit', 'kredit', 'visa', 'master', 'cash', 'change', 'kembalian',
  'receipt', 'struk', 'nota', 'invoice', 'no.', 'nr', 'nomor',
  'tanggal', 'date', 'time', 'waktu', 'jam', 'tgl',
  'kasir', 'cashier', 'operator', 'cs', 'customer',
  'alamat', 'address', 'jalan', 'jl.', 'jln',
  'terima kasih', 'thank you', 'atas belanja', 'shopping',
  'item', 'qty', 'harga', 'price', 'diskon', 'discount'
]

const TOTAL_KEYWORDS = ['total', 'jumlah', 'grand', 'amount', 'tagihan', 'bayar', 'saldo', 'cash']

const MONTH_MAP: Record<string, string> = {
  jan: '01', feb: '02', mar: '03', apr: '04', mei: '05', may: '05',
  jun: '06', jul: '07', agu: '08', aug: '08', sep: '09',
  okt: '10', oct: '10', nov: '11', des: '12', dec: '12'
}

export class ParseReceiptTextUseCase {
  execute(ocrText: string, referenceDate: Date = new Date()): ScannedReceipt {
    const lines = ocrText
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0)

    const merchant = this.extractMerchant(lines)
    const total = this.extractTotal(lines)
    const date = this.extractDate(lines, referenceDate)
    const category = this.inferCategory(merchant)

    return {
      merchant,
      total,
      date,
      category,
      items: []
    }
  }

  private extractMerchant(lines: string[]): string {
    for (const line of lines) {
      const lower = line.toLowerCase()
      if (line.length < 3) continue
      if (/^\d/.test(line)) continue
      if (SKIP_MERCHANT_KEYWORDS.some(keyword => lower.includes(keyword))) continue
      if (/^(pt|tbk|cv|ud|pd|fk|fm)\.|^(pt|tbk|cv|ud)\s/i.test(line)) continue
      if (/^\d{2}[/.-]\d{2}[/.-]\d{4}/.test(line)) continue
      if (/^\d{4}[/.-]\d{2}[/.-]\d{2}/.test(line)) continue
      if (/^(\+62|62|0)[0-9]{8,}/.test(line)) continue
      if (/[0-9]{4,}[-\s]*[0-9]{4,}/.test(line)) continue
      if (line === line.toUpperCase() && line.length < 5) continue

      const digitCount = (line.match(/\d/g) || []).length
      if (digitCount > line.length / 2) continue

      return line
    }

    return 'Unknown Store'
  }

  private extractTotal(lines: string[]): number {
    const candidates: number[] = []

    for (const line of lines) {
      const lower = line.toLowerCase()
      if (!TOTAL_KEYWORDS.some(keyword => lower.includes(keyword))) continue

      const rpMatch = line.match(/rp\.?\s*([\d.,]+)/i)
      if (rpMatch?.[1]) {
        const parsed = parseInt(rpMatch[1].replace(/[.,]/g, ''), 10)
        if (parsed > 100 && parsed < 100_000_000) candidates.push(parsed)
      }

      const amountMatch = line.match(/([\d.,]{4,})/)
      if (amountMatch?.[1]) {
        const raw = amountMatch[1]
        if (raw.includes('.') || /^\d{5,}$/.test(raw)) {
          const parsed = parseInt(raw.replace(/[.,]/g, ''), 10)
          if (parsed > 100 && parsed < 100_000_000) candidates.push(parsed)
        }
      }
    }

    if (candidates.length > 0) {
      return Math.max(...candidates)
    }

    let fallback = 0
    for (const line of lines) {
      const rpMatch = line.match(/rp\.?\s*([\d.,]+)/i)
      if (rpMatch?.[1]) {
        const parsed = parseInt(rpMatch[1].replace(/[.,]/g, ''), 10)
        if (parsed > 10_000 && parsed < 100_000_000) {
          fallback = Math.max(fallback, parsed)
        }
      }
    }
    return fallback
  }

  private extractDate(lines: string[], referenceDate: Date): string {
    for (const line of lines) {
      const dmy = line.match(/(\d{2})[/.-](\d{2})[/.-](\d{4})/)
      if (dmy) {
        const [, day, month, year] = dmy
        if (this.isValidDateParts(day!, month!, year!)) {
          return `${year}-${month}-${day}`
        }
      }

      const ymd = line.match(/(\d{4})[/.-](\d{2})[/.-](\d{2})/)
      if (ymd) {
        const [, year, month, day] = ymd
        if (this.isValidDateParts(day!, month!, year!)) {
          return `${year}-${month}-${day}`
        }
      }

      const named = line.match(/(\d{1,2})\s+(jan|feb|mar|apr|mei|may|jun|jul|agu|aug|sep|okt|oct|nov|des|dec)[a-z]*\s+(\d{4})/i)
      if (named) {
        const day = named[1]!.padStart(2, '0')
        const month = MONTH_MAP[named[2]!.toLowerCase()]
        const year = named[3]!
        if (month && this.isValidDateParts(day, month, year)) {
          return `${year}-${month}-${day}`
        }
      }
    }

    return referenceDate.toISOString().split('T')[0] || ''
  }

  private isValidDateParts(day: string, month: string, year: string): boolean {
    const d = parseInt(day, 10)
    const m = parseInt(month, 10)
    const y = parseInt(year, 10)
    return d >= 1 && d <= 31 && m >= 1 && m <= 12 && y >= 2000 && y <= 2100
  }

  private inferCategory(merchant: string): string {
    const lower = merchant.toLowerCase()
    if (/supermarket|superindo|indomaret|alfamart|alfamidi|giant|carrefour|lotte|hypermart|fresh|mart/.test(lower)) {
      return 'groceries'
    }
    if (/mcd|kfc|burger|starbucks|coffee|cafe|resto|warung|food|rm\./.test(lower)) {
      return 'food'
    }
    if (/grab|gojek|taxi|uber|bluebird|transport|bensin|shell|pertamina|spbu|parkir/.test(lower)) {
      return 'transport'
    }
    if (/pharmacy|kimia farma|k24|apotek|health|clinic|hospital|rs\.|klinik/.test(lower)) {
      return 'health'
    }
    if (/pln|pdam|token|listrik|air|internet|wifi|telkomsel|indihome|pulsa|data|tagihan/.test(lower)) {
      return 'bills'
    }
    if (/shopee|tokopedia|lazada|bukalapak|blibli|jd|online|shop/.test(lower)) {
      return 'shopping'
    }
    return 'other'
  }
}
