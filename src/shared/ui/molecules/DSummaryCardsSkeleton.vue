<template>
  <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
    <div v-for="i in 3" :key="i" class="surface-pill p-5">
      <div class="flex items-center gap-2 mb-3">
        <DSkeleton custom-width="28px" custom-height="28px" rounded="rounded-lg" />
        <DSkeleton custom-width="110px" height="4" />
      </div>
      <DSkeleton custom-width="160px" height="7" class="mb-1" />
    </div>
  </div>
</template>

<script setup lang="ts">
import DSkeleton from '../atoms/DSkeleton.vue'
</script>
