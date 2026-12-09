// ⚠️ PROVISÓRIO — NÃO SERÁ MANTIDO (ver LEIA-ME.md nesta pasta).
// Conexão própria, só com a tabela da viagem: o resto do site não enxerga esta tabela e ela não enxerga o resto.
import { drizzle } from 'drizzle-orm/d1';
import type { Env } from '../../lib/env';
import { churrasco, churrascoLista } from './schema';

export type BancoDoChurrasco = ReturnType<typeof bancoDoChurrasco>;
export const bancoDoChurrasco = (env: Env) => drizzle(env.DB as never, { schema: { churrasco, churrascoLista } });
