<template>
  <div ref="containerRef" class="relative">
    <button
      type="button"
      class="inline-flex items-center gap-2 h-10 px-4 bg-pill border border-rule hover:bg-tray-hover rounded-full text-sm text-ink font-semibold transition-colors focus-ring"
      @click="toggleDropdown"
    >
      <svg class="w-4 h-4 text-ink-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
      </svg>
      {{ locale === 'id' ? 'Ekspor' : 'Export' }}
    </button>

    <!-- Dropdown Menu -->
    <div
      v-if="showDropdown"
      class="absolute right-0 sm:left-0 mt-2 w-48 bg-pill rounded-2xl shadow-popover border border-rule py-1.5 z-dropdown"
    >
      <button
        type="button"
        class="w-full px-4 py-2.5 text-left text-sm text-ink hover:bg-tray transition-colors flex items-center gap-2.5"
        @click="handleExport('csv')"
      >
        <svg class="w-4 h-4 text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        {{ locale === 'id' ? 'Ekspor CSV' : 'Export as CSV' }}
      </button>
      <button
        type="button"
        class="w-full px-4 py-2.5 text-left text-sm text-ink hover:bg-tray transition-colors flex items-center gap-2.5"
        @click="handleExport('excel')"
      >
        <svg class="w-4 h-4 text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        {{ locale === 'id' ? 'Ekspor Excel' : 'Export as Excel' }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import type { ExportFormat } from '~modules/transactions/domain/entities/Transaction'
import { useLocale } from '~shared/composables/useLocale'

const emit = defineEmits<{
  export: [format: ExportFormat]
}>()

const { locale } = useLocale()
const showDropdown = ref(false)
const containerRef = ref<HTMLElement | null>(null)

const toggleDropdown = () => {
  showDropdown.value = !showDropdown.value
}

const handleExport = (format: ExportFormat) => {
  emit('export', format)
  showDropdown.value = false
}

const handleClickOutside = (event: MouseEvent) => {
  const target = event.target as Node
  if (containerRef.value && !containerRef.value.contains(target)) {
    showDropdown.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>
