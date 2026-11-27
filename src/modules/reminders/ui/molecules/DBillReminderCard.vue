<template>
  <div class="surface-pill p-4 transition-colors" :class="cardClasses">
    <div class="flex items-center justify-between gap-3">
      <div class="flex items-center gap-3 min-w-0">
        <div class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" :class="iconBoxClass">
          <DIcon name="bell" :size="20" />
        </div>
        <div class="min-w-0">
          <p class="font-semibold text-sm text-ink truncate">{{ reminder.title }}</p>
          <p class="text-xs mt-0.5 tabular-nums" :class="dueDateColorClass">
            {{ dueDateText }}
          </p>
        </div>
      </div>

      <div class="text-right shrink-0">
        <p class="font-mono font-bold text-sm text-ink tabular-nums">
          {{ formatMoney(reminder.amount) }}
        </p>
        <label class="relative inline-flex items-center cursor-pointer mt-1.5">
          <input
            type="checkbox"
            :checked="reminder.isActive"
            class="sr-only peer"
            @change="toggleActive"
          />
          <div
            class="w-9 h-5 bg-rule peer-focus-visible:ring-2 peer-focus-visible:ring-accent rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-on-status after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-accent-strong"
          />
        </label>
      </div>
    </div>

    <div v-if="reminder.notes" class="mt-2.5 text-xs text-muted border-t border-rule/60 pt-2">
      {{ reminder.notes }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { BillReminder } from '~modules/reminders/domain/entities/BillReminder'
import DIcon from '~modules/transactions/ui/atoms/DIcon.vue'
import { useLocale } from '~shared/composables/useLocale'

interface Props { reminder: BillReminder }
const props = defineProps<Props>()
const emit = defineEmits<{ toggleActive: [id: string, isActive: boolean] }>()

const { locale, formatMoney } = useLocale()

const daysUntilDue = computed(() => {
  const today = new Date()
  const due = new Date(props.reminder.nextDueDate)
  return Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
})

const dueDateText = computed(() => {
  const days = daysUntilDue.value
  if (locale.value === 'id') {
    if (days < 0) return `Terlambat ${Math.abs(days)} hari`
    if (days === 0) return 'Jatuh tempo hari ini'
    if (days === 1) return 'Jatuh tempo besok'
    return `Jatuh tempo dalam ${days} hari`
  }
  if (days < 0) return `${Math.abs(days)} days overdue`
  if (days === 0) return 'Due today'
  if (days === 1) return 'Due tomorrow'
  return `Due in ${days} days`
})

const dueDateColorClass = computed(() => {
  const days = daysUntilDue.value
  if (days < 0) return 'text-expense font-semibold'
  if (days <= 3) return 'text-warning font-medium'
  return 'text-muted'
})

const cardClasses = computed(() => {
  const days = daysUntilDue.value
  if (days < 0) return '!border-expense/40'
  if (days <= 3) return '!border-warning/40'
  return ''
})

const iconBoxClass = computed(() => {
  const days = daysUntilDue.value
  if (days < 0) return 'bg-expense/15 text-expense'
  if (days <= 3) return 'bg-warning/15 text-warning'
  return 'bg-tray text-ink-2'
})

const toggleActive = () => emit('toggleActive', props.reminder.id, !props.reminder.isActive)
</script>
