/**
 * 初始化 MySQL：建表并从 posts.json 导入文章（表为空时）
 * 用法：在 backend 目录配置 .env 后执行 npm run db:init
 */
import fs from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'
import mysql from 'mysql2/promise'
import dotenv from 'dotenv'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: path.join(__dirname, '../.env') })

const config = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  multipleStatements: true,
}

const dbName = process.env.DB_NAME || 'my_blog'

async function main() {
  const schemaPath = path.join(__dirname, '../sql/schema.sql')
  const schema = await fs.readFile(schemaPath, 'utf-8')

  const conn = await mysql.createConnection(config)
  console.log('执行 schema.sql …')
  await conn.query(schema)

  await conn.changeUser({ database: dbName })

  const [countRows] = await conn.query('SELECT COUNT(*) AS n FROM posts')
  const count = countRows[0].n

  if (count === 0) {
    const jsonPath = path.join(__dirname, '../data/posts.json')
    const posts = JSON.parse(await fs.readFile(jsonPath, 'utf-8'))
    console.log(`导入 ${posts.length} 篇文章 …`)
    for (const p of posts) {
      await conn.query(
        `INSERT INTO posts (id, title, summary, content, tags, author, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          p.id,
          p.title,
          p.summary,
          p.content,
          JSON.stringify(p.tags || []),
          p.author || '博主',
          new Date(p.createdAt),
          new Date(p.updatedAt),
        ]
      )
    }
  } else {
    console.log(`posts 表已有 ${count} 条记录，跳过导入`)
  }

  const statsPath = path.join(__dirname, '../data/stats.json')
  try {
    const stats = JSON.parse(await fs.readFile(statsPath, 'utf-8'))
    await conn.query(
      'UPDATE site_stats SET site_views = ? WHERE id = 1',
      [stats.siteViews || 0]
    )
    for (const [postId, views] of Object.entries(stats.postViews || {})) {
      await conn.query(
        `INSERT INTO post_views (post_id, view_count) VALUES (?, ?)
         ON DUPLICATE KEY UPDATE view_count = VALUES(view_count)`,
        [postId, views]
      )
    }
    console.log('已同步 stats.json 浏览量')
  } catch {
    /* 无 stats 文件则忽略 */
  }

  await conn.end()
  console.log('数据库初始化完成')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
