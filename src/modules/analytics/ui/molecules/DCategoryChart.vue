<template>
  <div class="w-full">
    <!-- Chart Container -->
    <div class="relative flex items-center justify-center">
      <!-- SVG Donut Chart -->
      <svg
        :width="size"
        :height="size"
        viewBox="0 0 200 200"
        class="transform -rotate-90"
      >
        <circle
          cx="100"
          cy="100"
          :r="radius"
          fill="none"
          stroke="currentColor"
          class="text-tray"
          :stroke-width="strokeWidth"
        />

        <circle
          v-for="(segment, index) in segments"
          :key="index"
          cx="100"
          cy="100"
          :r="radius"
          fill="none"
          :stroke="segment.color"
          :stroke-width="strokeWidth"
          :stroke-dasharray="`${segment.length} ${circumference}`"
          :stroke-dashoffset="segment.offset"
          class="transition-all duration-300 hover:opacity-85 cursor-pointer"
          @mouseenter="hoveredIndex = index"
          @mouseleave="hoveredIndex = null"
        />
      </svg>

      <!-- Center Label -->
      <div class="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <p class="text-xs font-medium text-muted mb-0.5">{{ title }}</p>
        <p class="text-lg font-mono font-bold text-ink tabular-nums">
          {{ formatAmount(totalAmount) }}
        </p>
      </div>
    </div>

    <!-- Legend -->
    <div class="mt-5 space-y-1.5">
      <div
        v-for="(item, index) in categories"
        :key="index"
        class="flex items-center justify-between px-3 py-2.5 rounded-xl transition-colors"
        :class="hoveredIndex === index ? 'bg-tray' : 'hover:bg-tray/70'"
        @mouseenter="hoveredIndex = index"
        @mouseleave="hoveredIndex = null"
      >
        <div class="flex items-center gap-2.5 flex-1 min-w-0">
          <div
            class="w-3 h-3 rounded-full flex-shrink-0"
            :style="{ backgroundColor: item.categoryColor }"
          />
          <span class="text-base leading-none">{{ item.categoryIcon }}</span>
          <span class="text-sm font-medium text-ink truncate">
            {{ item.categoryName }}
          </span>
        </div>
        <div class="text-right shrink-0 ml-2">
          <p class="text-sm font-mono font-semibold text-ink tabular-nums">
            Rp {{ formatAmount(item.totalAmount) }}
          </p>
          <p class="text-xs font-mono text-muted tabular-nums">{{ item.percentage }}%</p>
        </div>
      </div>

      <!-- Empty State -->
      <div v-if="categories.length === 0" class="text-center py-8">
        <p class="text-muted text-sm">{{ t.common.noData }}</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import type { CategoryAnalytics } from '~modules/analytics/domain/entities/CategoryAnalytics'
import { useLocale } from '~shared/composables/useLocale'

interface Props {
  categories: CategoryAnalytics[]
  title?: string
  size?: number
}

const props = withDefaults(defineProps<Props>(), {
  title: 'Total',
  size: 200,
})

const { t } = useLocale()
const hoveredIndex = ref<number | null>(null)

const strokeWidth = 28
const radius = 84
const circumference = 2 * Math.PI * radius

const totalAmount = computed(() => {
  return props.categories.reduce((sum, cat) => sum + cat.totalAmount, 0)
})

interface Segment {
  color: string
  length: number
  offset: number
}

const segments = computed<Segment[]>(() => {
  let currentOffset = 0

  return props.categories.map((cat) => {
    const percentage = totalAmount.value > 0 ? cat.totalAmount / totalAmount.value : 0
    const length = circumference * percentage
    const offset = -currentOffset

    currentOffset += length

    return {
      color: cat.categoryColor,
      length,
      offset,
    }
  })
})

const formatAmount = (amount: number): string => {
  return Math.abs(amount).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}
</script>

<style scoped>
circle {
  transition: stroke-dashoffset 0.3s ease, opacity 0.3s ease;
}
</style>
