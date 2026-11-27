<template>
  <form class="space-y-4" @submit.prevent="handleSubmit">
    <!-- Type Selection -->
    <div class="grid grid-cols-2 gap-1 p-1 bg-tray rounded-xl w-full">
      <button
        v-for="type in transactionTypes"
        :key="type.value"
        type="button"
        :class="[
          'relative h-10 px-3 rounded-lg text-sm font-semibold transition-all duration-200 w-full focus-ring',
          form.type === type.value
            ? type.value === 'income'
              ? 'bg-pill text-income shadow-pill'
              : 'bg-pill text-expense shadow-pill'
            : 'bg-transparent text-muted hover:text-ink'
        ]"
        @click="form.type = type.value"
      >
        {{ type.label }}
      </button>
    </div>

    <!-- Amount -->
    <div>
      <label class="form-label">
        {{ locale === 'id' ? 'Nominal' : 'Amount' }}
      </label>
      <DInputAmount
        v-model="form.amount"
        placeholder="0"
        :quick-amounts="[10000, 25000, 50000, 100000]"
        class="w-full"
      />
      <p v-if="errors.amount" class="mt-1.5 text-xs text-expense">{{ errors.amount }}</p>
    </div>

    <!-- Category -->
    <div>
      <label class="form-label">
        {{ locale === 'id' ? 'Kategori' : 'Category' }}
      </label>
      <DCategorySelector
        v-model="form.categoryId"
        :categories="filteredCategories"
        :loading="loadingCategories"
        :placeholder="locale === 'id' ? 'Pilih kategori' : 'Select category'"
        class="w-full"
      />
      <p v-if="errors.category" class="mt-1.5 text-xs text-expense">{{ errors.category }}</p>
    </div>

    <!-- Frequency -->
    <div>
      <label class="form-label">
        {{ locale === 'id' ? 'Frekuensi' : 'Frequency' }}
      </label>
      <div class="grid grid-cols-3 gap-1.5 p-1 bg-tray rounded-xl">
        <button
          v-for="freq in frequencies"
          :key="freq.value"
          type="button"
          :class="[
            'h-9 px-3 rounded-lg text-xs font-semibold transition-all focus-ring',
            form.frequency === freq.value
              ? 'bg-accent-strong text-accent-fg shadow-sm'
              : 'text-ink-2 hover:text-ink'
          ]"
          @click="form.frequency = freq.value"
        >
          {{ freq.label }}
        </button>
      </div>
    </div>

    <!-- Start Date -->
    <div>
      <label class="form-label">
        {{ locale === 'id' ? 'Tanggal Mulai' : 'Start Date' }}
      </label>
      <DDatePicker v-model="form.startDate" />
    </div>

    <!-- Note -->
    <div>
      <label class="form-label">
        {{ locale === 'id' ? 'Catatan (Opsional)' : 'Note (Optional)' }}
      </label>
      <input
        v-model="form.note"
        type="text"
        :placeholder="locale === 'id' ? 'Tambah catatan...' : 'Add a note...'"
        class="input-field h-11"
      />
    </div>

    <!-- Submit -->
    <DButton type="submit" size="lg" :loading="loading" full-width>
      {{
        existingRecurring
          ? (locale === 'id' ? 'Perbarui Transaksi Rutin' : 'Update Recurring')
          : (locale === 'id' ? 'Buat Transaksi Rutin' : 'Create Recurring')
      }}
    </DButton>
  </form>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, onMounted } from 'vue'
import type { RecurringTransaction, RecurringFrequency } from '~modules/recurring/domain/entities/RecurringTransaction'
import DInputAmount from '~modules/transactions/ui/molecules/DInputAmount.vue'
import DButton from '~modules/transactions/ui/atoms/DButton.vue'
import DDatePicker from '~modules/transactions/ui/molecules/DDatePicker.vue'
import DCategorySelector from '~modules/categories/ui/molecules/DCategorySelector.vue'
import { useAuth } from '~shared/composables/useAuth'
import { useRepositories } from '~shared/composables/useRepositories'
import { useLocale } from '~shared/composables/useLocale'
import { GetCategoriesUseCase } from '~modules/categories/application/use-cases/GetCategoriesUseCase'
import type { Category } from '~modules/categories/domain/entities/Category'

interface Props {
  recurring?: RecurringTransaction
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), { loading: false })
const emit = defineEmits<{ submit: [data: Partial<RecurringTransaction>]; delete: [] }>()

const { user } = useAuth()
const { locale } = useLocale()
const { categories: categoryRepository } = useRepositories()
const categories = ref<Category[]>([])
const loadingCategories = ref(false)

const transactionTypes = computed(() => [
  { value: 'income' as const, label: locale.value === 'id' ? 'Pemasukan' : 'Income' },
  { value: 'expense' as const, label: locale.value === 'id' ? 'Pengeluaran' : 'Expense' }
])

const frequencies = computed(() => [
  { value: 'daily' as RecurringFrequency, label: locale.value === 'id' ? 'Harian' : 'Daily' },
  { value: 'weekly' as RecurringFrequency, label: locale.value === 'id' ? 'Mingguan' : 'Weekly' },
  { value: 'monthly' as RecurringFrequency, label: locale.value === 'id' ? 'Bulanan' : 'Monthly' }
])

const form = reactive({
  type: (props.recurring?.type || 'expense') as 'income' | 'expense',
  amount: props.recurring?.amount || 0,
  categoryId: props.recurring?.categoryId || '',
  category: props.recurring?.category || '',
  frequency: (props.recurring?.frequency || 'monthly') as RecurringFrequency,
  startDate: props.recurring?.startDate
    ? new Date(props.recurring.startDate).toISOString().split('T')[0]
    : new Date().toISOString().split('T')[0],
  note: props.recurring?.note || ''
})

const errors = reactive({ amount: '', category: '' })
const existingRecurring = computed(() => !!props.recurring)
const filteredCategories = computed(() => categories.value.filter(c => c.type === form.type))

const validate = () => {
  errors.amount = errors.category = ''
  if (!form.amount || form.amount <= 0) {
    errors.amount = locale.value === 'id' ? 'Nominal harus lebih dari 0' : 'Amount must be greater than 0'
    return false
  }
  if (!form.categoryId) {
    errors.category = locale.value === 'id' ? 'Kategori wajib dipilih' : 'Category is required'
    return false
  }
  return true
}

const handleSubmit = () => {
  if (!validate()) return
  const selectedCategory = categories.value.find(c => c.id === form.categoryId)
  emit('submit', {
    type: form.type,
    amount: Number(form.amount),
    category: selectedCategory?.name || form.category,
    categoryId: form.categoryId || undefined,
    frequency: form.frequency,
    startDate: new Date(form.startDate || Date.now()),
    note: form.note || undefined
  })
}

const loadCategories = async (userId?: string) => {
  if (!userId || loadingCategories.value) return
  loadingCategories.value = true
  try {
    const getCategoriesUseCase = new GetCategoriesUseCase(categoryRepository)
    categories.value = await getCategoriesUseCase.execute({ userId })
  } catch (error) {
    console.error('[DRecurringForm] Failed to load categories:', error)
  } finally {
    loadingCategories.value = false
  }
}

watch(() => form.type, () => {
  if (form.categoryId && !filteredCategories.value.some((cat) => cat.id === form.categoryId)) {
    form.categoryId = ''
  }
})

watch(() => user.value?.id, (userId) => {
  if (userId && categories.value.length === 0) {
    loadCategories(userId)
  }
})

onMounted(() => {
  loadCategories(user.value?.id)
})
</script>
