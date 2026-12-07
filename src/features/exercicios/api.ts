// Rotas das respostas de exercício. Todas exigem login e só tocam nos dados de quem está logado.
//
//   GET    /api/exercicios?ids=a,b,c          → { itens: { [id]: { feito, respostas: [{ id, texto, criadoEm, fotos: [idFoto] }] } } }
//   GET    /api/exercicios                    → { itens: { [id]: { feito, respostas: n, ultima } } }   (resumo, para /exercicios/)
//   PUT    /api/exercicios/feito              { exercicio, feito } → { exercicio, feito }
//   POST   /api/exercicios/respostas          { exercicio, texto } → { id, criadoEm }
//   DELETE /api/exercicios/respostas/:id      → { ok }
//   POST   /api/exercicios/respostas/:id/fotos { dados: "data:image/jpeg;base64,…" } → { id }
//   GET    /api/exercicios/fotos/:id          → a data URL, em texto (o navegador põe direto no <img>)
import type { APIContext, APIRoute } from 'astro';
import { criarBanco } from '../../db';
import { corpoJson, invalido, json, naoLogado } from '../../lib/api';
import { usuarioDo } from '../auth/servico';
import { anexarFoto, apagarResposta, doUsuario, exercicioValido, foto, fotoValida, LIMITES, marcarFeito, responder, resumo } from './servico';

const ID = /^[0-9a-f-]{36}$/;
const banco = (ctx: APIContext) => criarBanco(ctx.locals.runtime.env);

export const listar: APIRoute = async (ctx) => {
  const usuario = await usuarioDo(ctx);
  if (!usuario) return naoLogado();
  const bruto = ctx.url.searchParams.get('ids');
  if (bruto === null) return json({ itens: await resumo(banco(ctx), usuario.id) });
  const ids = [...new Set(bruto.split(',').filter(Boolean))];
  if (ids.length > LIMITES.idsPorConsulta || !ids.every(exercicioValido)) return invalido('ids inválidos');
  return json({ itens: await doUsuario(banco(ctx), usuario.id, ids) });
};

export const feito: APIRoute = async (ctx) => {
  const usuario = await usuarioDo(ctx);
  if (!usuario) return naoLogado();
  const c = await corpoJson(ctx.request);
  if (!c || !exercicioValido(c.exercicio) || typeof c.feito !== 'boolean') return invalido('corpo inválido');
  await marcarFeito(banco(ctx), usuario.id, c.exercicio, c.feito);
  return json({ exercicio: c.exercicio, feito: c.feito });
};

export const criarResposta: APIRoute = async (ctx) => {
  const usuario = await usuarioDo(ctx);
  if (!usuario) return naoLogado();
  const c = await corpoJson(ctx.request);
  const texto = typeof c?.texto === 'string' ? c.texto.trim() : '';
  if (!c || !exercicioValido(c.exercicio) || texto.length > LIMITES.texto) return invalido('corpo inválido');
  return json(await responder(banco(ctx), usuario.id, c.exercicio, texto), 201);
};

export const apagar: APIRoute = async (ctx) => {
  const usuario = await usuarioDo(ctx);
  if (!usuario) return naoLogado();
  const id = ctx.params.id;
  if (!id || !ID.test(id)) return invalido('id inválido');
  await apagarResposta(banco(ctx), usuario.id, id);
  return json({ ok: true });
};

export const enviarFoto: APIRoute = async (ctx) => {
  const usuario = await usuarioDo(ctx);
  if (!usuario) return naoLogado();
  const id = ctx.params.id;
  if (!id || !ID.test(id)) return invalido('id inválido');
  if (Number(ctx.request.headers.get('content-length') ?? 0) > LIMITES.foto + 100) return invalido('foto grande demais');
  const c = await corpoJson(ctx.request);
  if (!c || !fotoValida(c.dados)) return invalido('foto inválida');
  const idFoto = await anexarFoto(banco(ctx), usuario.id, id, c.dados);
  if (!idFoto) return invalido('resposta não encontrada ou com fotos demais');
  return json({ id: idFoto }, 201);
};

export const verFoto: APIRoute = async (ctx) => {
  const usuario = await usuarioDo(ctx);
  if (!usuario) return naoLogado();
  const id = ctx.params.id;
  if (!id || !ID.test(id)) return invalido('id inválido');
  const dados = await foto(banco(ctx), usuario.id, id);
  if (!dados) return json({ erro: 'não encontrada' }, 404);
  // foto nunca muda depois de enviada: o navegador guarda e não pede de novo
  return new Response(dados, { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'private, max-age=31536000, immutable' } });
};
