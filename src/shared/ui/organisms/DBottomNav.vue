<template>
  <nav
    aria-label="Mobile navigation"
    class="fixed bottom-0 inset-x-0 z-nav lg:hidden bg-canvas border-t border-rule"
  >
    <div class="max-w-5xl mx-auto flex items-center justify-around h-16 px-2">
      <NuxtLink
        v-for="item in navItems"
        :key="item.path"
        :to="item.path"
        class="relative flex flex-col items-center justify-center flex-1 h-full gap-1 transition-colors focus-ring"
        :class="isActive(item.path) ? 'text-accent' : 'text-muted hover:text-ink-2'"
      >
        <span
          class="absolute top-0 left-1/2 -translate-x-1/2 h-0.5 rounded-full transition-all duration-200"
          :class="isActive(item.path) ? 'w-7 bg-accent' : 'w-0 bg-transparent'"
        />
        <DIcon :name="item.icon" :size="20" :weight="isActive(item.path) ? 'fill' : 'regular'" />
        <span class="text-[11px] leading-none" :class="isActive(item.path) ? 'font-bold' : 'font-medium'">
          {{ item.label }}
        </span>
      </NuxtLink>
    </div>
  </nav>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useLocale } from '~shared/composables/useLocale'
import DIcon from '~modules/transactions/ui/atoms/DIcon.vue'

const route = useRoute()
const { t } = useLocale()

const navItems = computed(() => [
  { path: '/', label: t.value.nav.home, icon: 'home' },
  { path: '/transactions', label: t.value.nav.transactions, icon: 'list' },
  { path: '/budgets', label: t.value.nav.budgets, icon: 'pie' },
  { path: '/reminders', label: t.value.nav.reminders, icon: 'bell' },
  { path: '/insights', label: t.value.nav.insights, icon: 'trend' }
])

const isActive = (path: string) => {
  if (path === '/') return route.path === '/'
  return route.path.startsWith(path)
}
</script>
