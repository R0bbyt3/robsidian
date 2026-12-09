# ⚠️ churrasco — PROVISÓRIO, NÃO SERÁ MANTIDO

Página avulsa para um grupo de amigos escolher a comida de uma viagem. **Não faz parte do robsidian**: só usa a mesma hospedagem e o mesmo D1 para não ter que subir outra coisa. Depois da viagem, **apagar tudo**. Ninguém deve construir em cima disto nem copiar o padrão (principalmente a falta de login).

## O que é
- `/churrasco/` — a pessoa escolhe o nome (sem senha, por decisão do Robbie) e marca, por etapa da viagem, até 3 favoritos (1 voto dividido entre eles) e o que não consome. Salva sozinho.
- `/churrasco/dashboard/` — resultados de todo mundo.
- `/lista/` — lista de compras da viagem. Os itens ficam em `lista.json` (para mudar a lista: editar o JSON e fazer deploy). O "comprado" é sincronizado entre aparelhos pela tabela `churrasco_lista` (`/api/churrasco-lista`), preso ao `id` do item: **manter o `id` quando o item continua o mesmo**, mesmo mudando nome, quantidade ou preço, para não perder a marcação. Item novo ganha id novo; item removido some da página (a linha antiga no banco é ignorada).
- Fora do Starlight e do design system; `noindex`, fora da busca, sem link no site.

## Onde está (tudo que existe da feature)
- `src/features/churrasco/` — opções (`opcoes.ts`), tabela (`schema.ts`), conexão própria (`banco.ts`), regras (`servico.ts`), rotas (`api.ts`), este arquivo.
- `src/pages/churrasco/` — `index.astro` e `dashboard.astro`.
- `src/pages/lista.astro`, `src/features/churrasco/lista.json`, `src/features/churrasco/lista.ts`, `src/pages/api/churrasco-lista.ts` — a lista de compras.
- `src/pages/api/churrasco.ts` — rota fina.
- `migrations/0003_churrasco.sql` — tabela `churrasco`.
- `migrations/0004_churrasco_lista.sql` — tabela `churrasco_lista`.

## Banco separado (no código)
A tabela **não** é reexportada em `src/db/schema.ts` e a feature **não** usa `criarBanco`: abre a própria conexão em `banco.ts`, que só conhece a tabela `churrasco`. Fisicamente fica no mesmo D1.

## Como remover
1. Nova migração (`npm run db:nova -- remove_churrasco`) com `DROP TABLE churrasco; DROP TABLE churrasco_lista;` (nunca editar a 0003).
2. Apagar `src/features/churrasco/`, `src/pages/churrasco/`, `src/pages/lista.astro`, `src/pages/api/churrasco.ts` e `src/pages/api/churrasco-lista.ts`.
3. Tirar a seção "Provisórias" do `ARQUITETURA.md`.
