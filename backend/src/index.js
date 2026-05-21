import express from 'express'
import cors from 'cors'
import fs from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DATA_FILE = path.join(__dirname, '../data/posts.json')
const STATS_FILE = path.join(__dirname, '../data/stats.json')
const PORT = process.env.PORT || 3001

const app = express()
app.use(cors())
app.use(express.json())

async function readPosts() {
  const raw = await fs.readFile(DATA_FILE, 'utf-8')
  return JSON.parse(raw)
}

async function writePosts(posts) {
  await fs.writeFile(DATA_FILE, JSON.stringify(posts, null, 2), 'utf-8')
}

async function readStats() {
  try {
    const raw = await fs.readFile(STATS_FILE, 'utf-8')
    return JSON.parse(raw)
  } catch {
    return { siteViews: 0, postViews: {} }
  }
}

async function writeStats(stats) {
  await fs.writeFile(STATS_FILE, JSON.stringify(stats, null, 2), 'utf-8')
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, message: 'blog api is running' })
})

app.get('/api/posts', async (req, res) => {
  try {
    let posts = await readPosts()
    const { tag, q } = req.query

    if (tag) {
      posts = posts.filter((p) => p.tags?.includes(tag))
    }
    if (q) {
      const keyword = String(q).toLowerCase()
      posts = posts.filter(
        (p) =>
          p.title.toLowerCase().includes(keyword) ||
          p.summary.toLowerCase().includes(keyword)
      )
    }

    posts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    res.json(
      posts.map(({ id, title, summary, tags, author, createdAt, updatedAt }) => ({
        id,
        title,
        summary,
        tags,
        author,
        createdAt,
        updatedAt,
      }))
    )
  } catch (err) {
    res.status(500).json({ error: '读取文章失败', detail: err.message })
  }
})

app.get('/api/posts/:id', async (req, res) => {
  try {
    const posts = await readPosts()
    const post = posts.find((p) => p.id === req.params.id)
    if (!post) {
      return res.status(404).json({ error: '文章不存在' })
    }
    res.json(post)
  } catch (err) {
    res.status(500).json({ error: '读取文章失败', detail: err.message })
  }
})

app.get('/api/search-index', async (_req, res) => {
  try {
    const posts = await readPosts()
    res.json(
      posts.map(({ id, title, summary, content, tags }) => ({
        id,
        title,
        summary,
        content,
        tags,
      }))
    )
  } catch (err) {
    res.status(500).json({ error: '搜索索引失败', detail: err.message })
  }
})

app.get('/api/stats', async (_req, res) => {
  try {
    const stats = await readStats()
    res.json(stats)
  } catch (err) {
    res.status(500).json({ error: '读取统计失败', detail: err.message })
  }
})

app.post('/api/stats/view', async (req, res) => {
  try {
    const { path: pagePath = '/', postId } = req.body || {}
    const stats = await readStats()
    stats.siteViews = (stats.siteViews || 0) + 1
    if (postId) {
      stats.postViews = stats.postViews || {}
      stats.postViews[postId] = (stats.postViews[postId] || 0) + 1
    }
    await writeStats(stats)
    res.json(stats)
  } catch (err) {
    res.status(500).json({ error: '记录访问失败', detail: err.message })
  }
})

app.get('/api/tags', async (_req, res) => {
  try {
    const posts = await readPosts()
    const tagSet = new Set()
    posts.forEach((p) => p.tags?.forEach((t) => tagSet.add(t)))
    res.json([...tagSet].sort())
  } catch (err) {
    res.status(500).json({ error: '读取标签失败', detail: err.message })
  }
})

app.post('/api/posts', async (req, res) => {
  try {
    const { title, summary, content, tags = [], author = '博主' } = req.body
    if (!title || !summary || !content) {
      return res.status(400).json({ error: '缺少 title、summary 或 content' })
    }

    const posts = await readPosts()
    const id = String(Date.now())
    const now = new Date().toISOString()
    const post = {
      id,
      title,
      summary,
      content,
      tags,
      author,
      createdAt: now,
      updatedAt: now,
    }
    posts.unshift(post)
    await writePosts(posts)
    res.status(201).json(post)
  } catch (err) {
    res.status(500).json({ error: '创建文章失败', detail: err.message })
  }
})

const server = app.listen(PORT, () => {
  console.log(`Blog API: http://localhost:${PORT}`)
})

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`\n端口 ${PORT} 已被占用。请先关闭旧进程，或在项目根目录执行：`)
    console.error('  npm run predev\n')
    process.exit(1)
  }
  throw err
})
