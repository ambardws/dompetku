<template>
  <div class="space-y-2.5">
    <div
      v-for="i in count"
      :key="i"
      class="surface-pill p-4 animate-pulse"
    >
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 bg-tray rounded-xl"></div>
        <div class="flex-1">
          <div class="h-4 bg-tray rounded-md w-32 mb-2"></div>
          <div class="h-3 bg-tray rounded-md w-20"></div>
        </div>
        <div class="flex gap-1.5">
          <div class="w-8 h-8 bg-tray rounded-full"></div>
          <div class="w-8 h-8 bg-tray rounded-full"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  count?: number
}

withDefaults(defineProps<Props>(), {
  count: 3
})
</script>
