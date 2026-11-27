<template>
  <form class="space-y-4" @submit.prevent="handleSubmit">
    <!-- Title -->
    <div>
      <label class="form-label">
        {{ locale === 'id' ? 'Nama Tagihan' : 'Bill Name' }}
      </label>
      <input
        v-model="form.title"
        type="text"
        required
        :placeholder="locale === 'id' ? 'Contoh: Tagihan Internet' : 'e.g., Internet Bill'"
        class="input-field h-11"
      />
      <p v-if="errors.title" class="mt-1.5 text-xs text-expense">{{ errors.title }}</p>
    </div>

    <!-- Amount -->
    <div>
      <label class="form-label">
        {{ locale === 'id' ? 'Nominal' : 'Amount' }}
      </label>
      <DInputAmount
        v-model="form.amount"
        placeholder="0"
        :quick-amounts="[50000, 100000, 200000, 500000]"
        class="w-full"
      />
      <p v-if="errors.amount" class="mt-1.5 text-xs text-expense">{{ errors.amount }}</p>
    </div>

    <!-- Due Date -->
    <div>
      <label class="form-label">
        {{ locale === 'id' ? 'Tanggal Jatuh Tempo' : 'Next Due Date' }}
      </label>
      <DDatePicker v-model="form.nextDueDate" required />
    </div>

    <!-- Frequency -->
    <div>
      <label class="form-label">
        {{ locale === 'id' ? 'Frekuensi' : 'Frequency' }}
      </label>
      <div class="grid grid-cols-4 gap-1.5 p-1 bg-tray rounded-xl">
        <button
          v-for="freq in frequencies"
          :key="freq.value"
          type="button"
          :class="[
            'h-9 rounded-lg text-xs font-semibold transition-all focus-ring',
            form.frequency === freq.value
              ? 'bg-accent-strong text-accent-fg shadow-sm'
              : 'text-ink-2 hover:text-ink'
          ]"
          @click="form.frequency = freq.value"
        >
          {{ freq.label }}
        </button>
      </div>
    </div>

    <!-- Reminder Days Before -->
    <div>
      <label class="form-label">
        {{ locale === 'id' ? 'Ingatkan Saya' : 'Remind Me' }}
      </label>
      <select v-model="form.reminderDays" class="input-field h-11">
        <option :value="1">{{ locale === 'id' ? '1 hari sebelumnya' : '1 day before' }}</option>
        <option :value="3">{{ locale === 'id' ? '3 hari sebelumnya' : '3 days before' }}</option>
        <option :value="7">{{ locale === 'id' ? '7 hari sebelumnya' : '7 days before' }}</option>
        <option :value="14">{{ locale === 'id' ? '14 hari sebelumnya' : '14 days before' }}</option>
      </select>
    </div>

    <!-- Notes -->
    <div>
      <label class="form-label">
        {{ locale === 'id' ? 'Catatan (Opsional)' : 'Notes (Optional)' }}
      </label>
      <textarea
        v-model="form.notes"
        rows="2"
        :placeholder="locale === 'id' ? 'Catatan tambahan...' : 'Additional notes...'"
        class="input-field"
      />
    </div>

    <DButton type="submit" size="lg" :loading="loading" full-width>
      {{
        existingReminder
          ? (locale === 'id' ? 'Perbarui Pengingat' : 'Update Reminder')
          : (locale === 'id' ? 'Buat Pengingat' : 'Create Reminder')
      }}
    </DButton>
  </form>
</template>

<script setup lang="ts">
import { reactive, computed } from 'vue'
import type { BillReminder, ReminderFrequency } from '~modules/reminders/domain/entities/BillReminder'
import DInputAmount from '~modules/transactions/ui/molecules/DInputAmount.vue'
import DButton from '~modules/transactions/ui/atoms/DButton.vue'
import DDatePicker from '~modules/transactions/ui/molecules/DDatePicker.vue'
import { useLocale } from '~shared/composables/useLocale'

interface Props { reminder?: BillReminder; loading?: boolean }
const props = withDefaults(defineProps<Props>(), { loading: false })
const emit = defineEmits<{ submit: [data: Partial<BillReminder>]; delete: [] }>()

const { locale } = useLocale()

const frequencies = computed(() => [
  { value: 'monthly' as ReminderFrequency, label: locale.value === 'id' ? 'Bulanan' : 'Monthly' },
  { value: 'weekly' as ReminderFrequency, label: locale.value === 'id' ? 'Mingguan' : 'Weekly' },
  { value: 'yearly' as ReminderFrequency, label: locale.value === 'id' ? 'Tahunan' : 'Yearly' },
  { value: 'custom' as ReminderFrequency, label: locale.value === 'id' ? 'Kustom' : 'Custom' }
])

const form = reactive({
  title: props.reminder?.title || '',
  amount: props.reminder?.amount || 0,
  nextDueDate: props.reminder?.nextDueDate ? new Date(props.reminder.nextDueDate).toISOString().split('T')[0] : '',
  frequency: (props.reminder?.frequency || 'monthly') as ReminderFrequency,
  reminderDays: props.reminder?.reminderDays || 3,
  notes: props.reminder?.notes || ''
})

const errors = reactive({ title: '', amount: '' })
const existingReminder = computed(() => !!props.reminder)

const validate = () => {
  errors.title = errors.amount = ''
  if (!form.title.trim()) {
    errors.title = locale.value === 'id' ? 'Nama tagihan wajib diisi' : 'Title is required'
    return false
  }
  if (!form.amount || form.amount <= 0) {
    errors.amount = locale.value === 'id' ? 'Nominal harus lebih dari 0' : 'Amount must be greater than 0'
    return false
  }
  return true
}

const handleSubmit = () => {
  if (!validate()) return
  emit('submit', {
    title: form.title.trim(),
    amount: Number(form.amount),
    frequency: form.frequency,
    nextDueDate: new Date(form.nextDueDate || Date.now()),
    reminderDays: form.reminderDays,
    notes: form.notes.trim() || undefined
  })
}
</script>
