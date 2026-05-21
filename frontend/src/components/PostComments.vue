<template>
  <section class="comments">
    <h2 class="section-title">评论</h2>

    <p v-if="storageHint" class="hint">{{ storageHint }}</p>

    <form v-if="canComment" class="comment-form" @submit.prevent="submit">
      <input
        v-model="author"
        type="text"
        placeholder="昵称"
        maxlength="100"
        required
      />
      <textarea
        v-model="content"
        placeholder="写下你的评论…"
        rows="3"
        maxlength="2000"
        required
      />
      <button type="submit" class="btn btn-primary" :disabled="submitting">
        {{ submitting ? '提交中…' : '发表评论' }}
      </button>
      <p v-if="formError" class="form-error">{{ formError }}</p>
    </form>

    <p v-if="loading" class="status">加载评论…</p>
    <p v-else-if="listError" class="status error">{{ listError }}</p>
    <p v-else-if="!items.length" class="status">暂无评论，来抢沙发吧</p>

    <ul v-else class="comment-list">
      <li v-for="c in items" :key="c.id" class="comment-item">
        <div class="comment-head">
          <strong>{{ c.author }}</strong>
          <time :datetime="c.createdAt">{{ formatDate(c.createdAt) }}</time>
        </div>
        <p class="comment-body">{{ c.content }}</p>
      </li>
    </ul>
  </section>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { fetchComments, createComment } from '../api/blog'

const props = defineProps({
  postId: { type: String, required: true },
})

const STATIC = import.meta.env.VITE_STATIC_MODE === 'true'

const items = ref([])
const loading = ref(true)
const listError = ref('')
const author = ref('')
const content = ref('')
const submitting = ref(false)
const formError = ref('')

const canComment = computed(() => !STATIC)
const storageHint = computed(() =>
  STATIC ? '静态部署模式下评论需连接 MySQL 后端 API。' : ''
)

function formatDate(iso) {
  return new Date(iso).toLocaleString('zh-CN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

async function load() {
  loading.value = true
  listError.value = ''
  try {
    items.value = await fetchComments(props.postId)
  } catch (e) {
    listError.value = e.message
    items.value = []
  } finally {
    loading.value = false
  }
}

async function submit() {
  formError.value = ''
  submitting.value = true
  try {
    const comment = await createComment(props.postId, {
      author: author.value,
      content: content.value,
    })
    items.value.push(comment)
    content.value = ''
  } catch (e) {
    formError.value = e.message
  } finally {
    submitting.value = false
  }
}

onMounted(load)
</script>

<style scoped>
.comments {
  margin-top: 3.5rem;
  padding-top: 2.5rem;
  border-top: 1px solid var(--border);
}

.hint {
  font-size: 0.875rem;
  color: var(--text-dim);
  margin: 0 0 1.25rem;
}

.comment-form {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-bottom: 2rem;
}

.comment-form input,
.comment-form textarea {
  width: 100%;
  padding: 0.75rem 1rem;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--surface);
  color: var(--text);
  font-family: inherit;
  font-size: 0.9375rem;
}

.comment-form input:focus,
.comment-form textarea:focus {
  outline: none;
  border-color: var(--accent);
}

.comment-form textarea {
  resize: vertical;
  min-height: 5rem;
}

.form-error {
  margin: 0;
  font-size: 0.875rem;
  color: #e85d5d;
}

.comment-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.comment-item {
  padding: 1.15rem 1.25rem;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 12px;
}

.comment-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  margin-bottom: 0.5rem;
}

.comment-head strong {
  color: var(--text);
  font-size: 0.9375rem;
}

.comment-head time {
  font-size: 0.75rem;
  color: var(--text-dim);
  white-space: nowrap;
}

.comment-body {
  margin: 0;
  color: var(--text-muted);
  line-height: 1.7;
  white-space: pre-wrap;
  word-break: break-word;
}
</style>
