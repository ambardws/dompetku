/**
 * Pure Receipt Category Matcher
 * Maps receipt-scanner slugs (food, groceries, transport, shopping,
 * entertainment, health, bills, other) or arbitrary labels onto user categories.
 */
import type { Category } from '../../../categories/domain/entities/Category'

const SLUG_KEYWORDS: Record<string, readonly string[]> = {
  food: ['food', 'dining', 'makan', 'minum', 'kuliner', 'restoran', 'cafe'],
  groceries: ['grocer', 'food', 'belanja', 'sembako', 'mart', 'supermarket'],
  transport: ['transport', 'bensin', 'ojek', 'parkir', 'commute', 'travel'],
  shopping: ['shop', 'belanja', 'retail', 'fashion'],
  entertainment: ['entertain', 'hiburan', 'nonton', 'game', 'leisure'],
  health: ['health', 'kesehatan', 'medis', 'apotek', 'dokter', 'clinic'],
  bills: ['bill', 'utilit', 'tagihan', 'listrik', 'internet', 'air', 'pulsa'],
  other: ['other', 'lain']
}

export function resolveCategoryForReceipt(
  rawCategory: string | undefined | null,
  categories: readonly Category[],
  type: 'income' | 'expense' = 'expense'
): Category | null {
  if (!rawCategory) return null
  const needle = rawCategory.trim().toLowerCase()
  if (!needle) return null

  const pool = categories.filter(c => c.type === type)
  if (pool.length === 0) return null

  // 1. Exact case-insensitive match
  const exact = pool.find(c => c.name.toLowerCase() === needle)
  if (exact) return exact

  // 2. Slug keyword / prefix match (bridges 'food' -> 'Food & Dining', 'bills' -> 'Bills & Utilities', etc.)
  const keywords = SLUG_KEYWORDS[needle] || [needle]
  for (const kw of keywords) {
    const partial = pool.find(c => c.name.toLowerCase().includes(kw))
    if (partial) return partial
  }

  // 3. Fallback to 'Others' / 'Lainnya' if available
  return pool.find(c => /other|lain/i.test(c.name)) || null
}
