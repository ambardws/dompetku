<template>
  <Teleport to="body">
    <Transition name="modal">
      <div
        v-if="modelValue"
        role="dialog"
        aria-modal="true"
        class="fixed inset-0 z-modal flex items-center justify-center p-4 bg-ink/40 dark:bg-black/65"
        @click.self="close"
      >
        <div class="bg-pill rounded-3xl shadow-popover border border-rule max-w-md w-full p-6 space-y-4">
          <div class="flex items-center justify-between gap-3">
            <div class="flex items-center gap-2.5">
              <div class="w-9 h-9 rounded-xl bg-accent/12 text-accent flex items-center justify-center">
                <DIcon name="send" :size="18" weight="duotone" />
              </div>
              <h3 class="text-base font-bold text-ink">{{ t.bot.title }}</h3>
            </div>
            <button
              type="button"
              @click="close"
              class="p-1.5 rounded-full bg-tray text-muted hover:text-ink transition-colors focus-ring"
              :aria-label="t.common.close"
            >
              <DIcon name="close" :size="16" />
            </button>
          </div>

          <div v-if="isGenerating" class="py-8 flex flex-col items-center gap-3">
            <div class="w-7 h-7 border-2 border-accent border-t-transparent rounded-full animate-spin" />
            <p class="text-xs text-muted">{{ t.bot.generating }}</p>
          </div>

          <div v-else-if="error" class="rounded-2xl bg-expense/10 border border-expense/20 p-4 space-y-3">
            <p class="text-xs font-medium text-expense">{{ error }}</p>
            <DButton variant="danger" size="sm" @click="emit('retry')">
              {{ t.common.retry }}
            </DButton>
          </div>

          <div v-else-if="token" class="space-y-4">
            <div class="rounded-2xl bg-tray p-4 space-y-2">
              <p class="text-xs font-bold text-ink">{{ t.bot.howToLink }}</p>
              <ol class="text-xs text-ink-2 space-y-1.5 list-decimal list-inside leading-relaxed">
                <li>{{ t.bot.step1 }}</li>
                <li>{{ t.bot.step2 }}</li>
                <li>{{ t.bot.step3 }}</li>
                <li>{{ t.bot.step4 }}</li>
              </ol>
            </div>

            <div class="space-y-1.5">
              <label class="block text-xs font-semibold text-ink-2">{{ t.bot.yourToken }}</label>
              <div class="flex gap-2">
                <input
                  :value="token"
                  readonly
                  class="flex-1 px-3.5 py-2.5 text-xs border border-rule rounded-xl bg-tray text-ink font-mono font-semibold focus:outline-none focus:border-accent"
                  @click="selectToken"
                />
                <DButton size="sm" @click="copyToken">
                  <DIcon :name="copied ? 'check' : 'copy'" :size="14" />
                  <span>{{ copied ? t.common.copied : t.common.copy }}</span>
                </DButton>
              </div>
            </div>

            <div v-if="timeRemaining" class="flex items-center justify-center gap-1.5 text-xs text-muted tabular-nums">
              <DIcon name="clock" :size="14" />
              <span>{{ t.bot.expiresIn }} {{ timeRemaining }}</span>
            </div>

            <a
              href="https://t.me/DompetkuBot"
              target="_blank"
              rel="noopener noreferrer"
              class="btn btn-primary w-full text-xs"
            >
              <span>{{ t.bot.openTelegram }}</span>
              <DIcon name="arrow-up-right" :size="14" />
            </a>
          </div>

          <div v-else class="py-4 text-center text-xs text-muted">
            {{ t.bot.promptGenerate }}
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted } from 'vue'
import { useLocale } from '~shared/composables/useLocale'
import DIcon from '~modules/transactions/ui/atoms/DIcon.vue'
import DButton from '~modules/transactions/ui/atoms/DButton.vue'

interface Props {
  modelValue: boolean
  token: string | null
  isGenerating: boolean
  error: string | null
  timeRemaining: string | null
}

const props = defineProps<Props>()
const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  retry: []
  copy: []
}>()

const { t } = useLocale()
const copied = ref(false)
let copiedTimeout: ReturnType<typeof setTimeout> | null = null

const close = () => emit('update:modelValue', false)

const selectToken = (event: Event) => {
  ;(event.target as HTMLInputElement).select()
}

const copyToken = () => {
  emit('copy')
  copied.value = true
  if (copiedTimeout) clearTimeout(copiedTimeout)
  copiedTimeout = setTimeout(() => { copied.value = false }, 2000)
}

watch(() => props.modelValue, (val) => {
  if (!val) copied.value = false
})

const onKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && props.modelValue) close()
}

onMounted(() => document.addEventListener('keydown', onKeydown))
onUnmounted(() => {
  document.removeEventListener('keydown', onKeydown)
  if (copiedTimeout) clearTimeout(copiedTimeout)
})
</script>

<style scoped>
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.2s ease;
}
.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}
</style>
