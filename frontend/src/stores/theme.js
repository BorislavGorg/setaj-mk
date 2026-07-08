// Темен / Светол режим — се зачувува во localStorage
import { reactive } from 'vue'

const STORAGE_KEY = 'setaj_theme'

function loadInitial() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'dark' || saved === 'light') return saved
    // Прв пат: проверка на системскиот dark mode
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark'
    }
  } catch {}
  return 'light'
}

export const themeState = reactive({
  theme: loadInitial()
})

function apply(theme) {
  document.documentElement.setAttribute('data-theme', theme)
  try { localStorage.setItem(STORAGE_KEY, theme) } catch {}
}

// Примени иницијално
apply(themeState.theme)

export const theme = {
  state: themeState,

  toggle() {
    themeState.theme = themeState.theme === 'dark' ? 'light' : 'dark'
    apply(themeState.theme)
  },

  set(value) {
    if (value !== 'dark' && value !== 'light') return
    themeState.theme = value
    apply(value)
  },

  isDark() {
    return themeState.theme === 'dark'
  }
}
