<template>
  <div class="relative">
    <div class="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-muted">
      <DIcon name="search" :size="16" />
    </div>
    <input
      v-model="searchValue"
      type="text"
      :placeholder="placeholder"
      class="input-field h-11 pl-10 pr-10"
      @input="handleInput"
    />
    <button
      v-if="searchValue"
      type="button"
      class="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center text-muted hover:text-ink hover:bg-tray transition-colors"
      @click="handleClear"
    >
      <DIcon name="close" :size="16" />
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import DIcon from './DIcon.vue'

interface Props {
  modelValue?: string
  placeholder?: string
  debounce?: number
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  placeholder: 'Search transactions...',
  debounce: 300
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  'search': [query: string]
}>()

const searchValue = ref(props.modelValue)
let debounceTimer: ReturnType<typeof setTimeout> | null = null

watch(() => props.modelValue, (newValue) => {
  searchValue.value = newValue
})

const handleInput = () => {
  emit('update:modelValue', searchValue.value)

  if (debounceTimer) {
    clearTimeout(debounceTimer)
  }

  debounceTimer = setTimeout(() => {
    emit('search', searchValue.value)
  }, props.debounce)
}

const handleClear = () => {
  searchValue.value = ''
  emit('update:modelValue', '')
  emit('search', '')
}
</script>
