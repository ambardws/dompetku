/**
 * ManageRecurringTransactionsUseCase
 * Deep Recurring Transactions lifecycle module: owns list, create, validated update,
 * toggleActive, and delete behind one narrow domain interface.
 */
import type { RecurringTransactionRepository } from '../../domain/repositories/RecurringTransactionRepository'
import type {
  CreateRecurringTransactionInput,
  RecurringFrequency,
  RecurringTransaction
} from '../../domain/entities/RecurringTransaction'
import { CreateRecurringTransactionUseCase } from './CreateRecurringTransactionUseCase'

const VALID_FREQUENCIES: readonly RecurringFrequency[] = ['daily', 'weekly', 'monthly']

export interface UpdateRecurringTransactionPayload {
  type?: 'income' | 'expense'
  amount?: number
  category?: string
  categoryId?: string
  note?: string
  frequency?: RecurringFrequency
  startDate?: Date
  nextDate?: Date
  isActive?: boolean
}

export class ManageRecurringTransactionsUseCase {
  private readonly creator: CreateRecurringTransactionUseCase

  constructor(private readonly repository: RecurringTransactionRepository) {
    this.creator = new CreateRecurringTransactionUseCase(repository)
  }

  async list(userId: string): Promise<RecurringTransaction[]> {
    if (!userId || userId.trim() === '') {
      throw new Error('User ID is required')
    }
    return await this.repository.getByUserId(userId)
  }

  async create(input: CreateRecurringTransactionInput): Promise<RecurringTransaction> {
    return await this.creator.execute(input)
  }

  async update(id: string, updates: UpdateRecurringTransactionPayload): Promise<void> {
    if (!id || id.trim() === '') {
      throw new Error('Recurring transaction ID is required')
    }

    if (updates.type !== undefined && updates.type !== 'income' && updates.type !== 'expense') {
      throw new Error('Invalid transaction type')
    }

    if (updates.amount !== undefined && updates.amount <= 0) {
      throw new Error('Amount must be greater than 0')
    }

    if (updates.category !== undefined && updates.category.trim() === '') {
      throw new Error('Category is required')
    }

    if (updates.frequency !== undefined && !VALID_FREQUENCIES.includes(updates.frequency)) {
      throw new Error('Invalid frequency')
    }

    await this.repository.update(id, {
      ...updates,
      updatedAt: new Date()
    })
  }

  async toggleActive(id: string, isActive: boolean): Promise<void> {
    await this.update(id, { isActive })
  }

  async delete(id: string): Promise<void> {
    if (!id || id.trim() === '') {
      throw new Error('Recurring transaction ID is required')
    }
    await this.repository.delete(id)
  }
}
