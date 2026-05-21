# MySQL 数据库配置

博客支持 **MySQL** 存储文章与评论；未配置时仍使用 `backend/data/posts.json`。

## 1. 创建数据库

在 MySQL 中执行（或使用初始化脚本）：

```bash
cd backend
cp .env.example .env
# 编辑 .env，填写 DB_PASSWORD 等
npm install
npm run db:init
```

`npm run db:init` 会执行 `sql/schema.sql` 建表，并在 `posts` 表为空时从 `data/posts.json` 导入示例文章。

## 2. 环境变量（`backend/.env`）

| 变量 | 说明 |
|------|------|
| `DB_HOST` | 主机，如 `127.0.0.1` |
| `DB_PORT` | 端口，默认 `3306` |
| `DB_USER` | 用户名 |
| `DB_PASSWORD` | 密码 |
| `DB_NAME` | 库名，默认 `my_blog` |
| `ADMIN_SECRET` | 创建文章时的密钥（请求头 `X-Admin-Key`） |
| `WEATHER_CITY` | 可选，默认天气城市 |

配置 `DB_HOST` 后，API 自动切换为 MySQL 模式（`/api/health` 返回 `storage: "mysql"`）。

## 3. 数据表

- **posts** — 文章（Markdown 正文在 `content`）
- **comments** — 评论（关联 `post_id`）
- **site_stats** / **post_views** — 访问统计

## 4. 本地开发

```bash
# 根目录
npm run dev:hot
```

前端 `http://localhost:5173`，API 代理到 `3001`。

- **写文章**：导航「写文章」或 `/write`
- **评论**：文章详情页底部（需 MySQL）
- **天气**：首页 Hero 区（需后端在线）

## 5. GitHub Pages 说明

静态部署（`VITE_STATIC_MODE=true`）无后端，评论与发文、天气需单独部署 API 并设置 `VITE_API_BASE`。
