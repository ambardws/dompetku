<template>
  <div class="fixed bottom-0 left-0 right-0 z-sticky pointer-events-none">
    <div class="max-w-3xl mx-auto px-6 pb-24 pointer-events-none">
      <div class="flex justify-end pointer-events-auto">
        <button
          type="button"
          class="w-14 h-14 bg-accent-strong text-accent-fg hover:brightness-110 rounded-full shadow-popover transition-all duration-300 flex items-center justify-center group focus-ring"
          :class="{ 'scale-0 rotate-180': !show, 'scale-100 rotate-0': show }"
          @click="handleClick"
        >
          <DIcon
            name="plus"
            :size="24"
            weight="bold"
            class="transition-transform group-hover:rotate-90 duration-300"
          />
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import DIcon from '~modules/transactions/ui/atoms/DIcon.vue'

const props = defineProps<{
  to?: string
}>()

const emit = defineEmits<{
  click: []
}>()

const router = useRouter()
const show = ref(false)

const handleClick = () => {
  if (props.to) {
    router.push(props.to)
  } else {
    emit('click')
  }
}

onMounted(() => {
  setTimeout(() => {
    show.value = true
  }, 200)
})
</script>
