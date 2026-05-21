<template>
  <section v-if="enabled" class="giscus-wrap">
    <h2 class="section-title">评论</h2>
    <div ref="container" class="giscus-container" />
    <p v-if="!ready && !error" class="giscus-hint">加载评论区…</p>
    <p v-if="error" class="giscus-hint error">{{ error }}</p>
  </section>
</template>

<script setup>
import { ref, watch, onMounted, onBeforeUnmount, computed } from 'vue'
import { siteConfig } from '../config/site'
import { useTheme } from '../composables/useTheme'

const props = defineProps({
  postId: { type: String, default: '' },
})

const { theme } = useTheme()
const container = ref(null)
const ready = ref(false)
const error = ref('')

const giscus = computed(() => siteConfig.giscus)
const enabled = computed(
  () =>
    giscus.value.enabled &&
    giscus.value.repoId &&
    giscus.value.categoryId &&
    !giscus.value.repo.includes('你的')
)

let scriptEl = null

function giscusTheme() {
  return theme.value === 'dark' ? 'dark' : 'light'
}

function loadGiscus() {
  if (!enabled.value || !container.value) return

  ready.value = false
  error.value = ''
  container.value.innerHTML = ''

  if (scriptEl) {
    scriptEl.remove()
    scriptEl = null
  }

  const s = document.createElement('script')
  s.src = 'https://giscus.app/client.js'
  s.setAttribute('data-repo', giscus.value.repo)
  s.setAttribute('data-repo-id', giscus.value.repoId)
  s.setAttribute('data-category', giscus.value.category)
  s.setAttribute('data-category-id', giscus.value.categoryId)
  s.setAttribute('data-mapping', giscus.value.mapping)
  s.setAttribute('data-strict', giscus.value.strict)
  s.setAttribute('data-reactions-enabled', giscus.value.reactionsEnabled)
  s.setAttribute('data-emit-metadata', giscus.value.emitMetadata)
  s.setAttribute('data-input-position', giscus.value.inputPosition)
  s.setAttribute('data-theme', giscusTheme())
  s.setAttribute('data-lang', giscus.value.lang)
  s.setAttribute('data-loading', 'lazy')
  s.crossOrigin = 'anonymous'
  s.async = true

  if (siteConfig.domain) {
    s.setAttribute('data-mapping', 'url')
    s.setAttribute(
      'data-term',
      `${siteConfig.domain}/posts/${props.postId || window.location.pathname}`
    )
  }

  s.onload = () => {
    ready.value = true
  }
  s.onerror = () => {
    error.value = 'Giscus 加载失败，请检查 site.js 中的 repoId / categoryId'
  }

  container.value.appendChild(s)
  scriptEl = s
}

function sendTheme() {
  const iframe = document.querySelector('iframe.giscus-frame')
  if (!iframe?.contentWindow) return
  iframe.contentWindow.postMessage(
    { giscus: { setConfig: { theme: giscusTheme() } } },
    'https://giscus.app'
  )
}

watch(theme, () => {
  if (ready.value) sendTheme()
  else loadGiscus()
})

watch(() => props.postId, loadGiscus)

onMounted(() => {
  if (enabled.value) loadGiscus()
})

onBeforeUnmount(() => {
  scriptEl?.remove()
})
</script>

<style scoped>
.giscus-wrap {
  margin-top: 3.5rem;
  padding-top: 2.5rem;
  border-top: 1px solid var(--border);
}

.giscus-container {
  min-height: 120px;
}

.giscus-hint {
  font-size: 0.875rem;
  color: var(--text-dim);
  margin-top: 0.75rem;
}

.giscus-hint.error {
  color: #e85d5d;
}
</style>
