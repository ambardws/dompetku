import { describe, it, expect, vi, beforeEach } from 'vitest'
import { CategoryCatalog } from './CategoryCatalog'
import type { CategoryRepository } from '../domain/repositories/CategoryRepository'
import type { Category } from '../domain/entities/Category'

const sampleCategories: Category[] = [
  {
    id: 'cat-1',
    userId: 'user-1',
    name: 'Food & Dining',
    icon: '🍔',
    color: '#FF5733',
    type: 'expense',
    isDefault: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: 'cat-2',
    userId: 'user-1',
    name: 'Salary',
    icon: '💰',
    color: '#4CAF50',
    type: 'income',
    isDefault: true,
    createdAt: new Date(),
    updatedAt: new Date()
  }
]

function createMockRepo(): CategoryRepository {
  return {
    add: vi.fn(async (input) => ({
      id: 'cat-new',
      ...input,
      isDefault: input.isDefault ?? false,
      createdAt: new Date(),
      updatedAt: new Date()
    })),
    getByUserId: vi.fn().mockResolvedValue(sampleCategories),
    getByUserIdAndType: vi.fn(async (_uid, type) => sampleCategories.filter(c => c.type === type)),
    getById: vi.fn().mockResolvedValue(sampleCategories[0]!),
    update: vi.fn(async (id, input) => ({
      ...sampleCategories[0]!,
      id,
      ...input,
      updatedAt: new Date()
    })),
    delete: vi.fn().mockResolvedValue(undefined),
    initializeDefaultCategories: vi.fn().mockResolvedValue(sampleCategories)
  }
}

describe('CategoryCatalog', () => {
  let repo: CategoryRepository
  let catalog: CategoryCatalog

  beforeEach(() => {
    repo = createMockRepo()
    catalog = new CategoryCatalog(repo)
  })

  it('loads categories and auto-seeds defaults when user has none', async () => {
    await expect(catalog.ensureLoaded('')).rejects.toThrow('User ID is required')

    const existing = await catalog.ensureLoaded('user-1')
    expect(existing).toHaveLength(2)
    expect(repo.initializeDefaultCategories).not.toHaveBeenCalled()

    vi.mocked(repo.getByUserId).mockResolvedValueOnce([])
    const seeded = await catalog.ensureLoaded('user-new')
    expect(seeded).toHaveLength(2)
    expect(repo.initializeDefaultCategories).toHaveBeenCalledWith('user-new')
  })

  it('filters by type and falls back to seeding if typed query is empty', async () => {
    const expenses = await catalog.ensureLoaded('user-1', 'expense')
    expect(expenses).toHaveLength(1)
    expect(expenses[0]!.name).toBe('Food & Dining')

    vi.mocked(repo.getByUserIdAndType).mockResolvedValueOnce([])
    vi.mocked(repo.getByUserId).mockResolvedValueOnce([])
    const seededIncome = await catalog.ensureLoaded('user-new', 'income')
    expect(seededIncome).toHaveLength(1)
    expect(seededIncome[0]!.type).toBe('income')
  })

  it('validates and trims category creation including hex color checks', async () => {
    await expect(
      catalog.add({ userId: '', name: 'Coffee', icon: '☕', color: '#333', type: 'expense' })
    ).rejects.toThrow('User ID is required')
    await expect(
      catalog.add({ userId: 'u1', name: '  ', icon: '☕', color: '#333', type: 'expense' })
    ).rejects.toThrow('Category name is required')
    await expect(
      catalog.add({ userId: 'u1', name: 'Coffee', icon: '', color: '#333', type: 'expense' })
    ).rejects.toThrow('Category icon is required')
    await expect(
      catalog.add({ userId: 'u1', name: 'Coffee', icon: '☕', color: 'not-hex', type: 'expense' })
    ).rejects.toThrow('Invalid color format')

    const created = await catalog.add({
      userId: 'u1',
      name: '  Coffee  ',
      icon: '☕',
      color: '#0C5742',
      type: 'expense'
    })
    expect(created.name).toBe('Coffee')
    expect(created.isDefault).toBe(false)
  })

  it('validates partial updates and deletion', async () => {
    await expect(catalog.update('', { name: 'X' })).rejects.toThrow('Category ID is required')
    await expect(catalog.update('cat-1', {})).rejects.toThrow('At least one field must be provided')
    await expect(catalog.update('cat-1', { name: '   ' })).rejects.toThrow('Category name cannot be empty')
    await expect(catalog.update('cat-1', { color: 'blue' })).rejects.toThrow('Invalid color format')

    const updated = await catalog.update('cat-1', { name: '  Meals  ', color: '#059669' })
    expect(updated.name).toBe('Meals')

    await expect(catalog.delete('')).rejects.toThrow('Category ID is required')
    await catalog.delete('cat-1')
    expect(repo.delete).toHaveBeenCalledWith('cat-1')
  })
})
