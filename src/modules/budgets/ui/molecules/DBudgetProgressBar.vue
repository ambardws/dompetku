<template>
  <div class="space-y-2">
    <div class="flex items-center justify-between text-sm">
      <span class="font-semibold text-ink">{{ categoryName }}</span>
      <span class="text-ink-2 font-mono text-xs tabular-nums">
        {{ formatAmount(spent) }} / {{ formatAmount(budget) }}
      </span>
    </div>

    <!-- Progress Bar -->
    <div class="w-full bg-rule/60 rounded-full h-2.5 overflow-hidden">
      <div
        :class="[
          'h-full rounded-full transition-all duration-500 ease-out',
          status === 'safe' ? 'bg-income' :
          status === 'warning' ? 'bg-warning' :
          'bg-expense'
        ]"
        :style="{ width: `${Math.min(percentage, 100)}%` }"
      />
    </div>

    <!-- Status Text -->
    <div class="flex items-center justify-between text-xs">
      <span
        :class="[
          'font-semibold tabular-nums',
          status === 'safe' ? 'text-income' :
          status === 'warning' ? 'text-warning' :
          'text-expense'
        ]"
      >
        {{ percentage }}% {{ locale === 'id' ? 'terpakai' : 'used' }}
        <span v-if="status === 'warning'"> · {{ locale === 'id' ? 'Mendekati batas' : 'Approaching limit' }}</span>
        <span v-else-if="status === 'exceeded'"> · {{ locale === 'id' ? 'Melebihi anggaran' : 'Budget exceeded' }}</span>
      </span>
      <span class="text-muted font-mono tabular-nums">
        {{ formatAmount(remaining) }} {{ locale === 'id' ? 'sisa' : 'left' }}
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useLocale } from '~shared/composables/useLocale'

interface Props {
  categoryName: string
  budget: number
  spent: number
  remaining: number
  percentage: number
  status: 'safe' | 'warning' | 'exceeded'
}

defineProps<Props>()
const { locale } = useLocale()

const formatAmount = (amount: number): string => {
  return Math.abs(amount).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}
</script>
