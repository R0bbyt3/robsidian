// GET /api/estado?nota=<id> → estado da nota para quem está logado, numa requisição só.
// { usuario: { nome, imagem, papel } | null, status, favorito }
import type { APIRoute } from 'astro';
import { criarBanco } from '../../db';
import { invalido, json, notaValida } from '../../lib/api';
import { usuarioDo } from '../../features/auth/servico';
import { statusDa } from '../../features/progresso/servico';
import { ehFavorita } from '../../features/favoritos/servico';

export const prerender = false;

export const GET: APIRoute = async (ctx) => {
  const nota = ctx.url.searchParams.get('nota');
  if (!notaValida(nota)) return invalido('nota inválida');
  const usuario = await usuarioDo(ctx);
  if (!usuario) return json({ usuario: null, status: null, favorito: false });
  const db = criarBanco(ctx.locals.runtime.env);
  const [status, favorito] = await Promise.all([statusDa(db, usuario.id, nota), ehFavorita(db, usuario.id, nota)]);
  return json({
    usuario: { nome: usuario.name, imagem: usuario.image ?? null, papel: usuario.role },
    status,
    favorito,
  });
};
