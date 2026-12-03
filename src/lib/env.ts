import type { D1Database } from '@cloudflare/workers-types';

/** Bindings e variáveis do Cloudflare Pages (wrangler.jsonc + segredos). */
export interface Env {
  DB: D1Database;
  SITE_URL: string;
  ADMIN_EMAILS: string;
  BETTER_AUTH_SECRET: string;
  GITHUB_CLIENT_ID: string;
  GITHUB_CLIENT_SECRET: string;
}
