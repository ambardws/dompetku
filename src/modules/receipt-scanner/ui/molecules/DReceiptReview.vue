<template>
  <div class="bg-pill rounded-2xl border border-rule/80 p-5">
    <div class="flex items-center gap-2.5 mb-4">
      <div class="w-8 h-8 bg-income/15 text-income rounded-xl flex items-center justify-center">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </div>
      <h3 class="text-base font-bold text-ink">
        {{ locale === 'id' ? 'Struk Berhasil Dipindai' : 'Receipt Successfully Scanned' }}
      </h3>
    </div>

    <div class="space-y-4">
      <!-- Merchant Name -->
      <div>
        <label class="form-label">
          {{ locale === 'id' ? 'Toko / Merchant' : 'Store / Merchant' }}
        </label>
        <input
          v-model="formData.merchant"
          type="text"
          class="input-field h-11"
          :placeholder="locale === 'id' ? 'Contoh: Indomaret' : 'Example: Indomaret'"
        />
      </div>

      <!-- Total Amount -->
      <div>
        <label class="form-label">
          {{ locale === 'id' ? 'Total Pengeluaran' : 'Total Expense' }}
        </label>
        <div class="relative">
          <span class="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted font-mono text-sm">
            Rp
          </span>
          <input
            v-model="formData.total"
            type="number"
            class="input-field h-11 pl-11 font-mono tabular-nums"
            placeholder="0"
          />
        </div>
      </div>

      <!-- Date -->
      <div>
        <label class="form-label">
          {{ locale === 'id' ? 'Tanggal' : 'Date' }}
        </label>
        <input
          v-model="formData.date"
          type="date"
          class="input-field h-11"
        />
      </div>

      <!-- Category -->
      <div>
        <label class="form-label">
          {{ locale === 'id' ? 'Kategori' : 'Category' }}
        </label>
        <select
          v-model="formData.category"
          class="input-field h-11"
        >
          <option value="groceries">Groceries</option>
          <option value="food">Food & Beverage</option>
          <option value="transport">Transportation</option>
          <option value="shopping">Shopping</option>
          <option value="health">Health</option>
          <option value="entertainment">Entertainment</option>
          <option value="bills">Bills</option>
          <option value="other">Other</option>
        </select>
      </div>

      <!-- Items (Collapsible) -->
      <div v-if="formData.items && formData.items.length > 0">
        <button
          type="button"
          class="flex items-center justify-between w-full text-left py-1"
          @click="showItems = !showItems"
        >
          <span class="text-sm font-medium text-ink-2">
            {{ locale === 'id' ? 'Detail Item' : 'Item Details' }} ({{ formData.items.length }})
          </span>
          <svg
            class="w-4 h-4 text-muted transition-transform"
            :class="{ 'rotate-180': showItems }"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        <div v-if="showItems" class="mt-2.5 space-y-2">
          <div
            v-for="(item, index) in formData.items"
            :key="index"
            class="p-3 bg-tray rounded-xl"
          >
            <div class="flex items-start justify-between gap-2">
              <div class="flex-1 min-w-0">
                <p class="text-sm font-medium text-ink truncate">
                  {{ item.name }}
                </p>
                <p class="text-xs text-muted font-mono tabular-nums">
                  {{ item.quantity }} × {{ formatMoney(item.unitPrice) }}
                </p>
              </div>
              <p class="text-sm font-mono font-semibold tabular-nums text-ink shrink-0">
                {{ formatMoney(item.total) }}
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="flex gap-2.5 pt-4 border-t border-rule">
        <button
          type="button"
          class="btn btn-secondary flex-1"
          @click="$emit('cancel')"
        >
          {{ locale === 'id' ? 'Scan Ulang' : 'Rescan' }}
        </button>
        <button
          type="button"
          class="btn btn-primary flex-1"
          @click="handleConfirm"
        >
          {{ locale === 'id' ? 'Gunakan Data' : 'Use This Data' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, watch } from 'vue'
import type { ScannedReceipt } from '~modules/receipt-scanner/domain/entities/ScannedReceipt'
import { useLocale } from '~shared/composables/useLocale'

interface Props {
  data: ScannedReceipt
}

interface Emits {
  (e: 'confirm', data: ScannedReceipt): void
  (e: 'cancel'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const { locale, formatMoney } = useLocale()
const showItems = ref(false)

const formData = reactive<ScannedReceipt>({
  merchant: '',
  total: 0,
  date: '',
  time: '',
  items: [],
  category: 'other'
})

watch(() => props.data, (newData) => {
  if (newData) {
    formData.merchant = newData.merchant || ''
    formData.total = newData.total || 0
    formData.date = newData.date || new Date().toISOString().split('T')[0] || ''
    formData.time = newData.time || ''
    formData.items = newData.items || []
    formData.category = newData.category || 'other'
  }
}, { immediate: true })

const handleConfirm = () => {
  emit('confirm', { ...formData })
}
</script>
