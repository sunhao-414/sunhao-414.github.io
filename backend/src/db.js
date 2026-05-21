import mysql from 'mysql2/promise'

let pool = null

export function isDbEnabled() {
  return Boolean(process.env.DB_HOST)
}

export function getPool() {
  if (!isDbEnabled()) return null
  if (!pool) {
    pool = mysql.createPool({
      host: process.env.DB_HOST || '127.0.0.1',
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'my_blog',
      waitForConnections: true,
      connectionLimit: 10,
      timezone: '+00:00',
    })
  }
  return pool
}

export async function query(sql, params = []) {
  const p = getPool()
  const [rows] = await p.execute(sql, params)
  return rows
}
