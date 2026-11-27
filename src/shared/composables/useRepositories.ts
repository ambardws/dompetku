/**
 * Unified Repository Registry Seam
 * Single adapter factory returning cached, consistently typed repository instances.
 * Eliminates conflicting `{ repository }` vs direct return shapes across 7 shallow modules.
 */
import { useSupabaseClient } from '#imports'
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
