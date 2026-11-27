<template>
  <div ref="containerRef" class="w-full">
    <label v-if="label" class="form-label">
      {{ label }}
      <span v-if="required" class="text-expense">*</span>
    </label>

    <div class="flex gap-2">
      <!-- Color Preview -->
      <button
        type="button"
        :disabled="disabled"
        class="w-11 h-11 rounded-xl border transition-all disabled:opacity-50 disabled:cursor-not-allowed focus-ring shrink-0"
        :style="{ backgroundColor: modelValue }"
        :class="buttonClasses"
        @click="toggleDropdown"
      >
        <span class="sr-only">Selected color</span>
      </button>

      <!-- Hex Input -->
      <input
        v-model="internalValue"
        type="text"
        placeholder="#059669"
        maxlength="7"
        :disabled="disabled"
        :class="inputClasses"
        class="flex-1 h-11 px-3.5 text-sm font-mono border rounded-xl uppercase focus:outline-none focus:ring-2 transition-colors bg-pill text-ink placeholder:text-muted disabled:bg-tray disabled:cursor-not-allowed"
        @input="handleInput"
      />
    </div>

    <!-- Color Palette Dropdown -->
    <div
      v-if="isOpen"
      class="mt-2 p-3.5 bg-pill border border-rule rounded-2xl shadow-popover animate-fade-in"
    >
      <p class="text-xs font-medium text-muted mb-2.5">
        {{ locale === 'id' ? 'Warna populer:' : 'Popular colors:' }}
      </p>
      <div class="grid grid-cols-5 sm:grid-cols-10 gap-2">
        <button
          v-for="color in colors"
          :key="color"
          type="button"
          class="w-full aspect-square rounded-lg transition-all border-2"
          :class="
            modelValue.toUpperCase() === color.toUpperCase()
              ? 'border-ink ring-2 ring-accent/30 scale-105'
              : 'border-rule hover:border-muted'
          "
          :style="{ backgroundColor: color }"
          @click="selectColor(color)"
        >
          <span class="sr-only">{{ color }}</span>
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
import { useLocale } from '~shared/composables/useLocale'

interface Props {
  modelValue: string
  label?: string
  error?: string
  disabled?: boolean
  required?: boolean
}

interface Emits {
  (e: 'update:modelValue', value: string): void
}

const props = withDefaults(defineProps<Props>(), {
  label: '',
  error: '',
  disabled: false,
  required: false,
})

const emit = defineEmits<Emits>()
const { locale } = useLocale()

const isOpen = ref(false)
const containerRef = ref<HTMLElement | null>(null)

// User-selectable category swatch hex values (data, not UI chrome)
const colors = [
  '#059669', '#10B981', '#34D399', '#0C5742', '#0D9488',
  '#0891B2', '#0284C7', '#2563EB', '#4F46E5', '#7C3AED',
  '#E11D48', '#F43F5E', '#EA580C', '#F97316', '#D97706',
  '#CA8A04', '#65A30D', '#475569', '#64748B', '#334155',
]

const internalValue = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
})

const buttonClasses = computed(() => ({
  'border-rule': !props.error,
  'border-expense': props.error,
}))

const inputClasses = computed(() => ({
  'border-rule hover:border-muted/60 focus:border-accent focus:ring-accent/20': !props.error,
  'border-expense focus:border-expense focus:ring-expense/20': props.error,
}))

function toggleDropdown() {
  if (!props.disabled) {
    isOpen.value = !isOpen.value
  }
}

function selectColor(color: string) {
  emit('update:modelValue', color)
  isOpen.value = false
}

function handleInput(event: Event) {
  const target = event.target as HTMLInputElement
  let value = target.value

  if (value && !value.startsWith('#')) {
    value = '#' + value
  }

  value = value.toUpperCase()
  emit('update:modelValue', value)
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
