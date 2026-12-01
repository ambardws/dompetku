<template>
  <div class="space-y-6 animate-fade-in">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
      <div class="flex items-center gap-3">
        <button
          type="button"
          @click="router.push('/transactions')"
          class="icon-btn rounded-full bg-tray hover:bg-tray-hover text-ink-2"
          :aria-label="t.common.back"
        >
          <DIcon name="back" :size="16" />
        </button>
        <div>
          <h1 class="text-2xl font-bold tracking-tight text-ink">{{ t.recurring.title }}</h1>
          <p class="text-xs text-muted mt-0.5">{{ t.recurring.subtitle }}</p>
        </div>
      </div>

      <button
        type="button"
        @click="openCreate"
        class="btn btn-primary self-start sm:self-auto"
      >
        <DIcon name="plus" :size="16" weight="bold" />
        <span>{{ t.recurring.addButton }}</span>
      </button>
    </div>

    <!-- Recurring List -->
    <div class="surface-tray">
      <DRecurringList
        :recurrings="recurrings"
        :loading="loading"
        @toggle-active="handleToggleActive"
        @edit="openEdit"
        @delete="handleDelete"
      />
    </div>

    <!-- Shared Modal Dialog -->
    <DModalDialog
      v-model="showForm"
      :title="editingRecurring ? t.recurring.editTitle : t.recurring.newTitle"
      :close-label="t.common.close"
      @close="editingRecurring = undefined"
    >
      <DRecurringForm
        :key="editingRecurring?.id || 'create'"
        :recurring="editingRecurring"
        :loading="saving"
        @submit="handleSubmit"
      />
    </DModalDialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import type { RecurringTransaction } from '~modules/recurring/domain/entities/RecurringTransaction'
import { ManageRecurringTransactionsUseCase } from '~modules/recurring/application/use-cases/ManageRecurringTransactionsUseCase'
import { useAuth } from '~shared/composables/useAuth'
import { useLocale } from '~shared/composables/useLocale'
import { useToast } from '~shared/composables/useToast'
import { useConfirm } from '~shared/composables/useConfirm'
import { useRepositories } from '~shared/composables/useRepositories'
import DIcon from '~modules/transactions/ui/atoms/DIcon.vue'
import DModalDialog from '~shared/ui/molecules/DModalDialog.vue'
import DRecurringList from '~modules/recurring/ui/organisms/DRecurringList.vue'
import DRecurringForm from '~modules/recurring/ui/molecules/DRecurringForm.vue'

const router = useRouter()
const { user } = useAuth()
const { t } = useLocale()
useHead(() => ({ title: t.value.recurring.title }))
const toast = useToast()
const confirm = useConfirm()
const repos = useRepositories()
const manager = new ManageRecurringTransactionsUseCase(repos.recurring)

const recurrings = ref<RecurringTransaction[]>([])
const loading = ref(false)
const saving = ref(false)
const showForm = ref(false)
const editingRecurring = ref<RecurringTransaction | undefined>()

const openCreate = () => {
  editingRecurring.value = undefined
  showForm.value = true
}

const openEdit = (item: RecurringTransaction) => {
  editingRecurring.value = item
  showForm.value = true
}

const closeForm = () => {
  showForm.value = false
  editingRecurring.value = undefined
}

const loadRecurrings = async () => {
  if (!user.value?.id) return
  loading.value = true
  try {
    recurrings.value = await manager.list(user.value.id)
  } catch {
    toast.error(t.value.recurring.loadError)
  } finally {
    loading.value = false
  }
}

const handleSubmit = async (data: Partial<RecurringTransaction>) => {
  if (!user.value?.id) return
  saving.value = true
  try {
    if (editingRecurring.value) {
      await manager.update(editingRecurring.value.id, {
        type: data.type,
        amount: data.amount,
        category: data.category,
        categoryId: data.categoryId,
        note: data.note,
        frequency: data.frequency,
        startDate: data.startDate,
        nextDate: data.startDate
      })
      toast.success(t.value.recurring.updatedSuccess)
    } else {
      await manager.create({
        userId: user.value.id,
        type: data.type!,
        amount: data.amount!,
        category: data.category!,
        categoryId: data.categoryId,
        note: data.note,
        frequency: data.frequency!,
        startDate: data.startDate!
      })
      toast.success(t.value.recurring.createdSuccess)
    }
    closeForm()
    await loadRecurrings()
  } catch {
    toast.error(t.value.recurring.saveError)
  } finally {
    saving.value = false
  }
}

const handleDelete = async (item: RecurringTransaction) => {
  const confirmed = await confirm.danger(
    t.value.common.delete,
    `${item.category} — ${t.value.common.delete}?`,
    t.value.common.delete,
    t.value.common.cancel
  )
  if (!confirmed) return

  try {
    await manager.delete(item.id)
    toast.success(t.value.recurring.deletedSuccess)
    if (editingRecurring.value?.id === item.id) closeForm()
    await loadRecurrings()
  } catch {
    toast.error(t.value.recurring.deleteError)
  }
}

const handleToggleActive = async (id: string, isActive: boolean) => {
  try {
    await manager.toggleActive(id, isActive)
    await loadRecurrings()
  } catch {
    toast.error(t.value.recurring.toggleError)
  }
}

onMounted(loadRecurrings)
</script>
