<template>
  <div class="min-h-dvh bg-canvas text-ink flex items-center justify-center px-4 py-12">
    <div class="w-full max-w-md text-center space-y-6">
      <div class="w-14 h-14 mx-auto rounded-2xl bg-tray text-accent flex items-center justify-center">
        <DIcon name="warning" :size="28" weight="duotone" />
      </div>

      <div class="space-y-2">
        <p class="text-xs font-mono font-semibold text-accent">
          {{ error?.statusCode || 404 }}
        </p>
        <h1 class="text-2xl font-bold tracking-tight text-ink">
          {{ isNotFound ? t.error.notFoundTitle : t.error.genericTitle }}
        </h1>
        <p class="text-sm text-ink-2 leading-relaxed max-w-sm mx-auto">
          {{ isNotFound ? t.error.notFoundDesc : t.error.genericDesc }}
        </p>
      </div>

      <div class="pt-2">
        <button
          type="button"
          @click="handleGoHome"
          class="btn btn-primary"
        >
          <DIcon name="home" :size="16" />
          <span>{{ t.error.backHome }}</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useLocale } from '~shared/composables/useLocale'
import DIcon from '~modules/transactions/ui/atoms/DIcon.vue'

interface NuxtErrorProps {
  error?: {
    statusCode?: number
    message?: string
  }
}

const props = defineProps<NuxtErrorProps>()
const { t } = useLocale()

const isNotFound = computed(() => (props.error?.statusCode || 404) === 404)

const handleGoHome = () => {
  clearError({ redirect: '/' })
}
</script>
