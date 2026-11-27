<template>
  <div class="space-y-6 animate-fade-in">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold tracking-tight text-ink">{{ t.reminders.title }}</h1>
        <p class="text-xs text-muted mt-1">{{ t.reminders.subtitle }}</p>
      </div>
      <button
        type="button"
        @click="openCreate"
        class="btn btn-primary text-xs self-start sm:self-auto"
      >
        <DIcon name="plus" :size="15" weight="bold" />
        <span>{{ t.reminders.addButton }}</span>
      </button>
    </div>

    <!-- Reminders List Tray -->
    <div class="surface-tray">
      <DBillReminderList
        :reminders="reminders"
        :loading="loading"
        @toggle-active="handleToggleActive"
      />
    </div>

    <!-- Teleported Modal Dialog -->
    <Teleport to="body">
      <div
        v-if="showForm"
        role="dialog"
        aria-modal="true"
        class="fixed inset-0 z-modal flex items-center justify-center p-4 bg-ink/40 dark:bg-black/65"
        @click.self="closeForm"
      >
        <div class="bg-pill rounded-3xl border border-rule shadow-popover w-full max-w-md p-6 max-h-[90dvh] overflow-y-auto space-y-4">
          <div class="flex items-center justify-between">
            <h2 class="text-base font-bold text-ink">
              {{ editingReminder ? t.reminders.editTitle : t.reminders.newTitle }}
            </h2>
            <button
              type="button"
              @click="closeForm"
              class="p-1.5 rounded-full bg-tray text-muted hover:text-ink transition-colors focus-ring"
              :aria-label="t.common.close"
            >
              <DIcon name="close" :size="16" />
            </button>
          </div>
          <DBillReminderForm
            :reminder="editingReminder"
            :loading="saving"
            @submit="handleSubmit"
            @delete="handleDelete"
          />
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import type { BillReminder } from '~modules/reminders/domain/entities/BillReminder'
import { CreateBillReminderUseCase } from '~modules/reminders/application/use-cases/CreateBillReminderUseCase'
import { useAuth } from '~shared/composables/useAuth'
import { useLocale } from '~shared/composables/useLocale'
import { useToast } from '~shared/composables/useToast'
import { useRepositories } from '~shared/composables/useRepositories'
import DIcon from '~modules/transactions/ui/atoms/DIcon.vue'
import DBillReminderList from '~modules/reminders/ui/organisms/DBillReminderList.vue'
import DBillReminderForm from '~modules/reminders/ui/molecules/DBillReminderForm.vue'

useHead({ title: 'Tagihan' })

const { user } = useAuth()
const { t } = useLocale()
const toast = useToast()
const repos = useRepositories()

const reminders = ref<BillReminder[]>([])
const loading = ref(false)
const saving = ref(false)
const showForm = ref(false)
const editingReminder = ref<BillReminder | undefined>()

const openCreate = () => {
  editingReminder.value = undefined
  showForm.value = true
}

const closeForm = () => {
  showForm.value = false
  editingReminder.value = undefined
}

const loadReminders = async () => {
  if (!user.value?.id) return
  loading.value = true
  try {
    reminders.value = await repos.reminders.getByUserId(user.value.id)
  } catch {
    toast.error(t.value.reminders.loadError)
  } finally {
    loading.value = false
  }
}

// Routes creation through CreateBillReminderUseCase domain seam (fixes empty-UUID bypass)
const handleSubmit = async (data: Partial<BillReminder>) => {
  if (!user.value?.id) return
  saving.value = true
  try {
    if (editingReminder.value) {
      await repos.reminders.update(editingReminder.value.id, data)
      toast.success(t.value.reminders.updatedSuccess)
    } else {
      const useCase = new CreateBillReminderUseCase(repos.reminders)
      await useCase.execute({
        userId: user.value.id,
        title: data.title!,
        amount: data.amount!,
        categoryId: data.categoryId,
        frequency: data.frequency!,
        nextDueDate: data.nextDueDate!,
        reminderDays: data.reminderDays ?? 3,
        notes: data.notes
      })
      toast.success(t.value.reminders.createdSuccess)
    }
    closeForm()
    await loadReminders()
  } catch {
    toast.error(t.value.reminders.saveError)
  } finally {
    saving.value = false
  }
}

const handleDelete = async () => {
  if (!editingReminder.value) return
  try {
    await repos.reminders.delete(editingReminder.value.id)
    toast.success(t.value.reminders.deletedSuccess)
    closeForm()
    await loadReminders()
  } catch {
    toast.error(t.value.reminders.deleteError)
  }
}

const handleToggleActive = async (id: string, isActive: boolean) => {
  try {
    await repos.reminders.update(id, { isActive })
    await loadReminders()
  } catch {
    toast.error(t.value.reminders.updateError)
  }
}

const onKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && showForm.value) closeForm()
}

onMounted(() => {
  loadReminders()
  document.addEventListener('keydown', onKeydown)
})

onUnmounted(() => {
  document.removeEventListener('keydown', onKeydown)
})
</script>
