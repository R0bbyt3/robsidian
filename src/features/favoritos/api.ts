// GET  /api/favoritos                      → { itens: [{ nota, criadoEm }] }
// PUT  /api/favoritos { nota, favorito: bool } → { nota, favorito }
import type { APIRoute } from 'astro';
import { criarBanco } from '../../db';
import { corpoJson, invalido, json, naoLogado, notaValida } from '../../lib/api';
import { usuarioDo } from '../auth/servico';
import { definir, listar } from './servico';

export const GET: APIRoute = async (ctx) => {
  const usuario = await usuarioDo(ctx);
  if (!usuario) return naoLogado();
  return json({ itens: await listar(criarBanco(ctx.locals.runtime.env), usuario.id) });
};

export const PUT: APIRoute = async (ctx) => {
  const usuario = await usuarioDo(ctx);
  if (!usuario) return naoLogado();
  const corpo = await corpoJson(ctx.request);
  if (!corpo || !notaValida(corpo.nota)) return invalido('nota inválida');
  if (typeof corpo.favorito !== 'boolean') return invalido('favorito deve ser true ou false');
  await definir(criarBanco(ctx.locals.runtime.env), usuario.id, corpo.nota, corpo.favorito);
  return json({ nota: corpo.nota, favorito: corpo.favorito });
};
