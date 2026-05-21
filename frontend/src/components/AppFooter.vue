<template>
  <footer class="footer">
    <p>© {{ year }} {{ siteConfig.title }} · {{ siteConfig.description }}</p>
    <SiteStats />
    <p v-if="siteConfig.github" class="footer-links">
      <a :href="`https://github.com/${siteConfig.github}`" target="_blank" rel="noopener">GitHub</a>
    </p>
  </footer>
</template>

<script setup>
import { siteConfig } from '../config/site'
import SiteStats from './SiteStats.vue'

const year = new Date().getFullYear()
</script>

<style scoped>
.footer {
  text-align: center;
  padding: 2.5rem 1.5rem;
  border-top: 1px solid var(--border);
  color: var(--text-dim);
  font-size: 0.8125rem;
}

.footer p {
  margin: 0;
}

.footer-links {
  margin-top: 0.75rem !important;
}

.footer-links a {
  color: var(--accent);
  text-decoration: none;
}

.footer-links a:hover {
  text-decoration: underline;
}
</style>
