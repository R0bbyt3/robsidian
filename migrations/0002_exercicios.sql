-- Feature exercicios: feito/não feito e respostas (texto + fotos) por exercício.
-- Espelha src/features/exercicios/schema.ts.

CREATE TABLE `exercicio_estado` (
  `user_id` text NOT NULL REFERENCES `user`(`id`) ON DELETE CASCADE,
  `exercicio` text NOT NULL,
  `feito` integer NOT NULL,
  `atualizado_em` integer NOT NULL,
  PRIMARY KEY (`user_id`, `exercicio`)
);

CREATE TABLE `resposta` (
  `id` text PRIMARY KEY NOT NULL,
  `user_id` text NOT NULL REFERENCES `user`(`id`) ON DELETE CASCADE,
  `exercicio` text NOT NULL,
  `texto` text DEFAULT '' NOT NULL,
  `criado_em` integer NOT NULL
);
CREATE INDEX `resposta_user_ex_idx` ON `resposta` (`user_id`, `exercicio`);

CREATE TABLE `resposta_foto` (
  `id` text PRIMARY KEY NOT NULL,
  `resposta_id` text NOT NULL REFERENCES `resposta`(`id`) ON DELETE CASCADE,
  `user_id` text NOT NULL REFERENCES `user`(`id`) ON DELETE CASCADE,
  `dados` text NOT NULL,
  `criado_em` integer NOT NULL
);
CREATE INDEX `resposta_foto_resposta_idx` ON `resposta_foto` (`resposta_id`);
