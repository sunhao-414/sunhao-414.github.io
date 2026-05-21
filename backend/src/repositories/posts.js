import { query } from '../db.js'

function rowToPost(row, includeContent = true) {
  const tags = row.tags
    ? typeof row.tags === 'string'
      ? JSON.parse(row.tags)
      : row.tags
    : []
  const post = {
    id: String(row.id),
    title: row.title,
    summary: row.summary,
    tags,
    author: row.author,
    createdAt: new Date(row.created_at).toISOString(),
    updatedAt: new Date(row.updated_at).toISOString(),
  }
  if (includeContent) post.content = row.content
  return post
}

export async function listPosts({ tag, q } = {}) {
  let sql = 'SELECT * FROM posts'
  const params = []
  const clauses = []

  if (tag) {
    clauses.push('JSON_CONTAINS(tags, ?)')
    params.push(JSON.stringify(tag))
  }
  if (q) {
    clauses.push('(LOWER(title) LIKE ? OR LOWER(summary) LIKE ?)')
    const kw = `%${String(q).toLowerCase()}%`
    params.push(kw, kw)
  }
  if (clauses.length) sql += ` WHERE ${clauses.join(' AND ')}`
  sql += ' ORDER BY created_at DESC'

  const rows = await query(sql, params)
  return rows.map((r) => rowToPost(r, false))
}

export async function getPostById(id) {
  const rows = await query('SELECT * FROM posts WHERE id = ? LIMIT 1', [id])
  if (!rows.length) return null
  return rowToPost(rows[0], true)
}

export async function getSearchIndex() {
  const rows = await query(
    'SELECT id, title, summary, content, tags FROM posts ORDER BY created_at DESC'
  )
  return rows.map((r) => rowToPost(r, true))
}

export async function listTags() {
  const rows = await query('SELECT tags FROM posts')
  const set = new Set()
  for (const row of rows) {
    const tags = row.tags
      ? typeof row.tags === 'string'
        ? JSON.parse(row.tags)
        : row.tags
      : []
    tags.forEach((t) => set.add(t))
  }
  return [...set].sort()
}

export async function createPost({ title, summary, content, tags = [], author = '博主' }) {
  const id = String(Date.now())
  const now = new Date()
  await query(
    `INSERT INTO posts (id, title, summary, content, tags, author, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      title,
      summary,
      content,
      JSON.stringify(tags),
      author,
      now,
      now,
    ]
  )
  return getPostById(id)
}
