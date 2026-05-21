export function requireAdmin(req, res, next) {
  const secret = process.env.ADMIN_SECRET
  if (!secret) return next()

  const key = req.headers['x-admin-key']
  if (key !== secret) {
    return res.status(401).json({ error: '需要有效的管理密钥' })
  }
  next()
}
