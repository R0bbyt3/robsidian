// GET  /api/progresso          → { itens: [{ nota, status, atualizadoEm }] }
// PUT  /api/progresso { nota, status: 'lendo'|'entendi'|'revisar'|null } → { nota, status }
import type { APIRoute } from 'astro';
import { criarBanco } from '../../db';
import { corpoJson, invalido, json, naoLogado, notaValida } from '../../lib/api';
import { usuarioDo } from '../auth/servico';
import { listar, marcar, statusValido } from './servico';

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
  const status = corpo.status ?? null;
  if (status !== null && !statusValido(status)) return invalido('status inválido');
  await marcar(criarBanco(ctx.locals.runtime.env), usuario.id, corpo.nota, status);
  return json({ nota: corpo.nota, status });
};
