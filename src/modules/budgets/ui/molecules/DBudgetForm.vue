<template>
  <form class="space-y-4" @submit.prevent="handleSubmit">
    <!-- Category Selection -->
    <div>
      <label class="form-label">
        {{ locale === 'id' ? 'Kategori' : 'Category' }}
      </label>
      <DCategorySelector
        v-model="form.categoryId"
        :categories="expenseCategories"
        :placeholder="locale === 'id' ? 'Pilih kategori pengeluaran' : 'Select expense category'"
        class="w-full"
      />
      <p v-if="errors.categoryId" class="mt-1.5 text-xs text-expense flex items-center gap-1">
        <DIcon name="warning" :size="16" />
        {{ errors.categoryId }}
      </p>
    </div>

    <!-- Budget Amount -->
    <div>
      <label class="form-label">
        {{ locale === 'id' ? 'Nominal Anggaran (Bulanan)' : 'Budget Amount (Monthly)' }}
      </label>
      <DInputAmount
        v-model="form.amount"
        placeholder="0"
        :quick-amounts="[100000, 500000, 1000000]"
        class="w-full"
      />
      <p v-if="errors.amount" class="mt-1.5 text-xs text-expense flex items-center gap-1">
        <DIcon name="warning" :size="16" />
        {{ errors.amount }}
      </p>
      <p class="mt-1.5 text-xs text-muted flex items-center gap-1.5">
        <DIcon name="info" :size="16" />
        {{
          locale === 'id'
            ? 'Anggaran berlaku bulanan dan reset otomatis di awal bulan'
            : 'Budget applies monthly and resets at the beginning of each month'
        }}
      </p>
    </div>

    <!-- Existing Budget Notice -->
    <div
      v-if="existingBudget"
      class="bg-accent/10 border border-accent/25 rounded-xl p-3.5"
    >
      <div class="flex items-start gap-2.5">
        <DIcon name="info" :size="16" class="text-accent mt-0.5 shrink-0" />
        <div class="text-xs leading-relaxed">
          <p class="font-semibold text-ink">
            {{
              locale === 'id'
                ? 'Anggaran kategori ini sudah ada'
                : 'Budget for this category already exists'
            }}
          </p>
          <p class="text-ink-2 mt-0.5 tabular-nums">
            {{ locale === 'id' ? 'Akan diperbarui dari' : 'Will update from' }}
            <span class="font-mono font-semibold text-ink">{{ formatMoney(existingBudget.amount) }}</span>
            {{ locale === 'id' ? 'menjadi' : 'to' }}
            <span class="font-mono font-semibold text-accent">{{ formatMoney(form.amount) }}</span>
          </p>
        </div>
      </div>
    </div>

    <!-- Action Buttons -->
    <div class="flex gap-2.5 pt-2">
      <DButton
        type="submit"
        size="lg"
        :loading="loading"
        class="flex-1"
      >
        <DIcon v-if="!loading" name="check" :size="16" />
        {{
          existingBudget
            ? (locale === 'id' ? 'Perbarui Anggaran' : 'Update Budget')
            : (locale === 'id' ? 'Simpan Anggaran' : 'Set Budget')
        }}
      </DButton>
      <DButton
        v-if="existingBudget"
        type="button"
        variant="ghost"
        size="lg"
        :loading="deleting"
        class="px-3.5 text-expense hover:bg-expense/10"
        @click="handleDelete"
      >
        <DIcon name="trash" :size="16" />
      </DButton>
    </div>
  </form>
</template>

<script setup lang="ts">
import { ref, reactive, watch, computed } from 'vue'
import type { Category } from '~modules/categories/domain/entities/Category'
import type { Budget } from '~modules/budgets/domain/entities/Budget'
import DCategorySelector from '~modules/categories/ui/molecules/DCategorySelector.vue'
import DInputAmount from '~modules/transactions/ui/molecules/DInputAmount.vue'
import DButton from '~modules/transactions/ui/atoms/DButton.vue'
import DIcon from '~modules/transactions/ui/atoms/DIcon.vue'
import { useLocale } from '~shared/composables/useLocale'

interface Props {
  categories: Category[]
  budget?: Budget
  loading?: boolean
}

interface Emits {
  (e: 'submit', data: { categoryId: string; amount: number }): void
  (e: 'delete'): void
}

const props = withDefaults(defineProps<Props>(), {
  loading: false
})

const emit = defineEmits<Emits>()
const { locale, formatMoney } = useLocale()

const form = reactive({
  categoryId: props.budget?.categoryId || '',
  amount: props.budget?.amount || 0
})

const errors = reactive<Record<string, string>>({})
const deleting = ref(false)

const expenseCategories = computed(() =>
  props.categories.filter(c => c.type === 'expense')
)

const existingBudget = computed(() => {
  if (form.categoryId && props.budget?.categoryId === form.categoryId) {
    return props.budget
  }
  return null
})

watch(() => props.budget, (newBudget) => {
  if (newBudget) {
    form.categoryId = newBudget.categoryId
    form.amount = newBudget.amount
  } else {
    form.categoryId = ''
    form.amount = 0
  }
  clearErrors()
}, { immediate: false })

watch(() => props.loading, (isLoading, wasLoading) => {
  if (wasLoading && !isLoading && !props.budget) {
    form.categoryId = ''
    form.amount = 0
    clearErrors()
  }
})

function validate(): boolean {
  clearErrors()
  let isValid = true

  if (!form.categoryId) {
    errors.categoryId = locale.value === 'id' ? 'Kategori harus dipilih' : 'Category must be selected'
    isValid = false
  }

  const amountNum = Number(form.amount)
  if (!amountNum || amountNum <= 0 || isNaN(amountNum)) {
    errors.amount = locale.value === 'id' ? 'Nominal harus lebih dari 0' : 'Amount must be greater than 0'
    isValid = false
  }

  return isValid
}

function handleSubmit() {
  if (!validate()) return

  emit('submit', {
    categoryId: form.categoryId,
    amount: Number(form.amount)
  })
}

function handleDelete() {
  emit('delete')
}

function clearErrors() {
  Object.keys(errors).forEach(key => {
    delete errors[key]
  })
}
</script>
