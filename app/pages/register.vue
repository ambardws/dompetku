<template>
  <div class="min-h-dvh bg-canvas lg:bg-backdrop text-ink flex flex-col justify-between p-4 sm:p-6">
    <!-- Top Utility Bar -->
    <div class="max-w-5xl w-full mx-auto flex items-center justify-end gap-2">
      <button
        type="button"
        @click="toggleLocale"
        class="h-9 px-3 rounded-xl bg-tray hover:bg-tray-hover text-xs font-bold text-ink-2 transition-colors focus-ring"
      >
        {{ locale.toUpperCase() }}
      </button>
      <button
        type="button"
        @click="toggleDarkMode"
        class="icon-btn bg-tray hover:bg-tray-hover text-ink-2"
        :aria-label="isDark ? t.shell.lightMode : t.shell.darkMode"
      >
        <DIcon :name="isDark ? 'sun' : 'moon'" :size="20" />
      </button>
    </div>

    <!-- Center Form -->
    <main class="w-full max-w-md mx-auto py-8 space-y-6 animate-fade-in">
      <div class="text-center space-y-2.5">
        <div class="w-12 h-12 mx-auto rounded-2xl bg-accent-strong text-accent-fg flex items-center justify-center shadow-sm">
          <DIcon name="wallet" :size="24" weight="duotone" />
        </div>
        <h1 class="text-2xl font-bold tracking-tight text-ink">{{ t.common.appName }}</h1>
        <p class="text-xs text-ink-2 max-w-xs mx-auto leading-relaxed">{{ t.auth.registerSubtitle }}</p>
      </div>

      <div class="surface-tray">
        <div class="surface-pill p-6 space-y-5">
          <h2 class="text-base font-bold text-ink">{{ t.auth.registerTitle }}</h2>
          <DRegisterForm ref="registerFormRef" @submit="handleRegister" />
        </div>
      </div>
    </main>

    <footer class="text-center text-xs text-muted pb-2">
      {{ t.auth.copyright }}
    </footer>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import DRegisterForm from '~modules/auth/ui/organisms/DRegisterForm.vue'
import DIcon from '~modules/transactions/ui/atoms/DIcon.vue'
import type { RegisterInput } from '~modules/auth/domain/entities/User'
import { useAuth } from '~shared/composables/useAuth'
import { useLocale } from '~shared/composables/useLocale'
import { useDarkMode } from '~shared/composables/useDarkMode'

definePageMeta({ layout: false })

const registerFormRef = ref<InstanceType<typeof DRegisterForm> | null>(null)
const { register } = useAuth()
const { locale, t, toggleLocale } = useLocale()
useHead(() => ({ title: t.value.auth.registerTitle }))
const { isDark, toggle: toggleDarkMode } = useDarkMode()
const router = useRouter()

async function handleRegister(data: RegisterInput) {
  if (!registerFormRef.value) return
  registerFormRef.value.setLoading(true)

  try {
    const result = await register(data)
    if (result.success) {
      if (result.emailConfirmationRequired) {
        registerFormRef.value.setSuccess(t.value.auth.confirmEmailNotice)
        registerFormRef.value.setLoading(false)
      } else {
        await router.push('/')
      }
    } else {
      registerFormRef.value.setLoading(false)
      registerFormRef.value.setError(result.error || t.value.auth.registerFailed)
    }
  } catch (error) {
    registerFormRef.value.setLoading(false)
    registerFormRef.value.setError(error instanceof Error ? error.message : t.value.auth.registerFailed)
  }
}
</script>
