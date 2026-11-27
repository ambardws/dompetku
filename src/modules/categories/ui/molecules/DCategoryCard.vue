<template>
  <div class="surface-pill p-3.5 transition-all hover:shadow-pill-hover">
    <div class="flex items-center justify-between gap-3">
      <!-- Category Info -->
      <div class="flex items-center gap-3 flex-1 min-w-0">
        <div
          class="w-10 h-10 rounded-xl flex items-center justify-center text-lg bg-tray shrink-0"
          :style="category.color ? { backgroundColor: category.color + '18' } : undefined"
        >
          {{ category.icon }}
        </div>

        <div class="flex-1 min-w-0">
          <h3 class="text-sm font-semibold text-ink truncate">{{ category.name }}</h3>
          <div class="flex items-center gap-1.5 mt-0.5">
            <span
              :class="[
                'text-[11px] px-2 py-0.5 rounded-full font-semibold',
                category.type === 'income'
                  ? 'bg-income/15 text-income'
                  : 'bg-expense/15 text-expense'
              ]"
            >
              {{
                category.type === 'income'
                  ? (locale === 'id' ? 'Pemasukan' : 'Income')
                  : (locale === 'id' ? 'Pengeluaran' : 'Expense')
              }}
            </span>
            <span
              v-if="category.isDefault"
              class="text-[11px] px-2 py-0.5 rounded-full font-medium bg-tray text-muted"
            >
              Default
            </span>
          </div>
        </div>
      </div>

      <!-- Actions -->
      <div v-if="!category.isDefault" class="flex items-center gap-1 shrink-0">
        <button
          type="button"
          class="icon-btn rounded-full text-muted hover:text-ink hover:bg-tray"
          :title="locale === 'id' ? 'Ubah kategori' : 'Edit category'"
          @click="$emit('edit', category)"
        >
          <DIcon name="edit" :size="16" />
        </button>

        <button
          type="button"
          class="icon-btn rounded-full text-muted hover:text-expense hover:bg-expense/10"
          :title="locale === 'id' ? 'Hapus kategori' : 'Delete category'"
          @click="$emit('delete', category)"
        >
          <DIcon name="trash" :size="16" />
        </button>
      </div>

      <span v-else class="text-[11px] text-muted shrink-0">
        {{ locale === 'id' ? 'Bawaan' : 'System' }}
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Category } from '~modules/categories/domain/entities/Category'
import DIcon from '~modules/transactions/ui/atoms/DIcon.vue'
import { useLocale } from '~shared/composables/useLocale'

interface Props {
  category: Category
}

interface Emits {
  (e: 'edit', category: Category): void
  (e: 'delete', category: Category): void
}

defineProps<Props>()
defineEmits<Emits>()

const { locale } = useLocale()
</script>
