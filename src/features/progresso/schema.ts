import { sqliteTable, text, integer, primaryKey } from 'drizzle-orm/sqlite-core';
import { user } from '../auth/schema';

export const STATUS = ['lendo', 'entendi', 'revisar'] as const;
export type Status = (typeof STATUS)[number];

/** Uma linha por (pessoa, nota). Sem linha = nota sem status. */
export const progresso = sqliteTable(
  'progresso',
  {
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    nota: text('nota').notNull(),
    status: text('status', { enum: STATUS }).notNull(),
    atualizadoEm: integer('atualizado_em', { mode: 'timestamp_ms' }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.nota] })],
);
