<template>
  <div ref="containerRef" class="relative">
    <button
      type="button"
      class="flex items-center justify-center w-9 h-9 rounded-xl bg-tray hover:bg-tray-hover text-ink-2 hover:text-ink transition-colors focus-ring"
      :class="{ 'bg-tray-hover text-ink': showDropdown }"
      @click="toggleDropdown"
    >
      <DIcon name="menu" :size="20" />
    </button>

    <!-- Dropdown Menu -->
    <div
      v-if="showDropdown"
      class="absolute right-0 mt-2 w-52 bg-pill rounded-2xl shadow-popover border border-rule py-1.5 z-modal animate-scale-in"
    >
      <button
        type="button"
        class="w-full px-3.5 py-2 text-left text-xs font-medium text-ink hover:bg-tray transition-colors flex items-center gap-2.5"
        @click="handleManageCategories"
      >
        <DIcon name="tag" :size="16" class="text-muted" />
        <span>{{ t.shell.manageCategories }}</span>
      </button>

      <button
        type="button"
        class="w-full px-3.5 py-2 text-left text-xs font-medium text-ink hover:bg-tray transition-colors flex items-center gap-2.5"
        @click="handleManageBudgets"
      >
        <DIcon name="pie" :size="16" class="text-muted" />
        <span>{{ t.shell.manageBudgets }}</span>
      </button>

      <button
        type="button"
        class="w-full px-3.5 py-2 text-left text-xs font-medium text-ink hover:bg-tray transition-colors flex items-center gap-2.5"
        @click="handleLinkBot"
      >
        <DIcon name="send" :size="16" class="text-muted" />
        <span>{{ t.shell.linkTelegramBot }}</span>
      </button>

      <div class="h-px bg-rule my-1.5" />

      <button
        type="button"
        class="w-full px-3.5 py-2 text-left text-xs font-medium text-ink hover:bg-tray transition-colors flex items-center gap-2.5"
        @click="handleExport('csv')"
      >
        <DIcon name="download" :size="16" class="text-muted" />
        <span>{{ t.shell.exportCsv }}</span>
      </button>

      <button
        type="button"
        class="w-full px-3.5 py-2 text-left text-xs font-medium text-ink hover:bg-tray transition-colors flex items-center gap-2.5"
        @click="handleExport('excel')"
      >
        <DIcon name="download" :size="16" class="text-muted" />
        <span>{{ t.shell.exportExcel }}</span>
      </button>

      <div class="h-px bg-rule my-1.5" />

      <button
        type="button"
        class="w-full px-3.5 py-2 text-left text-xs font-semibold text-expense hover:bg-expense/10 transition-colors flex items-center gap-2.5"
        @click="handleLogout"
      >
        <DIcon name="logout" :size="16" />
        <span>{{ t.shell.logout }}</span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import type { ExportFormat } from '~modules/transactions/domain/entities/Transaction'
import DIcon from '~modules/transactions/ui/atoms/DIcon.vue'
import { useLocale } from '~shared/composables/useLocale'

const emit = defineEmits<{
  export: [format: ExportFormat]
  manageCategories: []
  manageBudgets: []
  linkBot: []
  logout: []
}>()

const { t } = useLocale()
const showDropdown = ref(false)
const containerRef = ref<HTMLElement | null>(null)

const toggleDropdown = () => {
  showDropdown.value = !showDropdown.value
}

const handleExport = (format: ExportFormat) => {
  emit('export', format)
  showDropdown.value = false
}

const handleManageCategories = () => {
  emit('manageCategories')
  showDropdown.value = false
}

const handleManageBudgets = () => {
  emit('manageBudgets')
  showDropdown.value = false
}

const handleLinkBot = () => {
  emit('linkBot')
  showDropdown.value = false
}

const handleLogout = () => {
  emit('logout')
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
