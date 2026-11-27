<template>
  <form @submit.prevent="handleSubmit" class="space-y-4">
    <DTextInput
      v-model="form.email"
      :label="t.auth.email"
      type="email"
      :placeholder="t.auth.emailPlaceholder"
      required
      :error="errors.email"
      :disabled="loading"
      @blur="validateEmail"
    />

    <DPasswordInput
      v-model="form.password"
      :label="t.auth.password"
      :placeholder="t.auth.passwordPlaceholder"
      required
      :error="errors.password"
      :disabled="loading"
      @blur="validatePassword"
    />

    <div
      v-if="generalError"
      class="p-3 rounded-xl bg-expense/10 border border-expense/20 text-xs font-medium text-expense"
    >
      {{ generalError }}
    </div>

    <DButton
      type="submit"
      variant="primary"
      size="lg"
      :loading="loading"
      :disabled="!isFormValid"
      full-width
    >
      {{ loading ? t.common.processing : t.auth.loginButton }}
    </DButton>

    <p class="text-center text-xs text-muted pt-1">
      {{ t.auth.noAccount }}
      <NuxtLink
        to="/register"
        class="text-accent hover:underline font-bold ml-1 focus-ring rounded"
      >
        {{ t.auth.registerNow }}
      </NuxtLink>
    </p>
  </form>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import DTextInput from '~modules/transactions/ui/atoms/DTextInput.vue'
import DPasswordInput from '~modules/auth/ui/molecules/DPasswordInput.vue'
import DButton from '~modules/transactions/ui/atoms/DButton.vue'
import type { LoginInput } from '~modules/auth/domain/entities/User'
import { useLocale } from '~shared/composables/useLocale'

const emit = defineEmits<{
  submit: [data: LoginInput]
}>()

const { t } = useLocale()

const form = ref<LoginInput>({ email: '', password: '' })
const errors = ref({ email: '', password: '' })
const generalError = ref('')
const loading = ref(false)

const isFormValid = computed(() =>
  form.value.email.trim() !== '' &&
  form.value.password !== '' &&
  !errors.value.email &&
  !errors.value.password
)

function validateEmail() {
  errors.value.email = ''
  if (!form.value.email.trim()) {
    errors.value.email = t.value.auth.emailRequired
    return false
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.value.email)) {
    errors.value.email = t.value.auth.emailInvalid
    return false
  }
  return true
}

function validatePassword() {
  errors.value.password = ''
  if (!form.value.password) {
    errors.value.password = t.value.auth.passwordRequired
    return false
  }
  return true
}

function handleSubmit() {
  generalError.value = ''
  if (!validateEmail() || !validatePassword()) return
  emit('submit', form.value)
}

defineExpose({
  setLoading: (value: boolean) => { loading.value = value },
  setError: (error: string) => { generalError.value = error },
  reset: () => {
    form.value = { email: '', password: '' }
    errors.value = { email: '', password: '' }
    generalError.value = ''
    loading.value = false
  }
})
</script>
