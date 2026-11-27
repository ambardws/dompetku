<template>
  <div class="space-y-6 animate-fade-in">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
      <div class="flex items-center gap-3">
        <button
          type="button"
          @click="router.push('/transactions')"
          class="w-9 h-9 rounded-full bg-tray hover:bg-tray-hover text-ink-2 flex items-center justify-center transition-colors focus-ring"
          :aria-label="t.common.back"
        >
          <DIcon name="back" :size="18" />
        </button>
        <div>
          <h1 class="text-2xl font-bold tracking-tight text-ink">{{ t.recurring.title }}</h1>
          <p class="text-xs text-muted mt-0.5">{{ t.recurring.subtitle }}</p>
        </div>
      </div>

      <button
        type="button"
        @click="openCreate"
        class="btn btn-primary text-xs self-start sm:self-auto"
      >
        <DIcon name="plus" :size="15" weight="bold" />
        <span>{{ t.recurring.addButton }}</span>
      </button>
    </div>

    <!-- Recurring List -->
    <div class="surface-tray">
      <DRecurringList
        :recurrings="recurrings"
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
              {{ editingRecurring ? t.recurring.editTitle : t.recurring.newTitle }}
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
          <DRecurringForm
            :recurring="editingRecurring"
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
import { useRouter } from 'vue-router'
import type { RecurringTransaction } from '~modules/recurring/domain/entities/RecurringTransaction'
import { CreateRecurringTransactionUseCase } from '~modules/recurring/application/use-cases/CreateRecurringTransactionUseCase'
import { useAuth } from '~shared/composables/useAuth'
import { useLocale } from '~shared/composables/useLocale'
import { useToast } from '~shared/composables/useToast'
import { useRepositories } from '~shared/composables/useRepositories'
import DIcon from '~modules/transactions/ui/atoms/DIcon.vue'
import DRecurringList from '~modules/recurring/ui/organisms/DRecurringList.vue'
import DRecurringForm from '~modules/recurring/ui/molecules/DRecurringForm.vue'

useHead({ title: 'Transaksi Rutin' })

const router = useRouter()
const { user } = useAuth()
const { t } = useLocale()
const toast = useToast()
const repos = useRepositories()

const recurrings = ref<RecurringTransaction[]>([])
const loading = ref(false)
const saving = ref(false)
const showForm = ref(false)
const editingRecurring = ref<RecurringTransaction | undefined>()

const openCreate = () => {
  editingRecurring.value = undefined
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
    recurrings.value = await repos.recurring.getByUserId(user.value.id)
  } catch {
    toast.error(t.value.recurring.loadError)
  } finally {
    loading.value = false
  }
}

// Routes creation through CreateRecurringTransactionUseCase domain seam (fixes empty-UUID bypass)
const handleSubmit = async (data: Partial<RecurringTransaction>) => {
  if (!user.value?.id) return
  saving.value = true
  try {
    if (editingRecurring.value) {
      await repos.recurring.update(editingRecurring.value.id, data)
      toast.success(t.value.recurring.updatedSuccess)
    } else {
      const useCase = new CreateRecurringTransactionUseCase(repos.recurring)
      await useCase.execute({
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

const handleDelete = async () => {
  if (!editingRecurring.value) return
  try {
    await repos.recurring.delete(editingRecurring.value.id)
    toast.success(t.value.recurring.deletedSuccess)
    closeForm()
    await loadRecurrings()
  } catch {
    toast.error(t.value.recurring.deleteError)
  }
}

const handleToggleActive = async (id: string, isActive: boolean) => {
  try {
    await repos.recurring.update(id, { isActive, updatedAt: new Date() })
    await loadRecurrings()
  } catch {
    toast.error(t.value.recurring.toggleError)
  }
}

const onKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && showForm.value) closeForm()
}

onMounted(() => {
  loadRecurrings()
  document.addEventListener('keydown', onKeydown)
})

onUnmounted(() => {
  document.removeEventListener('keydown', onKeydown)
})
</script>
