// Tabelas do Better Auth (user, session, account, verification) + coluna `role`.
// Os nomes das propriedades (camelCase) são os que o Better Auth espera; as colunas no banco são snake_case.
// Mudou algo aqui? Crie uma migração nova (npm run db:nova -- nome) com o SQL equivalente.
import { sqliteTable, text, integer, index, uniqueIndex } from 'drizzle-orm/sqlite-core';

const quando = (nome: string) => integer(nome, { mode: 'timestamp_ms' });

export const user = sqliteTable(
  'user',
  {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    email: text('email').notNull(),
    emailVerified: integer('email_verified', { mode: 'boolean' }).notNull().default(false),
    image: text('image'),
    role: text('role', { enum: ['admin', 'leitor'] }).notNull().default('leitor'),
    createdAt: quando('created_at').notNull(),
    updatedAt: quando('updated_at').notNull(),
  },
  (t) => [uniqueIndex('user_email_unique').on(t.email)],
);

export const session = sqliteTable(
  'session',
  {
    id: text('id').primaryKey(),
    expiresAt: quando('expires_at').notNull(),
    token: text('token').notNull(),
    createdAt: quando('created_at').notNull(),
    updatedAt: quando('updated_at').notNull(),
    ipAddress: text('ip_address'),
    userAgent: text('user_agent'),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
  },
  (t) => [uniqueIndex('session_token_unique').on(t.token), index('session_user_idx').on(t.userId)],
);

export const account = sqliteTable(
  'account',
  {
    id: text('id').primaryKey(),
    accountId: text('account_id').notNull(),
    providerId: text('provider_id').notNull(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    accessToken: text('access_token'),
    refreshToken: text('refresh_token'),
    idToken: text('id_token'),
    accessTokenExpiresAt: quando('access_token_expires_at'),
    refreshTokenExpiresAt: quando('refresh_token_expires_at'),
    scope: text('scope'),
    password: text('password'),
    createdAt: quando('created_at').notNull(),
    updatedAt: quando('updated_at').notNull(),
  },
  (t) => [index('account_user_idx').on(t.userId)],
);

export const verification = sqliteTable(
  'verification',
  {
    id: text('id').primaryKey(),
    identifier: text('identifier').notNull(),
    value: text('value').notNull(),
    expiresAt: quando('expires_at').notNull(),
    createdAt: quando('created_at'),
    updatedAt: quando('updated_at'),
  },
  (t) => [index('verification_identifier_idx').on(t.identifier)],
);
