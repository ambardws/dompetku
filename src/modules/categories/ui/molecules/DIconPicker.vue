<template>
  <div ref="containerRef" class="w-full">
    <label v-if="label" class="form-label">
      {{ label }}
      <span v-if="required" class="text-expense">*</span>
    </label>

    <div class="relative">
      <button
        type="button"
        :disabled="disabled"
        :class="buttonClasses"
        class="w-full h-11 px-3.5 text-left border rounded-xl focus:outline-none focus:ring-2 transition-colors bg-pill text-ink disabled:bg-tray disabled:cursor-not-allowed flex items-center justify-between"
        @click="toggleDropdown"
      >
        <span v-if="modelValue" class="flex items-center gap-2.5">
          <span class="text-xl leading-none">{{ modelValue }}</span>
          <span class="text-sm text-ink-2">
            {{ locale === 'id' ? 'Ikon terpilih' : 'Selected icon' }}
          </span>
        </span>
        <span v-else class="text-sm text-muted">{{ placeholder }}</span>

        <DIcon
          name="chevron-down"
          :size="16"
          class="text-muted transition-transform shrink-0"
          :class="{ 'rotate-180': isOpen }"
        />
      </button>

      <!-- Dropdown -->
      <div
        v-if="isOpen"
        class="absolute z-dropdown w-full mt-2 bg-pill border border-rule rounded-2xl shadow-popover max-h-72 overflow-auto animate-fade-in"
      >
        <div class="p-3.5">
          <p class="text-xs font-medium text-muted mb-2.5">
            {{ locale === 'id' ? 'Pilih ikon:' : 'Select an icon:' }}
          </p>
          <div class="grid grid-cols-6 sm:grid-cols-8 gap-1.5">
            <button
              v-for="icon in icons"
              :key="icon"
              type="button"
              class="w-full aspect-square flex items-center justify-center text-xl rounded-xl hover:bg-tray transition-colors border-2"
              :class="
                modelValue === icon
                  ? 'border-accent bg-accent/15'
                  : 'border-transparent'
              "
              @click="selectIcon(icon)"
            >
              {{ icon }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <p v-if="error" class="mt-1.5 text-xs text-expense animate-fade-in">
      {{ error }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import DIcon from '~modules/transactions/ui/atoms/DIcon.vue'
import { useLocale } from '~shared/composables/useLocale'

interface Props {
  modelValue: string
  label?: string
  placeholder?: string
  error?: string
  disabled?: boolean
  required?: boolean
}

interface Emits {
  (e: 'update:modelValue', value: string): void
}

const props = withDefaults(defineProps<Props>(), {
  label: '',
  placeholder: 'Select icon',
  error: '',
  disabled: false,
  required: false,
})

const emit = defineEmits<Emits>()
const { locale } = useLocale()

const isOpen = ref(false)
const containerRef = ref<HTMLElement | null>(null)

const icons = [
  '🍔', '🍕', '☕', '🍜', '🥗', '🍱', '🍰', '🍺',
  '🚗', '✈️', '🚌', '🚇', '🚲', '🏍️', '⛽', '🚕',
  '🛍️', '👕', '👟', '💄', '📱', '💻', '🎮', '📚',
  '🎬', '🎵', '🎨', '🎭', '🎪', '🎯', '🎲', '🎳',
  '⚕️', '💊', '🏥', '💉', '🧘', '🏃', '⚽', '🏋️',
  '📝', '💡', '🏠', '🔑', '🔌', '💧', '📡', '📞',
  '✏️', '🎓', '📖', '🖊️', '📐', '🔬', '🎒', '💰',
  '💵', '💳', '💸', '🏦', '💼', '📊', '📈', '🎁',
  '🎉', '🎂', '📦', '📋', '❤️', '⭐', '🔥', '✅',
]

const buttonClasses = computed(() => ({
  'border-rule hover:border-muted/60 focus:border-accent focus:ring-accent/20': !props.error,
  'border-expense focus:border-expense focus:ring-expense/20': props.error,
}))

function toggleDropdown() {
  if (!props.disabled) {
    isOpen.value = !isOpen.value
  }
}

function selectIcon(icon: string) {
  emit('update:modelValue', icon)
  isOpen.value = false
}

function closeDropdown(event: MouseEvent) {
  const target = event.target as Node
  if (containerRef.value && !containerRef.value.contains(target)) {
    isOpen.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', closeDropdown)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', closeDropdown)
})
</script>
