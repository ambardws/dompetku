<template>
  <Teleport to="body">
    <Transition name="dialog">
      <div
        v-if="show"
        role="dialog"
        aria-modal="true"
        class="fixed inset-0 z-modal flex items-center justify-center p-4"
        @click.self="handleBackdropClick"
      >
        <div class="absolute inset-0 overlay-backdrop" />

        <div class="relative bg-pill rounded-3xl shadow-popover border border-rule w-full max-w-sm p-6 text-center space-y-5">
          <div
            class="w-12 h-12 mx-auto rounded-2xl flex items-center justify-center"
            :class="iconBoxClass"
          >
            <DIcon :name="iconName" :size="24" weight="duotone" />
          </div>

          <div class="space-y-1.5">
            <h3 class="text-base font-bold text-ink">
              {{ title }}
            </h3>
            <p class="text-xs text-ink-2 leading-relaxed">
              {{ message }}
            </p>
          </div>

          <div class="flex gap-2.5 pt-1">
            <button
              type="button"
              :disabled="loading"
              @click="handleCancel"
              class="flex-1 h-10 px-4 rounded-full bg-tray hover:bg-tray-hover text-ink-2 text-sm font-semibold transition-colors active:scale-[0.98] disabled:opacity-50 focus-ring"
            >
              {{ cancelText }}
            </button>
            <button
              type="button"
              :disabled="loading"
              @click="handleConfirm"
              :class="[
                'flex-1 h-10 px-4 rounded-full text-sm font-semibold transition-all active:scale-[0.98] disabled:opacity-50 inline-flex items-center justify-center gap-2 focus-ring',
                confirmButtonClass
              ]"
            >
              <span
                v-if="loading"
                class="h-3.5 w-3.5 rounded-full border-2 border-current border-t-transparent animate-spin"
              />
              <span>{{ loading ? loadingText : confirmText }}</span>
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import DIcon from '~modules/transactions/ui/atoms/DIcon.vue'

export interface ConfirmDialogProps {
  modelValue?: boolean
  title: string
  message: string
  variant?: 'info' | 'warning' | 'danger'
  confirmText?: string
  cancelText?: string
  loadingText?: string
  loading?: boolean
  closeOnBackdrop?: boolean
}

const props = withDefaults(defineProps<ConfirmDialogProps>(), {
  modelValue: false,
  variant: 'info',
  confirmText: 'Confirm',
  cancelText: 'Cancel',
  loadingText: 'Processing...',
  loading: false,
  closeOnBackdrop: true
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  confirm: []
  cancel: []
}>()

const show = ref(props.modelValue)

watch(() => props.modelValue, (val) => {
  show.value = val
})

const iconName = computed(() => {
  if (props.variant === 'danger') return 'trash'
  if (props.variant === 'warning') return 'warning'
  return 'info'
})

const iconBoxClass = computed(() => {
  if (props.variant === 'danger') return 'bg-expense/10 text-expense'
  if (props.variant === 'warning') return 'bg-warning/15 text-warning'
  return 'bg-accent/15 text-accent'
})

const confirmButtonClass = computed(() => {
  if (props.variant === 'danger') return 'bg-expense hover:bg-expense-dark text-on-status'
  if (props.variant === 'warning') return 'bg-warning hover:bg-warning-dark text-on-status'
  return 'bg-accent-strong hover:brightness-110 text-accent-fg'
})

const handleConfirm = () => {
  if (props.loading) return
  emit('confirm')
}

const handleCancel = () => {
  if (props.loading) return
  show.value = false
  emit('update:modelValue', false)
  emit('cancel')
}

const handleBackdropClick = () => {
  if (props.closeOnBackdrop && !props.loading) {
    handleCancel()
  }
}

const onKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && show.value && !props.loading) {
    handleCancel()
  }
}

onMounted(() => document.addEventListener('keydown', onKeydown))
onUnmounted(() => document.removeEventListener('keydown', onKeydown))
</script>

<style scoped>
.dialog-enter-active,
.dialog-leave-active {
  transition: opacity 0.2s ease;
}
.dialog-enter-from,
.dialog-leave-to {
  opacity: 0;
}
</style>
