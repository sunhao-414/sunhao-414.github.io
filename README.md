# 个人博客（前后端分离）

Vue 3 前端 + Express API，支持 **Giscus 评论**、**访问统计**、**全局搜索**、**明暗主题**、**GitHub Pages 一键部署**与**自定义域名**。

## 功能一览

| 功能 | 说明 |
|------|------|
| 主题 | 暖色杂志风，支持浅色 / 深色切换 |
| 评论 | MySQL 评论 + 可选 [Giscus](https://giscus.app/zh-CN) |
| 数据库 | MySQL 存文章/评论（见 [DATABASE.md](./DATABASE.md)） |
| 天气 | 首页实时天气（需后端 API） |
| 写文章 | `/write` 页面发布文章 |
| 统计 | Busuanzi + 可选后端 API 计数 |
| 搜索 | `Ctrl+K` 全文模糊搜索（Fuse.js） |
| 域名 | `site.js` 填写 `domain` 自动生成 CNAME |
| 部署 | 推送到 `main` 自动发布，无需手敲构建命令 |

## 快速开始

```bash
npm run install:all
# MySQL：见 DATABASE.md，backend 下配置 .env 后执行 npm run db:init
npm run dev:hot   # 前端热更新 + API（推荐）
# 或 npm run dev  # 构建后预览
```

浏览器打开 **http://localhost:5173**

## 配置（部署前必看）

编辑 **`frontend/src/config/site.js`**：

- `title` / `description` / `author`
- `domain` — 你的域名（如 `blog.example.com`）
- `giscus` — 评论（在 giscus.app 获取 `repoId`、`categoryId`）
- `github` — 页脚 GitHub 链接（`用户名` 或 `用户名/仓库`）

详细步骤见 **[DEPLOY.md](./DEPLOY.md)**。

## 一键部署

仓库：[sunhao-414/sunhao-414.github.io](https://github.com/sunhao-414/sunhao-414.github.io) → 站点 **https://sunhao-414.github.io**

1. 代码推到 GitHub 的 `main` 分支  
2. 仓库 **Settings → Pages → Source** 选 **GitHub Actions**  
3. 等待 Actions 跑完，站点即上线  

首次推送命令见 **[DEPLOY.md](./DEPLOY.md)**。之后每次 `git push` 都会自动重新部署。

## 项目结构

```
my-blog/
├── frontend/          # Vue 3 站点
│   └── src/config/site.js   # 站点配置入口
├── backend/           # Express API（本地 / 可选云托管）
├── scripts/           # 同步静态数据、释放端口
└── .github/workflows/deploy.yml
```

## API

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/posts` | 文章列表 |
| GET | `/api/posts/:id` | 文章详情 |
| GET | `/api/search-index` | 搜索索引 |
| GET | `/api/stats` | 访问统计 |
| POST | `/api/stats/view` | 记录访问 |

## 添加文章

- **MySQL 模式**：导航「写文章」或访问 `/write`（需配置 `ADMIN_SECRET`）
- **JSON 模式**：编辑 `backend/data/posts.json`；静态部署前 `prebuild` 会同步到 `frontend/public/data/`
