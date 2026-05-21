<template>
  <div class="write-page">
    <h1>写文章</h1>
    <p v-if="STATIC" class="banner error">
      当前为静态模式，无法发布文章。请使用 <code>npm run dev:hot</code> 并配置 MySQL 后端。
    </p>

    <form v-else class="write-form" @submit.prevent="submit">
      <label>
        管理密钥
        <input
          v-model="adminKey"
          type="password"
          placeholder="与后端 ADMIN_SECRET 一致（未设置可留空）"
          autocomplete="off"
        />
      </label>
      <label>
        标题
        <input v-model="title" type="text" required maxlength="255" />
      </label>
      <label>
        摘要
        <textarea v-model="summary" rows="2" required maxlength="500" />
      </label>
      <label>
        正文（Markdown）
        <textarea v-model="content" rows="14" required />
      </label>
      <label>
        标签（逗号分隔）
        <input v-model="tagsInput" type="text" placeholder="Vue, 前端" />
      </label>
      <label>
        作者
        <input v-model="author" type="text" maxlength="100" />
      </label>

      <div class="actions">
        <button type="submit" class="btn btn-primary" :disabled="submitting">
          {{ submitting ? '发布中…' : '发布文章' }}
        </button>
        <RouterLink to="/posts" class="btn btn-ghost">取消</RouterLink>
      </div>
      <p v-if="error" class="form-error">{{ error }}</p>
      <p v-if="success" class="form-success">
        发布成功！
        <RouterLink :to="`/posts/${successId}`">查看文章</RouterLink>
      </p>
    </form>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { siteConfig } from '../config/site'
import { createPost } from '../api/blog'

const STATIC = import.meta.env.VITE_STATIC_MODE === 'true'
const router = useRouter()

const adminKey = ref(localStorage.getItem('blog-admin-key') || '')
const title = ref('')
const summary = ref('')
const content = ref('')
const tagsInput = ref('')
const author = ref(siteConfig.author)
const submitting = ref(false)
const error = ref('')
const success = ref(false)
const successId = ref('')

async function submit() {
  if (STATIC) return
  error.value = ''
  success.value = false
  submitting.value = true

  if (adminKey.value) {
    localStorage.setItem('blog-admin-key', adminKey.value)
  }

  try {
    const post = await createPost(
      {
        title: title.value.trim(),
        summary: summary.value.trim(),
        content: content.value.trim(),
        tags: tagsInput.value,
        author: author.value.trim() || siteConfig.author,
      },
      adminKey.value || undefined
    )
    success.value = true
    successId.value = post.id
    setTimeout(() => router.push(`/posts/${post.id}`), 1200)
  } catch (e) {
    error.value = e.message
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.write-page h1 {
  font-family: 'Noto Serif SC', serif;
  font-size: 1.85rem;
  margin-bottom: 2rem;
}

.banner {
  padding: 1rem 1.25rem;
  border-radius: 10px;
  background: var(--accent-bg);
  border: 1px solid var(--border);
  font-size: 0.9375rem;
  line-height: 1.6;
}

.banner.error {
  color: #e85d5d;
}

.write-form {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.write-form label {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--text-muted);
}

.write-form input,
.write-form textarea {
  font-weight: 400;
  padding: 0.75rem 1rem;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--surface);
  color: var(--text);
  font-family: inherit;
  font-size: 0.9375rem;
}

.write-form input:focus,
.write-form textarea:focus {
  outline: none;
  border-color: var(--accent);
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-top: 0.5rem;
}

.form-error {
  color: #e85d5d;
  margin: 0;
}

.form-success {
  color: var(--accent);
  margin: 0;
}

.form-success a {
  color: inherit;
}
</style>
