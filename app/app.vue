<template>
  <div class="min-h-dvh bg-canvas text-ink transition-colors duration-200">
    <NuxtRouteAnnouncer />

    <!-- Clean Skeleton Auth Gate (Skipped immediately on public auth routes) -->
    <div v-if="isAuthChecking" class="min-h-dvh max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div class="flex items-center justify-between">
        <div class="h-8 w-32 rounded-xl bg-tray animate-pulse" />
        <div class="flex gap-2">
          <div class="h-8 w-12 rounded-full bg-tray animate-pulse" />
          <div class="h-9 w-9 rounded-xl bg-tray animate-pulse" />
        </div>
      </div>
      <div class="space-y-3 pt-4">
        <div class="h-4 w-36 rounded-lg bg-tray animate-pulse" />
        <div class="h-12 w-64 rounded-2xl bg-tray animate-pulse" />
        <div class="h-2 w-full rounded-full bg-tray animate-pulse mt-4" />
      </div>
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
        <div class="lg:col-span-7 h-72 rounded-3xl bg-tray animate-pulse" />
        <div class="lg:col-span-5 h-72 rounded-3xl bg-tray animate-pulse" />
      </div>
    </div>

    <!-- App Routes -->
    <template v-else>
      <NuxtLayout>
        <NuxtPage />
      </NuxtLayout>
      <DToastContainer />
      <DConfirmDialogContainer />
    </template>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import DToastContainer from '~shared/ui/organisms/DToastContainer.vue'
import DConfirmDialogContainer from '~shared/ui/organisms/DConfirmDialogContainer.vue'
import { useAuth, isPublicRoute } from '~shared/composables/useAuth'
import { useDarkMode } from '~shared/composables/useDarkMode'
import { useThemePalette } from '~shared/composables/useThemePalette'
import { useLocale } from '~shared/composables/useLocale'

const { locale } = useLocale()
useDarkMode()
const { activePreset } = useThemePalette()

useHead(() => ({
  titleTemplate: '%s — Dompetku',
  htmlAttrs: {
    lang: locale.value
  },
  meta: [
    { name: 'theme-color', content: activePreset.value.themeColor }
  ]
}))

const { init, user } = useAuth()
const route = useRoute()
const isAuthChecking = ref(!isPublicRoute(route.path))

onMounted(async () => {
  await init()

  if (isPublicRoute(route.path)) {
    if (user.value) {
      await navigateTo('/', { replace: true })
    }
    isAuthChecking.value = false
    return
  }

  // Close direct-SSR unauthenticated hole: redirect before releasing the gate
  if (!user.value) {
    await navigateTo('/login', { replace: true })
  }

  isAuthChecking.value = false
})
</script>
