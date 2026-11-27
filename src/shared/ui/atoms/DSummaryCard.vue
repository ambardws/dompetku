<template>
  <div class="surface-pill relative overflow-hidden p-5 transition-all duration-200 hover:shadow-pill-hover">
    <div class="relative z-10">
      <div class="flex items-center gap-2 mb-2">
        <div :class="['w-7 h-7 rounded-lg flex items-center justify-center', iconBoxClass]">
          <slot name="icon">
            <DIcon name="wallet" :size="16" />
          </slot>
        </div>
        <p class="text-xs font-medium text-muted">{{ label }}</p>
      </div>

      <p :class="['text-2xl font-mono font-bold tabular-nums mb-1', valueClass]">
        {{ formattedValue }}
      </p>

      <p v-if="subtitle" class="text-xs text-muted">{{ subtitle }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import DIcon from '~modules/transactions/ui/atoms/DIcon.vue'

interface Props {
  label: string
  value: number
  variant?: 'balance' | 'income' | 'expense' | 'neutral'
  subtitle?: string
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'neutral'
})

const formattedValue = computed(() => {
  return 'Rp ' + Math.abs(props.value).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')
})

const iconBoxClass = computed(() => {
  switch (props.variant) {
    case 'income':
      return 'bg-income/15 text-income'
    case 'expense':
      return 'bg-expense/15 text-expense'
    case 'balance':
      return 'bg-accent/15 text-accent'
    default:
      return 'bg-tray text-ink-2'
  }
})

const valueClass = computed(() => {
  if (props.variant === 'balance') {
    return props.value >= 0 ? 'text-ink' : 'text-expense'
  }
  return 'text-ink'
})
</script>
