<template>
  <form class="space-y-5" @submit.prevent="handleSubmit">
    <div class="space-y-5">
      <div class="grid grid-cols-2 gap-1 p-1 bg-tray rounded-xl w-full">
        <button
          v-for="type in transactionTypes"
          :key="type.value"
          type="button"
          :class="[
            'relative h-10 px-3 rounded-lg text-sm font-semibold transition-all duration-200 w-full inline-flex items-center justify-center gap-1.5 focus-ring',
            formData.type === type.value
              ? type.value === 'income'
                ? 'bg-pill text-income shadow-pill'
                : 'bg-pill text-expense shadow-pill'
              : 'bg-transparent text-muted hover:text-ink'
          ]"
          @click="formData.type = type.value"
        >
          <DIcon :name="type.icon" :size="16" />
          {{ type.label }}
        </button>
      </div>

      <DInputAmount
        v-model="formData.amount"
        :label="locale === 'id' ? 'Nominal' : 'Amount'"
        required
        :error="errors.amount"
        :hint="locale === 'id' ? 'Masukkan jumlah transaksi' : 'Enter transaction amount'"
        :quick-amounts="[10000, 25000, 50000, 100000]"
      />

      <DCategorySelector
        v-model="formData.categoryId"
        :categories="filteredCategories"
        :label="locale === 'id' ? 'Kategori' : 'Category'"
        :placeholder="locale === 'id' ? 'Pilih kategori' : 'Select category'"
        required
        :loading="loadingCategories"
        :error="errors.category"
      />

      <DDatePicker
        v-model="formData.transactionDate"
        :label="locale === 'id' ? 'Tanggal Transaksi' : 'Transaction Date'"
        :placeholder="locale === 'id' ? 'Pilih tanggal transaksi' : 'Select transaction date'"
        :hint="locale === 'id' ? 'Kosongkan untuk memakai tanggal hari ini' : 'Leave empty to use today\'s date'"
      />

      <DTextInput
        v-model="formData.note"
        :label="locale === 'id' ? 'Catatan (Opsional)' : 'Note (Optional)'"
        :placeholder="locale === 'id' ? 'Tambah catatan...' : 'Add a note...'"
        :error="errors.note"
      />
    </div>

    <div class="flex gap-3 pt-2">
      <DButton
        v-if="mode === 'edit'"
        variant="secondary"
        size="lg"
        type="button"
        class="flex-1"
        @click="handleCancel"
      >
        <DIcon name="close" :size="16" />
        {{ locale === 'id' ? 'Batal' : 'Cancel' }}
      </DButton>

      <DButton
        type="submit"
        size="lg"
        :loading="loading"
        :full-width="mode === 'create'"
        class="flex-1"
      >
        <DIcon name="check" :size="16" />
        {{
          mode === 'create'
            ? (locale === 'id' ? 'Tambah Transaksi' : 'Add Transaction')
            : (locale === 'id' ? 'Simpan Perubahan' : 'Save Changes')
        }}
      </DButton>
    </div>
  </form>
</template>

<script setup lang="ts">
import { ref, reactive, watch, computed, onMounted } from 'vue'
import type { Transaction, TransactionType } from '~modules/transactions/domain/entities/Transaction'
import type { Category } from '~modules/categories/domain/entities/Category'
import { GetCategoriesUseCase } from '~modules/categories/application/use-cases/GetCategoriesUseCase'
import { InitializeDefaultCategoriesUseCase } from '~modules/categories/application/use-cases/InitializeDefaultCategoriesUseCase'
import DButton from '../atoms/DButton.vue'
import DIcon from '../atoms/DIcon.vue'
import DTextInput from '../atoms/DTextInput.vue'
import DInputAmount from '../molecules/DInputAmount.vue'
import DDatePicker from '../molecules/DDatePicker.vue'
import DCategorySelector from '~modules/categories/ui/molecules/DCategorySelector.vue'
import { useAuth } from '~shared/composables/useAuth'
import { useRepositories } from '~shared/composables/useRepositories'
import { useLocale } from '~shared/composables/useLocale'

interface Props {
  mode?: 'create' | 'edit'
  transaction?: Transaction
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  mode: 'create',
  loading: false
})

const emit = defineEmits<{
  submit: [data: {
    type: TransactionType
    amount: number
    category: string
    categoryId?: string
    note?: string
    transactionDate?: Date
  }]
  cancel: []
}>()

const { user } = useAuth()
const { locale } = useLocale()
const { categories: categoryRepository } = useRepositories()
const categories = ref<Category[]>([])
const loadingCategories = ref(false)

const transactionTypes = computed(() => [
  { value: 'income' as TransactionType, label: locale.value === 'id' ? 'Pemasukan' : 'Income', icon: 'plus' as const },
  { value: 'expense' as TransactionType, label: locale.value === 'id' ? 'Pengeluaran' : 'Expense', icon: 'minus' as const }
])

const formData = reactive({
  type: 'expense' as TransactionType,
  amount: 0,
  category: '',
  categoryId: null as string | null,
  note: '',
  transactionDate: '' as string
})

const filteredCategories = computed(() => {
  return categories.value.filter((cat) => cat.type === formData.type)
})

const errors = reactive({
  amount: '',
  category: '',
  note: ''
})

const resetErrors = () => {
  errors.amount = ''
  errors.category = ''
  errors.note = ''
}

const validateForm = (): boolean => {
  resetErrors()
  let isValid = true

  if (formData.amount <= 0) {
    errors.amount = locale.value === 'id' ? 'Nominal harus lebih dari 0' : 'Amount must be greater than 0'
    isValid = false
  }

  if (!formData.categoryId) {
    errors.category = locale.value === 'id' ? 'Kategori wajib dipilih' : 'Category cannot be empty'
    isValid = false
  }

  return isValid
}

const handleSubmit = () => {
  if (!validateForm()) return

  const selectedCategory = categories.value.find((cat) => cat.id === formData.categoryId)
  const categoryName = selectedCategory?.name || formData.category

  const transactionDate = formData.transactionDate
    ? new Date(formData.transactionDate)
    : undefined

  emit('submit', {
    type: formData.type,
    amount: formData.amount,
    category: categoryName,
    categoryId: formData.categoryId || undefined,
    note: formData.note.trim() || undefined,
    transactionDate
  })

  if (props.mode === 'create') {
    resetForm()
  }
}

const handleCancel = () => {
  resetForm()
  emit('cancel')
}

const resetForm = () => {
  formData.type = 'expense'
  formData.amount = 0
  formData.category = ''
  formData.categoryId = null
  formData.note = ''
  formData.transactionDate = ''
  resetErrors()
}

watch(() => props.transaction, (transaction) => {
  if (transaction && props.mode === 'edit') {
    formData.type = transaction.type
    formData.amount = transaction.amount
    formData.category = transaction.category
    formData.categoryId = transaction.categoryId || null
    formData.note = transaction.note || ''

    if (transaction.transactionDate) {
      const date = new Date(transaction.transactionDate)
      formData.transactionDate = date.toISOString().split('T')[0] || ''
    }
  }
}, { immediate: true })

const loadCategories = async (userId?: string) => {
  if (!userId || loadingCategories.value) return

  loadingCategories.value = true
  try {
    const getCategoriesUseCase = new GetCategoriesUseCase(categoryRepository)
    categories.value = await getCategoriesUseCase.execute({ userId })

    if (categories.value.length === 0) {
      const initUseCase = new InitializeDefaultCategoriesUseCase(categoryRepository)
      categories.value = await initUseCase.execute(userId)
    }
  } catch (error) {
    console.error('[DTransactionForm] Failed to load categories:', error)
  } finally {
    loadingCategories.value = false
  }
}

watch(() => formData.type, () => {
  if (formData.categoryId && !filteredCategories.value.some((cat) => cat.id === formData.categoryId)) {
    formData.categoryId = null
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
