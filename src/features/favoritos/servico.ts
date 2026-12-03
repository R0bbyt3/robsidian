import { and, desc, eq } from 'drizzle-orm';
import type { Banco } from '../../db';
import { favorito } from './schema';

export async function ehFavorita(db: Banco, userId: string, nota: string): Promise<boolean> {
  const linha = await db
    .select({ nota: favorito.nota })
    .from(favorito)
    .where(and(eq(favorito.userId, userId), eq(favorito.nota, nota)))
    .get();
  return Boolean(linha);
}

export async function definir(db: Banco, userId: string, nota: string, sim: boolean) {
  if (sim) {
    await db.insert(favorito).values({ userId, nota, criadoEm: new Date() }).onConflictDoNothing();
  } else {
    await db.delete(favorito).where(and(eq(favorito.userId, userId), eq(favorito.nota, nota)));
  }
}

export async function listar(db: Banco, userId: string) {
  return db
    .select({ nota: favorito.nota, criadoEm: favorito.criadoEm })
    .from(favorito)
    .where(eq(favorito.userId, userId))
    .orderBy(desc(favorito.criadoEm))
    .all();
}
