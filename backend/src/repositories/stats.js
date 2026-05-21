import { query } from '../db.js'

export async function getStats() {
  const siteRows = await query(
    'SELECT site_views FROM site_stats WHERE id = 1 LIMIT 1'
  )
  const postRows = await query('SELECT post_id, view_count FROM post_views')
  const postViews = {}
  for (const row of postRows) {
    postViews[String(row.post_id)] = row.view_count
  }
  return {
    siteViews: siteRows[0]?.site_views ?? 0,
    postViews,
  }
}

export async function recordView({ postId }) {
  await query(
    `INSERT INTO site_stats (id, site_views) VALUES (1, 1)
     ON DUPLICATE KEY UPDATE site_views = site_views + 1`
  )
  if (postId) {
    await query(
      `INSERT INTO post_views (post_id, view_count) VALUES (?, 1)
       ON DUPLICATE KEY UPDATE view_count = view_count + 1`,
      [postId]
    )
  }
  return getStats()
}
