import { useAuth, isPublicRoute } from '~shared/composables/useAuth'

export default defineNuxtRouteMiddleware(async (to) => {
  // Auth session lives in client storage/cookies; app.vue handles initial hydration gate
  if (import.meta.server) return

  const { user, init } = useAuth()
  await init()

  if (isPublicRoute(to.path)) {
    if (user.value) {
      return navigateTo('/', { replace: true })
    }
    return
  }

  if (!user.value) {
    return navigateTo('/login', { replace: true })
  }
})
