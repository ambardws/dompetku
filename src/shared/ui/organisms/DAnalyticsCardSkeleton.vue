<template>
  <div class="surface-tray space-y-5">
    <div class="flex items-center gap-3 pb-3 border-b border-rule">
      <DSkeleton custom-width="40px" custom-height="40px" rounded="rounded-xl" />
      <DSkeleton custom-width="180px" height="6" />
    </div>

    <!-- Summary Stats Skeleton -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
      <div v-for="i in 3" :key="i" class="surface-pill p-4">
        <div class="flex items-center gap-2 mb-2">
          <DSkeleton custom-width="28px" custom-height="28px" rounded="rounded-lg" />
          <DSkeleton custom-width="100px" height="3" />
        </div>
        <DSkeleton custom-width="130px" height="7" />
      </div>
    </div>

    <!-- Top Categories Skeleton -->
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div v-for="i in 2" :key="i" class="surface-pill p-4">
        <div class="flex items-center gap-2 mb-3">
          <DSkeleton custom-width="24px" custom-height="24px" rounded="rounded-lg" />
          <DSkeleton custom-width="140px" height="3" />
        </div>
        <div class="flex items-center gap-3">
          <DSkeleton custom-width="48px" custom-height="48px" rounded="rounded-xl" />
          <div class="flex-1">
            <DSkeleton custom-width="100px" height="4" class="mb-2" />
            <DSkeleton custom-width="120px" height="4" class="mb-1" />
            <DSkeleton custom-width="70px" height="3" />
          </div>
        </div>
      </div>
    </div>

    <!-- Charts Skeleton -->
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div v-for="i in 2" :key="i" class="surface-pill p-5">
        <div class="flex items-center gap-2 mb-4">
          <DSkeleton custom-width="8px" custom-height="8px" rounded="rounded-full" />
          <DSkeleton custom-width="160px" height="4" />
        </div>
        <div class="flex items-center justify-center mb-5">
          <DSkeleton custom-width="180px" custom-height="180px" rounded="rounded-full" />
        </div>
        <div class="space-y-2">
          <div v-for="j in 3" :key="j" class="flex items-center justify-between p-2">
            <div class="flex items-center gap-2.5">
              <DSkeleton custom-width="12px" custom-height="12px" rounded="rounded-full" />
              <DSkeleton custom-width="80px" height="4" />
            </div>
            <DSkeleton custom-width="90px" height="4" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import DSkeleton from '../atoms/DSkeleton.vue'
</script>
