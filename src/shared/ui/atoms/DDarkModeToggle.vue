<template>
  <button
    type="button"
    class="w-9 h-9 rounded-xl bg-tray hover:bg-tray-hover text-ink-2 hover:text-ink flex items-center justify-center transition-colors focus-ring"
    :aria-label="isDark ? 'Switch to light mode' : 'Switch to dark mode'"
    @click="$emit('toggle')"
  >
    <DIcon :name="isDark ? 'sun' : 'moon'" :size="20" />
  </button>
</template>

<script setup lang="ts">
import DIcon from '~modules/transactions/ui/atoms/DIcon.vue'

interface Props {
  isDark: boolean
}

defineProps<Props>()
defineEmits<{
  toggle: []
}>()
</script>
