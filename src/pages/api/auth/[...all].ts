// Todas as rotas do Better Auth: /api/auth/sign-in/social, /api/auth/callback/github,
// /api/auth/get-session, /api/auth/sign-out…
import type { APIRoute } from 'astro';
import { auth } from '../../../features/auth/servico';

export const prerender = false;

export const ALL: APIRoute = (ctx) => auth(ctx.locals.runtime.env).handler(ctx.request);
