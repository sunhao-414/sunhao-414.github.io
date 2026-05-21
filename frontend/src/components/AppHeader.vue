<template>
  <header class="header">
    <div class="header-inner">
      <RouterLink to="/" class="logo">
        <span class="logo-mark" />
        {{ siteConfig.title }}
      </RouterLink>
      <nav class="nav">
        <RouterLink to="/" class="nav-link">首页</RouterLink>
        <RouterLink to="/posts" class="nav-link">文章</RouterLink>
        <RouterLink v-if="!isStatic" to="/write" class="nav-link">写文章</RouterLink>
        <button type="button" class="search-trigger" title="搜索 (Ctrl+K)" @click="searchOpen = true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20L16 16" />
          </svg>
          <span class="search-label">搜索</span>
          <kbd>Ctrl K</kbd>
        </button>
        <ThemeToggle />
      </nav>
    </div>
    <SearchModal v-model:open="searchOpen" />
  </header>
</template>

<script setup>
import { ref } from 'vue'
import { siteConfig } from '../config/site'
import ThemeToggle from './ThemeToggle.vue'
import SearchModal from './SearchModal.vue'

const searchOpen = ref(false)
const isStatic = import.meta.env.VITE_STATIC_MODE === 'true'
</script>

<style scoped>
.header {
  position: sticky;
  top: 0;
  z-index: 100;
  background: var(--header-bg);
  backdrop-filter: blur(16px);
  border-bottom: 1px solid var(--border);
}

.header-inner {
  max-width: var(--content-max);
  margin: 0 auto;
  padding: 1.1rem var(--page-x);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.logo {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  font-family: 'Noto Serif SC', serif;
  font-weight: 700;
  font-size: 1.1rem;
  color: var(--text);
  text-decoration: none;
}

.logo-mark {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--accent), var(--accent-2));
  box-shadow: 0 0 12px var(--accent);
}

.logo:hover {
  color: var(--accent);
}

.nav {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.nav-link {
  color: var(--text-muted);
  text-decoration: none;
  font-size: 0.9rem;
  padding: 0.45rem 0.65rem;
  transition: color 0.2s;
}

.nav-link:hover,
.nav-link.router-link-active {
  color: var(--accent);
}

.search-trigger {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0.85rem;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--surface);
  color: var(--text-muted);
  cursor: pointer;
  font-size: 0.8125rem;
  transition: border-color 0.2s, color 0.2s;
}

.search-trigger:hover {
  border-color: var(--accent);
  color: var(--accent);
}

.search-trigger svg {
  width: 0.95rem;
  height: 0.95rem;
}

.search-label {
  display: none;
}

@media (min-width: 640px) {
  .search-label {
    display: inline;
  }
}

.search-trigger kbd {
  display: none;
  font-size: 0.65rem;
  padding: 0.1rem 0.35rem;
  border-radius: 4px;
  border: 1px solid var(--border);
  font-family: inherit;
}

@media (min-width: 768px) {
  .search-trigger kbd {
    display: inline;
  }
}
</style>
