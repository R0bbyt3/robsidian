// Regras das respostas de exercício. Toda consulta filtra por user_id: ninguém vê a resposta de outro.
import { and, desc, eq, inArray, sql } from 'drizzle-orm';
import type { Banco } from '../../db';
import { exercicioEstado, resposta, respostaFoto } from './schema';

/** id do <Exercicio>: minúsculas, números e hífen. Ex.: "calculo-4-pulso-1". */
export const ID_EXERCICIO = /^[a-z0-9][a-z0-9-]{1,79}$/;
export const exercicioValido = (v: unknown): v is string => typeof v === 'string' && ID_EXERCICIO.test(v);

export const LIMITES = {
  texto: 20_000,
  fotosPorResposta: 6,
  /** tamanho da data URL (≈ 1 MB de imagem) */
  foto: 1_400_000,
  idsPorConsulta: 50,
};
const FOTO = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/;
export const fotoValida = (v: unknown): v is string => typeof v === 'string' && v.length <= LIMITES.foto && FOTO.test(v);

const novoId = () => crypto.randomUUID();

export type RespostaVista = { id: string; texto: string; criadoEm: number; fotos: string[] };
export type ExercicioVisto = { feito: boolean; respostas: RespostaVista[] };

/** Estado e respostas (sem os bytes das fotos, só os ids) de vários exercícios de uma vez: uma página = uma consulta. */
export async function doUsuario(db: Banco, userId: string, ids: string[]): Promise<Record<string, ExercicioVisto>> {
  const saida: Record<string, ExercicioVisto> = Object.fromEntries(ids.map((id) => [id, { feito: false, respostas: [] }]));
  if (!ids.length) return saida;
  const [estados, respostas] = await Promise.all([
    db
      .select({ exercicio: exercicioEstado.exercicio, feito: exercicioEstado.feito })
      .from(exercicioEstado)
      .where(and(eq(exercicioEstado.userId, userId), inArray(exercicioEstado.exercicio, ids)))
      .all(),
    db
      .select({ id: resposta.id, exercicio: resposta.exercicio, texto: resposta.texto, criadoEm: resposta.criadoEm })
      .from(resposta)
      .where(and(eq(resposta.userId, userId), inArray(resposta.exercicio, ids)))
      .orderBy(desc(resposta.criadoEm))
      .all(),
  ]);
  for (const e of estados) saida[e.exercicio].feito = e.feito;
  const fotos = respostas.length
    ? await db
        .select({ id: respostaFoto.id, respostaId: respostaFoto.respostaId })
        .from(respostaFoto)
        .where(and(eq(respostaFoto.userId, userId), inArray(respostaFoto.respostaId, respostas.map((r) => r.id))))
        .orderBy(respostaFoto.criadoEm)
        .all()
    : [];
  for (const r of respostas)
    saida[r.exercicio].respostas.push({
      id: r.id,
      texto: r.texto,
      criadoEm: r.criadoEm.getTime(),
      fotos: fotos.filter((f) => f.respostaId === r.id).map((f) => f.id),
    });
  return saida;
}

/** Resumo de tudo que a pessoa já marcou ou respondeu (para a página de progresso). */
export async function resumo(db: Banco, userId: string) {
  const [estados, contagem] = await Promise.all([
    db.select({ exercicio: exercicioEstado.exercicio, feito: exercicioEstado.feito }).from(exercicioEstado).where(eq(exercicioEstado.userId, userId)).all(),
    db
      .select({ exercicio: resposta.exercicio, n: sql<number>`count(*)`, ultima: sql<number>`max(${resposta.criadoEm})` })
      .from(resposta)
      .where(eq(resposta.userId, userId))
      .groupBy(resposta.exercicio)
      .all(),
  ]);
  const itens: Record<string, { feito: boolean; respostas: number; ultima: number | null }> = {};
  for (const e of estados) itens[e.exercicio] = { feito: e.feito, respostas: 0, ultima: null };
  for (const c of contagem) itens[c.exercicio] = { feito: itens[c.exercicio]?.feito ?? false, respostas: Number(c.n), ultima: Number(c.ultima) };
  return itens;
}

export async function marcarFeito(db: Banco, userId: string, exercicio: string, feito: boolean) {
  const agora = new Date();
  await db
    .insert(exercicioEstado)
    .values({ userId, exercicio, feito, atualizadoEm: agora })
    .onConflictDoUpdate({ target: [exercicioEstado.userId, exercicioEstado.exercicio], set: { feito, atualizadoEm: agora } });
}

/** Cria uma resposta (as fotos vêm depois, uma por requisição) e marca o exercício como feito. */
export async function responder(db: Banco, userId: string, exercicio: string, texto: string) {
  const id = novoId();
  const agora = new Date();
  await db.batch([
    db.insert(resposta).values({ id, userId, exercicio, texto, criadoEm: agora }),
    db
      .insert(exercicioEstado)
      .values({ userId, exercicio, feito: true, atualizadoEm: agora })
      .onConflictDoUpdate({ target: [exercicioEstado.userId, exercicioEstado.exercicio], set: { feito: true, atualizadoEm: agora } }),
  ]);
  return { id, criadoEm: agora.getTime() };
}

/** Anexa uma foto a uma resposta da própria pessoa. null = resposta não existe, não é dela ou já tem fotos demais. */
export async function anexarFoto(db: Banco, userId: string, respostaId: string, dados: string) {
  const dona = await db.select({ id: resposta.id }).from(resposta).where(and(eq(resposta.id, respostaId), eq(resposta.userId, userId))).get();
  if (!dona) return null;
  const [{ n }] = await db.select({ n: sql<number>`count(*)` }).from(respostaFoto).where(eq(respostaFoto.respostaId, respostaId)).all();
  if (Number(n) >= LIMITES.fotosPorResposta) return null;
  const id = novoId();
  await db.insert(respostaFoto).values({ id, respostaId, userId, dados, criadoEm: new Date() });
  return id;
}

export async function foto(db: Banco, userId: string, id: string) {
  const linha = await db.select({ dados: respostaFoto.dados }).from(respostaFoto).where(and(eq(respostaFoto.id, id), eq(respostaFoto.userId, userId))).get();
  return linha?.dados ?? null;
}

export async function apagarResposta(db: Banco, userId: string, id: string) {
  await db.batch([
    db.delete(respostaFoto).where(and(eq(respostaFoto.respostaId, id), eq(respostaFoto.userId, userId))),
    db.delete(resposta).where(and(eq(resposta.id, id), eq(resposta.userId, userId))),
  ]);
}
