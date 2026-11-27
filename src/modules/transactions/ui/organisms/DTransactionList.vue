<template>
  <div class="space-y-4">
    <!-- Filter Pills -->
    <div class="flex items-center gap-2">
      <div class="flex gap-1 p-1 bg-tray rounded-xl w-full">
        <button
          v-for="filter in filters"
          :key="filter.value"
          type="button"
          :class="[
            'flex-1 py-2 rounded-lg text-sm font-semibold transition-all duration-200 focus-ring',
            selectedFilter === filter.value
              ? 'bg-pill text-accent shadow-pill'
              : 'bg-transparent text-muted hover:text-ink'
          ]"
          @click="selectedFilter = filter.value"
        >
          {{ filter.label }}
        </button>
      </div>
    </div>

    <!-- Search and Sort -->
    <div class="flex gap-2">
      <div class="flex-1">
        <DSearchInput
          v-model="searchQuery"
          :placeholder="locale === 'id' ? 'Cari kategori atau catatan...' : 'Search by category or note...'"
          @search="handleSearch"
        />
      </div>
      <select
        v-model="sortOrder"
        class="h-11 px-3.5 rounded-xl border border-rule bg-pill text-ink text-sm font-medium focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 cursor-pointer"
      >
        <option value="date-desc">{{ locale === 'id' ? 'Terbaru' : 'Newest' }}</option>
        <option value="date-asc">{{ locale === 'id' ? 'Terlama' : 'Oldest' }}</option>
        <option value="amount-asc">{{ locale === 'id' ? 'Nominal Terkecil' : 'Lowest Amount' }}</option>
        <option value="amount-desc">{{ locale === 'id' ? 'Nominal Terbesar' : 'Highest Amount' }}</option>
      </select>
    </div>

    <div v-if="loading" class="space-y-2.5">
      <div
        v-for="i in 3"
        :key="i"
        class="h-[68px] bg-tray rounded-2xl animate-pulse"
      />
    </div>

    <div v-else-if="filteredTransactions.length === 0" class="text-center py-12">
      <div class="empty-icon-box mb-3">
        <DIcon name="list" :size="24" />
      </div>
      <p class="text-ink font-semibold text-base mb-1">
        {{ locale === 'id' ? 'Belum ada transaksi' : 'No transactions yet' }}
      </p>
      <p class="text-sm text-muted">
        {{ locale === 'id' ? 'Mulai tambahkan transaksi pertamamu' : 'Start adding your first transaction' }}
      </p>
    </div>

    <div v-else class="space-y-2">
      <DTransactionRow
        v-for="transaction in paginatedTransactions"
        :key="transaction.id"
        :transaction="transaction"
        @edit="handleEdit"
        @delete="handleDelete"
      />
    </div>

    <!-- Pagination Controls -->
    <div v-if="totalPages > 1 && !loading" class="pt-4 border-t border-rule">
      <div class="hidden sm:block text-xs text-muted mb-3 tabular-nums">
        {{
          locale === 'id'
            ? `Menampilkan ${startIndex + 1}–${endIndex} dari ${filteredTransactions.length} transaksi`
            : `Showing ${startIndex + 1}–${endIndex} of ${filteredTransactions.length} transaction${filteredTransactions.length !== 1 ? 's' : ''}`
        }}
      </div>

      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div class="sm:hidden text-xs text-muted text-center tabular-nums">
          {{ startIndex + 1 }}–{{ endIndex }} / {{ filteredTransactions.length }}
        </div>

        <div class="flex items-center justify-center sm:justify-end gap-1.5">
          <button
            type="button"
            :disabled="currentPage === 1"
            :class="[
              'px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap',
              currentPage === 1
                ? 'bg-tray text-muted opacity-60 cursor-not-allowed'
                : 'bg-pill text-ink hover:bg-tray-hover border border-rule'
            ]"
            @click="goToPage(currentPage - 1)"
          >
            {{ locale === 'id' ? 'Sebelumnya' : 'Previous' }}
          </button>

          <div class="flex items-center gap-1 overflow-x-auto max-w-[160px] sm:max-w-none">
            <button
              v-for="page in visiblePages"
              :key="page"
              type="button"
              :class="[
                'min-w-[34px] h-9 rounded-xl text-xs sm:text-sm font-semibold tabular-nums transition-colors flex-shrink-0',
                currentPage === page
                  ? 'bg-accent-strong text-accent-fg'
                  : 'bg-pill text-ink hover:bg-tray-hover border border-rule'
              ]"
              @click="goToPage(page)"
            >
              {{ page }}
            </button>
          </div>

          <button
            type="button"
            :disabled="currentPage === totalPages"
            :class="[
              'px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap',
              currentPage === totalPages
                ? 'bg-tray text-muted opacity-60 cursor-not-allowed'
                : 'bg-pill text-ink hover:bg-tray-hover border border-rule'
            ]"
            @click="goToPage(currentPage + 1)"
          >
            {{ locale === 'id' ? 'Berikutnya' : 'Next' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import DIcon from '../atoms/DIcon.vue'
import DSearchInput from '../atoms/DSearchInput.vue'
import DTransactionRow from '../molecules/DTransactionRow.vue'
import type { Transaction } from '../../domain/entities/Transaction'
import { useLocale } from '~shared/composables/useLocale'

interface Props {
  transactions: Transaction[]
  loading?: boolean
  hasMore?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
  hasMore: false
})

const emit = defineEmits<{
  edit: [transaction: Transaction]
  delete: [transaction: Transaction]
  loadMore: []
  search: [query: string]
}>()

const { locale } = useLocale()
type FilterType = 'all' | 'income' | 'expense'

const filters = computed(() => [
  { value: 'all' as FilterType, label: locale.value === 'id' ? 'Semua' : 'All' },
  { value: 'income' as FilterType, label: locale.value === 'id' ? 'Pemasukan' : 'Income' },
  { value: 'expense' as FilterType, label: locale.value === 'id' ? 'Pengeluaran' : 'Expense' }
])

const selectedFilter = ref<FilterType>('all')
const searchQuery = ref('')
const sortOrder = ref<'date-desc' | 'date-asc' | 'amount-asc' | 'amount-desc'>('date-desc')
const currentPage = ref(1)
const itemsPerPage = 5
const windowWidth = ref(0)

const handleResize = () => {
  windowWidth.value = window.innerWidth
}

onMounted(() => {
  windowWidth.value = window.innerWidth
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
})

const filteredTransactions = computed(() => {
  let results = props.transactions

  if (selectedFilter.value !== 'all') {
    results = results.filter(t => t.type === selectedFilter.value)
  }

  if (searchQuery.value.trim()) {
    const query = searchQuery.value.toLowerCase()
    results = results.filter(t => {
      const categoryMatch = t.category.toLowerCase().includes(query)
      const noteMatch = t.note?.toLowerCase().includes(query) || false
      return categoryMatch || noteMatch
    })
  }

  results = [...results].sort((a, b) => {
    switch (sortOrder.value) {
      case 'amount-asc':
        return a.amount - b.amount
      case 'amount-desc':
        return b.amount - a.amount
      case 'date-asc':
        return new Date(a.transactionDate).getTime() - new Date(b.transactionDate).getTime()
      case 'date-desc':
      default:
        return new Date(b.transactionDate).getTime() - new Date(a.transactionDate).getTime()
    }
  })

  return results
})

const totalPages = computed(() => Math.ceil(filteredTransactions.value.length / itemsPerPage))
const startIndex = computed(() => (currentPage.value - 1) * itemsPerPage)
const endIndex = computed(() => Math.min(startIndex.value + itemsPerPage, filteredTransactions.value.length))
const paginatedTransactions = computed(() => filteredTransactions.value.slice(startIndex.value, endIndex.value))

const visiblePages = computed(() => {
  const pages: number[] = []
  const maxVisiblePages = windowWidth.value < 640 ? 3 : 5

  let startPage = Math.max(1, currentPage.value - Math.floor(maxVisiblePages / 2))
  let endPage = Math.min(totalPages.value, startPage + maxVisiblePages - 1)

  if (endPage - startPage < maxVisiblePages - 1) {
    startPage = Math.max(1, endPage - maxVisiblePages + 1)
  }

  for (let i = startPage; i <= endPage; i++) {
    pages.push(i)
  }

  return pages
})

watch([selectedFilter, searchQuery, sortOrder], () => {
  currentPage.value = 1
})

const goToPage = (page: number) => {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page
  }
}

const handleSearch = (query: string) => emit('search', query)
const handleEdit = (transaction: Transaction) => emit('edit', transaction)
const handleDelete = (transaction: Transaction) => emit('delete', transaction)
const loadMore = () => emit('loadMore')
</script>
