// Login com GitHub via Better Auth. Sem senha: hash de senha estouraria os 10 ms de CPU do plano grátis.
// Cadastro é automático: o primeiro "Entrar com GitHub" cria a conta.
import type { APIContext } from 'astro';
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { criarBanco } from '../../db';
import { account, session, user, verification } from './schema';
import type { Env } from '../../lib/env';

function montar(env: Env) {
  const admins = (env.ADMIN_EMAILS ?? '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

  return betterAuth({
    baseURL: env.SITE_URL,
    secret: env.BETTER_AUTH_SECRET,
    database: drizzleAdapter(criarBanco(env), {
      provider: 'sqlite',
      schema: { user, session, account, verification },
    }),
    socialProviders: {
      github: {
        clientId: env.GITHUB_CLIENT_ID,
        clientSecret: env.GITHUB_CLIENT_SECRET,
      },
    },
    user: {
      additionalFields: {
        role: { type: 'string', required: false, defaultValue: 'leitor', input: false },
      },
    },
    databaseHooks: {
      user: {
        create: {
          // quem tem e-mail em ADMIN_EMAILS vira admin no primeiro login
          before: async (novo) => ({
            data: { ...novo, role: admins.includes(String(novo.email).toLowerCase()) ? 'admin' : 'leitor' },
          }),
        },
      },
    },
    session: {
      // guarda a sessão num cookie assinado por 5 min: menos leituras no D1
      cookieCache: { enabled: true, maxAge: 5 * 60 },
    },
  });
}

// uma instância por isolate (as variáveis não mudam entre requests)
let instancia: ReturnType<typeof montar> | undefined;
export function auth(env: Env) {
  instancia ??= montar(env);
  return instancia;
}

export type Usuario = { id: string; name: string; email: string; image?: string | null; role: 'admin' | 'leitor' };

/** Usuário logado neste request, ou null. Toda rota de API que mexe em dados pessoais começa por aqui. */
export async function usuarioDo(ctx: APIContext): Promise<Usuario | null> {
  const env = ctx.locals.runtime.env;
  const sessao = await auth(env).api.getSession({ headers: ctx.request.headers });
  return (sessao?.user as Usuario | undefined) ?? null;
}
