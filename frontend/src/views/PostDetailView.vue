<template>
  <article v-if="post" class="detail">
    <RouterLink to="/posts" class="back">← 返回列表</RouterLink>
    <header class="detail-header">
      <h1>{{ post.title }}</h1>
      <div class="meta">
        <span>{{ post.author }}</span>
        <time :datetime="post.createdAt">{{ formatDate(post.createdAt) }}</time>
        <span v-if="viewCount != null" class="views">{{ viewCount }} 阅读</span>
      </div>
      <div v-if="post.tags?.length" class="tags">
        <span v-for="tag in post.tags" :key="tag" class="tag">{{ tag }}</span>
      </div>
    </header>
    <div class="content prose" v-html="htmlContent" />
    <PostComments :post-id="post.id" />
    <GiscusComments v-if="giscusOn" :post-id="post.id" />
  </article>

  <p v-else-if="loading" class="status">加载中…</p>
  <p v-else-if="error" class="status error">{{ error }}</p>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { marked } from 'marked'
import { fetchPost, recordView } from '../api/blog'
import PostComments from '../components/PostComments.vue'
import GiscusComments from '../components/GiscusComments.vue'
import { siteConfig } from '../config/site'

const giscusOn = siteConfig.giscus.enabled &&
  siteConfig.giscus.repoId &&
  siteConfig.giscus.categoryId &&
  !siteConfig.giscus.repo.includes('你的')

const route = useRoute()
const post = ref(null)
const loading = ref(true)
const error = ref('')
const viewCount = ref(null)

const htmlContent = computed(() => {
  if (!post.value?.content) return ''
  return marked.parse(post.value.content, { async: false })
})

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

async function loadPost(id) {
  loading.value = true
  error.value = ''
  post.value = null
  viewCount.value = null
  try {
    post.value = await fetchPost(id)
    const stats = await recordView({ path: `/posts/${id}`, postId: id })
    if (stats?.postViews?.[id] != null) {
      viewCount.value = stats.postViews[id]
    }
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

watch(
  () => route.params.id,
  (id) => id && loadPost(id),
  { immediate: true }
)
</script>

<style scoped>
.back {
  display: inline-block;
  margin-bottom: 2rem;
  color: var(--text-muted);
  text-decoration: none;
  font-size: 0.9375rem;
}

.back:hover {
  color: var(--accent);
}

.detail-header h1 {
  font-family: 'Noto Serif SC', serif;
  font-size: clamp(1.65rem, 4vw, 2.15rem);
  margin: 0 0 1.25rem;
  line-height: 1.4;
  letter-spacing: -0.02em;
}

.meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.85rem 1.25rem;
  font-size: 0.875rem;
  color: var(--text-dim);
  margin-bottom: 1.25rem;
}

.views {
  color: var(--accent);
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.65rem;
  margin-bottom: 2.5rem;
}

.tag {
  font-size: 0.75rem;
  padding: 0.3rem 0.8rem;
  background: var(--accent-bg);
  color: var(--accent);
  border-radius: 999px;
  border: 1px solid transparent;
}

.content {
  margin-bottom: 0.5rem;
}
</style>
