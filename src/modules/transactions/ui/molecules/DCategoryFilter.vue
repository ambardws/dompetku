<template>
  <div class="relative w-full">
    <select
      v-model="selectedValue"
      :disabled="loading || categories.length === 0"
      class="w-full h-11 appearance-none px-3.5 pr-10 rounded-xl border border-rule bg-pill text-ink text-sm font-medium focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
      @change="handleChange"
    >
      <option value="">{{ locale === 'id' ? 'Semua Kategori' : 'All Categories' }}</option>
      <option
        v-for="category in categories"
        :key="category.id"
        :value="category.id"
      >
        {{ category.name }}
      </option>
    </select>

    <div class="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-muted">
      <svg
        class="w-4 h-4"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M19 9l-7 7-7-7"
        />
      </svg>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useLocale } from '~shared/composables/useLocale'

interface Category {
  id: string
  name: string
  icon?: string
}

interface Props {
  modelValue?: string
  categories: Category[]
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  loading: false
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  'change': [value: string]
}>()

const { locale } = useLocale()
const selectedValue = ref(props.modelValue || '')

watch(() => props.modelValue, (newValue) => {
  selectedValue.value = newValue || ''
})

const handleChange = () => {
  emit('update:modelValue', selectedValue.value)
  emit('change', selectedValue.value)
}
</script>
