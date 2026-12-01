<template>
  <div class="space-y-3">
    <div v-if="!loading && reminders.length === 0" class="text-center py-12">
      <div class="empty-icon-box bg-warning/15 text-warning mb-3">
        <DIcon name="bell" :size="24" />
      </div>
      <p class="text-base font-semibold text-ink mb-1">
        {{ t.reminders.emptyTitle }}
      </p>
      <p class="text-xs text-muted">
        {{ t.reminders.emptyDesc }}
      </p>
    </div>

    <div v-else-if="loading" class="space-y-2.5">
      <div v-for="i in 3" :key="i" class="h-20 bg-pill border border-rule/60 rounded-2xl animate-pulse" />
    </div>

    <div v-else class="space-y-2.5">
      <DBillReminderCard
        v-for="reminder in reminders"
        :key="reminder.id"
        :reminder="reminder"
        @toggle-active="handleToggleActive"
        @edit="emit('edit', $event)"
        @delete="emit('delete', $event)"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { BillReminder } from '~modules/reminders/domain/entities/BillReminder'
import DIcon from '~modules/transactions/ui/atoms/DIcon.vue'
import DBillReminderCard from '../molecules/DBillReminderCard.vue'
import { useLocale } from '~shared/composables/useLocale'

interface Props { reminders: BillReminder[]; loading?: boolean }
withDefaults(defineProps<Props>(), { loading: false })
const emit = defineEmits<{
  toggleActive: [id: string, isActive: boolean]
  edit: [reminder: BillReminder]
  delete: [reminder: BillReminder]
}>()

const { t } = useLocale()
const handleToggleActive = (id: string, isActive: boolean) => emit('toggleActive', id, isActive)
</script>
