<template>
  <Teleport to="body">
    <div
      v-show="isOpen"
      class="fixed inset-0 z-modal flex items-end sm:items-center justify-center"
      @click="emit('close')"
    >
      <Transition
        enter-active-class="transition-opacity duration-200 ease-out"
        enter-from-class="opacity-0"
        enter-to-class="opacity-100"
        leave-active-class="transition-opacity duration-150 ease-in"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div v-show="isOpen" class="absolute inset-0 overlay-backdrop" />
      </Transition>

      <Transition
        enter-active-class="transition-all duration-200 ease-out"
        enter-from-class="translate-y-6 opacity-0"
        enter-to-class="translate-y-0 opacity-100"
        leave-active-class="transition-all duration-150 ease-in"
        leave-from-class="translate-y-0 opacity-100"
        leave-to-class="translate-y-6 opacity-0"
      >
        <div
          v-show="isOpen"
          :class="[
            'relative bg-pill border border-rule w-full sm:w-auto rounded-t-3xl sm:rounded-3xl shadow-popover max-h-[85vh] overflow-hidden',
            wide ? 'sm:min-w-[380px]' : 'sm:min-w-[332px]'
          ]"
          @click.stop
        >
          <!-- Handle Bar (Mobile) -->
          <div class="flex justify-center pt-3 pb-1 sm:hidden">
            <div class="w-10 h-1 bg-rule rounded-full" />
          </div>

          <!-- Header -->
          <div class="px-4 py-3 sm:px-5 sm:py-4 border-b border-rule">
            <div class="flex items-center justify-between">
              <button
                type="button"
                class="icon-btn hover:bg-tray text-ink-2"
                @click="emit('prev-month')"
              >
                <DIcon name="back" :size="16" />
              </button>

              <button
                type="button"
                class="text-base font-bold text-ink hover:bg-tray px-3 py-1.5 rounded-xl transition-colors tabular-nums"
                @click="emit('today')"
              >
                {{ monthLabel }} {{ year }}
              </button>

              <button
                type="button"
                class="icon-btn hover:bg-tray text-ink-2"
                @click="emit('next-month')"
              >
                <DIcon name="chevron-right" :size="16" />
              </button>
            </div>
          </div>

          <slot name="before-grid" />

          <!-- Calendar Grid -->
          <div class="p-4 sm:p-5">
            <div class="grid grid-cols-7 gap-1 mb-2">
              <div
                v-for="day in weekdayNames"
                :key="day"
                class="text-center text-xs font-semibold text-muted py-1"
              >
                {{ day }}
              </div>
            </div>

            <div class="grid grid-cols-7 gap-1">
              <div
                v-for="empty in grid.firstDayOfWeek"
                :key="`empty-${empty}`"
                class="aspect-square"
              />
              <slot name="day" :days="grid.days" />
            </div>
          </div>

          <slot name="footer" />
        </div>
      </Transition>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import DIcon from '~modules/transactions/ui/atoms/DIcon.vue'
import type { MonthGrid } from '~shared/utils/calendar'

interface Props {
  isOpen: boolean
  monthLabel: string
  year: number
  weekdayNames: readonly string[]
  grid: MonthGrid
  wide?: boolean
}

withDefaults(defineProps<Props>(), {
  wide: false
})

const emit = defineEmits<{
  close: []
  'prev-month': []
  'next-month': []
  today: []
}>()
</script>
