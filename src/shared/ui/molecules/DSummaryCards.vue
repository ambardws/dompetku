<template>
  <div class="grid grid-cols-1 min-[640px]:grid-cols-3 gap-4">
    <DSummaryCard
      :label="t.home.totalBalance"
      :value="summary.balance"
      variant="balance"
    >
      <template #icon>
        <DIcon name="wallet" :size="16" class="text-accent" />
      </template>
    </DSummaryCard>

    <DSummaryCard
      :label="t.home.income"
      :value="summary.income"
      variant="income"
    >
      <template #icon>
        <DIcon name="arrow-up" :size="16" class="text-income" />
      </template>
    </DSummaryCard>

    <DSummaryCard
      :label="t.home.expense"
      :value="summary.expense"
      variant="expense"
    >
      <template #icon>
        <DIcon name="arrow-down" :size="16" class="text-expense" />
      </template>
    </DSummaryCard>
  </div>
</template>

<script setup lang="ts">
import DSummaryCard from '~shared/ui/atoms/DSummaryCard.vue'
import DIcon from '~modules/transactions/ui/atoms/DIcon.vue'
import { useLocale } from '~shared/composables/useLocale'

interface SummaryData {
  balance: number
  income: number
  expense: number
}

interface Props {
  summary: SummaryData
}

defineProps<Props>()
const { t } = useLocale()
</script>
