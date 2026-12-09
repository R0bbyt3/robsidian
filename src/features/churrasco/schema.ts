// ⚠️ PROVISÓRIO — NÃO SERÁ MANTIDO (ver LEIA-ME.md nesta pasta).
// Escolhas da viagem: uma linha por pessoa, as escolhas em JSON.
// SEPARADO do banco do site no código: NÃO é reexportado em src/db/schema.ts; a feature abre a própria conexão (banco.ts).
// Fica no mesmo D1 só por praticidade.
import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

export const churrasco = sqliteTable('churrasco', {
  pessoa: text('pessoa').primaryKey(),
  dados: text('dados').notNull(),
  atualizadoEm: integer('atualizado_em', { mode: 'timestamp_ms' }).notNull(),
});

// /lista: o que já foi comprado. Uma linha por item (id de lista.json). Sem login, igual ao resto da feature.
export const churrascoLista = sqliteTable('churrasco_lista', {
  id: text('id').primaryKey(),
  comprado: integer('comprado', { mode: 'boolean' }).notNull(),
  atualizadoEm: integer('atualizado_em', { mode: 'timestamp_ms' }).notNull(),
});
