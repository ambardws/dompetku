<template>
  <div class="space-y-6 animate-fade-in">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold tracking-tight text-ink">{{ t.budgets.title }}</h1>
        <p class="text-xs text-muted mt-1">{{ t.budgets.subtitle }}</p>
      </div>
      <div class="w-full sm:w-64">
        <DDatePickerRange v-model="currentPeriod" />
      </div>
    </div>

    <!-- Overall Summary Tray -->
    <section class="surface-tray space-y-4">
      <div class="flex items-center justify-between px-1">
        <div>
          <h2 class="text-sm font-bold text-ink">{{ t.budgets.summaryTitle }}</h2>
          <p class="text-xs text-muted mt-0.5 capitalize">{{ currentMonthLabel }}</p>
        </div>
        <span
          class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold tabular-nums"
          :class="overallPercentage >= 100
            ? 'bg-expense/15 text-expense'
            : overallPercentage >= 80
              ? 'bg-warning/15 text-warning'
              : 'bg-accent/15 text-accent'"
        >
          <DIcon :name="overallPercentage >= 80 ? 'warning' : 'check'" :size="12" weight="bold" />
          <span>{{ overallPercentage }}%</span>
        </span>
      </div>

      <div v-if="isLoadingBudgets" class="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div v-for="i in 3" :key="i" class="h-20 rounded-2xl bg-pill animate-pulse" />
      </div>

      <template v-else>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div class="surface-pill p-4 flex sm:block items-center justify-between">
            <p class="text-xs text-muted">{{ t.budgets.total }}</p>
            <p class="text-base sm:text-lg font-bold text-ink tabular-nums sm:mt-1 truncate">
              {{ formatMoneyCompact(totalBudget) }}
            </p>
          </div>
          <div class="surface-pill p-4 flex sm:block items-center justify-between">
            <p class="text-xs text-muted">{{ t.budgets.spent }}</p>
            <p class="text-base sm:text-lg font-bold text-ink tabular-nums sm:mt-1 truncate">
              {{ formatMoneyCompact(totalSpent) }}
            </p>
          </div>
          <div class="surface-pill p-4 flex sm:block items-center justify-between">
            <p class="text-xs text-muted">
              {{ totalRemaining >= 0 ? t.budgets.remaining : t.budgets.over }}
            </p>
            <p
              class="text-base sm:text-lg font-bold tabular-nums sm:mt-1 truncate"
              :class="totalRemaining >= 0 ? 'text-accent' : 'text-expense'"
            >
              {{ formatMoneyCompact(Math.abs(totalRemaining)) }}
            </p>
          </div>
        </div>

        <div class="surface-pill p-4 space-y-2">
          <div class="flex items-center justify-between text-xs">
            <span class="font-medium text-ink-2">{{ t.budgets.overallProgress }}</span>
            <span class="font-bold text-ink tabular-nums">{{ overallPercentage }}%</span>
          </div>
          <div class="w-full h-2.5 rounded-full bg-rule/60 overflow-hidden">
            <div
              class="h-full rounded-full transition-all duration-500"
              :class="overallPercentage >= 100 ? 'bg-expense' : overallPercentage >= 80 ? 'bg-warning' : 'bg-accent'"
              :style="{ width: `${Math.min(overallPercentage, 100)}%` }"
            />
          </div>
          <p
            class="text-xs font-medium flex items-center gap-1.5 pt-0.5"
            :class="overallPercentage >= 100 ? 'text-expense' : overallPercentage >= 80 ? 'text-warning' : 'text-accent'"
          >
            <DIcon :name="overallPercentage >= 80 ? 'warning' : 'check-circle'" :size="16" weight="fill" />
            <span>
              {{
                overallPercentage >= 100
                  ? t.budgets.statusExceeded
                  : overallPercentage >= 80
                    ? t.budgets.statusWarning
                    : t.budgets.statusSafe
              }}
            </span>
          </p>
        </div>
      </template>
    </section>

    <!-- Asymmetric 2-Column Layout -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <!-- Left: Set/Edit Budget Form -->
      <section class="lg:col-span-5 surface-tray space-y-3">
        <h2 class="text-sm font-bold text-ink px-1">
          {{ selectedBudget ? t.budgets.editBudget : t.budgets.setNew }}
        </h2>
        <div class="surface-pill p-5">
          <DBudgetForm
            :categories="categories"
            :budget="selectedBudget"
            :loading="isSubmitting"
            @submit="handleSubmitBudget"
            @delete="handleDeleteBudget"
          />
        </div>

        <div class="surface-pill p-4 flex items-start gap-3">
          <div class="w-10 h-10 rounded-xl bg-accent/15 text-accent flex items-center justify-center shrink-0">
            <DIcon name="lightbulb" :size="20" weight="duotone" />
          </div>
          <div>
            <h3 class="text-xs font-bold text-ink">{{ t.budgets.tipTitle }}</h3>
            <p class="text-xs text-muted mt-1 leading-relaxed">{{ t.budgets.tipDesc }}</p>
          </div>
        </div>
      </section>

      <!-- Right: Budget Cards List -->
      <section class="lg:col-span-7 surface-tray space-y-3">
        <div class="flex items-center justify-between px-1">
          <h2 class="text-sm font-bold text-ink">{{ t.budgets.listTitle }}</h2>
          <span class="px-2.5 py-0.5 rounded-full bg-pill text-xs font-bold text-muted tabular-nums">
            {{ budgetsWithStatus.length }}
          </span>
        </div>

        <div v-if="isLoadingBudgets" class="space-y-3">
          <div v-for="i in 3" :key="i" class="h-48 rounded-2xl bg-pill animate-pulse" />
        </div>

        <div v-else-if="budgetsWithStatus.length === 0" class="surface-pill py-12 px-6 text-center space-y-2.5">
          <div class="empty-icon-box">
            <DIcon name="pie" :size="24" />
          </div>
          <h3 class="text-sm font-bold text-ink">{{ t.budgets.emptyTitle }}</h3>
          <p class="text-xs text-muted">{{ t.budgets.emptyDesc }}</p>
          <p class="text-xs text-accent font-semibold pt-1">{{ t.budgets.emptyHint }}</p>
        </div>

        <div v-else class="space-y-3">
          <DBudgetCard
            v-for="item in budgetsWithStatus"
            :key="item.budget.id"
            :category="item.category"
            :budget="item.budget"
            :budget-status="item.budgetStatus"
            @edit="selectedBudget = item.budget"
            @delete="handleDeleteBudgetWithId(item.budget.id)"
          />
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { SetBudgetUseCase } from '~modules/budgets/application/use-cases/SetBudgetUseCase'
import { GetMonthlyBudgetOverviewUseCase } from '~modules/budgets/application/use-cases/GetMonthlyBudgetOverviewUseCase'
import type { Budget, BudgetStatus } from '~modules/budgets/domain/entities/Budget'
import type { Category } from '~modules/categories/domain/entities/Category'
import type { PeriodValue } from '~modules/analytics/ui/molecules/DDatePickerRange.vue'
import { defaultMonthToDatePeriod } from '~shared/utils/calendar'
import { useAuth } from '~shared/composables/useAuth'
import { useLocale } from '~shared/composables/useLocale'
import { useToast } from '~shared/composables/useToast'
import { useConfirm } from '~shared/composables/useConfirm'
import { useRepositories } from '~shared/composables/useRepositories'
import { useTransactionLedger } from '~shared/composables/useTransactionLedger'
import DIcon from '~modules/transactions/ui/atoms/DIcon.vue'
import DBudgetForm from '~modules/budgets/ui/molecules/DBudgetForm.vue'
import DBudgetCard from '~modules/budgets/ui/molecules/DBudgetCard.vue'
import DDatePickerRange from '~modules/analytics/ui/molecules/DDatePickerRange.vue'

const { user } = useAuth()
const { t, formatMoneyCompact, formatMonth } = useLocale()
useHead(() => ({ title: t.value.nav.budgets }))
const toast = useToast()
const confirm = useConfirm()
const repos = useRepositories()
const { ensureRealtime } = useTransactionLedger()

const setBudgetUseCase = new SetBudgetUseCase(repos.budgets)
const getMonthlyBudgetOverviewUseCase = new GetMonthlyBudgetOverviewUseCase(
  repos.budgets,
  repos.transactions,
  repos.categories
)

const categories = ref<Category[]>([])
const budgetsWithStatus = ref<Array<{ budget: Budget; category: Category; budgetStatus: BudgetStatus }>>([])
const totalBudget = ref(0)
const totalSpent = ref(0)
const totalRemaining = ref(0)
const overallPercentage = ref(0)
const selectedBudget = ref<Budget | undefined>(undefined)
const isLoadingBudgets = ref(true)
const isSubmitting = ref(false)
const currentPeriod = ref<PeriodValue>(defaultMonthToDatePeriod())

const currentMonthLabel = computed(() => formatMonth(currentPeriod.value.from))

async function loadBudgets() {
  if (!user.value?.id) return
  isLoadingBudgets.value = true
  try {
    const overview = await getMonthlyBudgetOverviewUseCase.execute({
      userId: user.value.id,
      referenceDate: currentPeriod.value.from
    })

    categories.value = overview.categories
    budgetsWithStatus.value = overview.items
    totalBudget.value = overview.totalBudget
    totalSpent.value = overview.totalSpent
    totalRemaining.value = overview.totalRemaining
    overallPercentage.value = overview.overallPercentage
  } catch {
    toast.error(t.value.budgets.loadError)
  } finally {
    isLoadingBudgets.value = false
  }
}

async function handleSubmitBudget(data: { categoryId: string; amount: number }) {
  if (!user.value?.id) return
  isSubmitting.value = true
  try {
    await setBudgetUseCase.execute({
      userId: user.value.id,
      categoryId: data.categoryId,
      amount: data.amount
    })
    toast.success(selectedBudget.value ? t.value.budgets.updatedSuccess : t.value.budgets.createdSuccess)
    selectedBudget.value = undefined
    await loadBudgets()
  } catch {
    toast.error(t.value.budgets.saveError)
  } finally {
    isSubmitting.value = false
  }
}

async function handleDeleteBudget() {
  if (!selectedBudget.value) return
  const catName = categories.value.find(c => c.id === selectedBudget.value?.categoryId)?.name || t.value.budgets.title
  const confirmed = await confirm.danger(
    t.value.common.delete,
    `${catName} — ${t.value.common.delete}?`,
    t.value.common.delete,
    t.value.common.cancel
  )
  if (!confirmed) return
  await handleDeleteBudgetWithId(selectedBudget.value.id)
  selectedBudget.value = undefined
}

async function handleDeleteBudgetWithId(budgetId: string) {
  if (!user.value?.id) return
  try {
    await repos.budgets.delete(budgetId)
    toast.success(t.value.budgets.deletedSuccess)
    await loadBudgets()
  } catch {
    toast.error(t.value.budgets.deleteError)
  }
}

watch(currentPeriod, loadBudgets, { deep: true })

onMounted(async () => {
  await loadBudgets()
  if (user.value?.id) {
    ensureRealtime(user.value.id, loadBudgets)
  }
})
</script>
