<template>
  <div class="bg-pill rounded-2xl border border-rule/80 p-5">
    <div class="flex items-center gap-2.5 mb-4">
      <div class="w-8 h-8 bg-accent/15 text-accent rounded-xl flex items-center justify-center">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 8h2.93a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4v.01" />
        </svg>
      </div>
      <h3 class="text-base font-bold text-ink">
        {{ locale === 'id' ? 'Unggah Struk Belanja' : 'Upload Receipt Photo' }}
      </h3>
    </div>

    <!-- Upload Area -->
    <div
      v-if="!previewUrl"
      class="border-2 border-dashed border-rule rounded-2xl p-8 text-center cursor-pointer bg-tray/50 hover:border-accent hover:bg-tray transition-colors"
      @click="selectFile"
      @drop.prevent="handleDrop"
      @dragover.prevent
    >
      <input
        ref="fileInput"
        type="file"
        accept="image/*"
        class="hidden"
        @change="handleFileSelect"
      />

      <svg class="w-11 h-11 mx-auto text-muted mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
      </svg>

      <p class="text-sm font-medium text-ink-2 mb-1">
        {{ locale === 'id' ? 'Klik atau seret foto struk ke sini' : 'Click or drag & drop receipt photo' }}
      </p>
      <p class="text-xs text-muted">
        {{ locale === 'id' ? 'Format: JPG, PNG (Maks 5MB)' : 'Format: JPG, PNG (Max 5MB)' }}
      </p>
    </div>

    <!-- Preview -->
    <div v-else class="space-y-3">
      <div class="relative bg-tray rounded-xl overflow-hidden border border-rule/60">
        <img
          :src="previewUrl"
          alt="Receipt preview"
          class="w-full h-auto object-contain max-h-96"
        />

        <!-- Remove Button -->
        <button
          type="button"
          :aria-label="locale === 'id' ? 'Hapus gambar' : 'Remove image'"
          class="absolute top-2 right-2 w-8 h-8 bg-expense hover:bg-expense-dark text-on-status rounded-full flex items-center justify-center shadow-pill transition-colors"
          @click="removeImage"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <!-- File Info -->
      <div class="flex items-center justify-between text-xs">
        <span class="text-ink-2 truncate max-w-[70%]">{{ fileName }}</span>
        <span class="text-muted font-mono tabular-nums">{{ fileSize }}</span>
      </div>

      <!-- Retake Photo -->
      <button
        type="button"
        class="w-full px-4 py-2.5 bg-tray hover:bg-tray-hover text-ink rounded-full transition-colors text-sm font-semibold"
        @click="selectFile"
      >
        {{ locale === 'id' ? 'Ganti Foto Struk' : 'Choose Another Photo' }}
      </button>
    </div>

    <!-- Processing Indicator -->
    <div v-if="isProcessing" class="mt-4">
      <div class="flex items-center gap-3 p-4 bg-accent/10 border border-accent/20 rounded-xl">
        <div class="animate-spin rounded-full h-5 w-5 border-2 border-accent border-t-transparent flex-shrink-0"></div>
        <div>
          <p class="text-sm font-semibold text-ink">
            {{ locale === 'id' ? 'Memproses struk...' : 'Processing receipt...' }}
          </p>
          <p class="text-xs text-ink-2">
            {{ processingStatus }}
          </p>
        </div>
      </div>
    </div>

    <!-- Error Message -->
    <div v-if="error" class="mt-4 p-4 bg-expense/10 border border-expense/25 rounded-xl">
      <div class="flex items-start gap-2.5">
        <svg class="w-5 h-5 text-expense flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <p class="text-sm text-expense">{{ error }}</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useLocale } from '~shared/composables/useLocale'
import { useToast } from '~shared/composables/useToast'

interface Props {
  isProcessing?: boolean
  error?: string | null
  processingStatus?: string
}

interface Emits {
  (e: 'upload', file: File): void
  (e: 'remove'): void
}

const props = withDefaults(defineProps<Props>(), {
  isProcessing: false,
  error: null,
  processingStatus: 'Menganalisa gambar...'
})

const emit = defineEmits<Emits>()
const { locale } = useLocale()
const toast = useToast()

const fileInput = ref<HTMLInputElement | null>(null)
const previewUrl = ref<string | null>(null)
const fileName = ref<string>('')
const fileSize = ref<string>('')

const selectFile = () => {
  fileInput.value?.click()
}

const handleFileSelect = (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (file) {
    processFile(file)
  }
}

const handleDrop = (event: DragEvent) => {
  const file = event.dataTransfer?.files[0]
  if (file && file.type.startsWith('image/')) {
    processFile(file)
  }
}

const processFile = (file: File) => {
  if (file.size > 5 * 1024 * 1024) {
    toast.error(locale.value === 'id' ? 'Ukuran file terlalu besar. Maksimal 5MB.' : 'File is too large. Maximum 5MB.')
    return
  }

  const reader = new FileReader()
  reader.onload = (e) => {
    previewUrl.value = e.target?.result as string
    fileName.value = file.name
    fileSize.value = formatFileSize(file.size)

    emit('upload', file)
  }
  reader.readAsDataURL(file)
}

const removeImage = () => {
  previewUrl.value = null
  fileName.value = ''
  fileSize.value = ''
  if (fileInput.value) {
    fileInput.value.value = ''
  }
  emit('remove')
}

const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

defineExpose({
  removeImage
})
</script>
