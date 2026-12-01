<template>
  <Teleport to="body">
    <div
      v-if="modelValue"
      class="fixed inset-0 z-modal flex items-center justify-center p-4 overlay-backdrop"
      @click.self="$emit('update:modelValue', false)"
    >
      <div
        class="bg-tray border border-rule rounded-3xl shadow-popover w-full max-w-lg max-h-[90vh] overflow-y-auto animate-scale-in"
        @click.stop
      >
        <!-- Header -->
        <div class="sticky top-0 z-10 bg-pill border-b border-rule px-6 py-4">
          <div class="flex items-center justify-between">
            <h2 class="text-lg font-bold text-ink">
              {{ locale === 'id' ? 'Scan Struk Belanja' : 'Scan Shopping Receipt' }}
            </h2>
            <button
              type="button"
              class="icon-btn rounded-full bg-tray hover:bg-tray-hover text-ink-2"
              :aria-label="locale === 'id' ? 'Tutup' : 'Close'"
              @click="handleClose"
            >
              <DIcon name="close" :size="16" />
            </button>
          </div>
          <p class="text-xs text-muted mt-1">
            {{
              locale === 'id'
                ? 'Unggah foto struk dan sistem akan mengekstrak data otomatis menggunakan OCR'
                : 'Upload a receipt photo and OCR will automatically extract the transaction details'
            }}
          </p>
        </div>

        <!-- Content -->
        <div class="p-5">
          <DReceiptUploader
            v-if="phase === 'upload'"
            :is-processing="isProcessing"
            :error="error"
            :processing-status="processingStatus"
            @upload="handleUpload"
            @remove="handleRemove"
          />

          <DReceiptReview
            v-else-if="phase === 'review' && scannedData"
            :data="scannedData"
            @confirm="handleConfirm"
            @cancel="handleCancel"
          />

          <div
            v-else-if="phase === 'success'"
            class="text-center py-8 bg-pill rounded-2xl border border-rule/80"
          >
            <div class="w-14 h-14 bg-income/15 text-income rounded-full flex items-center justify-center mx-auto mb-3">
              <DIcon name="check" :size="28" weight="bold" />
            </div>
            <h3 class="text-base font-bold text-ink mb-1">
              {{ locale === 'id' ? 'Berhasil!' : 'Success!' }}
            </h3>
            <p class="text-sm text-muted">
              {{
                locale === 'id'
                  ? 'Data struk telah ditambahkan ke transaksi'
                  : 'Receipt details have been applied to the transaction'
              }}
            </p>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, watch, onUnmounted } from 'vue'
import { useReceiptScanner } from '~shared/composables/useReceiptScanner'
import { useLocale } from '~shared/composables/useLocale'
import DIcon from '~modules/transactions/ui/atoms/DIcon.vue'
import DReceiptUploader from '~modules/receipt-scanner/ui/molecules/DReceiptUploader.vue'
import DReceiptReview from '~modules/receipt-scanner/ui/molecules/DReceiptReview.vue'
import type { ScannedReceipt } from '~modules/receipt-scanner/domain/entities/ScannedReceipt'

interface Props {
  modelValue: boolean
}

interface Emits {
  (e: 'update:modelValue', value: boolean): void
  (e: 'scan', data: ScannedReceipt): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const { locale } = useLocale()
const { state, scanReceipt, reset } = useReceiptScanner()

type Phase = 'upload' | 'review' | 'success'
const phase = ref<Phase>('upload')

const isProcessing = computed(() => state.value.isProcessing)
const error = computed(() => state.value.error)
const scannedData = computed(() => state.value.scannedData)

const processingStatus = ref('')

const handleUpload = async (file: File) => {
  processingStatus.value = locale.value === 'id'
    ? 'Menganalisa gambar dengan OCR...'
    : 'Analyzing receipt image with OCR...'
  phase.value = 'upload'

  const result = await scanReceipt(file)

  if (result) {
    phase.value = 'review'
  }
}

const handleRemove = () => {
  reset()
  phase.value = 'upload'
}

let autoCloseTimer: ReturnType<typeof setTimeout> | null = null
let resetTimer: ReturnType<typeof setTimeout> | null = null

const clearTimers = () => {
  if (autoCloseTimer) {
    clearTimeout(autoCloseTimer)
    autoCloseTimer = null
  }
  if (resetTimer) {
    clearTimeout(resetTimer)
    resetTimer = null
  }
}

const handleConfirm = (data: ScannedReceipt) => {
  emit('scan', data)
  phase.value = 'success'

  clearTimers()
  autoCloseTimer = setTimeout(() => {
    handleClose()
  }, 1500)
}

const handleCancel = () => {
  reset()
  phase.value = 'upload'
}

const handleClose = () => {
  clearTimers()
  emit('update:modelValue', false)
  resetTimer = setTimeout(() => {
    reset()
    phase.value = 'upload'
  }, 300)
}

watch(() => props.modelValue, (newValue) => {
  if (newValue) {
    clearTimers()
    reset()
    phase.value = 'upload'
  }
})

onUnmounted(clearTimers)
</script>
