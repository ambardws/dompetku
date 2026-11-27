<template>
  <header class="surface-pill mb-4 sm:mb-6 p-3.5 sm:p-4 md:p-5">
    <div class="flex items-center justify-between gap-2">
      <!-- Logo & Title -->
      <div class="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
        <button
          v-if="showBackButton"
          type="button"
          class="icon-btn rounded-full bg-tray hover:bg-tray-hover text-ink-2"
          @click="$emit('back')"
        >
          <DIcon name="back" :size="16" />
        </button>

        <div class="w-10 h-10 flex-shrink-0 bg-accent-strong text-accent-fg rounded-xl flex items-center justify-center shadow-sm">
          <DIcon :name="icon" :size="20" />
        </div>

        <div class="min-w-0 flex-1">
          <h1 class="text-lg sm:text-xl font-bold text-ink truncate">{{ title }}</h1>
          <p v-if="subtitle" class="text-xs text-muted truncate hidden sm:block">{{ subtitle }}</p>
        </div>
      </div>

      <!-- User Info & Actions -->
      <div class="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
        <div v-if="userEmail" class="hidden lg:block text-right mr-1 sm:mr-2">
          <p class="text-[10px] text-muted">{{ t.shell.signedInAs }}</p>
          <p class="text-xs font-semibold text-ink-2 truncate max-w-[140px]">{{ userEmail }}</p>
        </div>

        <slot name="notification" />
        <slot name="dark-mode-toggle" />
        <slot name="actions" />
        <slot name="actions-menu" />
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import DIcon from '~modules/transactions/ui/atoms/DIcon.vue'
import { useLocale } from '~shared/composables/useLocale'

interface Props {
  title: string
  subtitle?: string
  icon?: 'wallet' | 'list' | 'tag' | 'plus' | string
  userEmail?: string
  showBackButton?: boolean
}

withDefaults(defineProps<Props>(), {
  subtitle: '',
  icon: 'wallet',
  showBackButton: false
})

defineEmits<{
  logout: []
  back: []
}>()

const { t } = useLocale()
</script>
