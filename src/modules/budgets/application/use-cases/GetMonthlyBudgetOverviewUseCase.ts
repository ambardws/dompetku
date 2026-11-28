/**
 * GetMonthlyBudgetOverviewUseCase
 * Deep Budget Overview Module: loads budgets, categories, and monthly transactions
 * in 3 parallel queries (eliminating N+1 per-budget queries) and computes per-category
 * statuses plus overall monthly totals in-process.
 */
import type { BudgetRepository } from '../../domain/repositories/BudgetRepository'
import type { Budget, BudgetStatus } from '../../domain/entities/Budget'
import type { TransactionRepository } from '../../../transactions/domain/repositories/TransactionRepository'
import type { CategoryRepository } from '../../../categories/domain/repositories/CategoryRepository'
import type { Category } from '../../../categories/domain/entities/Category'

export interface BudgetOverviewItem {
  budget: Budget
  category: Category
  budgetStatus: BudgetStatus
}

export interface MonthlyBudgetOverview {
  items: BudgetOverviewItem[]
  categories: Category[]
  totalBudget: number
  totalSpent: number
  totalRemaining: number
  overallPercentage: number
}

export interface GetMonthlyBudgetOverviewInput {
  userId: string
  referenceDate: Date
  limit?: number
}

export class GetMonthlyBudgetOverviewUseCase {
  constructor(
    private budgetRepository: BudgetRepository,
    private transactionRepository: TransactionRepository,
    private categoryRepository: CategoryRepository
  ) {}

  async execute(input: GetMonthlyBudgetOverviewInput): Promise<MonthlyBudgetOverview> {
    if (!input.userId || input.userId.trim() === '') {
      throw new Error('User ID is required')
    }

    const year = input.referenceDate.getFullYear()
    const month = input.referenceDate.getMonth()
    const startDate = new Date(year, month, 1, 0, 0, 0, 0)
    const endDate = new Date(year, month + 1, 0, 23, 59, 59, 999)

    // Constant O(1) — 3 parallel repository reads regardless of budget count
    const [budgets, categories, periodTransactions] = await Promise.all([
      this.budgetRepository.getByUserId(input.userId),
      this.categoryRepository.getByUserId(input.userId),
      this.transactionRepository.getByPeriod(input.userId, startDate, endDate)
    ])

    const expenses = periodTransactions.filter(tx => tx.type === 'expense')
    const categoryMap = new Map(categories.map(c => [c.id, c]))

    const allItems: BudgetOverviewItem[] = []

    for (const budget of budgets) {
      const category = categoryMap.get(budget.categoryId)
      if (!category) continue

      const catNameLower = category.name.toLowerCase()
      const spent = expenses
        .filter(tx =>
          (tx.categoryId && tx.categoryId === budget.categoryId) ||
          tx.category.toLowerCase() === catNameLower
        )
        .reduce((sum, tx) => sum + tx.amount, 0)

      const remaining = budget.amount - spent
      const percentage = budget.amount > 0 ? Math.round((spent / budget.amount) * 100) : 0
      const status: BudgetStatus['status'] =
        percentage >= 100 ? 'exceeded' : percentage >= 80 ? 'warning' : 'safe'

      allItems.push({
        budget,
        category,
        budgetStatus: { budget, spent, remaining, percentage, status }
      })
    }

    const totalBudget = allItems.reduce((sum, item) => sum + item.budget.amount, 0)
    const totalSpent = allItems.reduce((sum, item) => sum + item.budgetStatus.spent, 0)
    const totalRemaining = totalBudget - totalSpent
    const overallPercentage = totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0

    return {
      items: input.limit ? allItems.slice(0, input.limit) : allItems,
      categories,
      totalBudget,
      totalSpent,
      totalRemaining,
      overallPercentage
    }
  }
}
