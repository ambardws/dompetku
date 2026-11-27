<template>
  <div class="surface-pill p-4 space-y-3 transition-shadow duration-200 hover:shadow-pill-hover">
    <!-- Header -->
    <div class="flex items-start justify-between gap-3">
      <div class="flex items-center gap-3 min-w-0">
        <div
          class="w-10 h-10 rounded-xl flex items-center justify-center text-base shrink-0 bg-tray"
          :style="category.color ? { backgroundColor: `${category.color}18` } : undefined"
        >
          {{ category.icon }}
        </div>

        <div class="min-w-0">
          <h3 class="font-bold text-sm text-ink truncate">
            {{ category.name }}
          </h3>
          <p class="text-xs text-muted tabular-nums mt-0.5">
            {{ t.budgets.budgetLabel }}: {{ formatMoney(budget.amount) }}
          </p>
        </div>
      </div>

      <span
        class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 tabular-nums"
        :class="statusBadgeClasses"
      >
        <DIcon :name="budgetStatus.status === 'safe' ? 'check' : 'warning'" :size="12" weight="bold" />
        <span>{{ budgetStatus.percentage }}%</span>
      </span>
    </div>

    <!-- Progress -->
    <div class="space-y-1.5">
      <div class="w-full bg-rule/60 rounded-full h-2.5 overflow-hidden">
        <div
          class="h-full rounded-full transition-all duration-500 ease-out"
          :class="progressBarClass"
          :style="{ width: `${Math.min(budgetStatus.percentage, 100)}%` }"
        />
      </div>

      <div class="flex items-center justify-between text-xs tabular-nums">
        <span class="font-semibold" :class="statusTextClass">
          {{ formatMoney(budgetStatus.spent) }} {{ t.budgets.usage.toLowerCase() }}
        </span>
        <span
          class="font-semibold"
          :class="budgetStatus.remaining >= 0 ? 'text-ink-2' : 'text-expense'"
        >
          {{
            budgetStatus.remaining >= 0
              ? `${formatMoney(budgetStatus.remaining)} ${t.budgets.remaining.toLowerCase()}`
              : `${formatMoney(Math.abs(budgetStatus.remaining))} ${t.budgets.over.toLowerCase()}`
          }}
        </span>
      </div>
    </div>

    <!-- Contextual Warning (No raw emoji) -->
    <p
      v-if="budgetStatus.status !== 'safe'"
      class="px-3 py-2 rounded-xl text-xs font-medium flex items-center gap-2"
      :class="statusMessageClass"
    >
      <DIcon name="warning" :size="16" weight="fill" />
      <span>
        {{ budgetStatus.status === 'warning' ? t.budgets.warningHint : t.budgets.exceededHint }}
      </span>
    </p>

    <!-- Actions -->
    <div class="flex gap-2 pt-2 border-t border-rule">
      <DButton size="sm" variant="secondary" class="flex-1" @click="$emit('edit')">
        <DIcon name="edit" :size="16" />
        <span>{{ t.common.edit }}</span>
      </DButton>
      <DButton
        size="sm"
        variant="danger-ghost"
        class="px-3"
        :aria-label="`${t.common.delete} ${category.name}`"
        @click="handleDelete"
      >
        <DIcon name="trash" :size="16" />
      </DButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Category } from '~modules/categories/domain/entities/Category'
import type { Budget, BudgetStatus } from '~modules/budgets/domain/entities/Budget'
import { useConfirm } from '~shared/composables/useConfirm'
import { useLocale } from '~shared/composables/useLocale'
import DButton from '~modules/transactions/ui/atoms/DButton.vue'
import DIcon from '~modules/transactions/ui/atoms/DIcon.vue'

interface Props {
  category: Category
  budget: Budget
  budgetStatus: BudgetStatus
}

const props = defineProps<Props>()
const emit = defineEmits<{
  edit: []
  delete: []
}>()

const confirm = useConfirm()
const { t, formatMoney } = useLocale()

async function handleDelete() {
  const confirmed = await confirm.danger(
    t.value.budgets.deleteConfirmTitle,
    `${props.category.name}: ${t.value.budgets.deleteConfirmMessage}`,
    t.value.common.delete,
    t.value.common.cancel
  )
  if (confirmed) {
    emit('delete')
  }
}

const statusBadgeClasses = computed(() => {
  if (props.budgetStatus.status === 'exceeded') return 'bg-expense/15 text-expense'
  if (props.budgetStatus.status === 'warning') return 'bg-warning/15 text-warning'
  return 'bg-accent/15 text-accent'
})

const progressBarClass = computed(() => {
  if (props.budgetStatus.status === 'exceeded') return 'bg-expense'
  if (props.budgetStatus.status === 'warning') return 'bg-warning'
  return 'bg-accent'
})

const statusTextClass = computed(() => {
  if (props.budgetStatus.status === 'exceeded') return 'text-expense'
  if (props.budgetStatus.status === 'warning') return 'text-warning'
  return 'text-accent'
})

const statusMessageClass = computed(() => {
  if (props.budgetStatus.status === 'exceeded') return 'bg-expense/10 text-expense'
  return 'bg-warning/10 text-warning'
})
</script>
