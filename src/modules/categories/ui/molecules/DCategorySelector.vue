<template>
  <div ref="containerRef" class="w-full">
    <label v-if="label" class="form-label">
      {{ label }}
      <span v-if="required" class="text-expense">*</span>
    </label>

    <div class="relative">
      <button
        type="button"
        :disabled="disabled || loading"
        :class="buttonClasses"
        class="w-full h-11 px-3.5 text-left border rounded-xl focus:outline-none focus:ring-2 transition-colors bg-pill text-ink disabled:bg-tray disabled:text-muted disabled:cursor-not-allowed flex items-center justify-between"
        @click="toggleDropdown"
      >
        <span v-if="selectedCategory" class="flex items-center gap-2.5 min-w-0">
          <span class="text-lg leading-none">{{ selectedCategory.icon }}</span>
          <span class="text-sm font-medium text-ink truncate">{{ selectedCategory.name }}</span>
        </span>
        <span v-else class="text-sm text-muted">{{ placeholder }}</span>

        <DIcon
          name="chevron-down"
          :size="16"
          class="text-muted transition-transform shrink-0"
          :class="{ 'rotate-180': isOpen }"
        />
      </button>

      <!-- Dropdown -->
      <div
        v-if="isOpen"
        class="absolute z-dropdown w-full mt-2 bg-pill border border-rule rounded-2xl shadow-popover max-h-60 overflow-auto animate-fade-in"
      >
        <div v-if="loading" class="p-4 text-center text-sm text-muted">
          {{ locale === 'id' ? 'Memuat kategori...' : 'Loading categories...' }}
        </div>

        <div v-else-if="categories.length === 0" class="p-4 text-center text-sm text-muted">
          {{ locale === 'id' ? 'Belum ada kategori' : 'No categories available' }}
        </div>

        <button
          v-for="category in categories"
          :key="category.id"
          type="button"
          class="w-full px-4 py-3 text-left hover:bg-tray transition-colors flex items-center gap-3 border-b border-rule/60 last:border-0"
          :class="{ 'bg-accent/10': modelValue === category.id }"
          @click="selectCategory(category)"
        >
          <span class="text-lg leading-none">{{ category.icon }}</span>
          <span class="flex-1 text-sm font-medium text-ink truncate">{{ category.name }}</span>
          <span
            v-if="modelValue === category.id"
            class="w-5 h-5 rounded-full bg-accent-strong text-accent-fg flex items-center justify-center shrink-0"
          >
            <DIcon name="check" :size="12" weight="bold" />
          </span>
        </button>
      </div>
    </div>

    <p v-if="error" class="mt-1.5 text-xs text-expense animate-fade-in">
      {{ error }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import type { Category } from '~modules/categories/domain/entities/Category'
import DIcon from '~modules/transactions/ui/atoms/DIcon.vue'
import { useLocale } from '~shared/composables/useLocale'

interface Props {
  modelValue: string | null
  categories: Category[]
  label?: string
  placeholder?: string
  error?: string
  disabled?: boolean
  required?: boolean
  loading?: boolean
}

interface Emits {
  (e: 'update:modelValue', value: string): void
}

const props = withDefaults(defineProps<Props>(), {
  label: '',
  placeholder: 'Select category',
  error: '',
  disabled: false,
  required: false,
  loading: false,
})

const emit = defineEmits<Emits>()
const { locale } = useLocale()

const isOpen = ref(false)
const containerRef = ref<HTMLElement | null>(null)

const selectedCategory = computed(() => {
  return props.categories.find((cat) => cat.id === props.modelValue)
})

const buttonClasses = computed(() => ({
  'border-rule hover:border-muted/60 focus:border-accent focus:ring-accent/20': !props.error,
  'border-expense focus:border-expense focus:ring-expense/20': props.error,
}))

function toggleDropdown() {
  if (!props.disabled && !props.loading) {
    isOpen.value = !isOpen.value
  }
}

function selectCategory(category: Category) {
  emit('update:modelValue', category.id)
  isOpen.value = false
}

function closeDropdown(event: MouseEvent) {
  const target = event.target as Node
  if (containerRef.value && !containerRef.value.contains(target)) {
    isOpen.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', closeDropdown)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', closeDropdown)
})
</script>
