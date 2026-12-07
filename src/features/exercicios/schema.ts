// Respostas dos exercícios. O exercício não é cadastrado no banco: ele é só o `id` do bloco <Exercicio id="…"> nas notas.
// Mudou algo aqui? Migração nova com o SQL equivalente (ver migrations/0002_exercicios.sql).
import { sqliteTable, text, integer, primaryKey, index } from 'drizzle-orm/sqlite-core';
import { user } from '../auth/schema';

const quando = (nome: string) => integer(nome, { mode: 'timestamp_ms' });
const dono = () =>
  text('user_id')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' });

/** Feito ou não, por (pessoa, exercício). Sem linha = não feito. */
export const exercicioEstado = sqliteTable(
  'exercicio_estado',
  {
    userId: dono(),
    exercicio: text('exercicio').notNull(),
    feito: integer('feito', { mode: 'boolean' }).notNull(),
    atualizadoEm: quando('atualizado_em').notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.exercicio] })],
);

/** Cada envio é uma resposta nova: dá para responder o mesmo exercício várias vezes. */
export const resposta = sqliteTable(
  'resposta',
  {
    id: text('id').primaryKey(),
    userId: dono(),
    exercicio: text('exercicio').notNull(),
    texto: text('texto').notNull().default(''),
    criadoEm: quando('criado_em').notNull(),
  },
  (t) => [index('resposta_user_ex_idx').on(t.userId, t.exercicio)],
);

/**
 * Foto de uma resposta, já comprimida no navegador (JPEG, até ~1 MB) e guardada como data URL.
 * Fica no D1 para não depender do R2; o servidor só guarda e devolve o texto, sem processar (limite de 10 ms de CPU).
 */
export const respostaFoto = sqliteTable(
  'resposta_foto',
  {
    id: text('id').primaryKey(),
    respostaId: text('resposta_id')
      .notNull()
      .references(() => resposta.id, { onDelete: 'cascade' }),
    userId: dono(),
    dados: text('dados').notNull(),
    criadoEm: quando('criado_em').notNull(),
  },
  (t) => [index('resposta_foto_resposta_idx').on(t.respostaId)],
);
