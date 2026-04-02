[English](./README.md)

# Astro Theme Hiro

<p align="center">
  <img alt="Astro" src="https://img.shields.io/badge/Astro-FF5D01?style=for-the-badge&logo=astro&logoColor=white">
  <img alt="Cloudflare" src="https://img.shields.io/badge/Cloudflare-F38020?style=for-the-badge&logo=Cloudflare&logoColor=white">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white">
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white">
</p>

Hiro 是一个简约且功能强大的 Astro 博客模板。

## 预览

<table>
  <tr>
    <td align="center">
      <img src="./.github/readme/index-light.png" alt="首页浅色模式" /><br />
      首页（浅色）
    </td>
    <td align="center">
      <img src="./.github/readme/index-dark.png" alt="首页深色模式" /><br />
      首页（深色）
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="./.github/readme/post-content.png" alt="文章内容页" /><br />
      文章内容页
    </td>
    <td align="center">
      <img src="./.github/readme/decap-cms.png" alt="Decap CMS 后台" /><br />
      Decap CMS 后台
    </td>
  </tr>
</table>

## 核心特性

- 友链添加&新评论自动邮件提醒
- D1 + workers 驱动的后端，0成本实现点赞&评论区
- 嵌入 Decap CMS，更容易地编辑你的博文
- pagefind 集成，高效的站内搜索

## 目录结构（模板使用者视角）

### 配置文件

- `src/consts.ts`：站点的核心信息、首页文案以及各项功能开关（`ENABLE_*`）。
- `astro.config.ts`：Astro 集成插件、输出模式，以及 Markdown / Sitemap / Pagefind 的配置。
- `wrangler.jsonc`：Cloudflare Worker 配置与 D1 数据库绑定。
- `.env`：构建期和工具链所依赖的环境变量（如站点 URL、GitHub 仓库信息、D1/API 凭据等）。
- `.dev.vars`：用于本地 Worker 预览运行时的安全密钥。
- `src/content.config.ts`：定义了内容集合的 Schema 和加载规则。

### 内容目录 (Content)

- `src/content/blog/`：存放您的博客文章（支持 `.md` / `.mdx` 格式）。
- `src/content/project/`：存放项目展示内容。
- `src/content/friend/`：存放友情链接内容。

## 本地开发指南

### 前置要求

- Node.js 20+
- pnpm 10+

### 快速启动

```bash
# 安装项目依赖
pnpm install

# 准备环境变量文件
cp .env.example .env
cp .dev.vars.example .dev.vars

# 启动本地开发服务器
pnpm dev
```

启动完成后，请在浏览器中访问 `http://localhost:4321`。

## 部署教程 (Cloudflare Worker + D1)

### 1）准备您的 Cloudflare 账号

1. 注册或登录您的 [Cloudflare 仪表盘](https://dash.cloudflare.com/)。
2. 在本地通过 Wrangler 登录授权：

```bash
pnpm wrangler login
```

### 2）配置环境变量

```bash
cp .env.example .env
cp .dev.vars.example .dev.vars
```

在正式部署前，请务必确保 `.env` 文件中配置了以下核心参数：

- `SITE_URL`：您最终绑定的生产站点域名。
- `GITHUB_REPO` / `REPO_BRANCH`：实际使用的内容仓库（例如 `username/repo`）及分支名。
- `CLOUDFLARE_ACCOUNT_ID`：您的 Cloudflare 账户 ID（可在 Cloudflare 仪表盘右侧找到）。
- `APP_CF_ACCOUNT_ID`：同上，填写 Cloudflare 账户 ID。
- `APP_CF_API_TOKEN`：需要包含 **D1 编辑权限** 的 API 令牌。请前往 [API 令牌页面](https://dash.cloudflare.com/profile/api-tokens) 申请。
- `NODE_ENV=production`：当使用 `pnpm db:push` 将 Schema 推送至远程 D1 数据库时，此项为必需。

### 3）创建 D1 数据库并进行绑定

使用以下命令创建一个名为 `astro-blog-template` 的 D1 数据库：

```bash
pnpm wrangler d1 create astro-blog-template
```

根据命令返回的信息，更新您的 `wrangler.jsonc` 文件：

- 替换 `d1_databases[0].database_name` 和 `database_id`。
- 如果需要，也可以修改 `name` 字段来指定发布的 Worker 名称。

**重要提示**：请同步将 `.env` 文件中的 `APP_CF_D1_DATABASE_ID` 修改为您刚刚生成的数据库 ID。

### 4）初始化数据库结构

将 Drizzle Schema 推送并应用到远端的 D1 数据库中：

```bash
pnpm db:push
```

### 5）配置生产环境密钥 (Secrets)

根据您在 `src/consts.ts` 中启用的功能模块，使用 Wrangler 向 Cloudflare 添加必要的运行时密钥（按需执行）：

```bash
# （可选）用于 JWT 鉴权：可以使用 `openssl rand -hex 32` 生成，或者使用任意复杂的随机字符串
pnpm wrangler secret put JWT_KEY

# （可选）Cloudflare Turnstile（防机器刷屏验证码）：请前往 https://dash.cloudflare.com/?to=/:account/turnstile 申请 Secret Key
pnpm wrangler secret put CF_CAPTCHA_SECRETKEY

# （可选）Resend 邮件通知服务：请前往 https://resend.com/api-keys 申请 API Key
pnpm wrangler secret put RESEND_API_KEY
pnpm wrangler secret put RESEND_EMAIL_FROM
pnpm wrangler secret put RESEND_EMAIL_TO

# （可选）Decap CMS 的 GitHub OAuth 登录授权：请前往 https://github.com/settings/developers (OAuth Apps) 申请 Client ID 和 Secret
pnpm wrangler secret put GITHUB_CLIENT_ID
pnpm wrangler secret put GITHUB_CLIENT_SECRET
```

### 6）构建与部署发布

```bash
# 生成 Astro 生产构建产物
pnpm build

# 将应用部署至 Cloudflare Workers
pnpm wrangler deploy
```

> **注**：`pnpm build` 不仅会生成 Astro 产物，还会执行针对 D1 的内容同步脚本。

### 7）发布后的常规检查

1. 访问部署后的 Worker 地址，检查首页及各篇文章页面是否渲染正常。
2. 测试系统路由：`/rss.xml`、`/sitemap-index.xml` 以及 `/search` 搜索功能。
3. 若您开启了可选功能，请尝试提交一条评论或友链，验证验证码、邮件通知以及 `/admin` 后台流程是否运转正常。

## 常用命令参考

```bash
pnpm dev          # 启动本地开发服务器
pnpm build        # 执行生产构建（包含 Wrangler 类型生成）
pnpm build:static # 仅生成纯静态文件产物
pnpm preview      # 使用 Cloudflare 模拟环境进行本地预览
pnpm code:check   # 运行 Astro 类型检查与 Biome 代码格式化/Lint
pnpm db:push      # 使用 drizzle-kit 将数据库结构变更推送到 D1
pnpm sync         # 将远端 D1 的数据同步至本地的 SQLite 数据库
```

## 文档与规范

- 贡献指南（英文）：[`CONTRIBUTION.md`](./CONTRIBUTION.md)
- 贡献指南（中文）：[`CONTRIBUTION.zh-CN.md`](./CONTRIBUTION.zh-CN.md)
- 安全策略（英文）：[`SECURITY.md`](./SECURITY.md)

## 许可证 (License)

本项目基于 `LICENSE` 文件中声明的协议进行开源发布。
