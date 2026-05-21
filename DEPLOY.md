# 一键部署与域名绑定

## 你的仓库

| 项目 | 值 |
|------|-----|
| 仓库 | [sunhao-414/sunhao-414.github.io](https://github.com/sunhao-414/sunhao-414.github.io) |
| 上线地址 | **https://sunhao-414.github.io** |

`*.github.io` 仓库会自动使用根路径 `/` 发布，无需子目录。

## 一键自动部署（不用敲命令）

1. 在 GitHub 新建仓库，把本项目 **推送上去**（只需做一次 `git push`）。
2. 打开仓库 **Settings → Pages**，Source 选 **Deploy from a branch** 改为 **GitHub Actions**（若已有 workflow 会自动出现）。
3. 之后每次推送到 `main` 或 `master` 分支，会自动构建并发布；也可在 **Actions** 页点击 **Run workflow** 手动触发。

### 首次推送代码到 GitHub

在项目文件夹打开终端（或 Git Bash），执行：

```bash
git init
git add .
git commit -m "feat: 初始化个人博客"
git branch -M main
git remote add origin https://github.com/sunhao-414/sunhao-414.github.io.git
git push -u origin main
```

推送完成后打开 **Actions** 标签，等绿色 ✓ 完成，再访问 https://sunhao-414.github.io

部署地址：

- 你的仓库：`https://sunhao-414.github.io/`
- 其他仓库：`https://<用户名>.github.io/<仓库名>/`

## 绑定自己的域名

1. 编辑 `frontend/src/config/site.js`，填写：

   ```js
   domain: 'blog.example.com',
   ```

2. 推送代码后，workflow 会生成 `frontend/public/CNAME` 并随站点发布。

3. 在域名服务商添加 DNS：

   | 类型 | 主机记录 | 值 |
   |------|----------|-----|
   | CNAME | `blog`（或 `@`） | `<用户名>.github.io` |

4. 回到 GitHub **Settings → Pages → Custom domain**，填入 `blog.example.com` 并启用 HTTPS。

## Giscus 评论配置

1. 仓库需 **公开**，并开启 [Discussions](https://github.com/settings/repositories)。
2. 打开 [giscus.app](https://giscus.app/zh-CN)，按向导选择仓库与分类，复制 `repoId`、`categoryId`。
3. 写入 `frontend/src/config/site.js`：

   ```js
   giscus: {
     enabled: true,
     repo: '你的用户名/你的仓库名',
     repoId: 'R_xxxx',
     category: 'Announcements',
     categoryId: 'DIC_xxxx',
     // ...
   },
   ```

4. 重新推送部署。评论与 GitHub 账号关联，无需自建数据库。

## 访问统计

- **Busuanzi**：`site.js` 中 `busuanzi.enabled: true`（适合 GitHub Pages 静态站）。
- **本站 API 统计**：需单独部署 `backend/`（如 Render、Railway），前端构建时设置 `VITE_API_BASE` 指向 API 地址。

## 本地开发

```bash
npm run install:all
npm run dev
```

配置好 Giscus 后，在文章详情页底部可见评论区；按 **Ctrl+K** 打开全局搜索。
