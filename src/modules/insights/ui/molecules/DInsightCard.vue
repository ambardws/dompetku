<template>
  <div class="surface-pill p-4 transition-shadow duration-200 hover:shadow-pill-hover">
    <div class="flex items-start gap-3.5">
      <div class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" :class="iconBoxClass">
        <DIcon :name="iconName" :size="20" weight="duotone" />
      </div>

      <div class="flex-1 min-w-0 space-y-1.5">
        <div class="flex items-center justify-between gap-2">
          <h3 class="text-sm font-bold text-ink leading-snug">{{ localizedTitle }}</h3>
          <span
            v-if="insight.severity"
            :class="badgeClass"
            class="px-2 py-0.5 rounded-full text-[11px] font-bold shrink-0"
          >
            {{ severityLabel }}
          </span>
        </div>

        <p class="text-xs text-ink-2 leading-relaxed">{{ localizedDescription }}</p>

        <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
          <span
            v-if="insight.value !== undefined"
            class="text-xs font-mono font-bold text-ink tabular-nums"
          >
            {{ formatMoney(insight.value) }}
          </span>
          <div v-if="insight.trend" class="inline-flex items-center gap-1 text-xs font-semibold" :class="trendClass">
            <DIcon :name="trendIcon" :size="12" weight="bold" />
            <span>{{ trendText }}</span>
          </div>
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
const { locale, t, formatMoney } = useLocale()

const localizedTitle = computed(() => {
  switch (props.insight.type) {
    case 'spending_trend':
      return t.value.insights.spendingTrendTitle
    case 'top_category':
      return t.value.insights.topCategoryTitle
    case 'savings_rate':
      return t.value.insights.savingsRateTitle
    default:
      return props.insight.title
  }
})

const localizedDescription = computed(() => {
  const m = props.insight.metrics
  if (!m) return props.insight.description

  if (locale.value === 'id') {
    if (props.insight.type === 'spending_trend' && m.percentage !== undefined) {
      const curr =
        props.insight.period === 'last_6_months'
          ? '6 bulan terakhir'
          : props.insight.period === 'last_3_months'
            ? '3 bulan terakhir'
            : 'bulan ini'
      const prev =
        props.insight.period === 'last_6_months'
          ? '6 bulan sebelumnya'
          : props.insight.period === 'last_3_months'
            ? '3 bulan sebelumnya'
            : 'bulan lalu'
      const dir =
        props.insight.trend === 'up'
          ? 'lebih tinggi dari'
          : props.insight.trend === 'down'
            ? 'lebih rendah dari'
            : 'sebanding dengan'
      return `Pengeluaranmu pada ${curr} ${m.percentage}% ${dir} ${prev}.`
    }

    if (props.insight.type === 'top_category' && m.categoryName && m.percentage !== undefined) {
      return `${m.categoryName} adalah pengeluaran terbesar (${m.percentage}% dari total belanja).`
    }

    if (props.insight.type === 'savings_rate' && m.percentage !== undefined) {
      return `Kamu menyisihkan ${m.percentage}% dari total pemasukan periode ini.`
    }
  }

  return props.insight.description
})

const severityLabel = computed(() => {
  if (props.insight.severity === 'critical') return t.value.insights.severityCritical
  if (props.insight.severity === 'warning') return t.value.insights.severityWarning
  return t.value.insights.severityInfo
})

const iconBoxClass = computed(() => {
  if (props.insight.severity === 'critical') return 'bg-expense/15 text-expense'
  if (props.insight.severity === 'warning') return 'bg-warning/15 text-warning'
  return 'bg-accent/15 text-accent'
})

const badgeClass = computed(() => {
  if (props.insight.severity === 'critical') return 'bg-expense/15 text-expense'
  if (props.insight.severity === 'warning') return 'bg-warning/15 text-warning'
  return 'bg-accent/15 text-accent'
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
