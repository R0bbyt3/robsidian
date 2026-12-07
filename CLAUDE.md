# robsidian — regras para o Claude

Site pessoal de estudos do Robbie (Engenharia de Computação, PUC-Rio), tipo um Obsidian na web. Leia `ARQUITETURA.md` antes de qualquer mudança estrutural: ele é a fonte das decisões. Se uma decisão mudar, atualize `ARQUITETURA.md` no mesmo commit.

## Idioma
- Interface, notas, nomes de pastas de conteúdo e mensagens de commit: **português do Brasil**.
- Código (variáveis, funções): pode ser em português quando for domínio (`nota`, `materia`, `progresso`), inglês quando for termo técnico consagrado.

## Comandos
- `npm run dev` – servidor local
- `npm run check` – astro check + tipos
- `npm run build` – **rodar antes de todo commit**; falha em frontmatter inválido, wikilink quebrado ou fórmula KaTeX inválida
- `npm run db:nova -- nome` – cria `migrations/000N_nome.sql` (escrever o SQL à mão, espelhando o `schema.ts`)
- `npm run db:migrate:local` – aplica as migrações no D1 local (`npm run preview` sobe o site com Cloudflare local)
- Deploy: automático no push na `main` (migra o D1 remoto e publica em robsidian.pages.dev)

Se não der para rodar o build no ambiente (sem acesso ao npm), faça push numa branch e confira o workflow `site` no GitHub Actions antes de levar para a `main`.

## Onde as coisas ficam
- Notas: `src/content/docs/<area>/<materia>/<slug>.mdx`. Áreas: `matematica`, `fisica`, `circuitos`, `computacao`.
- Áreas e matérias (fonte única, gera o menu): `src/lib/estrutura.mjs`.
- Blocos didáticos reutilizáveis (catálogo em `src/content/docs/guia/blocos.mdx`): genéricos em `src/blocos/`, notação/gráficos de exatas em `src/blocos/exatas/`, específicos de uma área em `src/blocos/<area>/`. Importar com `@/blocos/Nome.astro` ou `@/blocos/exatas/Nome.astro`.
- Componentes de página (índices, mapa, override do Starlight): `src/componentes/`.
- Tokens visuais (cores, tamanhos, fonte): `src/styles/tokens.css`. Componentes usam só `--rb-*` e `--sl-*`.
- Features com banco/servidor: `src/features/<nome>/` (`schema.ts`, `servico.ts`, `api.ts`, `componentes/`).
- Rotas de API: `src/pages/api/` – finas, só chamam `src/features/*/api.ts`.

## Como fazer
**Nota nova:** criar o `.mdx` na matéria certa com frontmatter completo (ver ARQUITETURA §4), usar blocos existentes e adicionar `[[wikilinks]]` / `relacionados` para notas ligadas. O índice da matéria se atualiza sozinho. A `tags` precisa ter o tipo (`teoria`, `cola`, `exercicio`, `simulado` ou `laboratorio`).

**Exercício:** todo `<Exercicio>` leva `id` único no formato `<materia>-<tema>-<n>` (ex.: `calculo-4-laplace-3`; só minúsculas, números e hífen). O `id` é o cadastro: com ele o exercício ganha o painel "Minha resposta" (feito, texto e fotos, várias respostas) e entra em `/exercicios/`. Antes de escolher, veja os ids da matéria (`grep -rn 'Exercicio id=' src/content/docs/<area>/<materia>`) e use o próximo número. **Nunca mudar nem reaproveitar um id publicado** (as respostas ficam presas a ele); tirar o exercício da nota "descadastra" sem apagar as respostas. Id repetido quebra o build.

**MDX:** não indentar conteúdo dentro de tags JSX e deixar linha em branco depois da tag de abertura e antes da de fechamento (senão `$$...$$` e parágrafos não são reconhecidos).

**Matéria nova:** adicionar em `src/lib/estrutura.mjs` e criar `src/content/docs/<area>/<slug>/index.mdx` (copiar de uma matéria existente).

**Bloco novo:** só se nenhum bloco existente servir. Nasce no nível mais específico que precisa (área → exatas → genérico) e sobe quando outra área usar. Props tipadas, CSS em escopo usando os tokens de `src/styles/`, funcionar impresso, exemplo no catálogo.

**Feature nova:** pasta nova em `src/features/` (`schema.ts`, `servico.ts`, `api.ts`, `componentes/`), reexportar o schema em `src/db/schema.ts`, `npm run db:nova -- nome` e escrever o SQL equivalente, rota fina em `src/pages/api/` com `export const prerender = false`. Toda rota começa com `usuarioDo(ctx)` (`src/features/auth/servico.ts`). No navegador, usar `api()` e `usuarioAtual()` de `src/features/auth/cliente.ts`. Feature com migração vai por branch.

**Dependência nova:** preferir libs mantidas e populares; carregar sob demanda (ilha `client:visible` ou import dinâmico) se for pesada.

## Regras firmes
- **Nunca** editar uma migração já commitada. Mudou o schema → migração nova.
- **Nunca** commitar segredos. Locais em `.dev.vars` (ignorado); produção via `wrangler secret put` e GitHub Secrets.
- Servidor leve: o plano grátis dá **10 ms de CPU por requisição**. Nada de hash de senha, processamento pesado ou renderizar nota no servidor. Notas são sempre pré-renderizadas.
- Toda rota de API checa sessão e papel no servidor.
- Conteúdo continua no git, mesmo quando existir editor no site.

## Estilo das notas (como o Robbie gosta)
- Direto e visual: explicação curta, depois exemplo, depois o que cai na prova.
- Exercícios **passo a passo**, cada passo com o porquê.
- Analogias físicas quando ajudam (circuito como água).
- Colas densas e imprimíveis.
- Notação matemática sempre em KaTeX, nunca em imagem.

## Commits
- Pequenos e descritivos, em português: `nota: transformada de Laplace em calculo-4`, `bloco: Exercicio com passos revelaveis`, `feature: favoritos`.
- Mudança pequena de conteúdo pode ir direto na `main` (deploy automático). Estrutural vai por PR.
