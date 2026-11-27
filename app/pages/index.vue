<template>
  <div class="space-y-8 animate-fade-in">
    <!-- Balance Hero 01 · Pure Type (Zero ATM Card, Solid Soft-Editorial Emerald) -->
    <section class="pb-7 border-b border-rule">
      <div class="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div class="space-y-2">
          <div class="flex flex-wrap items-center gap-2 text-xs text-muted">
            <span>{{ greetingTime }}, {{ userName }}</span>
            <span aria-hidden="true">·</span>
            <span>{{ t.home.totalBalance }}</span>
            <button
              type="button"
              @click="hideBalance = !hideBalance"
              class="w-8 h-8 -my-1.5 rounded-lg inline-flex items-center justify-center text-muted hover:text-ink hover:bg-tray transition-colors focus-ring"
              :aria-label="hideBalance ? t.home.showBalance : t.home.hideBalance"
            >
              <DIcon :name="hideBalance ? 'eye-off' : 'eye'" :size="16" />
            </button>
          </div>

          <div class="flex items-baseline gap-3 flex-wrap">
            <h1 class="text-4xl sm:text-5xl font-bold tracking-tight leading-[1.08] text-ink tabular-nums">
              {{ hideBalance ? 'Rp ••••••••' : formatMoney(summary.balance) }}
            </h1>
            <span
              v-if="summary.income > 0"
              class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold tabular-nums"
              :class="
                summary.savingsRate > 0
                  ? 'bg-accent/15 text-accent'
                  : summary.savingsRate < 0
                    ? 'bg-expense/15 text-expense'
                    : 'bg-tray text-ink-2 border border-rule'
              "
            >
              <DIcon
                v-if="summary.savingsRate !== 0"
                :name="summary.savingsRate > 0 ? 'arrow-up-right' : 'arrow-down'"
                :size="12"
                weight="bold"
              />
              <span>{{ summary.savingsRate }}% {{ t.home.saved.toLowerCase() }}</span>
            </span>
          </div>

          <div class="flex flex-wrap items-center gap-x-5 gap-y-1.5 pt-2 text-xs">
            <span>
              <span class="text-muted">{{ t.home.income }}</span>
              <strong class="text-accent tabular-nums ml-1.5">
                {{ hideBalance ? '+••••' : formatMoney(summary.income, { type: 'income' }) }}
              </strong>
            </span>
            <span class="w-px h-3 bg-rule" aria-hidden="true" />
            <span>
              <span class="text-muted">{{ t.home.expense }}</span>
              <strong class="text-expense tabular-nums ml-1.5">
                {{ hideBalance ? '-••••' : formatMoney(summary.expense, { type: 'expense' }) }}
              </strong>
            </span>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <NuxtLink to="/transactions/add" class="btn btn-primary">
            <DIcon name="plus" :size="16" weight="bold" />
            <span>{{ t.home.record }}</span>
          </NuxtLink>
          <NuxtLink to="/transactions/add?scan=1" class="btn btn-secondary">
            <DIcon name="scan" :size="16" />
            <span>{{ t.home.scanReceipt }}</span>
          </NuxtLink>
        </div>
      </div>

      <!-- Minimal Single-Line Cashflow Proportion Track -->
      <div class="mt-6 flex flex-col sm:flex-row sm:items-center gap-4">
        <div class="flex-1 space-y-1.5">
          <div class="flex items-center justify-between text-[11px] font-semibold tabular-nums">
            <span class="text-accent">{{ cashflowBar.incomePct }}% {{ t.home.income }}</span>
            <span class="text-expense">{{ cashflowBar.expensePct }}% {{ t.home.expense }}</span>
          </div>
          <div class="h-2 rounded-full bg-rule/60 overflow-hidden flex gap-0.5">
            <div
              class="h-full bg-accent rounded-l-full transition-all duration-500"
              :style="{ width: `${cashflowBar.incomePct}%` }"
            />
            <div
              class="h-full bg-expense/85 rounded-r-full transition-all duration-500"
              :style="{ width: `${cashflowBar.expensePct}%` }"
            />
          </div>
        </div>
        <div class="w-full sm:w-64 shrink-0">
          <DPeriodSelector v-model="currentPeriod" />
        </div>
      </div>
    </section>

    <!-- Asymmetric Desktop Bento (7 : 5) -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <!-- Left Column (7/12): Recent Activity + Top Spending Breakdown -->
      <div class="lg:col-span-7 space-y-5">
        <section class="surface-tray space-y-3">
          <div class="flex items-center justify-between px-1">
            <div class="flex items-center gap-2">
              <h2 class="text-sm font-bold text-ink">{{ t.home.recentActivity }}</h2>
              <span class="px-2 py-0.5 rounded-full bg-accent/15 text-accent text-[11px] font-bold tabular-nums">
                {{ transactions.length }}
              </span>
            </div>
            <NuxtLink
              to="/transactions"
              class="text-xs font-semibold text-accent hover:underline focus-ring rounded"
            >
              {{ t.common.seeAll }}
            </NuxtLink>
          </div>

          <ClientOnly>
            <template #fallback>
              <DTransactionListSkeleton />
            </template>

            <div v-if="isLoading" class="space-y-2.5">
              <div v-for="i in 4" :key="i" class="h-[68px] rounded-2xl bg-pill animate-pulse" />
            </div>

            <div v-else-if="recentTransactions.length > 0" class="space-y-2.5">
              <DTransactionRow
                v-for="item in recentTransactions"
                :key="item.id"
                :transaction="item"
                @edit="handleEditTransaction"
                @delete="handleDeleteTransaction"
              />
            </div>

            <div v-else class="surface-pill py-10 px-6 text-center space-y-3">
              <div class="empty-icon-box">
                <DIcon name="list" :size="24" />
              </div>
              <div>
                <p class="text-sm font-bold text-ink">{{ t.home.emptyTitle }}</p>
                <p class="text-xs text-muted mt-1">{{ t.home.emptyDesc }}</p>
              </div>
              <NuxtLink to="/transactions/add" class="btn btn-primary btn-sm">
                <DIcon name="plus" :size="16" weight="bold" />
                <span>{{ t.home.recordFirst }}</span>
              </NuxtLink>
            </div>
          </ClientOnly>
        </section>

        <!-- Category Spending Breakdown (Instant computed from active period) -->
        <section v-if="topExpenseCategories.length > 0" class="surface-tray space-y-3">
          <div class="flex items-center justify-between px-1">
            <h2 class="text-sm font-bold text-ink">{{ t.home.categoryBreakdown }}</h2>
            <NuxtLink
              to="/insights"
              class="text-xs font-semibold text-accent hover:underline focus-ring rounded"
            >
              {{ t.nav.insights }}
            </NuxtLink>
          </div>

          <div class="surface-pill p-4 space-y-3.5">
            <div v-for="cat in topExpenseCategories" :key="cat.name" class="space-y-1.5">
              <div class="flex items-center justify-between gap-2 text-xs">
                <span class="font-semibold text-ink truncate">{{ cat.name }}</span>
                <div class="flex items-center gap-2 shrink-0 tabular-nums">
                  <span class="font-bold text-ink">{{ formatMoney(cat.amount) }}</span>
                  <span class="px-1.5 py-0.5 rounded-md bg-tray text-[11px] font-bold text-muted">
                    {{ cat.percentage }}%
                  </span>
                </div>
              </div>
              <div class="h-2 rounded-full bg-rule/60 overflow-hidden">
                <div
                  class="h-full rounded-full bg-accent transition-all duration-500"
                  :style="{ width: `${cat.percentage}%` }"
                />
              </div>
            </div>
          </div>
        </section>
      </div>

      <!-- Right Column (5/12): Budget Health + Upcoming Bills -->
      <aside class="lg:col-span-5 space-y-5">
        <!-- Budget Health Snapshot -->
        <section class="surface-tray space-y-3">
          <div class="flex items-center justify-between px-1">
            <h2 class="text-sm font-bold text-ink">{{ t.home.budgetHealth }}</h2>
            <NuxtLink
              to="/budgets"
              class="text-xs font-semibold text-accent hover:underline focus-ring rounded"
            >
              {{ t.common.manage }}
            </NuxtLink>
          </div>

          <div v-if="isLoadingSide" class="surface-pill p-4 space-y-3">
            <div class="h-4 w-1/2 rounded bg-tray animate-pulse" />
            <div class="h-2.5 w-full rounded-full bg-tray animate-pulse" />
          </div>

          <div v-else-if="budgetSnapshots.length > 0" class="surface-pill p-4 space-y-3.5">
            <div v-for="item in budgetSnapshots" :key="item.id" class="space-y-1.5">
              <div class="flex items-center justify-between text-xs">
                <span class="font-semibold text-ink truncate">{{ item.name }}</span>
                <span
                  class="font-bold tabular-nums shrink-0"
                  :class="item.percentage >= 100 ? 'text-expense' : item.percentage >= 80 ? 'text-warning' : 'text-accent'"
                >
                  {{ item.percentage }}%
                </span>
              </div>
              <div class="h-2 rounded-full bg-rule/60 overflow-hidden">
                <div
                  class="h-full rounded-full transition-all duration-500"
                  :class="item.percentage >= 100 ? 'bg-expense' : item.percentage >= 80 ? 'bg-warning' : 'bg-accent'"
                  :style="{ width: `${Math.min(item.percentage, 100)}%` }"
                />
              </div>
              <p class="text-[11px] text-muted tabular-nums">
                {{ formatMoneyCompact(item.spent) }} / {{ formatMoneyCompact(item.limit) }}
              </p>
            </div>
          </div>

          <div v-else class="surface-pill p-5 text-center space-y-2.5">
            <p class="text-xs font-medium text-muted">{{ t.home.noBudgetsYet }}</p>
            <NuxtLink to="/budgets" class="btn btn-secondary btn-sm">
              {{ t.home.setBudget }}
            </NuxtLink>
          </div>
        </section>

        <!-- Upcoming Bill Reminders -->
        <section class="surface-tray space-y-3">
          <div class="flex items-center justify-between px-1">
            <h2 class="text-sm font-bold text-ink">{{ t.home.upcomingBills }}</h2>
            <NuxtLink
              to="/reminders"
              class="text-xs font-semibold text-accent hover:underline focus-ring rounded"
            >
              {{ t.common.manage }}
            </NuxtLink>
          </div>

          <div v-if="isLoadingSide" class="space-y-2">
            <div class="h-16 rounded-2xl bg-pill animate-pulse" />
          </div>

          <div v-else-if="upcomingReminders.length > 0" class="space-y-2">
            <div
              v-for="bill in upcomingReminders"
              :key="bill.id"
              class="surface-pill px-4 py-3 flex items-center justify-between gap-3"
            >
              <div class="flex items-center gap-3 min-w-0">
                <div class="w-10 h-10 rounded-xl bg-accent/15 text-accent flex items-center justify-center shrink-0">
                  <DIcon name="bell" :size="20" />
                </div>
                <div class="min-w-0">
                  <p class="text-xs font-bold text-ink truncate">{{ bill.title }}</p>
                  <p class="text-[11px] text-muted mt-0.5">{{ formatDate(bill.nextDueDate) }}</p>
                </div>
              </div>
              <span class="text-xs font-bold text-ink tabular-nums shrink-0">
                {{ formatMoney(bill.amount) }}
              </span>
            </div>
          </div>

          <div v-else class="surface-pill p-5 text-center space-y-2.5">
            <p class="text-xs font-medium text-muted">{{ t.home.noBillsYet }}</p>
            <NuxtLink to="/reminders" class="btn btn-secondary btn-sm">
              {{ t.home.addReminder }}
            </NuxtLink>
          </div>
        </section>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import type { Transaction } from '~modules/transactions/domain/entities/Transaction'
import type { BillReminder } from '~modules/reminders/domain/entities/BillReminder'
import { GetBudgetStatusUseCase } from '~modules/budgets/application/use-cases/GetBudgetStatusUseCase'
import { useAuth } from '~shared/composables/useAuth'
import { useLocale } from '~shared/composables/useLocale'
import { useToast } from '~shared/composables/useToast'
import { useConfirm } from '~shared/composables/useConfirm'
import { useRepositories } from '~shared/composables/useRepositories'
import { useTransactionLedger } from '~shared/composables/useTransactionLedger'
import DIcon from '~modules/transactions/ui/atoms/DIcon.vue'
import DPeriodSelector from '~modules/analytics/ui/molecules/DPeriodSelector.vue'
import DTransactionRow from '~modules/transactions/ui/molecules/DTransactionRow.vue'
import DTransactionListSkeleton from '~modules/transactions/ui/organisms/DTransactionListSkeleton.vue'

useHead({ title: 'Beranda' })

const router = useRouter()
const { user } = useAuth()
const { t, formatMoney, formatMoneyCompact, formatDate } = useLocale()
const toast = useToast()
const confirm = useConfirm()
const repos = useRepositories()

const {
  transactions,
  currentPeriod,
  summary,
  isLoading,
  load: loadLedger,
  remove: removeTransaction,
  ensureRealtime
} = useTransactionLedger()

const hideBalance = ref(false)
const isLoadingSide = ref(false)
const budgetSnapshots = ref<Array<{ id: string; name: string; spent: number; limit: number; percentage: number }>>([])
const upcomingReminders = ref<BillReminder[]>([])

const userName = computed(() => {
  const name = user.value?.email?.split('@')[0] || 'Kamu'
  return name.charAt(0).toUpperCase() + name.slice(1)
})

const greetingTime = computed(() => {
  const hour = new Date().getHours()
  if (hour < 12) return t.value.home.morning
  if (hour < 18) return t.value.home.afternoon
  return t.value.home.evening
})

const recentTransactions = computed(() => transactions.value.slice(0, 6))

const cashflowBar = computed(() => {
  const total = summary.value.income + summary.value.expense
  if (total === 0) return { incomePct: 0, expensePct: 0 }
  const incomePct = Math.round((summary.value.income / total) * 100)
  return { incomePct, expensePct: 100 - incomePct }
})

const topExpenseCategories = computed(() => {
  const expenses = transactions.value.filter(tx => tx.type === 'expense')
  const total = expenses.reduce((sum, tx) => sum + tx.amount, 0)
  if (total === 0) return []

  const map = new Map<string, number>()
  for (const tx of expenses) {
    map.set(tx.category, (map.get(tx.category) || 0) + tx.amount)
  }

  return Array.from(map.entries())
    .map(([name, amount]) => ({
      name,
      amount,
      percentage: Math.round((amount / total) * 100)
    }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 4)
})

const loadSideWidgets = async () => {
  if (!user.value?.id) return
  isLoadingSide.value = true
  try {
    const [allBudgets, allCategories, allReminders] = await Promise.all([
      repos.budgets.getByUserId(user.value.id),
      repos.categories.getByUserId(user.value.id),
      repos.reminders.getByUserId(user.value.id)
    ])

    const now = new Date()
    const startDate = new Date(now.getFullYear(), now.getMonth(), 1)
    const endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999)
    const statusUseCase = new GetBudgetStatusUseCase(repos.budgets, repos.transactions, repos.categories)

    const items = await Promise.all(
      allBudgets.slice(0, 3).map(async (budget) => {
        const cat = allCategories.find(c => c.id === budget.categoryId)
        if (!cat) return null
        try {
          const st = await statusUseCase.execute({
            userId: user.value!.id,
            categoryId: budget.categoryId,
            startDate,
            endDate
          })
          return {
            id: budget.id,
            name: cat.name,
            spent: st.spent,
            limit: budget.amount,
            percentage: st.percentage
          }
        } catch {
          return null
        }
      })
    )

    budgetSnapshots.value = items.filter((x): x is NonNullable<typeof x> => x !== null)
    upcomingReminders.value = allReminders
      .filter(r => r.isActive)
      .sort((a, b) => new Date(a.nextDueDate).getTime() - new Date(b.nextDueDate).getTime())
      .slice(0, 3)
  } catch {
    // Non-blocking secondary widgets
  } finally {
    isLoadingSide.value = false
  }
}

const refreshAll = async (force = false) => {
  if (!user.value?.id) return
  try {
    await Promise.all([
      loadLedger(user.value.id, { force }),
      loadSideWidgets()
    ])
  } catch {
    toast.error(t.value.transactions.loadError)
  }
}

watch(currentPeriod, () => refreshAll(true), { deep: true })

const handleEditTransaction = (item: Transaction) => {
  router.push(`/transactions/add?edit=${item.id}`)
}

const handleDeleteTransaction = async (item: Transaction) => {
  const confirmed = await confirm.danger(
    t.value.transactions.deleteTitle,
    `${item.category} (${formatMoney(item.amount)}): ${t.value.transactions.deleteConfirm}`,
    t.value.common.delete,
    t.value.common.cancel
  )
  if (!confirmed || !user.value?.id) return

  try {
    await removeTransaction(user.value.id, item.id)
    await loadSideWidgets()
    toast.success(t.value.transactions.deletedSuccess)
  } catch {
    toast.error(t.value.transactions.deleteError)
  }
}

onMounted(async () => {
  if (user.value?.id) {
    await refreshAll()
    ensureRealtime(user.value.id, loadSideWidgets)
  }
})

watch(user, async (u) => {
  if (u?.id) {
    await refreshAll()
    ensureRealtime(u.id, loadSideWidgets)
  }
})
</script>
