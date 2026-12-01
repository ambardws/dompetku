<template>
  <div class="space-y-6 animate-fade-in">
    <!-- Header + Segmented Period Switcher -->
    <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold tracking-tight text-ink">{{ t.insights.title }}</h1>
        <p class="text-xs text-muted mt-1">{{ t.insights.subtitle }}</p>
      </div>

      <div class="inline-flex p-1 rounded-full bg-tray self-start sm:self-auto">
        <button
          v-for="period in periods"
          :key="period.value"
          type="button"
          @click="selectedPeriod = period.value"
          class="h-9 px-3.5 rounded-full text-xs font-semibold transition-colors focus-ring whitespace-nowrap"
          :class="selectedPeriod === period.value
            ? 'bg-accent-strong text-accent-fg shadow-sm'
            : 'text-ink-2 hover:text-ink'"
        >
          {{ period.label }}
        </button>
      </div>
    </div>

    <!-- Insights Soft Tray -->
    <section class="surface-tray">
      <div v-if="loading" class="space-y-3">
        <div v-for="i in 3" :key="i" class="h-24 rounded-2xl bg-pill animate-pulse" />
      </div>

      <div v-else-if="insights.length === 0" class="surface-pill py-12 px-6 text-center space-y-2.5">
        <div class="empty-icon-box">
          <DIcon name="trend" :size="24" />
        </div>
        <h2 class="text-sm font-bold text-ink">{{ t.insights.emptyTitle }}</h2>
        <p class="text-xs text-muted">{{ t.insights.emptyDesc }}</p>
      </div>

      <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-3">
        <DInsightCard
          v-for="(item, idx) in insights"
          :key="`${item.type}-${idx}`"
          :insight="item"
        />
      </div>
    </section>

    <!-- Actionable Recommendations Tray -->
    <section v-if="!loading && recommendations.length > 0" class="surface-tray space-y-3">
      <div class="flex items-center gap-2 px-1">
        <h2 class="text-sm font-bold text-ink">{{ t.insights.recommendationsTitle }}</h2>
        <span class="px-2 py-0.5 rounded-full bg-warning/15 text-warning text-[11px] font-bold tabular-nums">
          {{ recommendations.length }}
        </span>
      </div>

      <div class="space-y-2.5">
        <div
          v-for="(rec, idx) in recommendations"
          :key="`${rec.type}-${idx}`"
          class="surface-pill p-4 flex items-start gap-3.5"
        >
          <div class="w-10 h-10 rounded-xl bg-warning/15 text-warning flex items-center justify-center shrink-0">
            <DIcon name="lightbulb" :size="20" weight="duotone" />
          </div>
          <div class="flex-1 min-w-0 space-y-1">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h3 class="text-sm font-bold text-ink">{{ recommendationTitle(rec) }}</h3>
              <span
                v-if="rec.potentialSavings && rec.potentialSavings > 0"
                class="px-2.5 py-0.5 rounded-full bg-accent/15 text-accent text-[11px] font-mono font-bold tabular-nums"
              >
                {{ t.insights.potentialSavings }}: {{ formatMoney(rec.potentialSavings) }}
              </span>
            </div>
            <p class="text-xs text-ink-2 leading-relaxed">{{ recommendationDescription(rec) }}</p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import type { Insight, InsightPeriod, Recommendation } from '~modules/insights/domain/entities/FinancialInsight'
import { GetFinancialInsightsUseCase } from '~modules/insights/application/use-cases/GetFinancialInsightsUseCase'
import { useAuth } from '~shared/composables/useAuth'
import { useLocale } from '~shared/composables/useLocale'
import { useRepositories } from '~shared/composables/useRepositories'
import DIcon from '~modules/transactions/ui/atoms/DIcon.vue'
import DInsightCard from '~modules/insights/ui/molecules/DInsightCard.vue'

const { user } = useAuth()
const { locale, t, formatMoney } = useLocale()
const repos = useRepositories()

useHead(() => ({ title: t.value.nav.insights }))

const insights = ref<Insight[]>([])
const recommendations = ref<Recommendation[]>([])
const loading = ref(false)
const selectedPeriod = ref<InsightPeriod>('current_month')

const periods = computed(() => [
  { value: 'current_month' as InsightPeriod, label: t.value.insights.thisMonth },
  { value: 'last_3_months' as InsightPeriod, label: t.value.insights.last3Months },
  { value: 'last_6_months' as InsightPeriod, label: t.value.insights.last6Months }
])

const recommendationTitle = (rec: Recommendation) => {
  if (rec.type === 'reduce_spending') return t.value.insights.reduceSpendingTitle
  if (rec.type === 'save_more') return t.value.insights.saveMoreTitle
  return rec.title
}

const recommendationDescription = (rec: Recommendation) => {
  if (locale.value === 'id') {
    if (rec.type === 'reduce_spending' && rec.metrics?.percentage !== undefined) {
      return `Pengeluaranmu meningkat signifikan (${rec.metrics.percentage}%). Tinjau transaksi terakhirmu dan cari pos yang bisa dihemat.`
    }
    if (rec.type === 'save_more') {
      return 'Targetkan menabung minimal 20% dari pemasukan. Evaluasi anggaran dan kurangi pengeluaran non-esensial.'
    }
  }
  return rec.description
}

const loadInsights = async () => {
  if (!user.value?.id) return
  loading.value = true
  try {
    const useCase = new GetFinancialInsightsUseCase(repos.transactions)
    const result = await useCase.execute({ userId: user.value.id, period: selectedPeriod.value })
    insights.value = result.insights
    recommendations.value = result.recommendations
  } catch {
    insights.value = []
    recommendations.value = []
  } finally {
    loading.value = false
  }
}

watch(selectedPeriod, loadInsights)
onMounted(loadInsights)
</script>
