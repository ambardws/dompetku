<template>
  <div
    class="surface-pill px-3.5 py-3 flex items-center justify-between gap-3 transition-all duration-200 hover:shadow-pill-hover group"
  >
    <div class="flex items-center gap-3 flex-1 min-w-0">
      <div
        :class="[
          'w-10 h-10 rounded-xl flex items-center justify-center shrink-0',
          transaction.type === 'income'
            ? 'bg-accent/12 text-accent'
            : 'bg-tray text-ink-2'
        ]"
      >
        <DIcon
          :name="transaction.type === 'income' ? 'arrow-down' : 'arrow-up'"
          :size="17"
          weight="bold"
        />
      </div>

      <div class="flex-1 min-w-0">
        <p class="font-semibold text-sm text-ink truncate" :title="transaction.category">
          {{ transaction.category }}
        </p>
        <p class="text-xs text-muted truncate mt-0.5" :title="transaction.note || undefined">
          <template v-if="transaction.note">{{ transaction.note }} · </template>{{ formatDate(transaction.transactionDate) }}
        </p>
      </div>
    </div>

    <div class="flex items-center gap-2 shrink-0">
      <p
        :class="[
          'font-bold text-sm tabular-nums text-right',
          transaction.type === 'income' ? 'text-accent' : 'text-ink'
        ]"
      >
        {{ formatMoney(transaction.amount, { type: transaction.type }) }}
      </p>

      <div class="flex items-center gap-0.5 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100 transition-opacity">
        <button
          type="button"
          class="p-1.5 rounded-lg text-muted hover:text-accent hover:bg-tray transition-colors active:scale-95 focus-ring"
          :aria-label="`${t.common.edit} ${transaction.category}`"
          @click="emit('edit', transaction)"
        >
          <DIcon name="edit" :size="15" />
        </button>
        <button
          type="button"
          class="p-1.5 rounded-lg text-muted hover:text-expense hover:bg-expense/10 transition-colors active:scale-95 focus-ring"
          :aria-label="`${t.common.delete} ${transaction.category}`"
          @click="emit('delete', transaction)"
        >
          <DIcon name="trash" :size="15" />
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Transaction } from '../../domain/entities/Transaction'
import { useLocale } from '~shared/composables/useLocale'
import DIcon from '../atoms/DIcon.vue'

interface Props {
  transaction: Transaction
}

defineProps<Props>()

const emit = defineEmits<{
  edit: [transaction: Transaction]
  delete: [transaction: Transaction]
}>()

const { t, formatMoney, formatDate } = useLocale()
</script>
