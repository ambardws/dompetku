<template>
  <div class="space-y-4 px-5 py-4">
    <!-- Filter Pills Skeleton -->
    <div class="flex items-center gap-2">
      <div class="flex gap-2 p-1 bg-tray rounded-xl">
        <DSkeleton custom-width="80px" height="8" rounded="rounded-lg" />
        <DSkeleton custom-width="100px" height="8" rounded="rounded-lg" />
        <DSkeleton custom-width="100px" height="8" rounded="rounded-lg" />
      </div>
    </div>

    <!-- Search Input Skeleton -->
    <div>
      <DSkeleton height="10" rounded="rounded-xl" />
    </div>

    <!-- Transaction Rows Skeleton -->
    <div class="space-y-2.5">
      <div
        v-for="i in 3"
        :key="i"
        class="h-[68px] bg-pill rounded-2xl border border-rule/70 px-4 py-3 flex items-center justify-between"
      >
        <div class="flex items-center gap-3">
          <DSkeleton custom-width="40px" custom-height="40px" rounded="rounded-xl" />
          <div>
            <DSkeleton custom-width="120px" height="4" class="mb-2" />
            <DSkeleton custom-width="80px" height="3" />
          </div>
        </div>
        <div class="text-right">
          <DSkeleton custom-width="100px" height="5" class="mb-1" />
          <DSkeleton custom-width="60px" height="3" class="ml-auto" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import DSkeleton from '~shared/ui/atoms/DSkeleton.vue'
</script>
