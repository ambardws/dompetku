<template>
  <Transition name="toast">
    <div
      v-if="show"
      role="status"
      :class="[
        'pointer-events-auto max-w-sm w-full bg-pill rounded-2xl shadow-popover border p-3.5 flex items-start gap-3',
        variantBorderClass
      ]"
    >
      <div :class="['w-7 h-7 rounded-xl flex items-center justify-center shrink-0', iconContainerClass]">
        <DIcon :name="iconName" :size="16" weight="fill" />
      </div>

      <div class="flex-1 min-w-0 pt-0.5">
        <p v-if="title" class="text-xs font-bold text-ink mb-0.5">{{ title }}</p>
        <p class="text-xs font-medium text-ink-2 leading-snug">{{ message }}</p>
      </div>

      <button
        type="button"
        @click="close"
        class="w-8 h-8 rounded-full flex items-center justify-center text-muted hover:text-ink hover:bg-tray transition-colors focus-ring shrink-0"
        aria-label="Close"
      >
        <DIcon name="close" :size="16" />
      </button>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import DIcon from '~modules/transactions/ui/atoms/DIcon.vue'

interface Props {
  message: string
  title?: string
  variant?: 'success' | 'error' | 'warning' | 'info'
  duration?: number
  modelValue?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'info',
  duration: 3000,
  modelValue: false
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  close: []
}>()

const show = ref(props.modelValue)
let timeoutId: ReturnType<typeof setTimeout> | null = null

const iconName = computed(() => {
  if (props.variant === 'success') return 'check-circle'
  if (props.variant === 'error') return 'x-circle'
  if (props.variant === 'warning') return 'warning'
  return 'info'
})

const variantBorderClass = computed(() => {
  if (props.variant === 'success') return 'border-accent/30'
  if (props.variant === 'error') return 'border-expense/30'
  if (props.variant === 'warning') return 'border-warning/30'
  return 'border-rule'
})

const iconContainerClass = computed(() => {
  if (props.variant === 'success') return 'bg-accent/15 text-accent'
  if (props.variant === 'error') return 'bg-expense/15 text-expense'
  if (props.variant === 'warning') return 'bg-warning/15 text-warning'
  return 'bg-tray text-ink-2'
})

const close = () => {
  show.value = false
  emit('update:modelValue', false)
  emit('close')
  if (timeoutId) clearTimeout(timeoutId)
}

const startTimer = () => {
  if (timeoutId) clearTimeout(timeoutId)
  if (props.duration > 0) {
    timeoutId = setTimeout(close, props.duration)
  }
}

watch(() => props.modelValue, (val) => {
  show.value = val
  if (val) startTimer()
})

onMounted(() => {
  if (show.value) startTimer()
})

onUnmounted(() => {
  if (timeoutId) clearTimeout(timeoutId)
})
</script>

<style scoped>
.toast-enter-active,
.toast-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.toast-enter-from {
  opacity: 0;
  transform: translateY(10px);
}
.toast-leave-to {
  opacity: 0;
  transform: translateX(16px);
}
</style>
