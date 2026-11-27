<template>
  <div class="w-full">
    <label v-if="label" :for="inputId" class="block text-xs font-semibold text-ink-2 mb-1.5">
      {{ label }}
      <span v-if="required" class="text-expense">*</span>
    </label>

    <div class="relative">
      <input
        :id="inputId"
        ref="inputRef"
        :type="type"
        :value="modelValue"
        :placeholder="placeholder"
        :disabled="disabled"
        :required="required"
        :class="inputClasses"
        @input="handleInput"
        @blur="handleBlur"
        @focus="handleFocus"
      />

      <div v-if="$slots.suffix" class="absolute right-3 top-1/2 -translate-y-1/2 text-muted">
        <slot name="suffix" />
      </div>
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
import DIcon from './DIcon.vue'

interface Props {
  modelValue: string | number
  label?: string
  placeholder?: string
  type?: 'text' | 'number' | 'email' | 'password' | 'tel'
  disabled?: boolean
  required?: boolean
  error?: string
  hint?: string
}

const props = withDefaults(defineProps<Props>(), {
  type: 'text',
  disabled: false,
  required: false
})

const emit = defineEmits<{
  'update:modelValue': [value: string | number]
  blur: []
  focus: []
}>()

const inputRef = ref<HTMLInputElement>()
const inputId = useId()

const inputClasses = computed(() => {
  const base =
    'w-full h-11 rounded-xl border px-3.5 text-sm transition-colors duration-200 focus:outline-none focus:ring-2 text-ink placeholder:text-muted'

  const state = props.error
    ? 'border-expense/60 focus:border-expense focus:ring-expense/20'
    : 'border-rule hover:border-muted/60 focus:border-accent focus:ring-accent/20'

  const disabled = props.disabled
    ? 'bg-tray text-muted cursor-not-allowed'
    : 'bg-pill'

  return `${base} ${state} ${disabled}`
})

const handleInput = (event: Event) => {
  const target = event.target as HTMLInputElement
  const value = props.type === 'number' ? Number(target.value) : target.value
  emit('update:modelValue', value)
}

const handleBlur = () => {
  emit('blur')
}

const handleFocus = () => {
  emit('focus')
}

defineExpose({
  focus: () => inputRef.value?.focus()
})
</script>
