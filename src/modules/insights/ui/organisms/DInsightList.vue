<template>
  <div class="space-y-3">
    <div v-if="!loading && insights.length === 0" class="text-center py-12">
      <div class="empty-icon-box bg-accent/15 text-accent mb-3">
        <DIcon name="lightbulb" :size="24" />
      </div>
      <p class="text-base font-semibold text-ink mb-1">
        {{ t.insights.emptyTitle }}
      </p>
      <p class="text-xs text-muted">
        {{ t.insights.emptyDesc }}
      </p>
    </div>

    <div v-else-if="loading" class="space-y-2.5">
      <div v-for="i in 3" :key="i" class="h-24 bg-pill border border-rule/60 rounded-2xl animate-pulse" />
    </div>

    <DInsightCard v-for="(insight, index) in insights" :key="index" :insight="insight" />
  </div>
</template>

<script setup lang="ts">
import type { Insight } from '~modules/insights/domain/entities/FinancialInsight'
import DIcon from '~modules/transactions/ui/atoms/DIcon.vue'
import DInsightCard from '../molecules/DInsightCard.vue'
import { useLocale } from '~shared/composables/useLocale'

interface Props { insights: Insight[]; loading?: boolean }
withDefaults(defineProps<Props>(), { loading: false })

const { t } = useLocale()
</script>
