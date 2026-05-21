<template>
  <section class="hero">
    <p class="hero-badge">Personal Blog</p>
    <h1>{{ siteConfig.title }}</h1>
    <p class="hero-desc">{{ siteConfig.description }}</p>
    <WeatherWidget />
    <div class="hero-actions">
      <RouterLink to="/posts" class="btn btn-primary">浏览文章</RouterLink>
    </div>
  </section>

  <section v-if="recentPosts.length" class="recent">
    <h2 class="section-title">最新文章</h2>
    <div class="post-grid">
      <PostCard v-for="post in recentPosts" :key="post.id" :post="post" />
    </div>
  </section>

  <p v-else-if="loading" class="status">加载中…</p>
  <p v-else-if="error" class="status error">{{ error }}</p>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { siteConfig } from '../config/site'
import { fetchPosts } from '../api/blog'
import PostCard from '../components/PostCard.vue'
import WeatherWidget from '../components/WeatherWidget.vue'

const recentPosts = ref([])
const loading = ref(true)
const error = ref('')

onMounted(async () => {
  try {
    const posts = await fetchPosts()
    recentPosts.value = posts.slice(0, 3)
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.hero {
  text-align: center;
  padding: 4rem 0 3rem;
}

.hero-badge {
  display: inline-block;
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--accent);
  margin: 0 0 1.25rem;
  padding: 0.45rem 1rem;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: var(--surface);
}

.hero h1 {
  font-family: 'Noto Serif SC', serif;
  font-size: clamp(2.25rem, 6vw, 3rem);
  font-weight: 700;
  margin: 0 0 1.25rem;
  line-height: 1.25;
  background: var(--hero-gradient);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.hero-desc {
  max-width: 28rem;
  margin: 0 auto 2.5rem;
  color: var(--text-muted);
  line-height: 1.75;
  font-size: 1.05rem;
}

.hero :deep(.weather) {
  display: flex;
  justify-content: center;
}

.hero-actions {
  display: flex;
  gap: 0.75rem;
  justify-content: center;
  flex-wrap: wrap;
}

.recent {
  margin-top: 2rem;
}

.post-grid {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}
</style>
