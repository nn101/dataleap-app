# 数跃 DataLeap · 部署与分享说明

应用已按 **GitHub Pages 项目站点（`https://<用户名>.github.io/<仓库名>/`）** 做好适配：

- 路由使用 **HashRouter**：所有页面地址为 `/#/courses`、`/#/modules` 等，
  直接打开、刷新、在子路径下访问都由 `index.html` 承接，**无需服务器回退配置**，GitHub Pages 原生支持。
- Vite 构建使用 **相对路径 `base: './'`**：JS/CSS/favicon 全部以相对路径加载，
  在 `/<仓库名>/` 子路径、任意域名根路径、甚至本地静态服务器下均可正常运行。
- 分享给别人：直接发 `https://<用户名>.github.io/<仓库名>/`（打开后自动进入课程页，
  也可直接发 `…/<仓库名>/#/assessment` 等任意页面的完整链接，刷新不 404）。

## 方式一：GitHub Actions 自动发布（推荐，已配置好）

仓库源码已包含 `.github/workflows/deploy-pages.yml`，推送到 `main` 会自动构建并发布。

1. 在 GitHub 上新建一个 **Public** 仓库，名字假定为 `dataleap`。
2. 把本仓库源码推上去（在项目目录执行）：

   ```bash
   git remote add origin https://github.com/<你的用户名>/dataleap.git
   git push -u origin main
   ```

3. 打开仓库 **Settings → Pages**，在 **Build and deployment → Source** 选择
   **GitHub Actions**（只需设置一次）。
4. 等待 Actions 中 `Deploy DataLeap to GitHub Pages` 跑完（约 1–2 分钟），
   之后页面地址：`https://<你的用户名>.github.io/dataleap/`。
   以后每次 `git push` 到 main 都会自动更新。

## 方式二：gh-pages 分支直接托管静态产物（不用 Actions）

本仓库已附带可直接发布的 **`gh-pages` 分支**，其根目录就是 `dist/` 的全部文件（index.html、assets/、favicon.svg）。

1. 新建 Public 仓库 `dataleap` 并推送源码：

   ```bash
   git remote add origin https://github.com/<你的用户名>/dataleap.git
   git push -u origin main
   git push origin gh-pages
   ```

2. 打开 **Settings → Pages**，**Source → Deploy from a branch**，
   分支选 `gh-pages`，目录选 `/ (root)`，保存。
3. 约 1 分钟后访问 `https://<你的用户名>.github.io/dataleap/`。
   更新内容时重新构建并更新该分支：

   ```bash
   pnpm install && pnpm run build
   # 把 dist 产物覆盖到 gh-pages 分支根目录后提交推送即可
   ```

## 本地运行生产构建（不跑开发服务器）

```bash
pnpm install
pnpm run build        # 产物在 dist/
pnpm preview --host   # 以静态方式托管 dist（等价于任意静态服务器）
# 或：cd dist && python3 -m http.server 5173
```

## 常见问题

- **分支名/仓库名不同**：无需改任何配置。相对路径哈希路由在任意子路径下都能跑。
- **白屏**：确认用的是 `dist/` 里的 `index.html`，且 `assets/` 文件夹与它同级；
  不要只拷贝单个 HTML 文件。
- **本地预览的地址别人打不开**：沙箱预览链接带会话校验（外部浏览器会显示
  `{"error":"missing session token"}`），只能在 IDE 内预览；对外分享请使用上面的 GitHub Pages 永久链接。
