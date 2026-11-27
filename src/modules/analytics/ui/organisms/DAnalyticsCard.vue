<template>
  <div class="surface-tray space-y-5">
    <div class="flex items-center justify-between gap-3 pb-3 border-b border-rule">
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 bg-pill border border-rule/80 text-accent rounded-xl flex items-center justify-center">
          <DIcon name="pie" :size="20" />
        </div>
        <h3 class="text-lg font-bold text-ink">{{ title }}</h3>
      </div>
      <slot name="actions" />
    </div>

    <!-- Summary Stats -->
    <div v-if="summary" class="grid grid-cols-1 sm:grid-cols-3 gap-3">
      <div class="surface-pill p-4">
        <div class="flex items-center gap-2 mb-2">
          <div class="w-7 h-7 bg-income/15 text-income rounded-lg flex items-center justify-center">
            <DIcon name="arrow-up" :size="16" />
          </div>
          <p class="text-xs font-medium text-muted">
            {{ locale === 'id' ? 'Total Pemasukan' : 'Total Income' }}
          </p>
        </div>
        <p class="text-xl font-mono font-bold text-income tabular-nums">
          Rp {{ formatAmount(summary.totalIncome) }}
        </p>
      </div>

      <div class="surface-pill p-4">
        <div class="flex items-center gap-2 mb-2">
          <div class="w-7 h-7 bg-expense/15 text-expense rounded-lg flex items-center justify-center">
            <DIcon name="arrow-down" :size="16" />
          </div>
          <p class="text-xs font-medium text-muted">
            {{ locale === 'id' ? 'Total Pengeluaran' : 'Total Expense' }}
          </p>
        </div>
        <p class="text-xl font-mono font-bold text-expense tabular-nums">
          Rp {{ formatAmount(summary.totalExpense) }}
        </p>
      </div>

      <div class="surface-pill p-4">
        <div class="flex items-center gap-2 mb-2">
          <div class="w-7 h-7 bg-accent/15 text-accent rounded-lg flex items-center justify-center">
            <DIcon name="wallet" :size="16" />
          </div>
          <p class="text-xs font-medium text-muted">
            {{ locale === 'id' ? 'Saldo Bersih' : 'Balance' }}
          </p>
        </div>
        <p
          class="text-xl font-mono font-bold tabular-nums"
          :class="summary.balance >= 0 ? 'text-accent' : 'text-expense'"
        >
          Rp {{ formatAmount(summary.balance) }}
        </p>
      </div>
    </div>

    <!-- Top Categories -->
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <!-- Top Expense -->
      <div class="surface-pill p-4">
        <div class="flex items-center gap-2 mb-3">
          <div class="w-6 h-6 bg-expense/15 text-expense rounded-lg flex items-center justify-center">
            <DIcon name="arrow-down" :size="12" />
          </div>
          <p class="text-[11px] font-bold text-muted uppercase tracking-wider">
            {{ locale === 'id' ? 'Pengeluaran Tertinggi' : 'Highest Expense' }}
          </p>
        </div>

        <div v-if="summary && summary.topExpenseCategory" class="flex items-center gap-3">
          <div
            class="w-12 h-12 rounded-xl flex items-center justify-center text-2xl bg-tray shrink-0"
            :style="{ backgroundColor: summary.topExpenseCategory.categoryColor + '20' }"
          >
            {{ summary.topExpenseCategory.categoryIcon }}
          </div>
          <div class="flex-1 min-w-0">
            <p class="font-bold text-sm text-ink truncate">
              {{ summary.topExpenseCategory.categoryName }}
            </p>
            <p class="text-sm font-mono font-semibold text-ink tabular-nums mt-0.5">
              Rp {{ formatAmount(summary.topExpenseCategory.totalAmount) }}
            </p>
            <p class="text-xs font-mono text-muted tabular-nums">
              {{ summary.topExpenseCategory.percentage }}% {{ locale === 'id' ? 'dari total' : 'of total' }}
            </p>
          </div>
        </div>

        <div v-else class="flex items-center gap-3">
          <div class="w-12 h-12 rounded-xl flex items-center justify-center bg-tray text-muted shrink-0">
            <DIcon name="minus" :size="20" />
          </div>
          <div class="flex-1">
            <p class="text-sm font-medium text-muted">{{ t.common.noData }}</p>
            <p class="text-xs font-mono text-muted tabular-nums">Rp 0 · 0%</p>
          </div>
        </div>
      </div>

      <!-- Top Income -->
      <div class="surface-pill p-4">
        <div class="flex items-center gap-2 mb-3">
          <div class="w-6 h-6 bg-income/15 text-income rounded-lg flex items-center justify-center">
            <DIcon name="arrow-up" :size="12" />
          </div>
          <p class="text-[11px] font-bold text-muted uppercase tracking-wider">
            {{ locale === 'id' ? 'Pemasukan Tertinggi' : 'Highest Income' }}
          </p>
        </div>

        <div v-if="summary && summary.topIncomeCategory" class="flex items-center gap-3">
          <div
            class="w-12 h-12 rounded-xl flex items-center justify-center text-2xl bg-tray shrink-0"
            :style="{ backgroundColor: summary.topIncomeCategory.categoryColor + '20' }"
          >
            {{ summary.topIncomeCategory.categoryIcon }}
          </div>
          <div class="flex-1 min-w-0">
            <p class="font-bold text-sm text-ink truncate">
              {{ summary.topIncomeCategory.categoryName }}
            </p>
            <p class="text-sm font-mono font-semibold text-ink tabular-nums mt-0.5">
              Rp {{ formatAmount(summary.topIncomeCategory.totalAmount) }}
            </p>
            <p class="text-xs font-mono text-muted tabular-nums">
              {{ summary.topIncomeCategory.percentage }}% {{ locale === 'id' ? 'dari total' : 'of total' }}
            </p>
          </div>
        </div>

        <div v-else class="flex items-center gap-3">
          <div class="w-12 h-12 rounded-xl flex items-center justify-center bg-tray text-muted shrink-0">
            <DIcon name="minus" :size="20" />
          </div>
          <div class="flex-1">
            <p class="text-sm font-medium text-muted">{{ t.common.noData }}</p>
            <p class="text-xs font-mono text-muted tabular-nums">Rp 0 · 0%</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Charts Section -->
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <!-- Expense Chart -->
      <div class="surface-pill p-5">
        <h4 class="text-sm font-bold text-ink mb-4 flex items-center gap-2">
          <span class="w-2 h-2 rounded-full bg-expense"></span>
          {{ locale === 'id' ? 'Pengeluaran per Kategori' : 'Expenses by Category' }}
        </h4>

        <div v-if="summary && summary.expenseByCategory.length > 0">
          <DCategoryChart
            :categories="summary.expenseByCategory"
            :title="locale === 'id' ? 'Pengeluaran' : 'Expenses'"
            :size="chartSize"
          />
        </div>

        <div v-else class="flex flex-col items-center justify-center py-8">
          <div class="relative w-36 h-36 mb-3">
            <svg class="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="40"
                fill="none"
                stroke="currentColor"
                stroke-width="12"
                class="text-tray"
              />
              <circle
                cx="50"
                cy="50"
                r="40"
                fill="none"
                stroke="currentColor"
                stroke-width="12"
                stroke-dasharray="60 40"
                class="text-expense/30"
              />
            </svg>
            <div class="absolute inset-0 flex items-center justify-center">
              <p class="text-lg font-mono font-bold text-muted tabular-nums">Rp 0</p>
            </div>
          </div>
          <p class="text-xs text-muted text-center">
            {{ locale === 'id' ? 'Belum ada data pengeluaran' : 'No expense data yet' }}
          </p>
        </div>
      </div>

      <!-- Income Chart -->
      <div class="surface-pill p-5">
        <h4 class="text-sm font-bold text-ink mb-4 flex items-center gap-2">
          <span class="w-2 h-2 rounded-full bg-income"></span>
          {{ locale === 'id' ? 'Pemasukan per Kategori' : 'Income by Category' }}
        </h4>

        <div v-if="summary && summary.incomeByCategory.length > 0">
          <DCategoryChart
            :categories="summary.incomeByCategory"
            :title="locale === 'id' ? 'Pemasukan' : 'Income'"
            :size="chartSize"
          />
        </div>

        <div v-else class="flex flex-col items-center justify-center py-8">
          <div class="relative w-36 h-36 mb-3">
            <svg class="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="40"
                fill="none"
                stroke="currentColor"
                stroke-width="12"
                class="text-tray"
              />
              <circle
                cx="50"
                cy="50"
                r="40"
                fill="none"
                stroke="currentColor"
                stroke-width="12"
                stroke-dasharray="60 40"
                class="text-income/30"
              />
            </svg>
            <div class="absolute inset-0 flex items-center justify-center">
              <p class="text-lg font-mono font-bold text-muted tabular-nums">Rp 0</p>
            </div>
          </div>
          <p class="text-xs text-muted text-center">
            {{ locale === 'id' ? 'Belum ada data pemasukan' : 'No income data yet' }}
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { AnalyticsSummary } from '~modules/analytics/domain/entities/CategoryAnalytics'
import DIcon from '~modules/transactions/ui/atoms/DIcon.vue'
import DCategoryChart from '../molecules/DCategoryChart.vue'
import { useLocale } from '~shared/composables/useLocale'

interface Props {
  summary: AnalyticsSummary | null
  title?: string
  chartSize?: number
}

withDefaults(defineProps<Props>(), {
  title: 'Financial Analysis',
  chartSize: 200,
})

const { locale, t } = useLocale()

const formatAmount = (amount: number): string => {
  return Math.abs(amount).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}
</script>
