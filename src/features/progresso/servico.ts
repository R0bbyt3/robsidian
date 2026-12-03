import { and, desc, eq } from 'drizzle-orm';
import type { Banco } from '../../db';
import { progresso, STATUS, type Status } from './schema';

export const statusValido = (v: unknown): v is Status => typeof v === 'string' && (STATUS as readonly string[]).includes(v);

export async function statusDa(db: Banco, userId: string, nota: string): Promise<Status | null> {
  const linha = await db
    .select({ status: progresso.status })
    .from(progresso)
    .where(and(eq(progresso.userId, userId), eq(progresso.nota, nota)))
    .get();
  return linha?.status ?? null;
}

/** status null apaga a marcação. */
export async function marcar(db: Banco, userId: string, nota: string, status: Status | null) {
  if (status === null) {
    await db.delete(progresso).where(and(eq(progresso.userId, userId), eq(progresso.nota, nota)));
    return;
  }
  const agora = new Date();
  await db
    .insert(progresso)
    .values({ userId, nota, status, atualizadoEm: agora })
    .onConflictDoUpdate({ target: [progresso.userId, progresso.nota], set: { status, atualizadoEm: agora } });
}

export async function listar(db: Banco, userId: string) {
  return db
    .select({ nota: progresso.nota, status: progresso.status, atualizadoEm: progresso.atualizadoEm })
    .from(progresso)
    .where(eq(progresso.userId, userId))
    .orderBy(desc(progresso.atualizadoEm))
    .all();
}
