<template>
  <div
    class="surface-pill px-4 py-3 flex items-center justify-between gap-3 transition-all duration-200 hover:shadow-pill-hover group"
  >
    <div class="flex items-center gap-3 flex-1 min-w-0">
      <div
        :class="[
          'w-10 h-10 rounded-xl flex items-center justify-center shrink-0',
          transaction.type === 'income'
            ? 'bg-income/15 text-income'
            : 'bg-expense/15 text-expense'
        ]"
      >
        <DIcon
          :name="transaction.type === 'income' ? 'arrow-down' : 'arrow-up'"
          :size="20"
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

    <div class="flex items-center shrink-0">
      <p
        :class="[
          'font-bold text-sm tabular-nums text-right',
          transaction.type === 'income' ? 'text-income' : 'text-expense'
        ]"
      >
        {{ formatMoney(transaction.amount, { type: transaction.type }) }}
      </p>

      <div
        class="flex items-center gap-1 ml-2 sm:ml-0 sm:max-w-0 sm:overflow-hidden sm:opacity-0 sm:group-hover:ml-2 sm:group-hover:max-w-[80px] sm:group-hover:opacity-100 sm:focus-within:ml-2 sm:focus-within:max-w-[80px] sm:focus-within:opacity-100 transition-all duration-200"
      >
        <button
          type="button"
          class="icon-btn text-muted hover:text-accent hover:bg-tray"
          :aria-label="`${t.common.edit} ${transaction.category}`"
          @click="emit('edit', transaction)"
        >
          <DIcon name="edit" :size="16" />
        </button>
        <button
          type="button"
          class="icon-btn text-muted hover:text-expense hover:bg-expense/10"
          :aria-label="`${t.common.delete} ${transaction.category}`"
          @click="emit('delete', transaction)"
        >
          <DIcon name="trash" :size="16" />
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
