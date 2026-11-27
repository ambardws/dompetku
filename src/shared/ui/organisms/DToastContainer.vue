<template>
  <div class="fixed bottom-24 sm:bottom-6 right-4 sm:right-6 z-toast space-y-2.5 pointer-events-none max-w-[calc(100vw-2rem)] sm:max-w-sm">
    <TransitionGroup name="toast-list">
      <div
        v-for="toast in toasts"
        :key="toast.id"
        class="pointer-events-auto"
      >
        <div
          :class="[
            'bg-pill rounded-2xl shadow-popover border w-full',
            'p-3.5 sm:p-4 flex items-start gap-3',
            variantClasses(toast.variant || 'info')
          ]"
        >
          <div :class="['w-8 h-8 rounded-xl flex items-center justify-center shrink-0', iconBoxClass(toast.variant || 'info')]">
            <DIcon :name="iconName(toast.variant || 'info')" :size="16" weight="bold" />
          </div>

          <div class="flex-1 min-w-0 pt-0.5">
            <p v-if="toast.title" class="text-xs font-bold text-ink mb-0.5">{{ toast.title }}</p>
            <p class="text-xs text-ink-2 leading-relaxed">{{ toast.message }}</p>
          </div>

          <button
            type="button"
            class="shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-muted hover:text-ink hover:bg-tray transition-colors focus-ring"
            aria-label="Close"
            @click="remove(toast.id)"
          >
            <DIcon name="close" :size="16" />
          </button>
        </div>
      </div>
    </TransitionGroup>
  </div>
</template>

<script setup lang="ts">
import { useToast } from '~shared/composables/useToast'
import DIcon from '~modules/transactions/ui/atoms/DIcon.vue'

const { toasts, remove } = useToast()

const iconName = (variant: string) => {
  switch (variant) {
    case 'success':
      return 'check-circle'
    case 'error':
      return 'x-circle'
    case 'warning':
      return 'warning'
    default:
      return 'info'
  }
}

const variantClasses = (variant: string) => {
  switch (variant) {
    case 'success':
      return 'border-income/35'
    case 'error':
      return 'border-expense/35'
    case 'warning':
      return 'border-warning/35'
    default:
      return 'border-rule'
  }
}

const iconBoxClass = (variant: string) => {
  switch (variant) {
    case 'success':
      return 'bg-income/15 text-income'
    case 'error':
      return 'bg-expense/15 text-expense'
    case 'warning':
      return 'bg-warning/15 text-warning'
    default:
      return 'bg-accent/15 text-accent'
  }
}
</script>

<style scoped>
.toast-list-enter-active,
.toast-list-leave-active {
  transition: all 0.24s ease;
}

.toast-list-enter-from {
  opacity: 0;
  transform: translateY(0.75rem);
}

.toast-list-leave-to {
  opacity: 0;
  transform: translateX(1.5rem);
}

.toast-list-move {
  transition: transform 0.24s ease;
}
</style>
