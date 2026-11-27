<template>
  <form class="space-y-4" @submit.prevent="handleSubmit">
    <!-- Type Selector -->
    <div>
      <label class="form-label">
        {{ locale === 'id' ? 'Tipe' : 'Type' }} <span class="text-expense">*</span>
      </label>
      <div class="grid grid-cols-2 gap-1 p-1 bg-tray rounded-xl">
        <button
          v-for="type in categoryTypes"
          :key="type.value"
          type="button"
          :class="[
            'h-10 px-4 rounded-lg font-semibold transition-all text-sm focus-ring',
            formData.type === type.value
              ? type.value === 'expense'
                ? 'bg-pill text-expense shadow-pill'
                : 'bg-pill text-income shadow-pill'
              : 'bg-transparent text-muted hover:text-ink',
            mode === 'edit' ? 'opacity-70 cursor-not-allowed' : ''
          ]"
          :disabled="mode === 'edit'"
          @click="formData.type = type.value"
        >
          {{ type.label }}
        </button>
      </div>
      <p v-if="mode === 'edit'" class="mt-1.5 text-xs text-muted">
        {{ locale === 'id' ? 'Tipe tidak dapat diubah setelah dibuat' : 'Type cannot be changed after creation' }}
      </p>
    </div>

    <!-- Name Input -->
    <DTextInput
      v-model="formData.name"
      :label="locale === 'id' ? 'Nama Kategori' : 'Category Name'"
      :placeholder="locale === 'id' ? 'Contoh: Makan & Minum' : 'e.g., Food & Dining'"
      required
      :error="errors.name"
      @blur="validateName"
    />

    <!-- Icon Picker -->
    <DIconPicker
      v-model="formData.icon"
      :label="locale === 'id' ? 'Ikon' : 'Icon'"
      :placeholder="locale === 'id' ? 'Pilih ikon' : 'Select an icon'"
      required
      :error="errors.icon"
    />

    <!-- Color Picker -->
    <DColorPicker
      v-model="formData.color"
      :label="locale === 'id' ? 'Warna' : 'Color'"
      required
      :error="errors.color"
    />

    <!-- Buttons -->
    <div class="flex gap-2.5 pt-2">
      <DButton
        v-if="mode === 'edit'"
        variant="secondary"
        size="lg"
        type="button"
        class="flex-1"
        @click="handleCancel"
      >
        {{ locale === 'id' ? 'Batal' : 'Cancel' }}
      </DButton>

      <DButton
        type="submit"
        size="lg"
        :loading="loading"
        :full-width="mode === 'create'"
        class="flex-1"
      >
        {{
          mode === 'create'
            ? (locale === 'id' ? 'Buat Kategori' : 'Create Category')
            : (locale === 'id' ? 'Simpan Perubahan' : 'Save Changes')
        }}
      </DButton>
    </div>
  </form>
</template>

<script setup lang="ts">
import { reactive, watch, computed } from 'vue'
import type { Category } from '~modules/categories/domain/entities/Category'
import DTextInput from '~modules/transactions/ui/atoms/DTextInput.vue'
import DIconPicker from '~modules/categories/ui/molecules/DIconPicker.vue'
import DColorPicker from '~modules/categories/ui/molecules/DColorPicker.vue'
import DButton from '~modules/transactions/ui/atoms/DButton.vue'
import { useLocale } from '~shared/composables/useLocale'

interface Props {
  mode?: 'create' | 'edit'
  category?: Category
  loading?: boolean
}

interface Emits {
  (e: 'submit', data: {
    name: string
    icon: string
    color: string
    type: 'income' | 'expense'
  }): void
  (e: 'cancel'): void
}

const props = withDefaults(defineProps<Props>(), {
  mode: 'create',
  loading: false,
})

const emit = defineEmits<Emits>()
const { locale } = useLocale()

const categoryTypes = computed(() => [
  { value: 'expense' as const, label: locale.value === 'id' ? 'Pengeluaran' : 'Expense' },
  { value: 'income' as const, label: locale.value === 'id' ? 'Pemasukan' : 'Income' },
])

const formData = reactive({
  name: '',
  icon: '',
  color: '#059669',
  type: 'expense' as 'income' | 'expense',
})

const errors = reactive({
  name: '',
  icon: '',
  color: '',
})

function resetErrors() {
  errors.name = ''
  errors.icon = ''
  errors.color = ''
}

function validateName() {
  if (!formData.name.trim()) {
    errors.name = locale.value === 'id' ? 'Nama kategori wajib diisi' : 'Category name is required'
    return false
  }
  errors.name = ''
  return true
}

function validateForm(): boolean {
  resetErrors()
  let isValid = true

  if (!formData.name.trim()) {
    errors.name = locale.value === 'id' ? 'Nama kategori wajib diisi' : 'Category name is required'
    isValid = false
  }

  if (!formData.icon.trim()) {
    errors.icon = locale.value === 'id' ? 'Ikon wajib dipilih' : 'Icon is required'
    isValid = false
  }

  const hexColorRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/
  if (!hexColorRegex.test(formData.color)) {
    errors.color = locale.value === 'id' ? 'Format warna tidak valid' : 'Invalid color format'
    isValid = false
  }

  return isValid
}

function handleSubmit() {
  if (!validateForm()) return

  emit('submit', {
    name: formData.name.trim(),
    icon: formData.icon,
    color: formData.color,
    type: formData.type,
  })

  if (props.mode === 'create') {
    resetForm()
  }
}

function handleCancel() {
  resetForm()
  emit('cancel')
}

function resetForm() {
  formData.name = ''
  formData.icon = ''
  formData.color = '#059669'
  formData.type = 'expense'
  resetErrors()
}

watch(
  () => props.category,
  (category) => {
    if (category && props.mode === 'edit') {
      formData.name = category.name
      formData.icon = category.icon
      formData.color = category.color
      formData.type = category.type
    }
  },
  { immediate: true }
)
</script>
