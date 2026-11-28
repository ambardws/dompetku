/**
 * Unified Repository Registry Seam
 * Single adapter factory returning cached, consistently typed repository instances
 * across all 8 application domains (auth, transactions, budgets, categories,
 * reminders, recurring, insights, bot).
 */
import { useSupabaseClient } from '#imports'
import { SupabaseAuthRepository } from '~modules/auth/infrastructure/repositories/SupabaseAuthRepository'
import type { AuthRepository } from '~modules/auth/domain/repositories/AuthRepository'
import { SupabaseTransactionRepository } from '~modules/transactions/infrastructure'
import type { TransactionRepository } from '~modules/transactions/domain/repositories/TransactionRepository'
import { SupabaseBudgetRepository } from '~modules/budgets/infrastructure/SupabaseBudgetRepository'
import type { BudgetRepository } from '~modules/budgets/domain/repositories/BudgetRepository'
import { SupabaseCategoryRepository } from '~modules/categories/infrastructure/repositories/SupabaseCategoryRepository'
import type { CategoryRepository } from '~modules/categories/domain/repositories/CategoryRepository'
import { SupabaseBillReminderRepository } from '~modules/reminders/infrastructure/SupabaseBillReminderRepository'
import type { BillReminderRepository } from '~modules/reminders/domain/repositories/BillReminderRepository'
import { SupabaseRecurringTransactionRepository } from '~modules/recurring/infrastructure/SupabaseRecurringTransactionRepository'
import type { RecurringTransactionRepository } from '~modules/recurring/domain/repositories/RecurringTransactionRepository'
import { TransactionInsightRepository } from '~modules/insights/infrastructure/TransactionInsightRepository'
import { SupabaseBotUserRepository } from '~modules/bot/infrastructure/SupabaseBotUserRepository'
import type { BotUserRepository } from '~modules/bot/domain/repositories/BotUserRepository'

export interface RepositoryRegistry {
  auth: AuthRepository
  transactions: TransactionRepository
  budgets: BudgetRepository
  categories: CategoryRepository
  reminders: BillReminderRepository
  recurring: RecurringTransactionRepository
  insights: TransactionInsightRepository
  bot: BotUserRepository
}

let cachedRegistry: RepositoryRegistry | null = null

export function useRepositories(): RepositoryRegistry {
  if (!cachedRegistry) {
    const supabase = useSupabaseClient()
    cachedRegistry = {
      auth: new SupabaseAuthRepository(supabase),
      transactions: new SupabaseTransactionRepository(supabase),
      budgets: new SupabaseBudgetRepository(supabase),
      categories: new SupabaseCategoryRepository(supabase),
      reminders: new SupabaseBillReminderRepository(supabase),
      recurring: new SupabaseRecurringTransactionRepository(supabase),
      insights: new TransactionInsightRepository(supabase),
      bot: new SupabaseBotUserRepository(supabase)
    }
  }
  return cachedRegistry
}
