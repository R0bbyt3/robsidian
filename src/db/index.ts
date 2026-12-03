import { drizzle } from 'drizzle-orm/d1';
import type { Env } from '../lib/env';
import * as schema from './schema';

export type Banco = ReturnType<typeof criarBanco>;

/** Cliente Drizzle a partir do binding D1 do request. */
export function criarBanco(env: Env) {
  // os tipos do D1 do workers-types e do drizzle divergem um pouco; o objeto é o mesmo
  return drizzle(env.DB as never, { schema });
}
