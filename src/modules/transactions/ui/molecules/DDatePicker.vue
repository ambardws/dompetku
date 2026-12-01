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
      <span :class="modelValue ? 'text-ink text-sm font-medium tabular-nums' : 'text-muted text-sm'">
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

    <DCalendarSheet
      :is-open="isOpen"
      :month-label="currentMonth"
      :year="currentYear"
      :weekday-names="weekdayNames"
      :grid="grid"
      @close="closeModal"
      @prev-month="shiftMonth(-1)"
      @next-month="shiftMonth(1)"
      @today="goToToday"
    >
      <template #day="{ days }">
        <button
          v-for="cell in days"
          :key="cell.iso"
          type="button"
          :class="[
            'aspect-square rounded-xl text-sm font-medium tabular-nums transition-colors flex items-center justify-center',
            cell.isSelected
              ? 'bg-accent-strong text-accent-fg font-semibold shadow-sm'
              : cell.isToday
                ? 'bg-accent/15 text-accent font-semibold'
                : 'hover:bg-tray text-ink'
          ]"
          @click="selectDate(cell.iso)"
        >
          {{ cell.day }}
        </button>
      </template>

      <template #footer>
        <div class="px-4 py-3 sm:px-5 sm:py-4 border-t border-rule flex gap-2">
          <button
            type="button"
            class="flex-1 h-10 rounded-full text-sm font-semibold text-accent bg-accent/15 hover:bg-accent/20 transition-colors"
            @click="selectToday"
          >
            {{ locale === 'id' ? 'Hari Ini' : 'Today' }}
          </button>
          <button
            type="button"
            class="flex-1 h-10 rounded-full text-sm font-semibold text-ink-2 bg-tray hover:bg-tray-hover transition-colors"
            @click="closeModal"
          >
            {{ locale === 'id' ? 'Tutup' : 'Close' }}
          </button>
        </div>
      </template>
    </DCalendarSheet>

    <p v-if="error" class="mt-1.5 text-xs text-expense flex items-center gap-1.5">
      <DIcon name="warning" :size="16" />
      {{ error }}
    </p>

    <p v-else-if="hint" class="mt-1.5 text-xs text-muted flex items-center gap-1.5">
      <DIcon name="info" :size="16" />
      {{ hint }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import DIcon from '../atoms/DIcon.vue'
import DCalendarSheet from '~shared/ui/molecules/DCalendarSheet.vue'
import { useLocale } from '~shared/composables/useLocale'
import {
  buildMonthGrid,
  formatDisplayDate,
  formatLocalIsoDate,
  getMonthNames,
  getWeekdayNames,
  parseLocalIsoDate
} from '~shared/utils/calendar'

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
  disabled: false,
  required: false
})

const emit = defineEmits<{
  'update:modelValue': [value: string | undefined]
}>()

const { locale } = useLocale()
const isOpen = ref(false)
const viewDate = ref(new Date())

const monthNames = computed(() => getMonthNames(locale.value))
const weekdayNames = computed(() => getWeekdayNames(locale.value))
const currentMonth = computed(() => monthNames.value[viewDate.value.getMonth()] || '')
const currentYear = computed(() => viewDate.value.getFullYear())

const displayText = computed(() => {
  const parsed = parseLocalIsoDate(props.modelValue)
  if (!parsed) {
    return props.placeholder || (locale.value === 'id' ? 'Pilih tanggal' : 'Select date')
  }
  return formatDisplayDate(parsed, locale.value)
})

const inputClasses = computed(() => {
  const classes: string[] = []
  if (props.error) {
    classes.push('border-expense focus:ring-expense/20')
  } else if (isOpen.value) {
    classes.push('border-accent ring-2 ring-accent/20')
  } else {
    classes.push('border-rule focus:ring-accent/20')
  }
  classes.push(props.disabled ? 'cursor-not-allowed opacity-60 bg-tray' : 'hover:border-muted/60 bg-pill')
  return classes.join(' ')
})

const grid = computed(() =>
  buildMonthGrid(viewDate.value.getFullYear(), viewDate.value.getMonth(), {
    selectedIso: props.modelValue
  })
)

const openModal = () => {
  if (props.disabled) return
  isOpen.value = true
  const parsed = parseLocalIsoDate(props.modelValue)
  if (parsed) viewDate.value = parsed
}

const closeModal = () => {
  isOpen.value = false
}

const selectDate = (iso: string) => {
  emit('update:modelValue', iso)
  closeModal()
}

const selectToday = () => {
  selectDate(formatLocalIsoDate(new Date()))
}

const clearDate = () => {
  emit('update:modelValue', undefined)
}

const shiftMonth = (delta: number) => {
  viewDate.value = new Date(viewDate.value.getFullYear(), viewDate.value.getMonth() + delta, 1)
}

const goToToday = () => {
  viewDate.value = new Date()
}
</script>
