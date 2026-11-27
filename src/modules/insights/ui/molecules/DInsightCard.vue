<template>
  <div class="surface-pill p-4 transition-shadow duration-200 hover:shadow-pill-hover">
    <div class="flex items-start gap-3.5">
      <div class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" :class="iconBoxClass">
        <DIcon :name="iconName" :size="18" weight="duotone" />
      </div>

      <div class="flex-1 min-w-0 space-y-1">
        <div class="flex items-center justify-between gap-2">
          <h3 class="text-sm font-bold text-ink leading-snug">{{ insight.title }}</h3>
          <span
            v-if="insight.severity"
            :class="badgeClass"
            class="px-2 py-0.5 rounded-full text-[11px] font-bold capitalize shrink-0"
          >
            {{ insight.severity }}
          </span>
        </div>

        <p class="text-xs text-ink-2 leading-relaxed">{{ insight.description }}</p>

        <div v-if="insight.trend" class="inline-flex items-center gap-1 pt-1 text-xs font-semibold" :class="trendClass">
          <DIcon :name="trendIcon" :size="13" weight="bold" />
          <span>{{ trendText }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Insight } from '~modules/insights/domain/entities/FinancialInsight'
import { useLocale } from '~shared/composables/useLocale'
import DIcon from '~modules/transactions/ui/atoms/DIcon.vue'

interface Props {
  insight: Insight
}

const props = defineProps<Props>()
const { t } = useLocale()

const iconBoxClass = computed(() => {
  if (props.insight.severity === 'critical') return 'bg-expense/12 text-expense'
  if (props.insight.severity === 'warning') return 'bg-warning/12 text-warning'
  return 'bg-accent/12 text-accent'
})

const badgeClass = computed(() => {
  if (props.insight.severity === 'critical') return 'bg-expense/12 text-expense'
  if (props.insight.severity === 'warning') return 'bg-warning/12 text-warning'
  return 'bg-accent/12 text-accent'
})

const iconName = computed(() => {
  switch (props.insight.type) {
    case 'spending_trend': return 'trend'
    case 'top_category': return 'tag'
    case 'savings_rate': return 'shield'
    case 'budget_performance': return 'pie'
    default: return 'lightbulb'
  }
})

const trendClass = computed(() => {
  if (props.insight.trend === 'up') return 'text-expense'
  if (props.insight.trend === 'down') return 'text-accent'
  return 'text-muted'
})

const trendIcon = computed(() => {
  if (props.insight.trend === 'up') return 'arrow-up'
  if (props.insight.trend === 'down') return 'arrow-down'
  return 'minus'
})

const trendText = computed(() => {
  if (props.insight.trend === 'up') return t.value.insights.increasing
  if (props.insight.trend === 'down') return t.value.insights.decreasing
  return t.value.insights.stable
})
</script>
