<template>
  <div class="min-h-dvh bg-canvas lg:bg-backdrop text-ink flex flex-col lg:py-6 lg:px-6">
    <!-- Accessibility Skip Link -->
    <a
      href="#main-content"
      class="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-toast focus:px-4 focus:py-2 focus:rounded-full focus:bg-accent-strong focus:text-accent-fg focus:text-xs focus:font-semibold"
    >
      {{ t.common.skipToContent }}
    </a>

    <!-- Framed App Sheet (Edge-to-edge Mobile PWA, Framed Editorial Sheet on Desktop) -->
    <div class="flex-1 flex flex-col w-full lg:max-w-5xl lg:mx-auto bg-canvas lg:rounded-3xl lg:border lg:border-rule lg:shadow-pill">
      <!-- Solid Single-Line Top Bar (Desktop full nav, Mobile minimalist header) -->
      <header class="sticky top-0 z-sticky bg-canvas border-b border-rule lg:rounded-t-3xl">
        <div class="h-16 px-4 sm:px-6 flex items-center justify-between gap-4">
          <!-- Brand -->
          <NuxtLink
            to="/"
            class="inline-flex items-center gap-2.5 rounded-xl focus-ring group"
          >
            <span class="w-9 h-9 rounded-xl bg-accent-strong text-accent-fg flex items-center justify-center shadow-sm transition-transform group-active:scale-95">
              <DIcon name="wallet" :size="20" weight="duotone" />
            </span>
            <span class="text-base font-bold tracking-tight text-ink">
              {{ t.common.appName }}
            </span>
          </NuxtLink>

          <!-- Desktop Navigation (Single Line) -->
          <nav aria-label="Primary navigation" class="hidden lg:flex items-center gap-1">
            <NuxtLink
              v-for="item in navItems"
              :key="item.path"
              :to="item.path"
              class="inline-flex items-center gap-2 h-9 px-3.5 rounded-full text-sm font-semibold transition-colors whitespace-nowrap focus-ring"
              :class="isActive(item.path)
                ? 'bg-accent/15 text-accent'
                : 'text-ink-2 hover:bg-tray hover:text-ink'"
            >
              <DIcon :name="item.icon" :size="16" :weight="isActive(item.path) ? 'fill' : 'regular'" />
              <span>{{ item.label }}</span>
            </NuxtLink>
          </nav>

          <!-- Right Utility Controls -->
          <div class="flex items-center gap-2">
            <!-- Direct Light/Dark Theme Toggle -->
            <button
              type="button"
              @click="toggleDarkMode"
              class="icon-btn bg-tray hover:bg-tray-hover text-ink-2 hover:text-ink"
              :aria-label="isDark ? t.shell.lightMode : t.shell.darkMode"
            >
              <DIcon :name="isDark ? 'sun' : 'moon'" :size="20" />
            </button>

            <!-- Language Toggle Pill (ID / EN) -->
            <button
              type="button"
              @click="toggleLocale"
              class="h-9 px-3 rounded-xl bg-tray hover:bg-tray-hover text-xs font-bold text-ink-2 hover:text-ink transition-colors active:scale-95 focus-ring"
              :aria-label="`${t.shell.language}: ${locale.toUpperCase()}`"
            >
              {{ locale.toUpperCase() }}
            </button>

            <!-- Notifications -->
            <DNotificationBell />

            <!-- Profile Avatar Popover (Categories, Recurring, Bot, Export, Logout) -->
            <div ref="menuRef" class="relative">
              <button
                type="button"
                @click="showMenu = !showMenu"
                class="w-9 h-9 rounded-xl bg-accent-strong text-accent-fg text-xs font-bold flex items-center justify-center shadow-sm hover:brightness-110 active:scale-95 transition-all focus-ring"
                :aria-expanded="showMenu"
                aria-haspopup="menu"
                :aria-label="t.shell.signedInAs"
              >
                {{ userInitials }}
              </button>

              <Transition name="popover">
                <div
                  v-if="showMenu"
                  role="menu"
                  class="absolute right-0 mt-2 w-60 rounded-2xl bg-pill border border-rule shadow-popover p-2 z-dropdown space-y-1"
                >
                  <div v-if="user?.email" class="px-3 py-2 border-b border-rule mb-1">
                    <p class="text-[11px] text-muted">{{ t.shell.signedInAs }}</p>
                    <p class="text-xs font-semibold text-ink truncate mt-0.5">{{ user.email }}</p>
                  </div>

                  <button
                    type="button"
                    role="menuitem"
                    @click="navigateAndClose('/categories')"
                    class="w-full px-3 py-2 rounded-xl text-left text-xs font-semibold text-ink-2 hover:bg-tray hover:text-ink transition-colors flex items-center gap-2.5 focus-ring"
                  >
                    <DIcon name="tag" :size="16" />
                    <span>{{ t.shell.manageCategories }}</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    @click="navigateAndClose('/transactions/recurring')"
                    class="w-full px-3 py-2 rounded-xl text-left text-xs font-semibold text-ink-2 hover:bg-tray hover:text-ink transition-colors flex items-center gap-2.5 focus-ring"
                  >
                    <DIcon name="repeat" :size="16" />
                    <span>{{ t.transactions.recurringTitle }}</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    @click="handleOpenBot"
                    class="w-full px-3 py-2 rounded-xl text-left text-xs font-semibold text-ink-2 hover:bg-tray hover:text-ink transition-colors flex items-center gap-2.5 focus-ring"
                  >
                    <DIcon name="send" :size="16" />
                    <span>{{ t.shell.linkTelegramBot }}</span>
                  </button>

                  <div class="h-px bg-rule my-1" />

                  <button
                    type="button"
                    role="menuitem"
                    @click="handleExportAndClose('csv')"
                    class="w-full px-3 py-2 rounded-xl text-left text-xs font-semibold text-ink-2 hover:bg-tray hover:text-ink transition-colors flex items-center gap-2.5 focus-ring"
                  >
                    <DIcon name="download" :size="16" />
                    <span>{{ t.shell.exportCsv }}</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    @click="handleExportAndClose('excel')"
                    class="w-full px-3 py-2 rounded-xl text-left text-xs font-semibold text-ink-2 hover:bg-tray hover:text-ink transition-colors flex items-center gap-2.5 focus-ring"
                  >
                    <DIcon name="download" :size="16" />
                    <span>{{ t.shell.exportExcel }}</span>
                  </button>

                  <div class="h-px bg-rule my-1" />

                  <button
                    type="button"
                    role="menuitem"
                    @click="toggleDarkMode"
                    class="w-full px-3 py-2 rounded-xl text-left text-xs font-semibold text-ink-2 hover:bg-tray hover:text-ink transition-colors flex items-center justify-between focus-ring"
                  >
                    <span class="flex items-center gap-2.5">
                      <DIcon :name="isDark ? 'sun' : 'moon'" :size="16" />
                      <span>{{ isDark ? t.shell.lightMode : t.shell.darkMode }}</span>
                    </span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    @click="toggleLocale"
                    class="w-full px-3 py-2 rounded-xl text-left text-xs font-semibold text-ink-2 hover:bg-tray hover:text-ink transition-colors flex items-center justify-between focus-ring"
                  >
                    <span>{{ t.shell.language }}</span>
                    <span class="px-2 py-0.5 rounded-full bg-accent/15 text-accent font-bold">
                      {{ locale.toUpperCase() }}
                    </span>
                  </button>

                  <!-- Color Palette Swatch Selector -->
                  <div class="px-3 py-2 space-y-2">
                    <div class="flex items-center justify-between">
                      <span class="text-xs font-semibold text-ink-2">{{ t.shell.colorPalette }}</span>
                      <span class="text-[11px] font-medium text-muted">
                        {{ activePreset.label[locale] }}
                      </span>
                    </div>
                    <div class="flex items-center justify-between gap-1.5" role="radiogroup" :aria-label="t.shell.colorPalette">
                      <button
                        v-for="item in palettes"
                        :key="item.id"
                        type="button"
                        role="radio"
                        :aria-checked="palette === item.id"
                        :aria-label="item.label[locale]"
                        :title="item.label[locale]"
                        class="w-8 h-8 rounded-full flex items-center justify-center transition-transform active:scale-95 focus-ring"
                        :class="palette === item.id ? 'ring-2 ring-accent ring-offset-2 ring-offset-pill scale-105' : 'hover:scale-105'"
                        :style="{ backgroundColor: item.swatch }"
                        @click="setPalette(item.id)"
                      >
                        <DIcon
                          v-if="palette === item.id"
                          name="check"
                          :size="12"
                          weight="bold"
                          class="text-on-status"
                        />
                      </button>
                    </div>
                  </div>

                  <div class="h-px bg-rule my-1" />

                  <button
                    type="button"
                    role="menuitem"
                    @click="handleLogoutAndClose"
                    class="w-full px-3 py-2 rounded-xl text-left text-xs font-semibold text-expense hover:bg-expense/10 transition-colors flex items-center gap-2.5 focus-ring"
                  >
                    <DIcon name="logout" :size="16" />
                    <span>{{ t.shell.logout }}</span>
                  </button>
                </div>
              </Transition>
            </div>
          </div>
        </div>
      </header>

      <!-- Semantic Main Content Container -->
      <main id="main-content" class="flex-1 w-full px-4 sm:px-6 lg:px-8 pt-6 pb-28 lg:pb-10">
        <slot />
      </main>
    </div>

    <!-- Mobile Bottom Navigation (Hidden on Desktop >= 1024px) -->
    <DBottomNav />

    <!-- Global Bot Link Dialog (Always functional across every page) -->
    <DBotLinkDialog
      v-model="showBotLinkDialog"
      :token="linkToken"
      :is-generating="isGeneratingToken"
      :error="botLinkError"
      :time-remaining="botTokenTimeRemaining"
      @retry="handleGenerateLinkToken"
      @copy="handleCopyToken"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuth } from '~shared/composables/useAuth'
import { useDarkMode } from '~shared/composables/useDarkMode'
import { useThemePalette } from '~shared/composables/useThemePalette'
import { useLocale } from '~shared/composables/useLocale'
import { useHeaderActions } from '~shared/composables/useHeaderActions'
import { useNotifications } from '~shared/composables/useNotifications'
import DIcon from '~modules/transactions/ui/atoms/DIcon.vue'
import DNotificationBell from '~shared/ui/molecules/DNotificationBell.vue'
import DBottomNav from '~shared/ui/organisms/DBottomNav.vue'
import DBotLinkDialog from '~shared/ui/molecules/DBotLinkDialog.vue'
import type { ExportFormat } from '~modules/transactions/domain/entities/Transaction'

const route = useRoute()
const router = useRouter()
const { user } = useAuth()
const { isDark, toggle: toggleDarkMode } = useDarkMode()
const { palette, palettes, activePreset, setPalette } = useThemePalette()
const { locale, t, toggleLocale } = useLocale()
const { syncFinancialAlerts } = useNotifications()
const {
  showBotLinkDialog,
  isGeneratingToken,
  linkToken,
  botLinkError,
  botTokenTimeRemaining,
  handleExport,
  openBotLinkDialog,
  handleGenerateLinkToken,
  handleCopyToken,
  handleLogout
} = useHeaderActions()

const showMenu = ref(false)
const menuRef = ref<HTMLElement | null>(null)

const navItems = computed(() => [
  { path: '/', label: t.value.nav.home, icon: 'home' },
  { path: '/transactions', label: t.value.nav.transactions, icon: 'list' },
  { path: '/budgets', label: t.value.nav.budgets, icon: 'pie' },
  { path: '/reminders', label: t.value.nav.reminders, icon: 'bell' },
  { path: '/insights', label: t.value.nav.insights, icon: 'trend' }
])

const userInitials = computed(() => {
  const email = user.value?.email
  if (!email) return 'DK'
  const local = email.split('@')[0] || 'DK'
  const parts = local.split(/[._-]+/).filter(Boolean)
  if (parts.length >= 2) {
    return (parts[0]![0]! + parts[1]![0]!).toUpperCase()
  }
  return local.slice(0, 2).toUpperCase()
})

const isActive = (path: string) => {
  if (path === '/') return route.path === '/'
  return route.path.startsWith(path)
}

const navigateAndClose = (path: string) => {
  showMenu.value = false
  router.push(path)
}

const handleOpenBot = () => {
  showMenu.value = false
  openBotLinkDialog()
}

const handleExportAndClose = async (format: ExportFormat) => {
  showMenu.value = false
  await handleExport(format)
}

const handleLogoutAndClose = () => {
  showMenu.value = false
  handleLogout()
}

const onDocumentClick = (event: MouseEvent) => {
  if (showMenu.value && menuRef.value && !menuRef.value.contains(event.target as Node)) {
    showMenu.value = false
  }
}

const onKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && showMenu.value) {
    showMenu.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', onDocumentClick)
  document.addEventListener('keydown', onKeydown)
  if (user.value?.id) {
    syncFinancialAlerts(user.value.id, locale.value)
  }
})

watch([() => user.value?.id, locale], ([userId, nextLocale]) => {
  if (userId) {
    syncFinancialAlerts(userId, nextLocale)
  }
})

onUnmounted(() => {
  document.removeEventListener('click', onDocumentClick)
  document.removeEventListener('keydown', onKeydown)
})
</script>

<style scoped>
.popover-enter-active,
.popover-leave-active {
  transition: opacity 0.16s ease, transform 0.16s ease;
}
.popover-enter-from,
.popover-leave-to {
  opacity: 0;
  transform: translateY(-4px) scale(0.97);
}
</style>
