import { ref, watch } from 'vue'

const THEME_KEY = 'blog-theme'
const theme = ref('dark')

function applyTheme(value) {
  document.documentElement.setAttribute('data-theme', value)
  localStorage.setItem(THEME_KEY, value)
}

export function useTheme() {
  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY)
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    theme.value = saved || (prefersDark ? 'dark' : 'light')
    applyTheme(theme.value)
  }

  function toggleTheme() {
    theme.value = theme.value === 'dark' ? 'light' : 'dark'
    applyTheme(theme.value)
  }

  watch(theme, applyTheme)

  return { theme, initTheme, toggleTheme }
}
