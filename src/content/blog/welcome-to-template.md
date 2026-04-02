---
title: Welcome to the Astro Blog Template
description: A complete style showcase post to preview markdown rendering in this blog.
pubDate: 2026-04-01
author: Your Name
tags: [setup, template, astro, markdown, showcase]
---

This post is an expanded style showcase for this blog template. Replace it later, or keep it as a visual reference when tuning typography.

You can safely publish this repository as a template and replace all content under `src/content/blog` with your own writing.

## Quick Start

1. Update site metadata in `src/consts.ts`.
2. Replace sample content in `src/content`.
3. Configure env values from `.env.example` and `.dev.vars.example`.
4. Run `npm run dev`.

## Text Styles

This paragraph includes **bold text**, *italic text*, ***bold italic text***, ~~strikethrough~~, and `inline code`.

You can also test links like [internal page](/blog/) and [external page](https://astro.build/).

> Blockquote style check: writing notes, warnings, and highlights should stay readable in both light and dark mode.

## Heading Levels

### Heading Level 3

A short paragraph under `h3`.

#### Heading Level 4

A short paragraph under `h4`.

##### Heading Level 5

A short paragraph under `h5`.

###### Heading Level 6

A short paragraph under `h6`.

---

## Lists

- Unordered item A
- Unordered item B
  - Nested item B.1
  - Nested item B.2
- Unordered item C

1. Ordered item 1
2. Ordered item 2
3. Ordered item 3

## Code Blocks

```bash
pnpm install
pnpm dev
```

```ts
type PostMeta = {
  title: string;
  pubDate: string;
  tags?: string[];
};

const toSlug = (input: string) =>
  input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-");

console.log(toSlug("Hello Astro Theme Hiro"));
```

```json
{
  "name": "astro-theme-hiro",
  "packageManager": "pnpm@10",
  "type": "module"
}
```

## Table

| Feature | Supported | Notes |
| --- | --- | --- |
| Heading anchors | Yes | Hover `h2`-`h4` to reveal `#` |
| Syntax highlight | Yes | Powered by Shiki themes |
| Code actions | Yes | Copy and wrap buttons on hover |
| Image preview | Yes | Click image in article body |
| Details block | Yes | Native `<details>` with animation |

## Details / Summary

<details>
  <summary>Click to expand</summary>
  <p>This is a collapsible detail block. Use it for FAQs, long notes, or optional context.</p>
</details>

<details open>
  <summary>Open by default</summary>
  <p>You can also keep details open on first render with the <code>open</code> attribute.</p>
</details>

## Image

![Example preview image from Placehold](https://placehold.co/1200x700/png "Click to trigger image preview")

## Mixed Content

Need keyboard hints? Press <kbd>Ctrl</kbd> + <kbd>K</kbd>.

Need raw HTML? Here is a compact callout:

<div style="padding: 0.75rem 1rem; border: 1px dashed #888; border-radius: 0.5rem; margin: 0.8rem 0;">
  <strong>Tip:</strong> This template supports practical Markdown plus inline HTML for advanced layouts.
</div>

Happy building.
