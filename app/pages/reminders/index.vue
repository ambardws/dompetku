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
        class="btn btn-primary self-start sm:self-auto"
      >
        <DIcon name="plus" :size="16" weight="bold" />
        <span>{{ t.reminders.addButton }}</span>
      </button>
    </div>

    <!-- Reminders List Tray -->
    <div class="surface-tray">
      <DBillReminderList
        :reminders="reminders"
        :loading="loading"
        @toggle-active="handleToggleActive"
        @edit="openEdit"
        @delete="handleDelete"
      />
    </div>

    <!-- Shared Modal Dialog -->
    <DModalDialog
      v-model="showForm"
      :title="editingReminder ? t.reminders.editTitle : t.reminders.newTitle"
      :close-label="t.common.close"
      @close="editingReminder = undefined"
    >
      <DBillReminderForm
        :key="editingReminder?.id || 'create'"
        :reminder="editingReminder"
        :loading="saving"
        @submit="handleSubmit"
      />
    </DModalDialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import type { BillReminder } from '~modules/reminders/domain/entities/BillReminder'
import { ManageBillRemindersUseCase } from '~modules/reminders/application/use-cases/ManageBillRemindersUseCase'
import { useAuth } from '~shared/composables/useAuth'
import { useLocale } from '~shared/composables/useLocale'
import { useToast } from '~shared/composables/useToast'
import { useConfirm } from '~shared/composables/useConfirm'
import { useRepositories } from '~shared/composables/useRepositories'
import DIcon from '~modules/transactions/ui/atoms/DIcon.vue'
import DModalDialog from '~shared/ui/molecules/DModalDialog.vue'
import DBillReminderList from '~modules/reminders/ui/organisms/DBillReminderList.vue'
import DBillReminderForm from '~modules/reminders/ui/molecules/DBillReminderForm.vue'

const { user } = useAuth()
const { t } = useLocale()
useHead(() => ({ title: t.value.nav.reminders }))
const toast = useToast()
const confirm = useConfirm()
const repos = useRepositories()
const manager = new ManageBillRemindersUseCase(repos.reminders)

const reminders = ref<BillReminder[]>([])
const loading = ref(false)
const saving = ref(false)
const showForm = ref(false)
const editingReminder = ref<BillReminder | undefined>()

const openCreate = () => {
  editingReminder.value = undefined
  showForm.value = true
}

const openEdit = (reminder: BillReminder) => {
  editingReminder.value = reminder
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
    reminders.value = await manager.list(user.value.id)
  } catch {
    toast.error(t.value.reminders.loadError)
  } finally {
    loading.value = false
  }
}

const handleSubmit = async (data: Partial<BillReminder>) => {
  if (!user.value?.id) return
  saving.value = true
  try {
    if (editingReminder.value) {
      await manager.update(editingReminder.value.id, {
        title: data.title,
        amount: data.amount,
        categoryId: data.categoryId,
        frequency: data.frequency,
        nextDueDate: data.nextDueDate,
        reminderDays: data.reminderDays,
        notes: data.notes
      })
      toast.success(t.value.reminders.updatedSuccess)
    } else {
      await manager.create({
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

const handleDelete = async (reminder: BillReminder) => {
  const confirmed = await confirm.danger(
    t.value.common.delete,
    `${reminder.title} — ${t.value.common.delete}?`,
    t.value.common.delete,
    t.value.common.cancel
  )
  if (!confirmed) return

  try {
    await manager.delete(reminder.id)
    toast.success(t.value.reminders.deletedSuccess)
    if (editingReminder.value?.id === reminder.id) closeForm()
    await loadReminders()
  } catch {
    toast.error(t.value.reminders.deleteError)
  }
}

const handleToggleActive = async (id: string, isActive: boolean) => {
  try {
    await manager.toggleActive(id, isActive)
    await loadReminders()
  } catch {
    toast.error(t.value.reminders.updateError)
  }
}

onMounted(loadReminders)
</script>
