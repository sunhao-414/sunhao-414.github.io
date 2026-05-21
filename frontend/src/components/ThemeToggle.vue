<template>
  <button
    type="button"
    class="icon-btn"
    :aria-label="theme === 'dark' ? '切换浅色' : '切换深色'"
    :title="theme === 'dark' ? '浅色模式' : '深色模式'"
    @click="toggleTheme"
  >
    <svg v-if="theme === 'dark'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </svg>
    <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M21 14.5A8.5 8.5 0 1114.5 3a6.5 6.5 0 109 11.5z" />
    </svg>
  </button>
</template>

<script setup>
import { useTheme } from '../composables/useTheme'

const { theme, toggleTheme } = useTheme()
</script>

<style scoped>
svg {
  width: 1.1rem;
  height: 1.1rem;
}
</style>
