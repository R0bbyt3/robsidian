// ⚠️ PROVISÓRIO — NÃO SERÁ MANTIDO (ver LEIA-ME.md nesta pasta).
// Sem login (combinado com o Robbie: grupo de amigos, "ninguém vai sacanear").
// A única proteção é aceitar só os nomes da lista e só ids de opção conhecidos.
//   GET /api/churrasco                 → { pessoas: { [nome]: { dados, atualizadoEm } } }
//   PUT /api/churrasco { pessoa, dados } → { atualizadoEm }
import type { APIRoute } from 'astro';
import { bancoDoChurrasco } from './banco';
import { corpoJson, invalido, json } from '../../lib/api';
import { limpar, PESSOAS } from './opcoes';
import { salvar, todos } from './servico';

export const GET: APIRoute = async (ctx) => json({ pessoas: await todos(bancoDoChurrasco(ctx.locals.runtime.env)) });

export const PUT: APIRoute = async (ctx) => {
  if (Number(ctx.request.headers.get('content-length') ?? 0) > 20_000) return invalido('grande demais');
  const c = await corpoJson(ctx.request);
  const pessoa = c?.pessoa;
  if (typeof pessoa !== 'string' || !(PESSOAS as readonly string[]).includes(pessoa)) return invalido('pessoa inválida');
  const dados = limpar(c?.dados);
  if (!dados) return invalido('dados inválidos');
  return json({ atualizadoEm: await salvar(bancoDoChurrasco(ctx.locals.runtime.env), pessoa, dados) });
};
