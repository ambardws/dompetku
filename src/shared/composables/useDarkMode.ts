import { ref, onMounted } from 'vue'

// Singleton reactive dark mode state shared across App Shell & all pages
const isDark = ref(false)
let initialized = false

function updateHtmlClass() {
  if (typeof document === 'undefined') return
  if (isDark.value) {
    document.documentElement.classList.add('dark')
  } else {
    document.documentElement.classList.remove('dark')
  }
}

export function useDarkMode() {
  const initDarkMode = () => {
    if (initialized || typeof window === 'undefined') return
    initialized = true

    const stored = window.localStorage.getItem('darkMode')
    if (stored !== null) {
      isDark.value = stored === 'true'
    } else {
      isDark.value = window.matchMedia('(prefers-color-scheme: dark)').matches
    }
    updateHtmlClass()
  }

  const toggle = () => {
    isDark.value = !isDark.value
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('darkMode', isDark.value.toString())
    }
    updateHtmlClass()
  }

  onMounted(() => {
    initDarkMode()
  })

  return {
    isDark,
    toggle
  }
}
