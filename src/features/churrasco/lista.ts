// ⚠️ PROVISÓRIO — NÃO SERÁ MANTIDO (ver LEIA-ME.md nesta pasta).
// /lista: quais itens já foram comprados, sincronizado entre aparelhos.
//   GET    /api/churrasco-lista                    → { comprados: string[] }
//   PUT    /api/churrasco-lista { id, comprado }   → { ok: true }
//   DELETE /api/churrasco-lista                    → { ok: true }  (desmarca tudo)
// Sem login (mesma decisão do resto da feature). Só aceita ids que existem em lista.json.
import type { APIRoute } from 'astro';
import { eq } from 'drizzle-orm';
import { bancoDoChurrasco } from './banco';
import { churrascoLista } from './schema';
import { corpoJson, invalido, json } from '../../lib/api';
import dados from './lista.json';

const IDS = new Set(dados.itens.map((i) => i.id));

export const GET: APIRoute = async (ctx) => {
  const db = bancoDoChurrasco(ctx.locals.runtime.env);
  const linhas = await db.select({ id: churrascoLista.id }).from(churrascoLista).where(eq(churrascoLista.comprado, true)).all();
  return json({ comprados: linhas.map((l) => l.id) });
};

export const PUT: APIRoute = async (ctx) => {
  const c = await corpoJson(ctx.request);
  const id = c?.id;
  if (typeof id !== 'string' || !IDS.has(id)) return invalido('item inválido');
  if (typeof c?.comprado !== 'boolean') return invalido('comprado inválido');
  const agora = new Date();
  await bancoDoChurrasco(ctx.locals.runtime.env)
    .insert(churrascoLista)
    .values({ id, comprado: c.comprado, atualizadoEm: agora })
    .onConflictDoUpdate({ target: churrascoLista.id, set: { comprado: c.comprado, atualizadoEm: agora } });
  return json({ ok: true });
};

export const DELETE: APIRoute = async (ctx) => {
  await bancoDoChurrasco(ctx.locals.runtime.env).update(churrascoLista).set({ comprado: false, atualizadoEm: new Date() });
  return json({ ok: true });
};
