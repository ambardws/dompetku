<template>
  <button
    :class="buttonClasses"
    :disabled="disabled || loading"
    :type="type"
    @click="handleClick"
  >
    <span
      v-if="loading"
      class="inline-block h-4 w-4 rounded-full border-2 border-current border-t-transparent animate-spin shrink-0"
      aria-hidden="true"
    />
    <slot />
  </button>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'danger-ghost'
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
  loading?: boolean
  type?: 'button' | 'submit' | 'reset'
  fullWidth?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'primary',
  size: 'md',
  disabled: false,
  loading: false,
  type: 'button',
  fullWidth: false
})

const emit = defineEmits<{
  click: [event: MouseEvent]
}>()

const buttonClasses = computed(() => {
  const base =
    'inline-flex items-center justify-center gap-2 font-semibold rounded-full transition-all duration-200 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 whitespace-nowrap focus-ring'

  const variants: Record<NonNullable<Props['variant']>, string> = {
    primary: 'bg-accent-strong text-accent-fg hover:brightness-110 shadow-sm',
    secondary: 'bg-tray text-ink hover:bg-tray-hover',
    outline: 'border border-rule bg-pill text-ink hover:border-accent hover:text-accent',
    ghost: 'text-ink-2 hover:bg-tray hover:text-ink',
    danger: 'bg-expense text-white hover:bg-expense-dark shadow-sm',
    'danger-ghost': 'text-expense hover:bg-expense/10'
  }

  const sizes: Record<NonNullable<Props['size']>, string> = {
    sm: 'px-3.5 py-1.5 text-xs',
    md: 'px-5 py-2.5 text-sm',
    lg: 'px-6 py-3 text-sm'
  }

  const width = props.fullWidth ? 'w-full' : ''

  return `${base} ${variants[props.variant]} ${sizes[props.size]} ${width}`
})

const handleClick = (event: MouseEvent) => {
  if (!props.disabled && !props.loading) {
    emit('click', event)
  }
}
</script>
