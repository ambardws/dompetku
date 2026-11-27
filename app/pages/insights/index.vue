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
          class="px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors focus-ring whitespace-nowrap"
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
        <div class="w-11 h-11 mx-auto rounded-2xl bg-tray text-muted flex items-center justify-center">
          <DIcon name="trend" :size="20" />
        </div>
        <h2 class="text-sm font-bold text-ink">{{ t.insights.emptyTitle }}</h2>
        <p class="text-xs text-muted">{{ t.insights.emptyDesc }}</p>
      </div>

      <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-3">
        <DInsightCard
          v-for="(item, idx) in insights"
          :key="idx"
          :insight="item"
        />
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import type { Insight, InsightPeriod } from '~modules/insights/domain/entities/FinancialInsight'
import { GetFinancialInsightsUseCase } from '~modules/insights/application/use-cases/GetFinancialInsightsUseCase'
import { useAuth } from '~shared/composables/useAuth'
import { useLocale } from '~shared/composables/useLocale'
import { useRepositories } from '~shared/composables/useRepositories'
import DIcon from '~modules/transactions/ui/atoms/DIcon.vue'
import DInsightCard from '~modules/insights/ui/molecules/DInsightCard.vue'

useHead({ title: 'Wawasan' })

const { user } = useAuth()
const { t } = useLocale()
const repos = useRepositories()

const insights = ref<Insight[]>([])
const loading = ref(false)
const selectedPeriod = ref<InsightPeriod>('current_month')

const periods = computed(() => [
  { value: 'current_month' as InsightPeriod, label: t.value.insights.thisMonth },
  { value: 'last_3_months' as InsightPeriod, label: t.value.insights.last3Months },
  { value: 'last_6_months' as InsightPeriod, label: t.value.insights.last6Months }
])

const loadInsights = async () => {
  if (!user.value?.id) return
  loading.value = true
  try {
    const useCase = new GetFinancialInsightsUseCase(repos.transactions)
    const result = await useCase.execute({ userId: user.value.id, period: selectedPeriod.value })
    insights.value = result.insights
  } catch {
    insights.value = []
  } finally {
    loading.value = false
  }
}

watch(selectedPeriod, loadInsights)
onMounted(loadInsights)
</script>
