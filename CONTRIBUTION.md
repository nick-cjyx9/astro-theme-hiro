# Contribution Guide

[中文版本](./CONTRIBUTION.zh-CN.md)

Thanks for helping improve this project. This guide explains how to contribute code, content, and documentation in a consistent way.

## Development Setup

1. Fork and clone this repository.
2. Install dependencies.
3. Copy environment templates.
4. Start development server.

```bash
pnpm install
cp .env.example .env
cp .dev.vars.example .dev.vars
pnpm dev
```

## Project Structure

```text
.
|- src/
|  |- actions/         # server actions and handlers
|  |- components/      # Astro and Vue UI components
|  |- composables/     # Vue composables (auth, comment, theme)
|  |- content/         # Markdown/MDX collections
|  |- db/              # Drizzle schema definitions
|  |- layouts/         # shared page layouts
|  |- pages/           # Astro routes (blog, tags, search, admin)
|  |- styles/          # global and markdown styles
|  |- _worker.ts       # Cloudflare worker entry for production runtime
|  `- middleware.ts    # local dependency injection for dev runtime
|- scripts/            # helper scripts (D1 sync/local sync)
|- drizzle/            # migrations and drizzle metadata
|- public/             # static assets
|- astro.config.ts     # Astro integrations and output config
|- wrangler.jsonc      # Cloudflare worker and D1 bindings
`- package.json        # scripts and dependency definitions
```

## Tech Stack

- Core: Astro 5 + TypeScript
- UI: Astro components, Vue 3 islands, Tailwind CSS 4
- Data: Drizzle ORM with Cloudflare D1 (SQLite), `better-sqlite3` for local fallback
- Tooling/Infra: pnpm, Biome, Husky, Wrangler, Pagefind, RSS/Sitemap integrations

## Contribution Workflow

1. Create a feature branch from `main`.
2. Keep commits focused and scoped.
3. Run checks locally before opening a PR.
4. Open a PR with context, screenshots (if UI changed), and testing notes.

```bash
pnpm code:check
pnpm build
```

## Coding and Content Standards

- Follow existing formatting and lint output from Biome.
- Keep changes minimal, readable, and typed.
- Prefer feature toggles in `src/consts.ts` for optional behavior.
- Place blog/project/friend content under the correct collection in `src/content/*`.
- Avoid committing secrets (`.env`, `.dev.vars`, credentials, tokens).

## Pull Request Checklist

- [ ] Changes are documented if behavior/config changed.
- [ ] `pnpm code:check` passes.
- [ ] Build succeeds with `pnpm build`.
- [ ] New feature flags/defaults are explained in README if needed.
- [ ] No secrets or environment-specific values were committed.
