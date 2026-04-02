import type { APIRoute } from "astro";
import { CMS_BASE_PATH, ENABLE_ADMIN_CMS } from "../consts.ts";

const getRobotsTxt = (sitemapURL: URL) => `User-agent: *
Allow: /
${ENABLE_ADMIN_CMS ? `Disallow: ${CMS_BASE_PATH}` : ""}
Sitemap: ${sitemapURL.href}

# DuckDuckGo lists font files in search results
User-agent: DuckDuckBot
Disallow: /*.ttf$
Disallow: /*.woff$
Disallow: /*.woff2$`;

export const GET: APIRoute = ({ site }) => {
  const sitemapURL = new URL("sitemap-index.xml", site);
  return new Response(getRobotsTxt(sitemapURL));
};
