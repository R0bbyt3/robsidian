-- PROVISÓRIO: itens já comprados da lista da viagem (página /lista). Espelha churrascoLista em src/features/churrasco/schema.ts.
CREATE TABLE `churrasco_lista` (
  `id` text PRIMARY KEY NOT NULL,
  `comprado` integer NOT NULL,
  `atualizado_em` integer NOT NULL
);
