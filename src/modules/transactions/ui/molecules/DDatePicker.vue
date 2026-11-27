<template>
  <div class="w-full">
    <label v-if="label" class="form-label">
      {{ label }}
      <span v-if="required" class="text-expense">*</span>
    </label>

    <!-- Input Button -->
    <button
      type="button"
      :disabled="disabled"
      :class="inputClasses"
      class="w-full h-11 rounded-xl border px-3.5 transition-colors duration-200 focus:outline-none focus:ring-2 text-left flex items-center justify-between"
      @click="openModal"
    >
      <span :class="displayValue ? 'text-ink text-sm font-medium tabular-nums' : 'text-muted text-sm'">
        {{ displayText }}
      </span>

      <div class="flex items-center">
        <button
          v-if="modelValue && !disabled"
          type="button"
          class="flex items-center justify-center w-7 h-7 rounded-lg text-muted hover:text-expense hover:bg-expense/10 transition-colors"
          @click.stop="clearDate"
        >
          <DIcon name="close" :size="16" />
        </button>

        <div
          v-else
          class="flex items-center justify-center w-7 h-7 rounded-lg transition-colors ml-auto"
          :class="isOpen ? 'bg-accent-strong text-accent-fg' : 'bg-tray text-muted'"
        >
          <DIcon name="calendar" :size="16" />
        </div>
      </div>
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
            class="relative bg-pill border border-rule w-full sm:w-auto sm:min-w-[332px] rounded-t-3xl sm:rounded-3xl shadow-popover max-h-[85vh] overflow-hidden"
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
              <div class="grid grid-cols-7 gap-1">
                <div
                  v-for="n in firstDayOfWeek"
                  :key="'empty-' + n"
                  class="aspect-square"
                ></div>

                <button
                  v-for="date in daysInMonth.days"
                  :key="date.day"
                  type="button"
                  :class="[
                    'aspect-square rounded-xl text-sm font-medium tabular-nums transition-colors relative flex items-center justify-center',
                    date.isSelected
                      ? 'bg-accent-strong text-accent-fg font-semibold shadow-sm'
                      : date.isToday
                        ? 'bg-accent/15 text-accent font-semibold'
                        : 'text-ink hover:bg-tray'
                  ]"
                  @click="selectDate(date)"
                >
                  <span class="relative z-10">{{ date.day }}</span>
                  <span
                    v-if="date.isToday && !date.isSelected"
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

            <!-- Footer -->
            <div class="px-4 py-3 border-t border-rule flex gap-2">
              <button
                type="button"
                class="btn btn-secondary flex-1"
                @click="goToToday"
              >
                {{ locale === 'id' ? 'Hari ini' : 'Today' }}
              </button>
              <button
                type="button"
                class="btn btn-primary flex-1"
                @click="closeModal"
              >
                {{ locale === 'id' ? 'Tutup' : 'Close' }}
              </button>
            </div>
          </div>
        </Transition>
      </div>
    </Teleport>

    <!-- Error Message -->
    <p v-if="error" class="mt-1.5 text-xs font-medium text-expense flex items-center gap-1.5">
      <DIcon name="warning" :size="16" />
      {{ error }}
    </p>

    <!-- Hint Message -->
    <p v-else-if="hint" class="mt-1.5 text-xs text-muted flex items-center gap-1.5">
      <DIcon name="info" :size="16" />
      {{ hint }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import DIcon from '../atoms/DIcon.vue'
import { useLocale } from '~shared/composables/useLocale'

interface Props {
  modelValue?: string
  label?: string
  placeholder?: string
  disabled?: boolean
  required?: boolean
  error?: string
  hint?: string
}

const props = withDefaults(defineProps<Props>(), {
  placeholder: 'Pilih tanggal',
  disabled: false,
  required: false
})

const emit = defineEmits<{
  'update:modelValue': [value: string | undefined]
}>()

const { locale } = useLocale()
const isOpen = ref(false)
const viewDate = ref(new Date())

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

const currentMonth = computed(() => monthNames.value[viewDate.value.getMonth()])
const currentYear = computed(() => viewDate.value.getFullYear())

const displayValue = computed(() => props.modelValue)

const displayText = computed(() => {
  if (!props.modelValue) return props.placeholder

  const date = new Date(props.modelValue)
  const day = date.getDate()
  const month = monthNames.value[date.getMonth()]
  const year = date.getFullYear()

  return `${day} ${month} ${year}`
})

const inputClasses = computed(() => {
  const classes = []

  if (props.error) {
    classes.push('border-expense focus:ring-expense/20')
  } else if (isOpen.value) {
    classes.push('border-accent ring-2 ring-accent/20')
  } else {
    classes.push('border-rule focus:ring-accent/20')
  }

  if (props.disabled) {
    classes.push('cursor-not-allowed opacity-60 bg-tray')
  } else {
    classes.push('hover:border-muted/60 bg-pill')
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

  const selectedDate = props.modelValue ? new Date(props.modelValue) : null
  if (selectedDate) {
    selectedDate.setHours(0, 0, 0, 0)
  }

  return {
    days: Array.from({ length: totalDays }, (_, i) => {
      const date = new Date(year, month, i + 1)
      date.setHours(0, 0, 0, 0)

      return {
        day: i + 1,
        date,
        isToday: date.getTime() === today.getTime(),
        isSelected: selectedDate ? date.getTime() === selectedDate.getTime() : false,
        isOtherMonth: false
      }
    }),
    totalDays
  }
})

const openModal = () => {
  if (props.disabled) return
  isOpen.value = true

  if (props.modelValue) {
    viewDate.value = new Date(props.modelValue)
  }
}

const closeModal = () => {
  isOpen.value = false
}

const selectDate = (dateInfo: { day: number; date: Date }) => {
  const year = dateInfo.date.getFullYear()
  const month = String(dateInfo.date.getMonth() + 1).padStart(2, '0')
  const day = String(dateInfo.date.getDate()).padStart(2, '0')

  emit('update:modelValue', `${year}-${month}-${day}`)
  closeModal()
}

const clearDate = () => {
  emit('update:modelValue', undefined)
}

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
</script>
