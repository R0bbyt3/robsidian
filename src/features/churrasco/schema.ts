// PROVISÓRIO: escolhas da viagem (página /churrasco). Uma linha por pessoa, as escolhas em JSON.
// Para remover: migração com DROP TABLE churrasco e apagar a pasta da feature, a rota e a página.
import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

export const churrasco = sqliteTable('churrasco', {
  pessoa: text('pessoa').primaryKey(),
  dados: text('dados').notNull(),
  atualizadoEm: integer('atualizado_em', { mode: 'timestamp_ms' }).notNull(),
});
