<template>
  <div class="space-y-6 animate-fade-in">
    <!-- Header -->
    <div>
      <h1 class="text-2xl font-bold tracking-tight text-ink">{{ t.categories.title }}</h1>
      <p class="text-xs text-muted mt-1">{{ t.categories.subtitle }}</p>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <!-- Left: Create/Edit Form -->
      <section class="lg:col-span-5 surface-tray space-y-3">
        <h2 class="text-sm font-bold text-ink px-1">
          {{ editingCategory ? t.categories.editCategory : t.categories.createNew }}
        </h2>
        <div class="surface-pill p-5">
          <DCategoryForm
            :mode="editingCategory ? 'edit' : 'create'"
            :category="editingCategory || undefined"
            :loading="isSubmitting"
            @submit="handleSubmit"
            @cancel="editingCategory = null"
          />
        </div>
      </section>

      <!-- Right: Category Lists -->
      <div class="lg:col-span-7 space-y-5">
        <section class="surface-tray space-y-3">
          <div class="flex items-center justify-between px-1">
            <h2 class="text-sm font-bold text-ink">{{ t.categories.expenseCategories }}</h2>
            <span class="px-2.5 py-0.5 rounded-full bg-pill text-xs font-bold text-muted tabular-nums">
              {{ expenseCategories.length }}
            </span>
          </div>

          <DCategorySkeleton v-if="isLoading" :count="3" />

          <div v-else-if="expenseCategories.length === 0" class="surface-pill py-8 text-center text-xs text-muted">
            {{ t.categories.emptyExpense }}
          </div>

          <div v-else class="space-y-2">
            <DCategoryCard
              v-for="category in expenseCategories"
              :key="category.id"
              :category="category"
              @edit="startEdit"
              @delete="confirmDelete"
            />
          </div>
        </section>

        <section class="surface-tray space-y-3">
          <div class="flex items-center justify-between px-1">
            <h2 class="text-sm font-bold text-ink">{{ t.categories.incomeCategories }}</h2>
            <span class="px-2.5 py-0.5 rounded-full bg-pill text-xs font-bold text-muted tabular-nums">
              {{ incomeCategories.length }}
            </span>
          </div>

          <DCategorySkeleton v-if="isLoading" :count="3" />

          <div v-else-if="incomeCategories.length === 0" class="surface-pill py-8 text-center text-xs text-muted">
            {{ t.categories.emptyIncome }}
          </div>

          <div v-else class="space-y-2">
            <DCategoryCard
              v-for="category in incomeCategories"
              :key="category.id"
              :category="category"
              @edit="startEdit"
              @delete="confirmDelete"
            />
          </div>
        </section>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import type { Category } from '~modules/categories/domain/entities/Category'
import { useAuth } from '~shared/composables/useAuth'
import { useLocale } from '~shared/composables/useLocale'
import { useToast } from '~shared/composables/useToast'
import { useConfirm } from '~shared/composables/useConfirm'
import { useCategoryCatalog } from '~shared/composables/useCategoryCatalog'
import DCategoryForm from '~modules/categories/ui/organisms/DCategoryForm.vue'
import DCategoryCard from '~modules/categories/ui/molecules/DCategoryCard.vue'
import DCategorySkeleton from '~modules/categories/ui/molecules/DCategorySkeleton.vue'

const { user } = useAuth()
const { t } = useLocale()
useHead(() => ({ title: t.value.categories.title }))
const toast = useToast()
const confirm = useConfirm()
const {
  expenseCategories,
  incomeCategories,
  isLoading,
  load: loadCatalog,
  add: addCategory,
  update: updateCategory,
  remove: removeCategory
} = useCategoryCatalog()

const editingCategory = ref<Category | null>(null)
const isSubmitting = ref(false)

async function loadCategories() {
  if (!user.value?.id) return
  try {
    await loadCatalog(user.value.id)
  } catch {
    toast.error(t.value.categories.loadError)
  }
}

async function handleSubmit(data: { name: string; icon: string; color: string; type: 'income' | 'expense' }) {
  if (!user.value?.id) return
  isSubmitting.value = true
  try {
    if (editingCategory.value) {
      await updateCategory(editingCategory.value.id, {
        name: data.name,
        icon: data.icon,
        color: data.color
      })
      toast.success(t.value.categories.updatedSuccess)
      editingCategory.value = null
    } else {
      await addCategory({
        userId: user.value.id,
        name: data.name,
        icon: data.icon,
        color: data.color,
        type: data.type
      })
      toast.success(t.value.categories.createdSuccess)
    }
  } catch (error) {
    toast.error(error instanceof Error ? error.message : t.value.categories.saveError)
  } finally {
    isSubmitting.value = false
  }
}

function startEdit(category: Category) {
  editingCategory.value = category
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

async function confirmDelete(category: Category) {
  const confirmed = await confirm.danger(
    t.value.categories.deleteTitle,
    `"${category.name}" — ${t.value.categories.deleteConfirm}`,
    t.value.common.delete,
    t.value.common.cancel
  )
  if (!confirmed) return

  try {
    await removeCategory(category.id)
    if (editingCategory.value?.id === category.id) editingCategory.value = null
    toast.success(t.value.categories.deletedSuccess)
  } catch (error) {
    toast.error(error instanceof Error ? error.message : t.value.categories.deleteError)
  }
}

onMounted(loadCategories)
</script>
