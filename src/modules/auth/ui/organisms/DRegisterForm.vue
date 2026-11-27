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
      :hint="t.auth.passwordHint"
      required
      :error="errors.password"
      :disabled="loading"
      @blur="validatePassword"
    />

    <div v-if="form.password" class="flex items-center gap-2.5">
      <div class="flex-1 h-1.5 bg-tray rounded-full overflow-hidden">
        <div
          class="h-full transition-all duration-300"
          :class="strengthBarColor"
          :style="{ width: strengthPercentage + '%' }"
        />
      </div>
      <span class="text-xs font-semibold tabular-nums" :class="strengthTextColor">
        {{ strengthText }}
      </span>
    </div>

    <DPasswordInput
      v-model="form.confirmPassword"
      :label="t.auth.confirmPassword"
      :placeholder="t.auth.confirmPasswordPlaceholder"
      required
      :error="errors.confirmPassword"
      :disabled="loading"
      @blur="validateConfirmPassword"
    />

    <div
      v-if="generalError"
      class="p-3 rounded-xl bg-expense/10 border border-expense/20 text-xs font-medium text-expense"
    >
      {{ generalError }}
    </div>

    <div
      v-if="generalSuccess"
      class="p-3 rounded-xl bg-accent/10 border border-accent/20 text-xs font-medium text-accent"
    >
      {{ generalSuccess }}
    </div>

    <DButton
      type="submit"
      variant="primary"
      size="lg"
      :loading="loading"
      :disabled="!isFormValid"
      full-width
    >
      {{ loading ? t.common.processing : t.auth.registerButton }}
    </DButton>

    <p class="text-center text-xs text-muted pt-1">
      {{ t.auth.haveAccount }}
      <NuxtLink
        to="/login"
        class="text-accent hover:underline font-bold ml-1 focus-ring rounded"
      >
        {{ t.auth.loginHere }}
      </NuxtLink>
    </p>
  </form>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import DTextInput from '~modules/transactions/ui/atoms/DTextInput.vue'
import DPasswordInput from '~modules/auth/ui/molecules/DPasswordInput.vue'
import DButton from '~modules/transactions/ui/atoms/DButton.vue'
import type { RegisterInput } from '~modules/auth/domain/entities/User'
import { useLocale } from '~shared/composables/useLocale'

const emit = defineEmits<{
  submit: [data: RegisterInput]
}>()

const { t } = useLocale()

const form = ref({ email: '', password: '', confirmPassword: '' })
const errors = ref({ email: '', password: '', confirmPassword: '' })
const generalError = ref('')
const generalSuccess = ref('')
const loading = ref(false)

const isFormValid = computed(() =>
  form.value.email.trim() !== '' &&
  form.value.password !== '' &&
  form.value.confirmPassword !== '' &&
  form.value.password === form.value.confirmPassword &&
  !errors.value.email &&
  !errors.value.password &&
  !errors.value.confirmPassword
)

const passwordStrength = computed(() => {
  const p = form.value.password
  if (!p) return 0
  let s = 0
  if (p.length >= 8) s++
  if (/[a-z]/.test(p)) s++
  if (/[A-Z]/.test(p)) s++
  if (/[0-9]/.test(p)) s++
  return s
})

const strengthPercentage = computed(() => (passwordStrength.value / 4) * 100)

const strengthBarColor = computed(() => {
  if (passwordStrength.value <= 1) return 'bg-expense'
  if (passwordStrength.value <= 3) return 'bg-warning'
  return 'bg-accent'
})

const strengthTextColor = computed(() => {
  if (passwordStrength.value <= 1) return 'text-expense'
  if (passwordStrength.value <= 3) return 'text-warning'
  return 'text-accent'
})

const strengthText = computed(() => {
  if (passwordStrength.value <= 1) return t.value.auth.weak
  if (passwordStrength.value === 2) return t.value.auth.fair
  if (passwordStrength.value === 3) return t.value.auth.strong
  return t.value.auth.veryStrong
})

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
  const p = form.value.password
  if (!p) { errors.value.password = t.value.auth.passwordRequired; return false }
  if (p.length < 8) { errors.value.password = t.value.auth.passwordMin; return false }
  if (!/[A-Z]/.test(p)) { errors.value.password = t.value.auth.passwordUpper; return false }
  if (!/[a-z]/.test(p)) { errors.value.password = t.value.auth.passwordLower; return false }
  if (!/[0-9]/.test(p)) { errors.value.password = t.value.auth.passwordNumber; return false }
  return true
}

function validateConfirmPassword() {
  errors.value.confirmPassword = ''
  if (!form.value.confirmPassword) { errors.value.confirmPassword = t.value.auth.confirmRequired; return false }
  if (form.value.password !== form.value.confirmPassword) { errors.value.confirmPassword = t.value.auth.passwordMismatch; return false }
  return true
}

function handleSubmit() {
  generalError.value = ''
  generalSuccess.value = ''
  if (!validateEmail() || !validatePassword() || !validateConfirmPassword()) return
  emit('submit', { email: form.value.email, password: form.value.password })
}

defineExpose({
  setLoading: (value: boolean) => { loading.value = value },
  setError: (error: string) => { generalError.value = error },
  setSuccess: (success: string) => { generalSuccess.value = success },
  reset: () => {
    form.value = { email: '', password: '', confirmPassword: '' }
    errors.value = { email: '', password: '', confirmPassword: '' }
    generalError.value = ''
    generalSuccess.value = ''
    loading.value = false
  }
})
</script>
