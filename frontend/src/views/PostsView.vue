<template>
  <div class="posts-page">
    <h1>全部文章</h1>

    <div class="toolbar">
      <input
        v-model="search"
        type="search"
        placeholder="搜索标题或摘要…"
        class="search-input"
        @input="debouncedLoad"
      />
      <div class="tag-filter">
        <button
          :class="['tag-btn', { active: !activeTag }]"
          @click="setTag('')"
        >
          全部
        </button>
        <button
          v-for="tag in tags"
          :key="tag"
          :class="['tag-btn', { active: activeTag === tag }]"
          @click="setTag(tag)"
        >
          {{ tag }}
        </button>
      </div>
    </div>

    <p v-if="loading" class="status">加载中…</p>
    <p v-else-if="error" class="status error">{{ error }}</p>
    <p v-else-if="!posts.length" class="status">暂无文章</p>

    <div v-else class="post-list">
      <PostCard v-for="post in posts" :key="post.id" :post="post" />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { fetchPosts, fetchTags } from '../api/blog'
import PostCard from '../components/PostCard.vue'

const posts = ref([])
const tags = ref([])
const loading = ref(true)
const error = ref('')
const search = ref('')
const activeTag = ref('')

let debounceTimer

function debouncedLoad() {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(loadPosts, 300)
}

function setTag(tag) {
  activeTag.value = tag
  loadPosts()
}

async function loadPosts() {
  loading.value = true
  error.value = ''
  try {
    posts.value = await fetchPosts({
      tag: activeTag.value || undefined,
      q: search.value.trim() || undefined,
    })
  } catch (e) {
    error.value = e.message
    posts.value = []
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  try {
    tags.value = await fetchTags()
  } catch {
    /* 标签加载失败不影响列表 */
  }
  await loadPosts()
})
</script>

<style scoped>
.posts-page h1 {
  font-family: 'Noto Serif SC', serif;
  font-size: 1.85rem;
  margin-bottom: 2rem;
  letter-spacing: -0.02em;
}

.toolbar {
  margin-bottom: 2.5rem;
}

.search-input {
  width: 100%;
  max-width: 400px;
  padding: 0.75rem 1.15rem;
  margin-bottom: 1.25rem;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 8px;
  color: var(--text);
  font-size: 0.9375rem;
}

.search-input:focus {
  outline: none;
  border-color: var(--accent);
}

.tag-filter {
  display: flex;
  flex-wrap: wrap;
  gap: 0.65rem;
}

.tag-btn {
  padding: 0.45rem 1rem;
  font-size: 0.8125rem;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 999px;
  color: var(--text-muted);
  cursor: pointer;
  transition: all 0.2s;
}

.tag-btn:hover,
.tag-btn.active {
  border-color: var(--accent);
  color: var(--accent);
  background: var(--accent-bg);
}

.post-list {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.status {
  color: var(--text-muted);
}

.status.error {
  color: #f87171;
}
</style>
