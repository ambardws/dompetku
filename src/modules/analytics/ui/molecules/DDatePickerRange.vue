<template>
  <div class="w-full">
    <!-- Input Button -->
    <button
      type="button"
      :disabled="disabled"
      :class="inputClasses"
      class="w-full h-11 rounded-xl border px-3 transition-colors duration-200 focus:outline-none focus:ring-2 text-left flex items-center gap-2.5"
      @click="openModal"
    >
      <div
        class="flex items-center justify-center w-7 h-7 rounded-lg transition-colors shrink-0"
        :class="isOpen ? 'bg-accent-strong text-accent-fg' : 'bg-tray text-muted'"
      >
        <DIcon name="calendar" :size="16" />
      </div>

      <span
        :class="displayText ? 'text-ink font-semibold text-xs tabular-nums' : 'text-muted text-xs'"
        class="flex-1 min-w-0 truncate"
      >
        {{ displayText || resolvedPlaceholder }}
      </span>
    </button>

    <DCalendarSheet
      :is-open="isOpen"
      :month-label="currentMonth"
      :year="currentYear"
      :weekday-names="weekdayNames"
      :grid="grid"
      wide
      @close="closeModal"
      @prev-month="shiftMonth(-1)"
      @next-month="shiftMonth(1)"
      @today="goToToday"
    >
      <template #before-grid>
        <div class="px-4 py-3 bg-tray/70 border-b border-rule">
          <div class="flex flex-wrap gap-1.5">
            <button
              v-for="preset in quickPresets"
              :key="preset.value"
              type="button"
              class="px-3 py-1.5 rounded-full text-xs font-semibold bg-pill border border-rule text-ink-2 hover:border-accent hover:text-accent transition-colors"
              @click="selectPreset(preset)"
            >
              {{ preset.label }}
            </button>
          </div>
        </div>
      </template>

      <template #day="{ days }">
        <button
          v-for="cell in days"
          :key="cell.iso"
          type="button"
          :class="getDateClasses(cell)"
          @click="selectDate(cell.iso)"
        >
          {{ cell.day }}
        </button>
      </template>

      <template #footer>
        <div class="px-4 py-3 sm:px-5 sm:py-4 border-t border-rule flex gap-2">
          <button
            type="button"
            class="flex-1 h-10 rounded-full text-sm font-semibold text-ink-2 bg-tray hover:bg-tray-hover transition-colors"
            @click="closeModal"
          >
            {{ locale === 'id' ? 'Batal' : 'Cancel' }}
          </button>
          <button
            type="button"
            :disabled="!tempFromDate || !tempToDate"
            class="flex-1 h-10 rounded-full text-sm font-semibold text-accent-fg bg-accent-strong hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            @click="applyRange"
          >
            {{ locale === 'id' ? 'Terapkan' : 'Apply' }}
          </button>
        </div>
      </template>
    </DCalendarSheet>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import DIcon from '~modules/transactions/ui/atoms/DIcon.vue'
import DCalendarSheet from '~shared/ui/molecules/DCalendarSheet.vue'
import { useLocale } from '~shared/composables/useLocale'
import {
  buildMonthGrid,
  formatDisplayRange,
  formatLocalIsoDate,
  getMonthNames,
  getQuickPeriodPresets,
  getWeekdayNames,
  normalizeDateRange,
  parseLocalIsoDate,
  type CalendarDayCell,
  type DateRangePeriod,
  type QuickPeriodPreset
} from '~shared/utils/calendar'

export type PeriodValue = DateRangePeriod

interface Props {
  modelValue?: DateRangePeriod
  placeholder?: string
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  disabled: false
})

const emit = defineEmits<{
  'update:modelValue': [value: DateRangePeriod]
}>()

const { locale } = useLocale()
const isOpen = ref(false)
const viewDate = ref(new Date())
const tempFromDate = ref('')
const tempToDate = ref('')

const monthNames = computed(() => getMonthNames(locale.value))
const weekdayNames = computed(() => getWeekdayNames(locale.value))
const currentMonth = computed(() => monthNames.value[viewDate.value.getMonth()] || '')
const currentYear = computed(() => viewDate.value.getFullYear())
const quickPresets = computed(() => getQuickPeriodPresets(locale.value))

const resolvedPlaceholder = computed(() =>
  props.placeholder || (locale.value === 'id' ? 'Pilih rentang tanggal' : 'Select date period')
)

const displayText = computed(() => {
  if (!props.modelValue?.from || !props.modelValue?.to) return ''
  return formatDisplayRange(new Date(props.modelValue.from), new Date(props.modelValue.to), locale.value)
})

const inputClasses = computed(() => {
  const classes = [
    isOpen.value ? 'border-accent ring-2 ring-accent/20' : 'border-rule focus:ring-accent/20',
    props.disabled ? 'cursor-not-allowed opacity-60 bg-tray' : 'hover:border-muted/60 bg-pill'
  ]
  return classes.join(' ')
})

const grid = computed(() =>
  buildMonthGrid(viewDate.value.getFullYear(), viewDate.value.getMonth(), {
    rangeStartIso: tempFromDate.value || null,
    rangeEndIso: tempToDate.value || null
  })
)

const getDateClasses = (cell: CalendarDayCell) => {
  const classes = [
    'aspect-square rounded-xl text-sm font-medium tabular-nums transition-colors relative flex items-center justify-center'
  ]

  if (cell.isRangeStart || cell.isRangeEnd) {
    classes.push('bg-accent-strong text-accent-fg font-semibold shadow-sm')
  } else if (cell.isInRange) {
    classes.push('bg-accent/15 text-accent font-medium')
  } else if (cell.isToday) {
    classes.push('bg-accent/10 text-accent font-semibold')
  } else {
    classes.push('hover:bg-tray text-ink')
  }

  if (cell.isInRange) {
    if (cell.isRangeStart && cell.isRangeEnd) {
      classes.push('rounded-xl')
    } else if (cell.isRangeStart) {
      classes.push('rounded-l-xl rounded-r-none')
    } else if (cell.isRangeEnd) {
      classes.push('rounded-r-xl rounded-l-none')
    } else {
      classes.push('rounded-none')
    }
  }

  return classes.join(' ')
}

const openModal = () => {
  if (props.disabled) return
  isOpen.value = true
  if (props.modelValue?.from) {
    const from = new Date(props.modelValue.from)
    tempFromDate.value = formatLocalIsoDate(from)
    viewDate.value = from
  }
  if (props.modelValue?.to) {
    tempToDate.value = formatLocalIsoDate(new Date(props.modelValue.to))
  }
}

const closeModal = () => {
  isOpen.value = false
}

const selectDate = (iso: string) => {
  if (!tempFromDate.value || (tempFromDate.value && tempToDate.value)) {
    tempFromDate.value = iso
    tempToDate.value = ''
    return
  }

  const fromDate = parseLocalIsoDate(tempFromDate.value)
  const picked = parseLocalIsoDate(iso)
  if (fromDate && picked && picked < fromDate) {
    tempToDate.value = tempFromDate.value
    tempFromDate.value = iso
  } else {
    tempToDate.value = iso
  }
}

const selectPreset = (preset: QuickPeriodPreset) => {
  tempFromDate.value = formatLocalIsoDate(preset.from)
  tempToDate.value = formatLocalIsoDate(preset.to)
  viewDate.value = new Date(preset.from)
}

const applyRange = () => {
  const normalized = normalizeDateRange(tempFromDate.value, tempToDate.value)
  if (!normalized) return
  emit('update:modelValue', normalized)
  closeModal()
}

const shiftMonth = (delta: number) => {
  viewDate.value = new Date(viewDate.value.getFullYear(), viewDate.value.getMonth() + delta, 1)
}

const goToToday = () => {
  viewDate.value = new Date()
}
</script>
