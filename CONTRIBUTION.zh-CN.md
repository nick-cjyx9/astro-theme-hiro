# 贡献指南

[English](./CONTRIBUTION.md)

感谢你为本项目做出贡献。本文档说明如何以统一方式提交代码、内容和文档。

## 开发环境准备

1. Fork 并克隆仓库。
2. 安装依赖。
3. 复制环境变量模板。
4. 启动本地开发服务。

```bash
pnpm install
cp .env.example .env
cp .dev.vars.example .dev.vars
pnpm dev
```

## 项目结构

```text
.
|- src/
|  |- actions/         # 服务端 actions 与业务处理器
|  |- components/      # Astro/Vue 组件
|  |- composables/     # Vue 组合式函数（认证、评论、主题）
|  |- content/         # Markdown/MDX 内容集合
|  |- db/              # Drizzle 数据库结构定义
|  |- layouts/         # 页面布局
|  |- pages/           # 路由页面（blog、tags、search、admin）
|  |- styles/          # 全局样式与 Markdown 样式
|  |- _worker.ts       # 生产环境 Cloudflare Worker 入口
|  `- middleware.ts    # 开发环境依赖注入中间件
|- scripts/            # 脚本工具（D1 同步/本地同步）
|- drizzle/            # 迁移文件与 drizzle 元数据
|- public/             # 静态资源
|- astro.config.ts     # Astro 集成与构建配置
|- wrangler.jsonc      # Cloudflare Worker 与 D1 绑定配置
`- package.json        # 依赖与命令脚本
```

## 技术栈

- 核心：Astro 5 + TypeScript
- UI：Astro 组件、Vue 3 Islands、Tailwind CSS 4
- 数据：Drizzle ORM + Cloudflare D1（SQLite），本地回退 `better-sqlite3`
- 工具与基础设施：pnpm、Biome、Husky、Wrangler、Pagefind、RSS/Sitemap 集成

## 贡献流程

1. 从 `main` 创建功能分支。
2. 保持提交粒度清晰、单一。
3. 提交 PR 前先完成本地检查。
4. 创建 PR 时补充变更背景、测试说明，UI 变更附截图。

```bash
pnpm code:check
pnpm build
```

## 代码与内容规范

- 遵循 Biome 的格式化与 lint 结果。
- 保持改动最小、可读、类型明确。
- 可选功能优先通过 `src/consts.ts` 的开关控制。
- 内容请放在正确的集合目录（`src/content/*`）。
- 不要提交任何密钥或敏感环境变量（如 `.env`、`.dev.vars`）。

## PR 检查清单

- [ ] 若有行为或配置变化，已同步更新文档。
- [ ] `pnpm code:check` 通过。
- [ ] `pnpm build` 构建通过。
- [ ] 新增功能开关或默认值已在 README 说明（如需要）。
- [ ] 未提交敏感信息或本地特定配置。
