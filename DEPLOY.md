# 数跃 DataLeap · 部署与分享说明

应用已按 **GitHub Pages 项目站点（`https://nn101.github.io/dataleap-app/`）** 完成生产部署并验证。

## 关键适配（已在源码中完成）

- 路由使用 **HashRouter**：页面地址形如 `/#/courses`、`/#/modules`……
  直接打开、刷新、在子路径下访问都由 `index.html` 承接，**无需服务器 SPA 回退**，GitHub Pages 原生支持。
- Vite 使用 **相对路径 `base: './'`**：JS/CSS/favicon/README 均以相对路径加载，
  在 `/dataleap-app/` 子路径、任意域名根路径、任意静态服务器下都能正常运行。
- 页面内无任何硬编码绝对路径跳转（全部走 react-router 声明式导航）。

## 线上地址（可永久分享，已用真实 Chrome 逐路由渲染验证）

| 页面 | 链接 |
| --- | --- |
| 入口（自动进入课程页） | `https://nn101.github.io/dataleap-app/` |
| 分级课程 / 30 天计划 | `https://nn101.github.io/dataleap-app/#/courses` |
| 互动学习模块 | `https://nn101.github.io/dataleap-app/#/modules` |
| 学习进度追踪 | `https://nn101.github.io/dataleap-app/#/progress` |
| 个性化路径推荐 | `https://nn101.github.io/dataleap-app/#/path` |
| 学习效果评估 | `https://nn101.github.io/dataleap-app/#/assessment` |

哈希路由的链接即使刷新也不会 404；对方无需登录 GitHub，任何浏览器直接打开。

## 仓库分支布局（nn101/dataleap-app）

- `main`：**生产构建产物**，根目录即站点（`index.html`、`assets/`、`favicon.svg`、`.nojekyll`、`README.md`），
  Pages 配置为「从 main 分支根目录」发布。
- `source`：完整源码（React + TS + Vite）。
- `gh-pages`：构建产物镜像分支，内容与 main 同步。
- `backup/pre-deploy-20260101`：部署前的旧版本备份。

> 说明：当前 GitHub 令牌对该仓库有内容读写/推送权限，但无 Pages 站点设置的管理权限，
> 因此 Pages 源沿用仓库原有配置（main 根目录）。若想改用 Actions 自动构建，
> 需仓库管理员在 **Settings → Pages → Source** 切换为 **GitHub Actions**，
> 然后手动运行 `.github/workflows/deploy-pages.yml`（或恢复 push 触发）。

## 更新网站内容（标准流程）

```bash
pnpm install                 # 安装依赖
pnpm run build               # 生产构建，产物在 dist/（含 public/ 下文件）
# 将 dist/ 全部内容推送到线上分支根目录（main 与 gh-pages 保持一致）：
#   以本仓库当前工作区为例，可把 dist 提交到 gh-pages 分支后：
git push origin <dist提交>:main --force
git push origin <dist提交>:gh-pages --force
# 推送到 main 会自动触发 Pages 构建，约 30–90 秒生效（CDN 有缓存，必要时强刷）
```

## 本地运行生产构建（不跑开发服务器）

```bash
pnpm install
pnpm run build        # 产物在 dist/
pnpm preview --host   # 以静态方式托管 dist（vite preview）
# 或：cd dist && python3 -m http.server 5173
```

## 常见问题

- **白屏**：请确认部署的是完整 `dist/` 目录（`index.html` 与 `assets/` 同级），不要只拷贝单个 HTML。
- **本地 IDE 预览链接在外部浏览器打不开（`{"error":"missing session token"}`）**：
  那是沙箱预览代理的会话校验，仅在 IDE 内预览有效，无法外发；对外分享一律使用上面的 GitHub Pages 永久链接。
- **更换仓库名/用户名**：无需改任何配置，相对路径 + 哈希路由天然适配任意 `<用户名>.github.io/<仓库名>/` 子路径。
