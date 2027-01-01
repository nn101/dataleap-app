# 数跃 DataLeap · 数据分析师转型学习平台

面向「客服行业数据分析师 → 业务洞察 / 策略 / 报表数据岗位」转型的学习应用。

## 在线访问（可直接分享）

**https://nn101.github.io/dataleap-app/**

路由为哈希路由，以下页面链接可直接打开、刷新，无需服务器回退配置：

- 分级课程与 30 天计划：<https://nn101.github.io/dataleap-app/#/courses>
- 互动学习模块（技能图谱 / 业务分析 / 项目挖掘 / 面试技巧）：<https://nn101.github.io/dataleap-app/#/modules>
- 学习进度追踪：<https://nn101.github.io/dataleap-app/#/progress>
- 个性化学习路径推荐：<https://nn101.github.io/dataleap-app/#/path>
- 学习效果评估：<https://nn101.github.io/dataleap-app/#/assessment>

## 仓库分支说明

- `main`：**已构建的生产静态产物**（根目录即站点：`index.html` / `assets/` / `favicon.svg`），
  GitHub Pages 直接从该分支根目录发布。
- `source`：React + TypeScript + Vite 源码。
- `gh-pages`：同样为构建产物的镜像分支（Pages 若改为从分支发布可直接使用）。
- `backup/pre-deploy-20260101`：本次部署前的历史版本备份。

## 本地开发与重新构建

```bash
pnpm install
pnpm dev       # 开发服务器（带热更新）
pnpm build     # 生产构建，产物在 dist/（相对路径 base './'，可部署到任意子路径）
pnpm preview   # 以静态方式托管 dist（生产构建预览）
```

技术栈：React 18 + TypeScript + Vite + Tailwind CSS + Zustand（localStorage 持久化学习进度），
自研 SVG 雷达图 / 打卡热力图 / 环形进度，无后端依赖，学习数据保存在浏览器本地。
