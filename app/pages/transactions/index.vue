<template>
  <div class="space-y-6 animate-fade-in">
    <!-- Header Row -->
    <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold tracking-tight text-ink">{{ t.transactions.title }}</h1>
        <p class="text-xs text-muted mt-1">{{ t.transactions.subtitle }}</p>
      </div>
      <div class="flex items-center gap-2">
        <NuxtLink to="/transactions/add?scan=1" class="btn btn-secondary">
          <DIcon name="scan" :size="16" />
          <span>{{ t.home.scanReceipt }}</span>
        </NuxtLink>
        <NuxtLink to="/transactions/add" class="btn btn-primary">
          <DIcon name="plus" :size="16" weight="bold" />
          <span>{{ t.home.record }}</span>
        </NuxtLink>
      </div>
    </div>

    <!-- Compact Period + Summary Strip -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
      <div class="lg:col-span-5">
        <DPeriodSelector v-model="currentPeriod" />
      </div>
      <div class="lg:col-span-7 border border-rule rounded-2xl grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-rule bg-pill">
        <div class="px-4 py-3 flex sm:block items-center justify-between">
          <p class="text-xs text-muted">{{ t.home.totalBalance }}</p>
          <p class="text-sm font-bold text-ink tabular-nums sm:mt-0.5 truncate">{{ formatMoneyCompact(summary.balance) }}</p>
        </div>
        <div class="px-4 py-3 flex sm:block items-center justify-between">
          <p class="text-xs text-muted">{{ t.home.income }}</p>
          <p class="text-sm font-bold text-income tabular-nums sm:mt-0.5 truncate">+{{ formatMoneyCompact(summary.income) }}</p>
        </div>
        <div class="px-4 py-3 flex sm:block items-center justify-between">
          <p class="text-xs text-muted">{{ t.home.expense }}</p>
          <p class="text-sm font-bold text-expense tabular-nums sm:mt-0.5 truncate">-{{ formatMoneyCompact(summary.expense) }}</p>
        </div>
      </div>
    </div>

    <!-- Recurring Transactions Shortcut (Unified Emerald) -->
    <NuxtLink
      to="/transactions/recurring"
      class="flex items-center justify-between px-4 py-3.5 rounded-2xl bg-tray hover:bg-tray-hover transition-colors group focus-ring"
    >
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl bg-accent/15 text-accent flex items-center justify-center shrink-0">
          <DIcon name="repeat" :size="20" />
        </div>
        <div>
          <p class="text-sm font-bold text-ink">{{ t.transactions.recurringTitle }}</p>
          <p class="text-xs text-muted">{{ t.transactions.recurringDesc }}</p>
        </div>
      </div>
      <DIcon name="chevron-right" :size="16" class="text-muted group-hover:translate-x-0.5 transition-transform" />
    </NuxtLink>

    <!-- Search + Type & Category Filters -->
    <div class="space-y-3">
      <div class="flex flex-col sm:flex-row sm:items-center gap-3">
        <div class="flex-1 relative">
          <DIcon name="search" :size="16" class="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
          <input
            v-model="searchQuery"
            type="search"
            :placeholder="t.transactions.searchPlaceholder"
            class="w-full h-11 rounded-xl bg-pill border border-rule hover:border-muted/60 focus:border-accent focus:ring-2 focus:ring-accent/20 pl-10 pr-4 text-sm text-ink placeholder:text-muted focus:outline-none transition-colors"
          />
        </div>

        <div class="flex items-center gap-1.5">
          <button
            v-for="opt in typeFilters"
            :key="opt.value"
            type="button"
            @click="selectedType = opt.value"
            class="h-9 px-4 rounded-full text-xs font-semibold transition-colors active:scale-95 focus-ring"
            :class="selectedType === opt.value
              ? 'bg-accent-strong text-accent-fg'
              : 'bg-tray text-ink-2 hover:bg-tray-hover'"
          >
            {{ opt.label }}
          </button>
        </div>
      </div>

      <DCategoryFilter
        v-model="selectedCategory"
        :categories="categories"
        :loading="isLoadingCategories"
      />
    </div>

    <!-- Transaction List Soft Tray -->
    <section class="surface-tray space-y-3">
      <div class="flex items-center justify-between px-1">
        <h2 class="text-sm font-bold text-ink">{{ t.transactions.allTransactions }}</h2>
        <span class="text-xs font-semibold text-muted tabular-nums">
          {{ filteredTransactions.length }} {{ t.transactions.countLabel }}
        </span>
      </div>

      <div v-if="isLoading" class="space-y-2.5">
        <div v-for="i in 5" :key="i" class="h-[68px] rounded-2xl bg-pill animate-pulse" />
      </div>

      <div v-else-if="filteredTransactions.length > 0" class="space-y-2.5">
        <DTransactionRow
          v-for="item in filteredTransactions"
          :key="item.id"
          :transaction="item"
          @edit="handleEditTransaction"
          @delete="handleDeleteTransaction"
        />
      </div>

      <div v-else class="surface-pill py-12 px-6 text-center space-y-2">
        <p class="text-sm font-bold text-ink">{{ t.transactions.emptyTitle }}</p>
        <p class="text-xs text-muted">{{ t.transactions.emptyDesc }}</p>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import type { Transaction } from '~modules/transactions/domain/entities/Transaction'
import type { Category } from '~modules/categories/domain/entities/Category'
import { useAuth } from '~shared/composables/useAuth'
import { useLocale } from '~shared/composables/useLocale'
import { useToast } from '~shared/composables/useToast'
import { useConfirm } from '~shared/composables/useConfirm'
import { useRepositories } from '~shared/composables/useRepositories'
import { useTransactionLedger } from '~shared/composables/useTransactionLedger'
import DIcon from '~modules/transactions/ui/atoms/DIcon.vue'
import DPeriodSelector from '~modules/analytics/ui/molecules/DPeriodSelector.vue'
import DCategoryFilter from '~modules/transactions/ui/molecules/DCategoryFilter.vue'
import DTransactionRow from '~modules/transactions/ui/molecules/DTransactionRow.vue'

useHead({ title: 'Transaksi' })

const router = useRouter()
const { user } = useAuth()
const { t, formatMoney, formatMoneyCompact } = useLocale()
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

const searchQuery = ref('')
const selectedType = ref<'all' | 'expense' | 'income'>('all')
const selectedCategory = ref('')
const categories = ref<Category[]>([])
const isLoadingCategories = ref(false)

const typeFilters = computed(() => [
  { value: 'all' as const, label: t.value.common.all },
  { value: 'expense' as const, label: t.value.transactions.expense },
  { value: 'income' as const, label: t.value.transactions.income }
])

const filteredTransactions = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return transactions.value.filter((item) => {
    if (selectedType.value !== 'all' && item.type !== selectedType.value) return false
    if (selectedCategory.value && item.categoryId !== selectedCategory.value) return false
    if (q) {
      const hay = `${item.category} ${item.note || ''}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })
})

const loadCategories = async () => {
  if (!user.value?.id) return
  isLoadingCategories.value = true
  try {
    categories.value = await repos.categories.getByUserId(user.value.id)
  } catch {
    toast.error(t.value.categories.loadError)
  } finally {
    isLoadingCategories.value = false
  }
}

const loadTransactions = async (force = false) => {
  if (!user.value?.id) return
  try {
    await loadLedger(user.value.id, { force })
  } catch {
    toast.error(t.value.transactions.loadError)
  }
}

watch(currentPeriod, () => loadTransactions(true), { deep: true })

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
    toast.success(t.value.transactions.deletedSuccess)
  } catch {
    toast.error(t.value.transactions.deleteError)
  }
}

onMounted(async () => {
  await Promise.all([loadCategories(), loadTransactions()])
  if (user.value?.id) {
    ensureRealtime(user.value.id)
  }
})
</script>
