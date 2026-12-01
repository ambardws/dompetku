import { describe, it, expect } from 'vitest'
import { resolveCategoryForReceipt } from './categoryMatcher'
import type { Category } from '../../../categories/domain/entities/Category'

const seededExpenseCategories: Category[] = [
  'Food & Dining',
  'Transportation',
  'Shopping',
  'Entertainment',
  'Healthcare',
  'Bills & Utilities',
  'Education',
  'Others'
].map((name, idx) => ({
  id: `cat-${idx + 1}`,
  userId: 'user-1',
  name,
  icon: '📦',
  color: '#0C5742',
  type: 'expense',
  isDefault: true,
  createdAt: new Date(),
  updatedAt: new Date()
}))

describe('resolveCategoryForReceipt', () => {
  it('resolves all 8 receipt scanner slugs against default seeded categories', () => {
    expect(resolveCategoryForReceipt('food', seededExpenseCategories)?.name).toBe('Food & Dining')
    expect(resolveCategoryForReceipt('groceries', seededExpenseCategories)?.name).toBe('Food & Dining')
    expect(resolveCategoryForReceipt('transport', seededExpenseCategories)?.name).toBe('Transportation')
    expect(resolveCategoryForReceipt('shopping', seededExpenseCategories)?.name).toBe('Shopping')
    expect(resolveCategoryForReceipt('entertainment', seededExpenseCategories)?.name).toBe('Entertainment')
    expect(resolveCategoryForReceipt('health', seededExpenseCategories)?.name).toBe('Healthcare')
    expect(resolveCategoryForReceipt('bills', seededExpenseCategories)?.name).toBe('Bills & Utilities')
    expect(resolveCategoryForReceipt('other', seededExpenseCategories)?.name).toBe('Others')
  })

  it('matches exact names and falls back to Others for unknown slugs', () => {
    expect(resolveCategoryForReceipt('Education', seededExpenseCategories)?.name).toBe('Education')
    expect(resolveCategoryForReceipt('unrecognized-slug', seededExpenseCategories)?.name).toBe('Others')
  })
})
