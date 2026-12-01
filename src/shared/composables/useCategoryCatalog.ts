/**
 * Deep Shared Category Catalog Composable
 * Request-isolated Nuxt useState cache with automatic default seeding and write-through sync
 * across Categories page, Transactions filter, Transaction form, and Recurring form.
 */
import { computed } from 'vue'
import { useState } from '#imports'
import type { Category, CreateCategoryInput, UpdateCategoryInput } from '~modules/categories/domain/entities/Category'
import { CategoryCatalog } from '~modules/categories/application/CategoryCatalog'
import { useRepositories } from './useRepositories'

let inflightLoad: Promise<Category[]> | null = null
let inflightUserId: string | null = null

export function useCategoryCatalog() {
  const categories = useState<Category[]>('category-catalog-items', () => [])
  const isLoading = useState<boolean>('category-catalog-loading', () => false)
  const loadedUserId = useState<string | null>('category-catalog-user', () => null)

  const getCatalog = () => new CategoryCatalog(useRepositories().categories)

  const expenseCategories = computed(() => categories.value.filter(c => c.type === 'expense'))
  const incomeCategories = computed(() => categories.value.filter(c => c.type === 'income'))

  const load = async (userId: string, options?: { force?: boolean }): Promise<Category[]> => {
    if (!userId) return categories.value

    if (!options?.force && loadedUserId.value === userId && categories.value.length > 0) {
      return categories.value
    }

    if (import.meta.client && inflightLoad && inflightUserId === userId) {
      return inflightLoad
    }

    isLoading.value = true
    loadedUserId.value = userId
    inflightUserId = userId

    const task = getCatalog()
      .ensureLoaded(userId)
      .then((list) => {
        categories.value = list
        return list
      })
      .finally(() => {
        isLoading.value = false
        if (inflightLoad === task) {
          inflightLoad = null
          inflightUserId = null
        }
      })

    if (import.meta.client) {
      inflightLoad = task
    }
    return task
  }

  const add = async (input: CreateCategoryInput): Promise<Category> => {
    const created = await getCatalog().add(input)
    categories.value = [...categories.value, created]
    return created
  }

  const update = async (id: string, input: UpdateCategoryInput): Promise<Category> => {
    const updated = await getCatalog().update(id, input)
    const idx = categories.value.findIndex(c => c.id === updated.id)
    if (idx !== -1) {
      const next = [...categories.value]
      next[idx] = updated
      categories.value = next
    }
    return updated
  }

  const remove = async (id: string): Promise<void> => {
    await getCatalog().delete(id)
    categories.value = categories.value.filter(c => c.id !== id)
  }

  const reset = () => {
    categories.value = []
    loadedUserId.value = null
    inflightLoad = null
    inflightUserId = null
  }

  return {
    categories,
    expenseCategories,
    incomeCategories,
    isLoading,
    load,
    add,
    update,
    remove,
    reset
  }
}
