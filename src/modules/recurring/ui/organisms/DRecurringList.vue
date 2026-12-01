<template>
  <div class="space-y-3">
    <!-- Empty State -->
    <div v-if="!loading && recurrings.length === 0" class="text-center py-12">
      <div class="empty-icon-box bg-pill border border-rule mb-3">
        <DIcon name="repeat" :size="24" />
      </div>
      <p class="text-base font-semibold text-ink mb-1">
        {{ t.recurring.emptyTitle }}
      </p>
      <p class="text-xs text-muted">
        {{ t.recurring.emptyDesc }}
      </p>
    </div>

    <!-- Loading -->
    <div v-else-if="loading" class="space-y-2.5">
      <div v-for="i in 3" :key="i" class="h-20 bg-pill border border-rule/60 rounded-2xl animate-pulse" />
    </div>

    <!-- List -->
    <div v-else class="space-y-2.5">
      <DRecurringCard
        v-for="recurring in recurrings"
        :key="recurring.id"
        :transaction="recurring"
        @toggle-active="handleToggleActive"
        @edit="emit('edit', $event)"
        @delete="emit('delete', $event)"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { RecurringTransaction } from '~modules/recurring/domain/entities/RecurringTransaction'
import DIcon from '~modules/transactions/ui/atoms/DIcon.vue'
import DRecurringCard from '../molecules/DRecurringCard.vue'
import { useLocale } from '~shared/composables/useLocale'

interface Props {
  recurrings: RecurringTransaction[]
  loading?: boolean
}

withDefaults(defineProps<Props>(), { loading: false })
const emit = defineEmits<{
  toggleActive: [id: string, isActive: boolean]
  edit: [transaction: RecurringTransaction]
  delete: [transaction: RecurringTransaction]
}>()

const { t } = useLocale()

const handleToggleActive = (id: string, isActive: boolean) => {
  emit('toggleActive', id, isActive)
}
</script>
