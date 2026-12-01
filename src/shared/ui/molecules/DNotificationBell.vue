<template>
  <div ref="notificationRef" class="relative">
    <button
      type="button"
      @click.stop="toggleDropdown"
      class="relative w-9 h-9 rounded-xl bg-tray hover:bg-tray-hover text-ink-2 hover:text-ink flex items-center justify-center transition-colors focus-ring"
      :class="{ 'bg-tray-hover text-ink': isOpen }"
      :aria-label="t.notifications.title"
      :aria-expanded="isOpen"
    >
      <DIcon name="bell" :size="20" />
      <span
        v-if="unreadCount > 0"
        class="absolute -top-1 -right-1 flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-bold text-on-status bg-expense rounded-full border-2 border-canvas tabular-nums"
      >
        {{ unreadCount > 99 ? '99+' : unreadCount }}
      </span>
    </button>

    <div
      v-if="isOpen"
      class="fixed inset-0 overlay-backdrop z-dropdown sm:hidden"
      @click="closeDropdown"
    />

    <Transition name="popover">
      <div
        v-if="isOpen"
        @click.stop
        class="fixed sm:absolute right-3 sm:right-0 left-3 sm:left-auto top-16 sm:top-auto sm:mt-2 w-auto sm:w-80 bg-pill rounded-2xl shadow-popover border border-rule z-modal max-h-[70vh] sm:max-h-[400px] flex flex-col overflow-hidden"
      >
        <div class="flex items-center justify-between px-4 py-3 border-b border-rule">
          <h3 class="text-xs font-bold text-ink">{{ t.notifications.title }}</h3>
          <button
            v-if="unreadCount > 0"
            type="button"
            @click="markAllAsRead"
            class="text-xs font-semibold text-accent hover:underline focus-ring rounded"
          >
            {{ t.notifications.markAllRead }}
          </button>
        </div>

        <div class="overflow-y-auto flex-1">
          <div v-if="notifications.length === 0" class="px-4 py-10 text-center space-y-2">
            <div class="empty-icon-box">
              <DIcon name="bell" :size="24" />
            </div>
            <p class="text-xs font-medium text-muted">{{ t.notifications.empty }}</p>
          </div>

          <div v-else class="divide-y divide-rule">
            <div
              v-for="notification in notifications"
              :key="notification.id"
              @click="handleNotificationClick(notification)"
              class="px-4 py-3 hover:bg-tray cursor-pointer transition-colors"
              :class="{ 'bg-accent/5': !notification.read }"
            >
              <div class="flex items-start justify-between gap-2">
                <p class="text-xs font-semibold text-ink leading-snug">
                  {{ notification.title }}
                </p>
                <span
                  v-if="!notification.read"
                  class="w-2 h-2 rounded-full shrink-0 mt-1"
                  :class="notification.type === 'error' ? 'bg-expense' : notification.type === 'warning' ? 'bg-warning' : 'bg-accent'"
                />
              </div>
              <p class="text-xs text-ink-2 mt-0.5 leading-snug">{{ notification.message }}</p>
              <p class="text-[11px] text-muted mt-1">{{ formatTimestamp(notification.timestamp) }}</p>
            </div>
          </div>
        </div>

        <div v-if="notifications.length > 0" class="p-2 border-t border-rule">
          <button
            type="button"
            @click="handleClearAll"
            class="w-full text-xs font-semibold text-muted hover:text-expense py-2 rounded-xl hover:bg-tray transition-colors focus-ring"
          >
            {{ t.notifications.clearAll }}
          </button>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useNotifications } from '~shared/composables/useNotifications'
import type { Notification } from '~shared/composables/useNotifications'
import { useConfirm } from '~shared/composables/useConfirm'
import { useLocale } from '~shared/composables/useLocale'
import DIcon from '~modules/transactions/ui/atoms/DIcon.vue'

const router = useRouter()
const { notifications, unreadCount, markAsRead, markAllAsRead, clearAll } = useNotifications()
const confirm = useConfirm()
const { t, formatTimestamp } = useLocale()

const isOpen = ref(false)
const notificationRef = ref<HTMLElement | null>(null)

const toggleDropdown = () => { isOpen.value = !isOpen.value }
const closeDropdown = () => { isOpen.value = false }

const handleClickOutside = (event: MouseEvent) => {
  if (notificationRef.value && !notificationRef.value.contains(event.target as Node)) {
    closeDropdown()
  }
}

const onKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && isOpen.value) closeDropdown()
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
  document.addEventListener('keydown', onKeydown)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
  document.removeEventListener('keydown', onKeydown)
})

const handleNotificationClick = (notification: Notification) => {
  if (!notification.read) markAsRead(notification.id)
  if (notification.route) {
    closeDropdown()
    router.push(notification.route)
  }
}

const handleClearAll = async () => {
  const ok = await confirm.warning(
    t.value.notifications.clearConfirmTitle,
    t.value.notifications.clearConfirmMessage,
    t.value.notifications.clearAll,
    t.value.common.cancel
  )
  if (!ok) return
  clearAll()
  closeDropdown()
}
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
