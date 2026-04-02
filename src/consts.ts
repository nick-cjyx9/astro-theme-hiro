// Copy this file over src/consts.ts for a minimal no-backend demo.

export const SITE_TITLE = "Astro Blog Template";
export const SITE_DESCRIPTION = "A privacy-safe and customizable Astro blog starter.";
export const SITE_URL = import.meta.env.SITE_URL || "https://example.com";
export const STARTED_AT = new Date("2024-01-01T00:00:00Z");

export const AUTHOR_NAME = "Template Demo";
export const AUTHOR_LINK = "https://github.com/your-github-username";
export const AUTHOR_AVATAR = "https://placehold.co/256x256/png";
export const AUTHOR_EMAIL = "you@example.com";

export const NAV_BRAND = "Template";
export const CMS_BASE_PATH = "/admin";

export const ENABLE_COMMENTS = false;
export const ENABLE_EMAIL_NOTIFICATIONS = false;
export const ENABLE_FRIEND_LINK_FORM = false;
export const ENABLE_ADMIN_CMS = false;

export const FOOTER_LICENSE_NAME = "CC BY-NC-SA 4.0";
export const FOOTER_LICENSE_LINK = "https://creativecommons.org/licenses/by-nc-sa/4.0/";
export const FOOTER_FILING_TEXT = "";
export const FOOTER_FILING_LINK = "";

export const HOME_INTRO_BODY =
  "This template ships with posts, tags, RSS, search, comments, and optional CMS support. Replace the sample content and make it yours.";

export const HOME_HIGHLIGHTS = [
  "Markdown-driven writing workflow with Astro Content Collections",
  "Built-in search, RSS feed, tags, and paginated blog listing",
  "Optional friend links, project showcase, and comment interactions",
  "Cloudflare-ready deployment with D1 and Turnstile integrations",
];

export const SOCIAL_LINKS = [
  {
    label: "GitHub",
    href: "https://github.com/your-github-username",
    icon: "icon-[line-md--github]",
  },
  {
    label: "X",
    href: "https://x.com/your-handle",
    icon: "icon-[ri--twitter-x-line]",
  },
  {
    label: "Email",
    href: "mailto:you@example.com",
    icon: "icon-[line-md--email]",
  },
];

export const TOKEN_COOKIE_NAME = "token";
export const THEME_STORAGE_KEY = "color-theme";
export const STORE_PREFIX = "vue_store_";

export const PAGE_SIZE = 10;
