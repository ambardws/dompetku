<template>
  <div class="surface-pill p-4">
    <div class="flex items-center justify-between gap-3">
      <div class="flex items-center gap-3 min-w-0">
        <div
          class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
          :class="transaction.type === 'income' ? 'bg-income/15 text-income' : 'bg-expense/15 text-expense'"
        >
          <DIcon :name="transaction.type === 'income' ? 'plus' : 'minus'" :size="20" weight="bold" />
        </div>
        <div class="min-w-0">
          <p class="font-semibold text-sm text-ink truncate">{{ transaction.category }}</p>
          <p class="text-xs text-muted mt-0.5 tabular-nums">
            {{ frequencyLabel }} · {{ locale === 'id' ? 'Berikutnya' : 'Next' }}: {{ formatDate(transaction.nextDate) }}
          </p>
        </div>
      </div>

      <div class="text-right shrink-0">
        <p
          class="font-mono font-bold text-sm tabular-nums"
          :class="transaction.type === 'income' ? 'text-income' : 'text-expense'"
        >
          {{ transaction.type === 'income' ? '+' : '-' }}{{ formatMoney(transaction.amount) }}
        </p>
        <div class="mt-1.5 flex items-center justify-end gap-1.5">
          <button
            type="button"
            class="w-7 h-7 rounded-lg inline-flex items-center justify-center text-muted hover:text-ink hover:bg-tray transition-colors focus-ring"
            :aria-label="t.common.edit"
            @click="emit('edit', transaction)"
          >
            <DIcon name="edit" :size="16" />
          </button>
          <button
            type="button"
            class="w-7 h-7 rounded-lg inline-flex items-center justify-center text-muted hover:text-expense hover:bg-expense/10 transition-colors focus-ring"
            :aria-label="t.common.delete"
            @click="emit('delete', transaction)"
          >
            <DIcon name="trash" :size="16" />
          </button>
          <label class="relative inline-flex items-center cursor-pointer ml-1">
            <input
              type="checkbox"
              :checked="transaction.isActive"
              class="sr-only peer"
              @change="toggleActive"
            />
            <div
              class="w-9 h-5 bg-rule peer-focus-visible:ring-2 peer-focus-visible:ring-accent rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-on-status after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-accent-strong"
            />
          </label>
        </div>
      </div>
    </div>

    <div v-if="transaction.note" class="mt-2.5 text-xs text-muted border-t border-rule/60 pt-2">
      {{ transaction.note }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { RecurringTransaction } from '~modules/recurring/domain/entities/RecurringTransaction'
import DIcon from '~modules/transactions/ui/atoms/DIcon.vue'
import { useLocale } from '~shared/composables/useLocale'

interface Props {
  transaction: RecurringTransaction
}

const props = defineProps<Props>()
const emit = defineEmits<{
  toggleActive: [id: string, isActive: boolean]
  edit: [transaction: RecurringTransaction]
  delete: [transaction: RecurringTransaction]
}>()

const { locale, t, formatMoney, formatDate } = useLocale()

const frequencyLabel = computed(() => {
  const labels: Record<string, string> = locale.value === 'id'
    ? { daily: 'Harian', weekly: 'Mingguan', monthly: 'Bulanan' }
    : { daily: 'Daily', weekly: 'Weekly', monthly: 'Monthly' }
  return labels[props.transaction.frequency] || props.transaction.frequency
})

const toggleActive = () => {
  emit('toggleActive', props.transaction.id, !props.transaction.isActive)
}
</script>
