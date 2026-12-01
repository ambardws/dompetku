/**
 * Deep Category Catalog Domain Module
 * Consolidates category reads (with automatic default seeding on first access),
 * validated creation, partial updates, and deletion behind one narrow interface.
 */
import type { CategoryRepository } from '../domain/repositories/CategoryRepository'
import type { Category, CreateCategoryInput, UpdateCategoryInput } from '../domain/entities/Category'

const HEX_COLOR_REGEX = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/

export class CategoryCatalog {
  constructor(private readonly repository: CategoryRepository) {}

  /**
   * Loads all categories for a user. Automatically initializes default categories
   * when a new user has none, ensuring every form and filter sees a populated list.
   */
  async ensureLoaded(userId: string, type?: 'income' | 'expense'): Promise<Category[]> {
    if (!userId || userId.trim() === '') {
      throw new Error('User ID is required')
    }

    if (type) {
      const typed = await this.repository.getByUserIdAndType(userId, type)
      if (typed.length > 0) return typed
    }

    let categories = await this.repository.getByUserId(userId)
    if (categories.length === 0) {
      categories = await this.repository.initializeDefaultCategories(userId)
    }

    return type ? categories.filter(c => c.type === type) : categories
  }

  async add(input: CreateCategoryInput): Promise<Category> {
    if (!input.userId || input.userId.trim() === '') {
      throw new Error('User ID is required')
    }
    if (!input.name || input.name.trim() === '') {
      throw new Error('Category name is required')
    }
    if (!input.icon || input.icon.trim() === '') {
      throw new Error('Category icon is required')
    }
    if (!input.color || input.color.trim() === '') {
      throw new Error('Category color is required')
    }
    if (!HEX_COLOR_REGEX.test(input.color)) {
      throw new Error('Invalid color format. Use hex format like #FF5733 or #F00')
    }

    return await this.repository.add({
      ...input,
      name: input.name.trim(),
      isDefault: input.isDefault ?? false
    })
  }

  async update(id: string, input: UpdateCategoryInput): Promise<Category> {
    if (!id || id.trim() === '') {
      throw new Error('Category ID is required')
    }

    const hasName = input.name !== undefined
    const hasIcon = input.icon !== undefined
    const hasColor = input.color !== undefined

    if (!hasName && !hasIcon && !hasColor) {
      throw new Error('At least one field must be provided for update')
    }
    if (hasName && (!input.name || input.name.trim() === '')) {
      throw new Error('Category name cannot be empty')
    }
    if (hasIcon && (!input.icon || input.icon.trim() === '')) {
      throw new Error('Category icon cannot be empty')
    }
    if (hasColor && !HEX_COLOR_REGEX.test(input.color!)) {
      throw new Error('Invalid color format. Use hex format like #FF5733 or #F00')
    }

    const normalized: UpdateCategoryInput = {}
    if (hasName) normalized.name = input.name!.trim()
    if (hasIcon) normalized.icon = input.icon
    if (hasColor) normalized.color = input.color

    return await this.repository.update(id, normalized)
  }

  async delete(id: string): Promise<void> {
    if (!id || id.trim() === '') {
      throw new Error('Category ID is required')
    }
    await this.repository.delete(id)
  }
}
