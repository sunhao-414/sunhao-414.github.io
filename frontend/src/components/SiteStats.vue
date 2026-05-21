<template>
  <div v-if="showAny" class="site-stats">
    <template v-if="busuanziOn">
      <span>
        <span id="busuanzi_site_uv" class="busuanzi-num">—</span> 访客
      </span>
      <span class="sep">·</span>
      <span>
        <span id="busuanzi_site_pv" class="busuanzi-num">—</span> 总浏览
      </span>
    </template>
    <template v-if="apiOn && apiStats">
      <span v-if="busuanziOn" class="sep">·</span>
      <span>{{ apiStats.siteViews }} 次访问（本站统计）</span>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { siteConfig } from '../config/site'
import { fetchStats } from '../api/blog'

const apiStats = ref(null)

const busuanziOn = computed(() => siteConfig.busuanzi.enabled)
const apiOn = computed(() => siteConfig.apiStats.enabled)
const showAny = computed(() => busuanziOn.value || (apiOn.value && apiStats.value))

onMounted(async () => {
  if (busuanziOn.value && !document.getElementById('busuanzi-script')) {
    const s = document.createElement('script')
    s.id = 'busuanzi-script'
    s.src = 'https://busuanzi.ibruce.info/busuanzi/2.3/busuanzi.pure.mini.js'
    s.async = true
    document.body.appendChild(s)
  }

  if (apiOn.value) {
    try {
      apiStats.value = await fetchStats()
    } catch {
      /* API 不可用时仅显示 Busuanzi */
    }
  }
})
</script>

<style scoped>
.site-stats {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.8125rem;
  color: var(--text-dim);
  margin-top: 0.5rem;
}

.sep {
  opacity: 0.5;
}

.busuanzi-num {
  color: var(--accent);
  font-weight: 600;
}
</style>
