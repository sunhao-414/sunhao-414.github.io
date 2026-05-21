import fs from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DATA_FILE = path.join(__dirname, '../data/posts.json')
const STATS_FILE = path.join(__dirname, '../data/stats.json')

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

export async function listPosts({ tag, q } = {}) {
  let posts = await readPosts()
  if (tag) posts = posts.filter((p) => p.tags?.includes(tag))
  if (q) {
    const keyword = String(q).toLowerCase()
    posts = posts.filter(
      (p) =>
        p.title.toLowerCase().includes(keyword) ||
        p.summary.toLowerCase().includes(keyword)
    )
  }
  posts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  return posts.map(({ id, title, summary, tags, author, createdAt, updatedAt }) => ({
    id,
    title,
    summary,
    tags,
    author,
    createdAt,
    updatedAt,
  }))
}

export async function getPostById(id) {
  const posts = await readPosts()
  return posts.find((p) => p.id === id) ?? null
}

export async function getSearchIndex() {
  const posts = await readPosts()
  return posts.map(({ id, title, summary, content, tags }) => ({
    id,
    title,
    summary,
    content,
    tags,
  }))
}

export async function listTags() {
  const posts = await readPosts()
  const tagSet = new Set()
  posts.forEach((p) => p.tags?.forEach((t) => tagSet.add(t)))
  return [...tagSet].sort()
}

export async function createPost(body) {
  const { title, summary, content, tags = [], author = '博主' } = body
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
  return post
}

export async function listByPostId() {
  return []
}

export async function createComment() {
  throw new Error('JSON 模式不支持评论，请配置 MySQL')
}

export async function getStats() {
  return readStats()
}

export async function recordView({ postId }) {
  const stats = await readStats()
  stats.siteViews = (stats.siteViews || 0) + 1
  if (postId) {
    stats.postViews = stats.postViews || {}
    stats.postViews[postId] = (stats.postViews[postId] || 0) + 1
  }
  await writeStats(stats)
  return stats
}
