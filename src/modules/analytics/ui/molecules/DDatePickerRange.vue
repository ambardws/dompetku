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
        class="flex items-center justify-center w-7 h-7 rounded-lg transition-colors flex-shrink-0"
        :class="isOpen ? 'bg-accent-strong text-accent-fg' : 'bg-tray text-muted'"
      >
        <DIcon name="calendar" :size="16" />
      </div>

      <span
        :class="displayText ? 'text-ink font-semibold text-xs tabular-nums' : 'text-muted text-xs'"
        class="flex-1 min-w-0 truncate"
      >
        {{ displayText || placeholder }}
      </span>
    </button>

    <!-- Modal/Popup Calendar -->
    <Teleport to="body">
      <div
        v-show="isOpen"
        class="fixed inset-0 z-modal flex items-end sm:items-center justify-center"
        @click="closeModal"
      >
        <Transition
          enter-active-class="transition-opacity duration-200 ease-out"
          enter-from-class="opacity-0"
          enter-to-class="opacity-100"
          leave-active-class="transition-opacity duration-150 ease-in"
          leave-from-class="opacity-100"
          leave-to-class="opacity-0"
        >
          <div v-show="isOpen" class="absolute inset-0 overlay-backdrop"></div>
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
            class="relative bg-pill border border-rule w-full sm:w-auto sm:min-w-[380px] rounded-t-3xl sm:rounded-3xl shadow-popover max-h-[85vh] overflow-hidden"
            @click.stop
          >
            <!-- Handle Bar (Mobile) -->
            <div class="flex justify-center pt-3 pb-1 sm:hidden">
              <div class="w-10 h-1 bg-rule rounded-full"></div>
            </div>

            <!-- Header -->
            <div class="px-4 py-3 sm:px-5 sm:py-4 border-b border-rule">
              <div class="flex items-center justify-between">
                <button
                  type="button"
                  class="icon-btn hover:bg-tray text-ink-2"
                  @click="previousMonth"
                >
                  <DIcon name="back" :size="16" />
                </button>

                <button
                  type="button"
                  class="text-base font-bold text-ink hover:bg-tray px-3 py-1.5 rounded-xl transition-colors tabular-nums"
                  @click="goToToday"
                >
                  {{ currentMonth }} {{ currentYear }}
                </button>

                <button
                  type="button"
                  class="icon-btn hover:bg-tray text-ink-2"
                  @click="nextMonth"
                >
                  <DIcon name="chevron-right" :size="16" />
                </button>
              </div>
            </div>

            <!-- Weekday Headers -->
            <div class="grid grid-cols-7 gap-0.5 px-3 py-2 bg-tray/70">
              <div
                v-for="day in weekdayNames"
                :key="day"
                class="text-xs font-semibold text-center text-muted py-1"
              >
                {{ day }}
              </div>
            </div>

            <!-- Calendar Days -->
            <div class="px-3 py-3">
              <div class="grid grid-cols-7 gap-0.5">
                <div
                  v-for="n in firstDayOfWeek"
                  :key="'empty-' + n"
                  class="aspect-square"
                ></div>

                <button
                  v-for="date in daysInMonth.days"
                  :key="date.day"
                  type="button"
                  :class="getDateClasses(date)"
                  @click="selectDate(date)"
                  @mouseenter="onDateMouseEnter(date)"
                  @mouseleave="onDateMouseLeave"
                >
                  <span class="relative z-10">{{ date.day }}</span>
                  <span
                    v-if="date.isToday && !date.isSelected && !date.isInRange"
                    class="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-accent"
                  ></span>
                </button>

                <div
                  v-for="n in (42 - firstDayOfWeek - daysInMonth.totalDays)"
                  :key="'pad-' + n"
                  class="aspect-square"
                ></div>
              </div>
            </div>

            <!-- Footer with Quick Select -->
            <div class="border-t border-rule">
              <div class="px-4 py-3 border-b border-rule">
                <p class="text-xs font-medium text-muted mb-2">
                  {{ locale === 'id' ? 'Pilih Cepat' : 'Quick Select' }}
                </p>
                <div class="grid grid-cols-4 gap-1.5">
                  <button
                    v-for="preset in quickPresets"
                    :key="preset.value"
                    type="button"
                    class="px-2 py-1.5 text-xs font-medium rounded-xl border border-rule bg-tray/60 hover:border-accent hover:bg-accent/10 hover:text-accent transition-colors text-ink-2"
                    @click="selectPreset(preset)"
                  >
                    {{ preset.label }}
                  </button>
                </div>
              </div>

              <div class="px-4 py-3 flex gap-2">
                <button
                  type="button"
                  class="btn btn-secondary flex-1"
                  @click="closeModal"
                >
                  {{ locale === 'id' ? 'Batal' : 'Cancel' }}
                </button>
                <button
                  type="button"
                  :disabled="!tempFromDate || !tempToDate"
                  class="btn btn-primary flex-1"
                  @click="applyRange"
                >
                  {{ locale === 'id' ? 'Terapkan' : 'Apply' }}
                </button>
              </div>
            </div>
          </div>
        </Transition>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import DIcon from '~modules/transactions/ui/atoms/DIcon.vue'
import { useLocale } from '~shared/composables/useLocale'

interface DateInfo {
  day: number
  date: Date
  isToday: boolean
  isSelected: boolean | null
  isInRange: boolean | null
  isRangeStart: boolean | null
  isRangeEnd: boolean | null
}

interface QuickPreset {
  label: string
  value: string
  from: Date
  to: Date
}

interface Props {
  modelValue?: { from: Date; to: Date }
  placeholder?: string
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  placeholder: 'Select date period',
  disabled: false
})

const emit = defineEmits<{
  'update:modelValue': [value: { from: Date; to: Date } | undefined]
}>()

const { locale } = useLocale()

const monthNames = computed(() =>
  locale.value === 'id'
    ? ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
    : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
)

const weekdayNames = computed(() =>
  locale.value === 'id'
    ? ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']
    : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
)

const quickPresets = computed<QuickPreset[]>(() => [
  {
    label: locale.value === 'id' ? '7 Hari' : '7 Days',
    value: '7-days',
    from: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    to: new Date(),
  },
  {
    label: locale.value === 'id' ? '30 Hari' : '30 Days',
    value: '30-days',
    from: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    to: new Date(),
  },
  {
    label: locale.value === 'id' ? 'Bulan Ini' : 'This Month',
    value: 'mtd',
    from: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
    to: new Date(),
  },
  {
    label: locale.value === 'id' ? 'Bulan Lalu' : 'Last Month',
    value: 'last-month',
    from: new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1),
    to: new Date(new Date().getFullYear(), new Date().getMonth(), 0, 23, 59, 59),
  },
])

const isOpen = ref(false)
const viewDate = ref(new Date())
const tempFromDate = ref('')
const tempToDate = ref('')
const hoverDate = ref<Date | null>(null)

const currentMonth = computed(() => monthNames.value[viewDate.value.getMonth()])
const currentYear = computed(() => viewDate.value.getFullYear())

const displayText = computed(() => {
  if (!props.modelValue || !props.modelValue.from || !props.modelValue.to) return ''

  const from = new Date(props.modelValue.from)
  const to = new Date(props.modelValue.to)

  return `${from.getDate()} ${monthNames.value[from.getMonth()]} ${from.getFullYear()} → ${to.getDate()} ${monthNames.value[to.getMonth()]} ${to.getFullYear()}`
})

const inputClasses = computed(() => {
  const classes = []

  if (isOpen.value) {
    classes.push('border-accent ring-2 ring-accent/20')
  } else {
    classes.push('border-rule focus:ring-accent/20')
  }

  if (!props.disabled) {
    classes.push('hover:border-muted/60 bg-pill')
  } else {
    classes.push('cursor-not-allowed opacity-60 bg-tray')
  }

  return classes.join(' ')
})

const firstDayOfWeek = computed(() => {
  const firstDay = new Date(viewDate.value.getFullYear(), viewDate.value.getMonth(), 1)
  return firstDay.getDay()
})

const daysInMonth = computed(() => {
  const year = viewDate.value.getFullYear()
  const month = viewDate.value.getMonth()
  const totalDays = new Date(year, month + 1, 0).getDate()

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  let fromDate: Date | null = null
  let toDate: Date | null = null

  if (tempFromDate.value) {
    const parts = tempFromDate.value.split('-').map(Number)
    fromDate = new Date(parts[0] ?? 0, (parts[1] ?? 1) - 1, parts[2] ?? 1, 0, 0, 0, 0)
  }

  if (tempToDate.value) {
    const parts = tempToDate.value.split('-').map(Number)
    toDate = new Date(parts[0] ?? 0, (parts[1] ?? 1) - 1, parts[2] ?? 1, 0, 0, 0, 0)
  }

  return {
    days: Array.from({ length: totalDays }, (_, i) => {
      const date = new Date(year, month, i + 1, 0, 0, 0, 0)

      const isSelected = (fromDate && date.getTime() === fromDate.getTime()) ||
                       (toDate && date.getTime() === toDate.getTime())

      const isInRange = fromDate && toDate &&
                       date.getTime() >= fromDate.getTime() &&
                       date.getTime() <= toDate.getTime()

      const isRangeStart = fromDate && date.getTime() === fromDate.getTime()
      const isRangeEnd = toDate && date.getTime() === toDate.getTime()

      return {
        day: i + 1,
        date,
        isToday: date.getTime() === today.getTime(),
        isSelected,
        isInRange,
        isRangeStart,
        isRangeEnd
      }
    }),
    totalDays
  }
})

const getDateClasses = (dateInfo: DateInfo) => {
  const classes = [
    'aspect-square rounded-xl text-sm font-medium tabular-nums transition-colors relative flex items-center justify-center'
  ]

  if (dateInfo.isRangeStart || dateInfo.isRangeEnd) {
    classes.push('bg-accent-strong text-accent-fg font-semibold shadow-sm')
  } else if (dateInfo.isInRange) {
    classes.push('bg-accent/15 text-accent font-medium')
  } else if (dateInfo.isSelected) {
    classes.push('bg-accent-strong text-accent-fg font-semibold shadow-sm')
  } else if (dateInfo.isToday) {
    classes.push('bg-accent/10 text-accent font-semibold')
  } else {
    classes.push('hover:bg-tray text-ink')
  }

  if (dateInfo.isInRange) {
    if (dateInfo.isRangeStart && dateInfo.isRangeEnd) {
      classes.push('rounded-xl')
    } else if (dateInfo.isRangeStart) {
      classes.push('rounded-l-xl rounded-r-none')
    } else if (dateInfo.isRangeEnd) {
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
    const year = from.getFullYear()
    const month = String(from.getMonth() + 1).padStart(2, '0')
    const day = String(from.getDate()).padStart(2, '0')
    tempFromDate.value = `${year}-${month}-${day}`
    viewDate.value = from
  }
  if (props.modelValue?.to) {
    const to = new Date(props.modelValue.to)
    const year = to.getFullYear()
    const month = String(to.getMonth() + 1).padStart(2, '0')
    const day = String(to.getDate()).padStart(2, '0')
    tempToDate.value = `${year}-${month}-${day}`
  }
}

const closeModal = () => {
  isOpen.value = false
  hoverDate.value = null
}

const selectDate = (dateInfo: DateInfo) => {
  const year = dateInfo.date.getFullYear()
  const month = String(dateInfo.date.getMonth() + 1).padStart(2, '0')
  const day = String(dateInfo.date.getDate()).padStart(2, '0')
  const dateStr = `${year}-${month}-${day}`

  if (!tempFromDate.value || (tempFromDate.value && tempToDate.value)) {
    tempFromDate.value = dateStr
    tempToDate.value = ''
  } else if (!tempToDate.value) {
    const fromDate = new Date(tempFromDate.value + 'T00:00:00')
    const toDate = dateInfo.date

    if (toDate < fromDate) {
      tempToDate.value = tempFromDate.value
      tempFromDate.value = dateStr
    } else {
      tempToDate.value = dateStr
    }
  }
}

const onDateMouseEnter = (dateInfo: DateInfo) => {
  if (tempFromDate.value && !tempToDate.value) {
    hoverDate.value = dateInfo.date
  }
}

const onDateMouseLeave = () => {}

const previousMonth = () => {
  const newDate = new Date(viewDate.value)
  newDate.setMonth(newDate.getMonth() - 1)
  viewDate.value = newDate
}

const nextMonth = () => {
  const newDate = new Date(viewDate.value)
  newDate.setMonth(newDate.getMonth() + 1)
  viewDate.value = newDate
}

const goToToday = () => {
  viewDate.value = new Date()
}

const selectPreset = (preset: QuickPreset) => {
  const year = preset.from.getFullYear()
  const month = String(preset.from.getMonth() + 1).padStart(2, '0')
  const day = String(preset.from.getDate()).padStart(2, '0')
  tempFromDate.value = `${year}-${month}-${day}`

  const year2 = preset.to.getFullYear()
  const month2 = String(preset.to.getMonth() + 1).padStart(2, '0')
  const day2 = String(preset.to.getDate()).padStart(2, '0')
  tempToDate.value = `${year2}-${month2}-${day2}`
}

const applyRange = () => {
  if (!tempFromDate.value || !tempToDate.value) {
    return
  }

  const fromParts = tempFromDate.value.split('-').map(Number)
  const toParts = tempToDate.value.split('-').map(Number)

  const fromDate = new Date(fromParts[0] ?? 0, (fromParts[1] ?? 1) - 1, fromParts[2] ?? 1, 0, 0, 0, 0)
  const toDate = new Date(toParts[0] ?? 0, (toParts[1] ?? 1) - 1, toParts[2] ?? 1, 23, 59, 59, 999)

  emit('update:modelValue', { from: fromDate, to: toDate })
  closeModal()
}

const clearRange = () => {
  emit('update:modelValue', undefined)
  tempFromDate.value = ''
  tempToDate.value = ''
}
</script>
