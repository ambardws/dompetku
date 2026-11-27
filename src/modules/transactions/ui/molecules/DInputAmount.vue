<template>
  <div class="w-full">
    <label v-if="label" class="form-label">
      {{ label }}
      <span v-if="required" class="text-expense">*</span>
    </label>

    <div class="relative">
      <div class="relative">
        <div class="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-muted font-mono font-medium select-none">
          Rp
        </div>

        <input
          :value="displayValue"
          type="text"
          inputmode="decimal"
          :placeholder="placeholder"
          :disabled="disabled"
          :class="inputClasses"
          class="w-full h-11 rounded-xl border px-3.5 pl-11 text-sm font-mono tabular-nums transition-colors duration-200 focus:outline-none focus:ring-2 text-ink placeholder:text-muted"
          @input="handleInput"
          @blur="handleBlur"
          @focus="handleFocus"
        />
      </div>

      <div v-if="quickAmounts.length > 0" class="mt-2 flex flex-wrap gap-1.5">
        <button
          v-for="quick in quickAmounts"
          :key="quick"
          type="button"
          :disabled="disabled"
          class="h-7 px-2.5 text-xs font-mono font-medium tabular-nums text-accent bg-accent/10 hover:bg-accent/20 rounded-lg transition-colors disabled:opacity-50"
          @click="setQuickAmount(quick)"
        >
          {{ formatQuickAmount(quick) }}
        </button>
      </div>
    </div>

    <p v-if="error" class="mt-1.5 text-xs font-medium text-expense animate-slide-down">
      {{ error }}
    </p>

    <p v-else-if="hint" class="mt-1.5 text-xs text-muted">
      {{ hint }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

interface Props {
  modelValue: number
  label?: string
  placeholder?: string
  disabled?: boolean
  required?: boolean
  error?: string
  hint?: string
  quickAmounts?: number[]
}

const props = withDefaults(defineProps<Props>(), {
  placeholder: '0',
  disabled: false,
  required: false,
  quickAmounts: () => [10000, 25000, 50000]
})

const emit = defineEmits<{
  'update:modelValue': [value: number]
}>()

const isFocused = ref(false)

const displayValue = computed(() => {
  if (props.modelValue === 0) return '0'
  return formatNumber(props.modelValue)
})

const inputClasses = computed(() => {
  const state = props.error
    ? 'border-expense focus:border-expense focus:ring-expense/20'
    : isFocused.value
    ? 'border-accent focus:border-accent focus:ring-accent/20'
    : 'border-rule hover:border-muted/60 focus:border-accent focus:ring-accent/20'
  const surface = props.disabled ? 'bg-tray text-muted cursor-not-allowed opacity-70' : 'bg-pill'

  return `${state} ${surface}`
})

const formatNumber = (num: number): string => {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}

const parseNumber = (str: string): number => {
  const cleaned = str.replace(/\./g, '').replace(/[^\d]/g, '')
  return parseInt(cleaned) || 0
}

const formatQuickAmount = (amount: number): string => {
  if (amount >= 1000000) {
    return `${amount / 1000000}jt`
  }
  if (amount >= 1000) {
    return `${amount / 1000}k`
  }
  return amount.toString()
}

const handleInput = (event: Event) => {
  const target = event.target as HTMLInputElement
  const value = parseNumber(target.value)
  emit('update:modelValue', value)
}

const handleBlur = () => {
  isFocused.value = false
}

const handleFocus = () => {
  isFocused.value = true
}

const setQuickAmount = (amount: number) => {
  emit('update:modelValue', amount)
}
</script>
