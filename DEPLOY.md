# 数跃 DataLeap · 部署与分享说明

应用已按 **GitHub Pages 项目站点（`https://<用户名>.github.io/<仓库名>/`）** 做好适配：

- 路由使用 **HashRouter**：所有页面地址为 `/#/courses`、`/#/modules` 等，
  直接打开、刷新、在子路径下访问都由 `index.html` 承接，**无需服务器回退配置**，GitHub Pages 原生支持。
- Vite 构建使用 **相对路径 `base: './'`**：JS/CSS/favicon 全部以相对路径加载，
  在 `/<仓库名>/` 子路径、任意域名根路径、甚至本地静态服务器下均可正常运行。
- 分享给别人：直接发 `https://<用户名>.github.io/<仓库名>/`（打开后自动进入课程页，
  也可直接发 `…/<仓库名>/#/assessment` 等任意页面的完整链接，刷新不 404）。

## 当前线上部署方式（gh-pages 分支，已发布）

仓库 `dataleap-app` 的 `gh-pages` 分支根目录就是 `dist/` 的全部文件
（`index.html`、`assets/`、`favicon.svg`、`.nojekyll`），
Pages 设置为 **Deploy from a branch → gh-pages / (root)**。
线上地址（可直接分享）：

- 入口：`https://nn101.github.io/dataleap-app/`
- 任意页面的完整链接（刷新/直接打开均正常）：
  - `https://nn101.github.io/dataleap-app/#/courses`
  - `https://nn101.github.io/dataleap-app/#/modules`
  - `https://nn101.github.io/dataleap-app/#/progress`
  - `https://nn101.github.io/dataleap-app/#/path`
  - `https://nn101.github.io/dataleap-app/#/assessment`

更新内容时：`pnpm install && pnpm run build`，然后把 `dist/` 内容覆盖到
`gh-pages` 分支根目录提交推送，约 1 分钟生效（GitHub Pages 有 CDN 缓存，可强刷）。

## 备选：GitHub Actions 自动发布（源码主分支触发）

仓库包含 `.github/workflows/deploy-pages.yml`（默认手动触发）。
若想让 `main` 源码自动构建发布：

1. 打开 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**；
2. 在 Actions 页运行一次 `Deploy DataLeap to GitHub Pages`（或把工作流改回 push 触发）；
3. 之后站点同样发布在 `https://nn101.github.io/dataleap-app/`。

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
