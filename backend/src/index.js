import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { posts, comments, stats, storageMode } from './store.js'
import { requireAdmin } from './middleware.js'
import { fetchWeather } from './weather.js'

const PORT = process.env.PORT || 3001

const app = express()
app.use(cors())
app.use(express.json())

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    message: 'blog api is running',
    storage: storageMode,
  })
})

app.get('/api/posts', async (req, res) => {
  try {
    const list = await posts.listPosts({
      tag: req.query.tag,
      q: req.query.q,
    })
    res.json(list)
  } catch (err) {
    res.status(500).json({ error: '读取文章失败', detail: err.message })
  }
})

app.get('/api/posts/:id', async (req, res) => {
  try {
    const post = await posts.getPostById(req.params.id)
    if (!post) return res.status(404).json({ error: '文章不存在' })
    res.json(post)
  } catch (err) {
    res.status(500).json({ error: '读取文章失败', detail: err.message })
  }
})

app.post('/api/posts', requireAdmin, async (req, res) => {
  try {
    const { title, summary, content, tags = [], author } = req.body
    if (!title || !summary || !content) {
      return res.status(400).json({ error: '缺少 title、summary 或 content' })
    }
    const post = await posts.createPost({
      title,
      summary,
      content,
      tags: Array.isArray(tags)
        ? tags
        : String(tags)
            .split(/[,，]/)
            .map((t) => t.trim())
            .filter(Boolean),
      author: author || '博主',
    })
    res.status(201).json(post)
  } catch (err) {
    res.status(500).json({ error: '创建文章失败', detail: err.message })
  }
})

app.get('/api/posts/:id/comments', async (req, res) => {
  try {
    const post = await posts.getPostById(req.params.id)
    if (!post) return res.status(404).json({ error: '文章不存在' })
    const list = await comments.listByPostId(req.params.id)
    res.json(list)
  } catch (err) {
    res.status(500).json({ error: '读取评论失败', detail: err.message })
  }
})

app.post('/api/posts/:id/comments', async (req, res) => {
  try {
    const post = await posts.getPostById(req.params.id)
    if (!post) return res.status(404).json({ error: '文章不存在' })

    const { author, content } = req.body
    if (!author?.trim() || !content?.trim()) {
      return res.status(400).json({ error: '请填写昵称与评论内容' })
    }
    const comment = await comments.createComment({
      postId: req.params.id,
      author: author.trim(),
      content: content.trim(),
    })
    res.status(201).json(comment)
  } catch (err) {
    res.status(500).json({ error: '发表评论失败', detail: err.message })
  }
})

app.get('/api/search-index', async (_req, res) => {
  try {
    res.json(await posts.getSearchIndex())
  } catch (err) {
    res.status(500).json({ error: '搜索索引失败', detail: err.message })
  }
})

app.get('/api/tags', async (_req, res) => {
  try {
    res.json(await posts.listTags())
  } catch (err) {
    res.status(500).json({ error: '读取标签失败', detail: err.message })
  }
})

app.get('/api/stats', async (_req, res) => {
  try {
    res.json(await stats.getStats())
  } catch (err) {
    res.status(500).json({ error: '读取统计失败', detail: err.message })
  }
})

app.post('/api/stats/view', async (req, res) => {
  try {
    const { postId } = req.body || {}
    const result = await stats.recordView({ postId })
    res.json(result)
  } catch (err) {
    res.status(500).json({ error: '记录访问失败', detail: err.message })
  }
})

app.get('/api/weather', async (req, res) => {
  try {
    const city = String(req.query.city || process.env.WEATHER_CITY || '北京').trim()
    const data = await fetchWeather(city)
    res.json(data)
  } catch (err) {
    res.status(500).json({ error: '获取天气失败', detail: err.message })
  }
})

const server = app.listen(PORT, () => {
  console.log(`Blog API: http://localhost:${PORT} [${storageMode}]`)
})

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`\n端口 ${PORT} 已被占用。请先关闭旧进程，或在项目根目录执行：`)
    console.error('  npm run predev\n')
    process.exit(1)
  }
  throw err
})
