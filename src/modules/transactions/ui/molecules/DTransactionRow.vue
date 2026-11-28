<template>
  <div
    class="surface-pill px-3.5 sm:px-4 py-3 transition-all duration-200 hover:shadow-pill-hover group"
  >
    <!-- Primary Row (Always breathable on mobile: Icon + Category/Meta + Amount) -->
    <div
      class="flex items-center justify-between gap-2.5 sm:gap-3 cursor-pointer sm:cursor-default"
      @click="toggleMobileActions"
    >
      <div class="flex items-center gap-2.5 sm:gap-3 flex-1 min-w-0">
        <div
          :class="[
            'w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0',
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
            <span>{{ formatDate(transaction.transactionDate) }}</span>
            <template v-if="transaction.note"> · {{ transaction.note }}</template>
          </p>
        </div>
      </div>

      <div class="flex items-center shrink-0">
        <div class="text-right">
          <p
            :class="[
              'font-bold text-sm tabular-nums whitespace-nowrap',
              transaction.type === 'income' ? 'text-income' : 'text-expense'
            ]"
          >
            {{ formatMoney(transaction.amount, { type: transaction.type }) }}
          </p>
          <span class="inline-flex sm:hidden items-center justify-end gap-0.5 text-[10px] font-medium text-muted mt-0.5">
            <span>{{ showMobileActions ? t.common.close : (locale === 'id' ? 'Aksi' : 'Actions') }}</span>
            <DIcon
              name="chevron-down"
              :size="12"
              class="transition-transform duration-200"
              :class="{ 'rotate-180': showMobileActions }"
            />
          </span>
        </div>

        <!-- Desktop Hover/Focus Actions (Zero resting width) -->
        <div
          class="hidden sm:flex items-center gap-1 sm:ml-0 sm:max-w-0 sm:overflow-hidden sm:opacity-0 sm:group-hover:ml-2 sm:group-hover:max-w-[80px] sm:group-hover:opacity-100 sm:focus-within:ml-2 sm:focus-within:max-w-[80px] sm:focus-within:opacity-100 transition-all duration-200"
          @click.stop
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

    <!-- Mobile Expandable Detail & Action Drawer -->
    <div
      v-if="showMobileActions"
      class="sm:hidden mt-3 pt-2.5 border-t border-rule/70 space-y-2.5 animate-fade-in"
    >
      <p v-if="transaction.note" class="text-xs text-ink-2 leading-relaxed">
        {{ transaction.note }}
      </p>
      <div class="flex items-center gap-2">
        <button
          type="button"
          class="flex-1 h-9 px-3 rounded-full bg-tray hover:bg-tray-hover text-ink text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors active:scale-[0.98] focus-ring"
          @click.stop="emit('edit', transaction)"
        >
          <DIcon name="edit" :size="16" />
          <span>{{ t.common.edit }}</span>
        </button>
        <button
          type="button"
          class="flex-1 h-9 px-3 rounded-full bg-expense/15 text-expense text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors active:scale-[0.98] focus-ring"
          @click.stop="emit('delete', transaction)"
        >
          <DIcon name="trash" :size="16" />
          <span>{{ t.common.delete }}</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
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

const { locale, t, formatMoney, formatDate } = useLocale()
const showMobileActions = ref(false)

const toggleMobileActions = () => {
  showMobileActions.value = !showMobileActions.value
}
</script>
