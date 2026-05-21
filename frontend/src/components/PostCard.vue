<template>
  <article class="card">
    <RouterLink :to="`/posts/${post.id}`" class="card-link">
      <div class="card-top">
        <h2 class="card-title">{{ post.title }}</h2>
        <time :datetime="post.createdAt">{{ formatDate(post.createdAt) }}</time>
      </div>
      <p class="card-summary">{{ post.summary }}</p>
      <div class="card-bottom">
        <span class="author">{{ post.author }}</span>
        <div v-if="post.tags?.length" class="tags">
          <span v-for="tag in post.tags" :key="tag" class="tag">{{ tag }}</span>
        </div>
      </div>
    </RouterLink>
  </article>
</template>

<script setup>
defineProps({
  post: { type: Object, required: true },
})

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}
</script>

<style scoped>
.card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 14px;
  box-shadow: var(--shadow);
  transition: transform 0.25s, border-color 0.25s, box-shadow 0.25s;
}

.card:hover {
  transform: translateY(-3px);
  border-color: color-mix(in srgb, var(--accent) 40%, var(--border));
  box-shadow: 0 12px 40px color-mix(in srgb, var(--accent) 8%, transparent);
}

.card-link {
  display: block;
  padding: 1.75rem 1.85rem;
  text-decoration: none;
  color: inherit;
}

.card-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1.25rem;
  margin-bottom: 0.85rem;
}

.card-title {
  font-family: 'Noto Serif SC', serif;
  font-size: 1.2rem;
  font-weight: 600;
  margin: 0;
  color: var(--text);
  line-height: 1.35;
}

.card-top time {
  font-size: 0.75rem;
  color: var(--text-dim);
  white-space: nowrap;
  flex-shrink: 0;
}

.card-summary {
  margin: 0 0 1.25rem;
  color: var(--text-muted);
  line-height: 1.7;
  font-size: 0.9375rem;
}

.card-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.author {
  font-size: 0.8125rem;
  color: var(--text-dim);
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.tag {
  font-size: 0.75rem;
  padding: 0.2rem 0.65rem;
  background: var(--accent-bg);
  color: var(--accent);
  border-radius: 999px;
}
</style>
