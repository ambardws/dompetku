/**
 * ManageBillRemindersUseCase
 * Deep Bill Reminders lifecycle module: owns list, create, validated update,
 * toggleActive, and delete behind one narrow domain interface.
 */
import type { BillReminderRepository } from '../../domain/repositories/BillReminderRepository'
import type {
  BillReminder,
  CreateBillReminderInput,
  ReminderFrequency
} from '../../domain/entities/BillReminder'
import { CreateBillReminderUseCase } from './CreateBillReminderUseCase'

const VALID_FREQUENCIES: readonly ReminderFrequency[] = ['monthly', 'yearly', 'weekly', 'custom']

export interface UpdateBillReminderPayload {
  title?: string
  amount?: number
  categoryId?: string
  frequency?: ReminderFrequency
  nextDueDate?: Date
  reminderDays?: number
  isActive?: boolean
  notes?: string
}

export class ManageBillRemindersUseCase {
  private readonly creator: CreateBillReminderUseCase

  constructor(private readonly repository: BillReminderRepository) {
    this.creator = new CreateBillReminderUseCase(repository)
  }

  async list(userId: string): Promise<BillReminder[]> {
    if (!userId || userId.trim() === '') {
      throw new Error('User ID is required')
    }
    return await this.repository.getByUserId(userId)
  }

  async create(input: CreateBillReminderInput): Promise<BillReminder> {
    return await this.creator.execute(input)
  }

  async update(id: string, updates: UpdateBillReminderPayload): Promise<void> {
    if (!id || id.trim() === '') {
      throw new Error('Reminder ID is required')
    }

    if (updates.title !== undefined && updates.title.trim() === '') {
      throw new Error('Title is required')
    }

    if (updates.amount !== undefined && updates.amount <= 0) {
      throw new Error('Amount must be greater than 0')
    }

    if (updates.frequency !== undefined && !VALID_FREQUENCIES.includes(updates.frequency)) {
      throw new Error('Invalid frequency')
    }

    if (updates.reminderDays !== undefined && updates.reminderDays < 0) {
      throw new Error('Reminder days cannot be negative')
    }

    await this.repository.update(id, {
      ...updates,
      title: updates.title !== undefined ? updates.title.trim() : undefined,
      updatedAt: new Date()
    })
  }

  async toggleActive(id: string, isActive: boolean): Promise<void> {
    await this.update(id, { isActive })
  }

  async delete(id: string): Promise<void> {
    if (!id || id.trim() === '') {
      throw new Error('Reminder ID is required')
    }
    await this.repository.delete(id)
  }
}
