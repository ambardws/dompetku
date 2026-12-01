<template>
  <div class="max-w-xl mx-auto space-y-5 animate-fade-in">
    <!-- Top Header -->
    <div class="flex items-center justify-between gap-3">
      <div class="flex items-center gap-3">
        <button
          type="button"
          @click="router.back()"
          class="icon-btn rounded-full bg-tray hover:bg-tray-hover text-ink-2"
          :aria-label="t.common.back"
        >
          <DIcon name="back" :size="16" />
        </button>
        <div>
          <h1 class="text-2xl font-bold tracking-tight text-ink">
            {{ editMode ? t.transactions.editTitle : t.transactions.addTitle }}
          </h1>
          <p class="text-xs text-muted">{{ t.transactions.addSubtitle }}</p>
        </div>
      </div>

      <button
        type="button"
        @click="showReceiptScanner = true"
        class="btn btn-secondary btn-sm"
      >
        <DIcon name="scan" :size="16" class="text-accent" />
        <span>{{ t.transactions.scanReceipt }}</span>
      </button>
    </div>

    <!-- Form Container -->
    <div class="surface-tray">
      <div class="surface-pill p-5">
        <DTransactionForm
          ref="transactionFormRef"
          :mode="editMode ? 'edit' : 'create'"
          :transaction="formData"
          :loading="isSubmitting"
          @submit="handleSubmitTransaction"
          @cancel="router.back()"
        />
      </div>
    </div>

    <DReceiptScannerDialog
      v-model="showReceiptScanner"
      @scan="handleReceiptScanned"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { AddTransactionUseCase } from '~modules/transactions/application/use-cases/AddTransactionUseCase'
import { UpdateTransactionUseCase } from '~modules/transactions/application/use-cases/UpdateTransactionUseCase'
import type { Transaction, TransactionType } from '~modules/transactions/domain/entities/Transaction'
import type { ScannedReceipt } from '~modules/receipt-scanner/domain/entities/ScannedReceipt'
import { useAuth } from '~shared/composables/useAuth'
import { useLocale } from '~shared/composables/useLocale'
import { useToast } from '~shared/composables/useToast'
import { useRepositories } from '~shared/composables/useRepositories'
import { useTransactionLedger } from '~shared/composables/useTransactionLedger'
import DIcon from '~modules/transactions/ui/atoms/DIcon.vue'
import DTransactionForm from '~modules/transactions/ui/organisms/DTransactionForm.vue'
import DReceiptScannerDialog from '~modules/receipt-scanner/ui/organisms/DReceiptScannerDialog.vue'

const { user } = useAuth()
const { t } = useLocale()
useHead(() => ({ title: editMode.value ? t.value.transactions.editTitle : t.value.transactions.addTitle }))
const repos = useRepositories()
const { load: reloadLedger } = useTransactionLedger()
const router = useRouter()
const route = useRoute()
const toast = useToast()

const isSubmitting = ref(false)
const editMode = ref(false)
const editingTransaction = ref<Transaction | null>(null)
const showReceiptScanner = ref(false)
const transactionFormRef = ref()
const scannedReceiptData = ref<ScannedReceipt | null>(null)

const formData = computed<Transaction | undefined>(() => {
  if (editingTransaction.value) return editingTransaction.value
  if (scannedReceiptData.value) {
    return {
      id: '',
      userId: user.value?.id || '',
      type: 'expense' as TransactionType,
      amount: scannedReceiptData.value.total,
      category: scannedReceiptData.value.category,
      note: scannedReceiptData.value.merchant,
      transactionDate: new Date(scannedReceiptData.value.date),
      createdAt: new Date(),
      updatedAt: new Date()
    }
  }
  return undefined
})

const handleReceiptScanned = (scannedData: ScannedReceipt) => {
  scannedReceiptData.value = scannedData
  toast.success(`${t.value.transactions.receiptScanned}: ${scannedData.merchant}`)
}

const handleSubmitTransaction = async (data: {
  type: TransactionType
  amount: number
  category: string
  categoryId?: string
  note?: string
  transactionDate?: Date
}) => {
  if (!user.value?.id) return

  isSubmitting.value = true
  try {
    if (editMode.value && editingTransaction.value) {
      const useCase = new UpdateTransactionUseCase(repos.transactions)
      await useCase.execute({
        id: editingTransaction.value.id,
        userId: user.value.id,
        ...data
      })
      toast.success(t.value.transactions.updatedSuccess)
    } else {
      const useCase = new AddTransactionUseCase(repos.transactions)
      await useCase.execute({
        userId: user.value.id,
        ...data
      })
      toast.success(t.value.transactions.addedSuccess)
    }

    await reloadLedger(user.value.id, { force: true })
    await router.push('/transactions')
  } catch {
    toast.error(t.value.transactions.saveError)
  } finally {
    isSubmitting.value = false
  }
}

onMounted(async () => {
  if (route.query.scan === '1') {
    showReceiptScanner.value = true
  }

  const editId = route.query.edit as string
  if (editId) {
    editMode.value = true
    try {
      const found = await repos.transactions.getById(editId)
      if (found && (!user.value?.id || found.userId === user.value.id)) {
        editingTransaction.value = found
      } else {
        toast.error(t.value.transactions.notFound)
        router.push('/transactions/add')
      }
    } catch {
      toast.error(t.value.transactions.loadError)
      router.push('/transactions/add')
    }
  }
})
</script>
