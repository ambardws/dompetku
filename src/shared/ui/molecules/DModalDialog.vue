<template>
  <Teleport to="body">
    <div
      v-if="modelValue"
      role="dialog"
      aria-modal="true"
      class="fixed inset-0 z-modal flex items-center justify-center p-4 overlay-backdrop"
      @click.self="close"
    >
      <div class="bg-pill rounded-3xl border border-rule shadow-popover w-full max-w-md p-6 max-h-[90dvh] overflow-y-auto space-y-4">
        <div class="flex items-center justify-between gap-3">
          <h2 class="text-base font-bold text-ink">
            {{ title }}
          </h2>
          <button
            type="button"
            class="icon-btn rounded-full bg-tray hover:bg-tray-hover text-muted hover:text-ink"
            :aria-label="closeLabel"
            @click="close"
          >
            <DIcon name="close" :size="16" />
          </button>
        </div>

        <slot />
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
import DIcon from '~modules/transactions/ui/atoms/DIcon.vue'

interface Props {
  modelValue: boolean
  title: string
  closeLabel?: string
}

const props = withDefaults(defineProps<Props>(), {
  closeLabel: 'Close'
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  close: []
}>()

const close = () => {
  emit('update:modelValue', false)
  emit('close')
}

const onKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && props.modelValue) {
    close()
  }
}

onMounted(() => document.addEventListener('keydown', onKeydown))
onUnmounted(() => document.removeEventListener('keydown', onKeydown))
</script>
