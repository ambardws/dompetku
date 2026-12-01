import { computed } from 'vue'
import { RegisterUseCase } from '~modules/auth/application/use-cases/RegisterUseCase'
import { LoginUseCase } from '~modules/auth/application/use-cases/LoginUseCase'
import type { AuthSession, RegisterInput, LoginInput } from '~modules/auth/domain/entities/User'
import { useRepositories } from '~shared/composables/useRepositories'

export const PUBLIC_ROUTES = ['/login', '/register'] as const

export function isPublicRoute(path: string): boolean {
  return (PUBLIC_ROUTES as readonly string[]).includes(path)
}

// Client-only single-flight promise and auth-listener guard
let inflightInit: Promise<void> | null = null
let authListenerAttached = false

/**
 * Auth State Management Composable
 * Single-flight session initialization, reactive Nuxt useState sharing,
 * and client auth-state listener synchronization.
 */
export function useAuth() {
  const { auth: repository } = useRepositories()
  const session = useState<AuthSession | null>('auth-session', () => null)
  const initialized = useState<boolean>('auth-initialized', () => false)
  const loading = useState<boolean>('auth-loading', () => false)
  const error = useState<string | null>('auth-error', () => null)

  const registerUseCase = new RegisterUseCase(repository)
  const loginUseCase = new LoginUseCase(repository)

  const isAuthenticated = computed(() => session.value !== null)
  const user = computed(() => session.value?.user ?? null)

  function attachAuthListener() {
    if (!import.meta.client || authListenerAttached) return
    authListenerAttached = true
    try {
      const supabase = useSupabaseClient()
      supabase.auth.onAuthStateChange((_event, sbSession) => {
        if (sbSession?.user) {
          session.value = {
            user: {
              id: sbSession.user.id,
              email: sbSession.user.email || '',
              createdAt: new Date(sbSession.user.created_at)
            },
            accessToken: sbSession.access_token,
            refreshToken: sbSession.refresh_token,
            expiresAt: sbSession.expires_at ? new Date(sbSession.expires_at * 1000) : new Date()
          }
        } else {
          session.value = null
        }
        initialized.value = true
      })
    } catch {
      // Ignore outside Nuxt runtime
    }
  }

  /**
   * Single-flight session initialization: deduplicates concurrent calls from
   * app.vue and global route middleware.
   */
  async function init(force = false) {
    attachAuthListener()
    if (!force && initialized.value) return
    if (inflightInit) return inflightInit

    inflightInit = (async () => {
      try {
        loading.value = true
        session.value = await repository.getSession()
      } catch (e) {
        error.value = e instanceof Error ? e.message : 'Failed to initialize auth'
      } finally {
        initialized.value = true
        loading.value = false
        inflightInit = null
      }
    })()

    return inflightInit
  }

  async function register(input: RegisterInput) {
    try {
      loading.value = true
      error.value = null

      const result = await registerUseCase.execute(input)

      if (result.success) {
        if (result.session) {
          session.value = result.session
          initialized.value = true
          return { success: true }
        }
        return {
          success: true,
          emailConfirmationRequired: true,
          message: 'Registration successful! Please check your email to confirm your account.'
        }
      }

      error.value = result.error || 'Registration failed'
      return { success: false, error: error.value }
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Registration failed'
      return { success: false, error: error.value }
    } finally {
      loading.value = false
    }
  }

  async function login(input: LoginInput) {
    try {
      loading.value = true
      error.value = null

      const result = await loginUseCase.execute(input)

      if (result.success && result.session) {
        session.value = result.session
        initialized.value = true
        return { success: true }
      }

      error.value = result.error || 'Login failed'
      return { success: false, error: error.value }
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Login failed'
      return { success: false, error: error.value }
    } finally {
      loading.value = false
    }
  }

  async function logout() {
    try {
      loading.value = true
      error.value = null

      await repository.logout()
      session.value = null
      initialized.value = true

      return { success: true }
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Logout failed'
      return { success: false, error: error.value }
    } finally {
      loading.value = false
    }
  }

  async function refreshSession() {
    try {
      session.value = await repository.getSession()
      initialized.value = true
    } catch {
      session.value = null
    }
  }

  return {
    session,
    initialized,
    loading,
    error,
    isAuthenticated,
    user,
    init,
    register,
    login,
    logout,
    refreshSession
  }
}
