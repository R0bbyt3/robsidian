-- PROVISÓRIO: escolhas da viagem (página /churrasco). Espelha src/features/churrasco/schema.ts.
CREATE TABLE `churrasco` (
  `pessoa` text PRIMARY KEY NOT NULL,
  `dados` text NOT NULL,
  `atualizado_em` integer NOT NULL
);
