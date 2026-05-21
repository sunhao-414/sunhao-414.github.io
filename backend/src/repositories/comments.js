import { query } from '../db.js'

function rowToComment(row) {
  return {
    id: String(row.id),
    postId: String(row.post_id),
    author: row.author,
    content: row.content,
    createdAt: new Date(row.created_at).toISOString(),
  }
}

export async function listByPostId(postId) {
  const rows = await query(
    'SELECT * FROM comments WHERE post_id = ? ORDER BY created_at ASC',
    [postId]
  )
  return rows.map(rowToComment)
}

export async function createComment({ postId, author, content }) {
  const result = await query(
    'INSERT INTO comments (post_id, author, content) VALUES (?, ?, ?)',
    [postId, author, content]
  )
  const rows = await query('SELECT * FROM comments WHERE id = ?', [result.insertId])
  return rowToComment(rows[0])
}
