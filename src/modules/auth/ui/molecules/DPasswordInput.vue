<template>
  <div class="w-full">
    <label v-if="label" :for="inputId" class="block text-xs font-semibold text-ink-2 mb-1.5">
      {{ label }}
      <span v-if="required" class="text-expense">*</span>
    </label>

    <div class="relative">
      <input
        :id="inputId"
        v-model="internalValue"
        :type="showPassword ? 'text' : 'password'"
        :placeholder="placeholder"
        :disabled="disabled"
        :class="inputClasses"
        @blur="$emit('blur')"
      />

      <button
        type="button"
        :disabled="disabled"
        class="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center text-muted hover:text-ink transition-colors disabled:cursor-not-allowed focus-ring"
        :aria-label="showPassword ? 'Hide password' : 'Show password'"
        @click="showPassword = !showPassword"
      >
        <DIcon :name="showPassword ? 'eye-off' : 'eye'" :size="16" />
      </button>
    </div>

    <p v-if="error" class="mt-1.5 text-xs font-medium text-expense flex items-center gap-1.5">
      <DIcon name="warning" :size="16" weight="fill" />
      <span>{{ error }}</span>
    </p>

    <p v-else-if="hint" class="mt-1.5 text-xs text-muted">
      {{ hint }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, useId } from 'vue'
import DIcon from '~modules/transactions/ui/atoms/DIcon.vue'

interface Props {
  modelValue: string
  label?: string
  placeholder?: string
  hint?: string
  error?: string
  disabled?: boolean
  required?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  label: '',
  placeholder: '',
  hint: '',
  error: '',
  disabled: false,
  required: false
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  blur: []
}>()

const showPassword = ref(false)
const inputId = useId()

const internalValue = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

const inputClasses = computed(() => {
  const base =
    'w-full h-11 rounded-xl border px-3.5 pr-11 text-sm transition-colors duration-200 focus:outline-none focus:ring-2 text-ink placeholder:text-muted'

  const state = props.error
    ? 'border-expense/60 focus:border-expense focus:ring-expense/20'
    : 'border-rule hover:border-muted/60 focus:border-accent focus:ring-accent/20'

  const disabled = props.disabled
    ? 'bg-tray text-muted cursor-not-allowed'
    : 'bg-pill'

  return `${base} ${state} ${disabled}`
})
</script>
