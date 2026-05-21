<template>
  <Teleport to="body">
    <div v-if="open" class="search-overlay" @click.self="close">
      <div class="search-panel" role="dialog" aria-label="搜索">
        <div class="search-bar">
          <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20L16 16" />
          </svg>
          <input
            ref="inputRef"
            v-model="query"
            type="search"
            placeholder="搜索文章标题、摘要、正文…"
            autocomplete="off"
            @keydown.esc="close"
            @keydown.down.prevent="move(1)"
            @keydown.up.prevent="move(-1)"
            @keydown.enter.prevent="goActive"
          />
          <kbd class="kbd">Esc</kbd>
        </div>

        <p v-if="loading" class="search-msg">正在建立搜索索引…</p>
        <p v-else-if="!query.trim()" class="search-msg">输入关键词，或按 Ctrl+K 打开</p>
        <p v-else-if="!results.length" class="search-msg">未找到相关文章</p>

        <ul v-else class="search-results">
          <li
            v-for="(item, i) in results"
            :key="item.id"
            :class="['search-item', { active: i === activeIndex }]"
            @mouseenter="activeIndex = i"
            @click="go(item)"
          >
            <span class="search-item-title">{{ item.title }}</span>
            <span v-if="item.snippet" class="search-item-snippet" v-html="item.snippet" />
            <span v-if="item.tags?.length" class="search-item-tags">
              {{ item.tags.join(' · ') }}
            </span>
          </li>
        </ul>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import Fuse from 'fuse.js'
import { fetchSearchIndex } from '../api/blog'

const open = defineModel('open', { type: Boolean, default: false })

const router = useRouter()
const query = ref('')
const results = ref([])
const loading = ref(false)
const activeIndex = ref(0)
const inputRef = ref(null)

let fuse = null
let index = []

async function ensureIndex() {
  if (index.length) return
  loading.value = true
  try {
    index = await fetchSearchIndex()
    fuse = new Fuse(index, {
      keys: [
        { name: 'title', weight: 0.45 },
        { name: 'summary', weight: 0.3 },
        { name: 'content', weight: 0.2 },
        { name: 'tags', weight: 0.05 },
      ],
      threshold: 0.38,
      includeMatches: true,
    })
  } finally {
    loading.value = false
  }
}

function highlight(text, indices) {
  if (!indices?.length) return text
  let out = ''
  let last = 0
  for (const [start, end] of indices) {
    out += text.slice(last, start)
    out += `<mark>${text.slice(start, end + 1)}</mark>`
    last = end + 1
  }
  out += text.slice(last)
  return out
}

function runSearch() {
  const q = query.value.trim()
  if (!q || !fuse) {
    results.value = []
    return
  }
  results.value = fuse.search(q, { limit: 12 }).map(({ item, matches }) => {
    const titleMatch = matches?.find((m) => m.key === 'title')
    const summaryMatch = matches?.find((m) => m.key === 'summary')
    const contentMatch = matches?.find((m) => m.key === 'content')
    const match = titleMatch || summaryMatch || contentMatch
    const snippet = match
      ? highlight(
          match.key === 'content' ? item.summary : item[match.key],
          match.indices?.slice(0, 3)
        )
      : item.summary
    return { ...item, snippet }
  })
  activeIndex.value = 0
}

function move(dir) {
  if (!results.value.length) return
  activeIndex.value =
    (activeIndex.value + dir + results.value.length) % results.value.length
}

function go(item) {
  close()
  router.push(`/posts/${item.id}`)
}

function goActive() {
  if (results.value[activeIndex.value]) go(results.value[activeIndex.value])
}

function close() {
  open.value = false
  query.value = ''
  results.value = []
}

watch(open, async (v) => {
  if (v) {
    await ensureIndex()
    await nextTick()
    inputRef.value?.focus()
  }
})

watch(query, runSearch)

function onGlobalKey(e) {
  if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
    e.preventDefault()
    open.value = !open.value
  }
}

onMounted(() => window.addEventListener('keydown', onGlobalKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onGlobalKey))
</script>

<style scoped>
.search-overlay {
  position: fixed;
  inset: 0;
  z-index: 200;
  background: rgba(0, 0, 0, 0.55);
  backdrop-filter: blur(6px);
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: 12vh 1rem 2rem;
}

.search-panel {
  width: 100%;
  max-width: 560px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 16px;
  box-shadow: var(--shadow);
  overflow: hidden;
}

.search-bar {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem 1.15rem;
  border-bottom: 1px solid var(--border);
}

.search-icon {
  width: 1.25rem;
  height: 1.25rem;
  color: var(--text-dim);
  flex-shrink: 0;
}

.search-bar input {
  flex: 1;
  border: none;
  background: transparent;
  font-size: 1rem;
  color: var(--text);
  outline: none;
}

.kbd {
  font-size: 0.7rem;
  padding: 0.2rem 0.45rem;
  border-radius: 6px;
  border: 1px solid var(--border);
  color: var(--text-dim);
  font-family: inherit;
}

.search-msg {
  padding: 1.5rem;
  text-align: center;
  color: var(--text-dim);
  font-size: 0.9rem;
  margin: 0;
}

.search-results {
  list-style: none;
  margin: 0;
  padding: 0.5rem;
  max-height: 50vh;
  overflow-y: auto;
}

.search-item {
  padding: 0.85rem 1rem;
  border-radius: 10px;
  cursor: pointer;
  transition: background 0.15s;
}

.search-item:hover,
.search-item.active {
  background: var(--accent-bg);
}

.search-item-title {
  display: block;
  font-weight: 600;
  color: var(--text);
  margin-bottom: 0.25rem;
}

.search-item-snippet {
  display: block;
  font-size: 0.8125rem;
  color: var(--text-muted);
  line-height: 1.5;
}

.search-item-snippet :deep(mark) {
  background: var(--accent-bg);
  color: var(--accent);
  border-radius: 2px;
  padding: 0 2px;
}

.search-item-tags {
  display: block;
  font-size: 0.75rem;
  color: var(--text-dim);
  margin-top: 0.35rem;
}
</style>
