import fs from 'fs/promises'
import path from 'path'
import { fileURLToPath, pathToFileURL } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(__dirname, '..')
const postsFile = path.join(root, 'backend/data/posts.json')
const outDir = path.join(root, 'frontend/public/data')
const publicDir = path.join(root, 'frontend/public')

const siteConfigUrl = pathToFileURL(
  path.join(root, 'frontend/src/config/site.js')
).href
const { siteConfig } = await import(siteConfigUrl)

await fs.mkdir(outDir, { recursive: true })

const posts = JSON.parse(await fs.readFile(postsFile, 'utf-8'))

const index = posts.map(
  ({ id, title, summary, tags, author, createdAt, updatedAt }) => ({
    id,
    title,
    summary,
    tags,
    author,
    createdAt,
    updatedAt,
  })
)

const searchIndex = posts.map(({ id, title, summary, content, tags }) => ({
  id,
  title,
  summary,
  content,
  tags,
}))

await fs.writeFile(
  path.join(outDir, 'posts-index.json'),
  JSON.stringify(index, null, 2)
)
await fs.writeFile(
  path.join(outDir, 'posts-full.json'),
  JSON.stringify(posts, null, 2)
)
await fs.writeFile(
  path.join(outDir, 'search-index.json'),
  JSON.stringify(searchIndex, null, 2)
)

if (siteConfig.domain) {
  await fs.writeFile(path.join(publicDir, 'CNAME'), `${siteConfig.domain}\n`)
  console.log(`CNAME → ${siteConfig.domain}`)
} else {
  try {
    await fs.unlink(path.join(publicDir, 'CNAME'))
  } catch {
    /* 无域名则删除 CNAME */
  }
}

console.log('已同步静态数据 → frontend/public/data/')
