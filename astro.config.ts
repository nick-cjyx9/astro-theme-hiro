import cloudflare from "@astrojs/cloudflare";
import { rehypeHeadingIds } from "@astrojs/markdown-remark";
import sitemap from "@astrojs/sitemap";
import vue from "@astrojs/vue";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import pagefind from "astro-pagefind";
import rehypeAutolinkHeadings from "rehype-autolink-headings";

const siteUrl = process.env.SITE_URL || "https://example.com";

// https://astro.build/config
export default defineConfig({
  site: siteUrl,
  build: {
    format: "file",
  },

  integrations: [
    sitemap({
      filter: (p) => !p.includes("/admin"),
    }),
    pagefind(),
    vue(),
  ],

  prefetch: true,
  adapter: cloudflare({
    imageService: "compile",
    platformProxy: {
      enabled: true,
      configPath: "./wrangler.jsonc",
    },
    workerEntryPoint: {
      path: "src/_worker.ts",
    },
  }),
  output: "static",
  vite: {
    plugins: [tailwindcss()],
  },

  markdown: {
    shikiConfig: {
      themes: {
        light: "one-light",
        dark: "vesper",
      },
    },
    rehypePlugins: [
      // https://docs.astro.build/en/guides/markdown-content/#heading-ids-and-plugins
      [rehypeHeadingIds, { headingIdCompat: true }],
      [
        rehypeAutolinkHeadings,
        {
          properties: { class: "anchor", ariaHidden: true, tabIndex: -1 },
          content: {
            type: "text",
            value: "#",
          },
        },
      ],
    ],
  },
});
