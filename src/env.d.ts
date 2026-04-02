declare interface ImportMetaEnv {
  DB_FILE_NAME: string;
  SITE_URL: string;
  GITHUB_REPO: string;
  REPO_BRANCH: string;
  CF_CAPTCHA_SITEKEY: string;
}

declare interface RuntimeEnv {
  RESEND_API_KEY: string;
  CF_CAPTCHA_SECRETKEY: string;
  JWT_KEY: string;
  GITHUB_CLIENT_ID: string;
  GITHUB_CLIENT_SECRET: string;
  RESEND_EMAIL_FROM: string;
  RESEND_EMAIL_TO: string;
  DB: D1Database;
  AI: Ai;
}

type Runtime = import("@astrojs/cloudflare").Runtime<RuntimeEnv>;

declare namespace App {
  interface Locals extends Runtime {}
}
