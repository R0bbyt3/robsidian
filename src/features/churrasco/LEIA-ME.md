# ⚠️ churrasco — PROVISÓRIO, NÃO SERÁ MANTIDO

Página avulsa para um grupo de amigos escolher a comida de uma viagem. **Não faz parte do robsidian**: só usa a mesma hospedagem e o mesmo D1 para não ter que subir outra coisa. Depois da viagem, **apagar tudo**. Ninguém deve construir em cima disto nem copiar o padrão (principalmente a falta de login).

## O que é
- `/churrasco/` — a pessoa escolhe o nome (sem senha, por decisão do Robbie) e marca, por etapa da viagem, até 3 favoritos (1 voto dividido entre eles) e o que não consome. Salva sozinho.
- `/churrasco/dashboard/` — resultados de todo mundo.
- Fora do Starlight e do design system; `noindex`, fora da busca, sem link no site.

## Onde está (tudo que existe da feature)
- `src/features/churrasco/` — opções (`opcoes.ts`), tabela (`schema.ts`), conexão própria (`banco.ts`), regras (`servico.ts`), rotas (`api.ts`), este arquivo.
- `src/pages/churrasco/` — `index.astro` e `dashboard.astro`.
- `src/pages/api/churrasco.ts` — rota fina.
- `migrations/0003_churrasco.sql` — tabela `churrasco`.

## Banco separado (no código)
A tabela **não** é reexportada em `src/db/schema.ts` e a feature **não** usa `criarBanco`: abre a própria conexão em `banco.ts`, que só conhece a tabela `churrasco`. Fisicamente fica no mesmo D1.

## Como remover
1. Nova migração (`npm run db:nova -- remove_churrasco`) com `DROP TABLE churrasco;` (nunca editar a 0003).
2. Apagar `src/features/churrasco/`, `src/pages/churrasco/` e `src/pages/api/churrasco.ts`.
3. Tirar a seção "Provisórias" do `ARQUITETURA.md`.
