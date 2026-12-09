# Arquitetura do robsidian

Um "Obsidian pessoal" na web: notas de estudo organizadas por área e matéria, com links entre si, blocos interativos reutilizáveis, login e banco de dados. Tudo escrito com ajuda de LLM (Claude Code), publicado automaticamente a cada push, e hospedado de graça.

> Este documento é a fonte das decisões. Se algo aqui mudar, atualize este arquivo no mesmo commit.

---

## 1. Princípios

1. **Montar com peças prontas.** Preferir bibliotecas e integrações mantidas pela comunidade a escrever do zero. Código próprio só para o que é específico do projeto (os blocos didáticos).
2. **Conteúdo no git, pessoas no banco.** Notas são arquivos versionados no repositório. O banco guarda só o que é de usuários: contas, progresso, favoritos, comentários.
3. **Estático por padrão.** Toda nota é pré-renderizada no build. Só rotas de API (login, progresso) rodam no servidor. Isso mantém o site rápido e dentro do plano grátis (ver seção 9).
4. **Tudo é módulo.** Cada funcionalidade nova é uma pasta em `src/features/` com seu schema, migração, rotas e componentes. Adicionar ou remover uma feature não mexe no resto.
5. **Um bloco, muitos usos.** Padrões didáticos (fórmula, cola, exercício passo a passo, simulador) viram componentes. Uma nota nova é texto + componentes.
6. **De qualquer aparelho.** Editar = pedir ao Claude Code (web, celular ou PC) → commit → CI publica. Nenhum passo manual depois do setup.

---

## 2. Stack

| Camada | Escolha | Por quê |
|---|---|---|
| Framework | **Astro** | Feito para sites de conteúdo; MDX nativo; ilhas interativas (só carrega JS onde precisa); aceita componentes React/Svelte/Vue/vanilla, então qualquer lib do npm serve |
| Tema base | **Starlight** (Astro) | Busca (Pagefind), modo escuro, navegação anterior/próximo, responsivo e acessível prontos. O menu lateral é próprio (`src/componentes/MenuLateral.astro`): mostra só a seção atual (tema no canto com seta de voltar + subtópicos) e pode ser escondido, sem repetir a árvore de áreas |
| Hospedagem | **Cloudflare Pages** (`robsidian.pages.dev`) via `@astrojs/cloudflare` | Grátis; páginas estáticas sem limite; só `src/pages/api/*` roda no servidor |
| Banco | **Cloudflare D1** (SQLite), banco `robsidian` | Grátis; migrações SQL em `migrations/` aplicadas pelo CI |
| ORM / migrações | **Drizzle ORM** (consultas tipadas) + SQL escrito à mão em `migrations/` | Schema TS espelha o SQL; sem drizzle-kit para não ter dois sistemas de migração |
| Login | **Better Auth** com OAuth **GitHub** (Google depois) | Open source, roda na Cloudflare, adaptador Drizzle. Sem senha (hash estoura os 10 ms de CPU do plano grátis). Cadastro = primeiro login |
| Arquivos | **Cloudflare R2** | PDFs de prova, imagens grandes. 10 GB grátis |
| CI/CD | **GitHub Actions** | Repo público → minutos ilimitados |
| Linguagem | **TypeScript** estrito | |
| Fonte | **Atkinson Hyperlegible** (uma família para tudo) + KaTeX para matemática | Feita para máxima legibilidade; fonte única no site inteiro |


Versões: usar as mais recentes estáveis no momento da instalação e fixar no `package-lock.json`. Seguir a doc oficial de cada lib para a integração com Cloudflare (as APIs mudam).

### Bibliotecas por área (adicionar conforme a necessidade, não tudo de uma vez)

| Uso | Biblioteca |
|---|---|
| Fórmulas | `remark-math` + `rehype-katex` (KaTeX) |
| Gráficos de funções interativos | Mafs (React) ou JSXGraph |
| Gráficos de dados | Observable Plot ou Plotly |
| Diagramas | Mermaid (`rehype-mermaid` ou componente) |
| Código com destaque | Shiki (já vem no Astro) |
| Python no navegador | Pyodide (carregado sob demanda, só na nota que usa) |
| Circuitos | CircuitJS (Falstad) embutido via `<iframe>` |
| Física / simulações | Matter.js |
| Desenho à mão | Excalidraw ou tldraw (fase futura) |
| Wikilinks `[[Nota]]` | plugin remark de wikilinks (ex.: `remark-wiki-link`) adaptado às rotas do site |

---

## 3. Estrutura do repositório

```
robsidian/
├── ARQUITETURA.md          ← este arquivo
├── CLAUDE.md               ← regras para o Claude Code
├── astro.config.mjs
├── wrangler.jsonc          ← bindings: D1 (DB), R2 (ARQUIVOS)
├── drizzle.config.ts
├── migrations/             ← SQL gerado pelo drizzle-kit (nunca editar um já aplicado)
├── public/                 ← arquivos estáticos pequenos
├── .github/workflows/
│   ├── ci.yml              ← em PR: checa e builda
│   └── deploy.yml          ← em push na main: migra o D1 e publica
└── src/
    ├── content/
    │   └── docs/           ← AS NOTAS (Starlight lê daqui)
    │       ├── index.mdx               ← página inicial (mapa das áreas)
    │       ├── matematica/
    │       │   ├── index.mdx
    │       │   ├── calculo-1/ … calculo-4/
    │       │   └── algebra-linear-1/  algebra-linear-2/
    │       ├── fisica/
    │       │   └── fisica-1/  fisica-2/  fisica-3/
    │       ├── circuitos/
    │       │   └── circuitos-1/  circuitos-2/
    │       └── computacao/
    │           └── estruturas-de-dados/  modelagem/  arquitetura/  …
    ├── content.config.ts   ← schema do frontmatter (zod)
    ├── blocos/             ← componentes didáticos reutilizáveis (seção 5)
    ├── features/           ← módulos com banco/servidor (seção 6)
    │   ├── auth/
    │   ├── progresso/
    │   └── favoritos/
    ├── db/
    │   ├── index.ts        ← cria o cliente Drizzle a partir do binding D1
    │   └── schema.ts       ← reexporta os schemas de cada feature
    ├── lib/                ← utilitários puros (sem UI)
    ├── styles/             ← tokens e CSS global (sobrescreve Starlight)
    └── pages/api/          ← rotas SSR finas que chamam as features
```

Cada matéria é uma pasta com `index.mdx` (visão geral, roteiro, links para as notas) e uma nota por tópico, ex.: `matematica/calculo-4/transformada-de-fourier.mdx`.

---

## 4. Notas

### Frontmatter

```yaml
---
title: Transformada de Fourier
description: Da série à transformada, pares e propriedades.
area: matematica            # matematica | fisica | circuitos | computacao
materia: calculo-4
tags: [fourier, sinais]
status: pronto              # rascunho | pronto
relacionados: [convolucao, euler-e-complexos]   # slugs, viram "veja também"
origem: https://claude.ai/artifact/...          # opcional: artefato de onde veio
---
```

O schema fica em `src/content.config.ts`, estendendo o do Starlight. Build falha se o frontmatter estiver errado.

### Links entre notas

- `[[slug]]` ou `[[slug|texto]]` → link interno resolvido pelo plugin de wikilinks.
- Link quebrado = erro no CI (checagem de links).
- **Backlinks** ("quem aponta para esta nota") e **grafo** são gerados no build a partir dos wikilinks e de `relacionados` (fase 4).

### Tipos de nota (convenção de nome do arquivo não muda; o tipo vai em `tags`)

- `teoria` – explicação de um tópico
- `cola` – folha de fórmulas, otimizada para impressão
- `exercicio` – questão resolvida passo a passo
- `simulado` – conjunto de exercícios no formato de prova
- `laboratorio` – página interativa grande (ex.: o Lab de Sinais)

---

## 5. Blocos (padrões reutilizáveis)

Já existem (fase 0): `Formula`, `Cola`, `Exercicio` + `Passo` + `Resultado`, `Aviso`, `Analogia`, `Spoiler`, `Lembrete`. Também: `[[wikilinks]]` com checagem no build, "Veja também" e "Mencionada em" (backlinks) no fim de cada nota, índices de matéria automáticos e impressão limpa.

### Sistema visual (herdado do Lab de Sinais)
- 6 tamanhos de texto (`--rb-fs-xs` … `--rb-fs-xl`), 2 pesos, 2 raios, 1 medida de leitura (`--rb-medida`).
- Cores: azul/laranja/verde para dados e gráficos, roxo (`--rb-foco`) para interação e destaque, verde também para resultado. Estados (ok / atenção / ruim): verde, amarelo (`--rb-amarelo`), vermelho.
- Destaques com **fio à esquerda**, sem caixa pesada. Caixa só para o que se consulta (cola, lembrete) ou se mexe (simulador).
- Rótulos em versalete (`.rb-rotulo`), um estilo só.
- Tema claro e escuro.


Um arquivo por bloco, importáveis em qualquer MDX. Todos têm de funcionar sem JS quando possível (conteúdo visível no HTML) e ser imprimíveis. Três níveis:

- `src/blocos/` — **genéricos** (estrutura didática, qualquer matéria).
- `src/blocos/exatas/` — **notação e gráficos** de matemática, física e circuitos.
- `src/blocos/<area>/` — só o que não serve em outra área. O bloco nasce no nível mais específico que precisa e sobe quando uma segunda área usar.

| Nível | Bloco | Para quê |
|---|---|---|
| genérico | `<Cola>` | Folha de cola (grade densa, CSS de impressão) |
| genérico | `<Exercicio id>` + `<Passo>` + `<Resultado>` | Resolução passo a passo revelável; `Resultado` tem slot `conferir`. O `id` liga às respostas (feature `exercicios`) |
| genérico | `<Botoes>` + `<Botao>`, `<CaixaEstado>` | Controles e veredito padrão dos blocos interativos (`estado.ts`: `mostrarEstado`, `marcarEscolha`) |
| genérico | `<Spoiler>` | Esconde resposta até clicar |
| genérico | `<Analogia>` | Caixa de analogia (ex.: circuito como água) |
| genérico | `<Aviso tipo="ideia\|dica\|cai-na-prova\|pegadinha">` | Destaques didáticos |
| genérico | `<Lembrete nota>` | Traz um trecho de outra nota |
| genérico | `<Comparacao esquerda direita>` | Duas coisas lado a lado (empilha no celular) |
| genérico | `<Plano etapas>` | Barra fixa com as etapas de um simulado |
| exatas | `<Formula tex nome>` | Fórmula em destaque; clique abre a explicação |
| exatas | `<Grafico f x …>` | Gráfico de função (contínuo ou discreto) gerado no build, SVG sem JS |
| exatas | `<TabelaDePares pares>` | Pares de transformada / identidades, TeX no build |
| circuitos | `<Pinagem nome esquerda direita>` | Componente com pinos e o papel de cada um (energia, terra, sinal, motor…) |
| circuitos | `<LabMotorDePasso parte>` + `desenho.ts` | Laboratório de fonte/driver/motor em partes; `desenho.ts` tem as peças de desenho reutilizáveis |
| futuro | `<Simulador>`, `<Tabela>` com busca, `circuitos/Circuito`, `computacao/…` | Interativos em ilha, carregados sob demanda |

Regras: props tipadas, sem estado global, CSS em escopo do componente usando os tokens de `src/styles/`. Bloco novo → exemplo de uso em `src/content/docs/guia/blocos.mdx` (catálogo).

Origem: os blocos do "Laboratório de Sinais EDSS" (artefato) já implementam vários desses padrões; extrair de lá ao migrar.

---

## 6. Features (módulos com servidor)

Cada feature em `src/features/<nome>/`:

```
features/progresso/
├── schema.ts      ← tabelas Drizzle desta feature
├── servico.ts     ← regras de negócio (funções puras + acesso ao db)
├── api.ts         ← handlers usados por src/pages/api/progresso/*.ts
└── componentes/   ← UI (ilhas) desta feature
```

`src/db/schema.ts` reexporta todos os `schema.ts`. Adicionar uma feature = criar a pasta, reexportar o schema, `npm run db:generate`, criar a rota em `pages/api/`. Remover = o inverso + migração de drop.

### Features iniciais (fase 2, prontas)

Rotas: `/api/auth/*` (Better Auth), `GET /api/estado?nota=`, `GET|PUT /api/progresso`, `GET|PUT /api/favoritos`, `/api/exercicios/*`. Página `/conta/` (entrar, sair, favoritas, progresso). Barra "Lendo / Entendi / Revisar · Favoritar" no topo das notas.

Economia do plano grátis: quem nunca entrou não faz requisição ao servidor (marca `rb-logado` no localStorage); a sessão fica num cookie assinado por 5 min (`cookieCache`) para poupar o D1.

- **auth** – Better Auth (Google + GitHub). Tabelas padrão do Better Auth (`user`, `session`, `account`, `verification`) + coluna `role` (`admin` | `leitor`). Quem tem e-mail em `ADMIN_EMAILS` vira admin no primeiro login.
- **progresso** – `progresso(user_id, nota_slug, status, atualizado_em)`; status: `lendo` | `entendi` | `revisar`.
- **favoritos** – `favorito(user_id, nota_slug, criado_em)`.
- **exercicios** – respostas por exercício. O exercício **não é cadastrado no banco**: é o `id` do `<Exercicio id="…">` na nota (regras no CLAUDE.md). Tabelas: `exercicio_estado(user_id, exercicio, feito)`, `resposta(id, user_id, exercicio, texto, criado_em)` (várias por exercício) e `resposta_foto(id, resposta_id, user_id, dados)`. Fotos são comprimidas no navegador (JPEG, lado maior ≤ 1600 px, ≤ ~1 MB) e guardadas como data URL no D1: sem R2 por enquanto (exigiria ativar cobrança na Cloudflare e dar permissão ao token), e o servidor só guarda e devolve texto, sem processar. Se o banco crescer, migrar as fotos para o R2. Rotas em `src/features/exercicios/api.ts`; painel em `componentes/MinhaResposta.astro` (dentro do `<Exercicio>`); página `/exercicios/` lista tudo pelo build (`src/lib/exercicios.ts`, que também barra id repetido). Sem login, o painel só convida a entrar.

### Provisórias

- **churrasco** (`/churrasco/`, `/churrasco/dashboard/` e a lista de compras `/lista/`) — ⚠️ **PROVISÓRIA, NÃO SERÁ MANTIDA.** Escolhas de comida de uma viagem com amigos; não faz parte do robsidian, só usa a mesma hospedagem e o mesmo D1. Fora do Starlight e do design system, sem link no site, `noindex`, fora da busca. **Sem login por decisão do Robbie** (única rota que não chama `usuarioDo`; aceita só os nomes e ids de `opcoes.ts`). Banco separado no código: as tabelas `churrasco` e `churrasco_lista` não entram em `src/db/schema.ts` e a feature usa a própria conexão (`banco.ts`). Tudo, inclusive como remover, em `src/features/churrasco/LEIA-ME.md`.

### Futuras (cada uma é uma pasta nova)

- **comentarios** – comentários por nota.
- **editor** – editar nota pelo site: admin edita o MDX e o servidor cria um commit via API do GitHub (o conteúdo continua no git).
- **flashcards** – revisão espaçada gerada a partir de `<Formula>` e `<Exercicio>`.
- **uploads** – PDFs de provas no R2, vinculados à matéria.

---

## 7. Login e permissões

- **Público lê tudo** sem login.
- **Qualquer pessoa pode criar conta** (Google ou GitHub) para salvar progresso e favoritos.
- **Admin** (o dono) tem acesso às features de edição quando existirem.
- Sessão por cookie httpOnly do Better Auth. Rotas de API checam sessão e papel no servidor; nunca confiar no cliente.

---

## 8. Pipeline (CI/CD)

### Job `build` (`.github/workflows/site.yml`) – em todo push e PR

1. `npm ci`
2. `npm run check` (astro check + tsc)
3. `npm run lint`
4. `npm run build` (falha em frontmatter inválido e wikilink quebrado)

### Job `deploy` (mesmo `site.yml`) – em push na `main`, depois do build

1. Confere se os 5 segredos existem (erro claro se faltar algum)
2. Cria o projeto `robsidian` no Pages se ainda não existir
3. `wrangler d1 migrations apply robsidian --remote`
4. Envia `BETTER_AUTH_SECRET`, `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` ao Pages
5. `wrangler pages deploy dist`

### Segredos

| Onde | Nome | Para quê |
|---|---|---|
| GitHub → Secrets | `CLOUDFLARE_API_TOKEN` | token `robsidian-ci` (D1 edit, Pages edit, Workers scripts edit; só esta conta) |
| GitHub → Secrets | `CLOUDFLARE_ACCOUNT_ID` | conta da Cloudflare |
| GitHub → Secrets | `BETTER_AUTH_SECRET` | assinatura das sessões; o CI repassa ao Pages |
| GitHub → Secrets | `AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET` | OAuth App `robsidian` (callback `https://robsidian.pages.dev/api/auth/callback/github`); o CI repassa como `GITHUB_CLIENT_ID/SECRET` |
| `wrangler.jsonc` (vars) | `SITE_URL`, `ADMIN_EMAILS` | URL pública e e-mails admin (não são segredo) |

Local: copiar `.dev.vars.exemplo` para `.dev.vars` (ignorado). O login local precisa de um segundo OAuth App com callback em `localhost:4321`.

### Fluxo de trabalho

- Mudança pequena (nota nova, correção): commit direto na `main` → publicado em ~2 min.
- Mudança estrutural (feature, migração, dependência nova): branch + PR → CI verde → merge.

---

## 9. Limites do plano grátis (o que molda as decisões)

- **Workers:** 100 mil requisições/dia e **10 ms de CPU por requisição**. Assets estáticos não contam. → notas pré-renderizadas; nada pesado no servidor; login só OAuth.
- **D1:** 500 MB por banco, 5 milhões de linhas lidas e 100 mil escritas por dia. → índices em `user_id` e `nota_slug`; nada de varrer tabela.
- **R2:** 10 GB, sem custo de tráfego.
- **GitHub Actions:** ilimitado em repo público.

Se algum dia passar disso, o plano pago da Cloudflare é US$ 5/mês e nada no código muda.

---

## 10. Migração dos artefatos existentes

Fonte: artefatos do claude.ai do Robbie (ler com as ferramentas de artefato). Mapeamento inicial — **confirmar com o Robbie as marcadas com (?)**:

### matematica/calculo-4 (MAT4174 – Sinais) — primeira matéria a migrar
- Laboratório de Sinais EDSS (hub multi-arquivo; fonte principal dos blocos) – https://claude.ai/artifact/RpNkm9iBca1qXZeMrtN2bP
- Revisão final G3 – https://claude.ai/artifact/VwPyJRj1whJ4WKg45aDTGs
- Treino Teste 6 – https://claude.ai/artifact/QwkRdVaVjNVfLozQ8eFe1u
- Simulado final discreto – https://claude.ai/artifact/Nd9P5gcJVhkfyFzCVYqd75
- Cola do discreto – https://claude.ai/artifact/5NWWfbf8D6XL1AqyzEAiDc
- Tabela discreta – https://claude.ai/artifact/7rp4VYtQAuFhCWdZvSx3Jc
- Fourier contínua × discreta – https://claude.ai/artifact/94xRBRXgTaEeFYhCwwR1SK
- EDF estável: h e y – https://claude.ai/artifact/AP6AnLkEACiANWXYjVZmtd
- EDO estável: h e y – https://claude.ai/artifact/PSywkvvqCAdbwHMT9zi2Zj
- Retângulo e triângulo – https://claude.ai/artifact/CCSHCN22JSZpRQ1tBbaLB2
- Convolução pela transformada – https://claude.ai/artifact/3CD3hVPQxkXuoq1qKYrZvZ
- Frações parciais na prática – https://claude.ai/artifact/TgHLm5HvUWxrXhJVnA5ckR
- Cola de frações parciais – https://claude.ai/artifact/Jit3jUjcGfM8zSGgqczPSV
- Cola de Euler e complexos – https://claude.ai/artifact/BXYS3mXEQFAsSGGfvZKR7j

### fisica/fisica-2 (?) (FIS4002 – Termodinâmica)
- Laboratório de Termodinâmica · G3 (3 versões; usar a mais recente) – https://claude.ai/artifact/4S65XyDvEXT69CRYFi9G7p
- Ciclo de Carnot · máquina térmica e refrigerador – https://claude.ai/artifact/PLRA8iU168meHKJDffSx1n
- Ciclo de Carnot · por que a volta é mais leve – https://claude.ai/artifact/HxEpU4BzZiHFD78yXSn9KJ
- Eficiência × coeficiente de desempenho – https://claude.ai/artifact/5b1R4QY3TEjcxDqovuQhiR
- Carnot, máquinas e ciclos · lista – https://claude.ai/artifact/SoZjygJLqNsBGumRGZvj3s
- Máquinas e ciclos · plano de 1h30 – https://claude.ai/artifact/UWyQxoNVxTCiSyQgQZxJxN
- Adiabática · treino para a Q2 – https://claude.ai/artifact/5W7bendNnCJghbbCrixNf7
- Problema 13 · Cap. 20 – https://claude.ai/artifact/NMA8g5mzhFeXZXCeKvxGw7

### circuitos/circuitos-1 (?) (ENG4420)
- Laboratório de Circuitos · ENG4420 – https://claude.ai/artifact/PmqPgV6W3mbznNJmgG9mcT
- MOSFET · o essencial (1 h) – https://claude.ai/artifact/51PfqGBvwEzsD5whpth1ZV
- MOSFET · saturação x triodo – https://claude.ai/artifact/JD4RTyNwtTLmNU2JrKcko3
- MOSFET · o que cai na P2 – https://claude.ai/artifact/EBZKqxzUsdhcnXfbsCm5LD
- MOSFET · folha de cola – https://claude.ai/artifact/DutEC2nPyv6B9jWbfeWxZG
- MOSFET · 2 exercícios – https://claude.ai/artifact/15isiGEUem4PjwfWLxqGyA
- Questão de treino · Thévenin com diodos e LEDs – https://claude.ai/artifact/TcE37rQLzFZRn2cB2dd42n
- AmpOp na prática – https://claude.ai/artifact/UiLRREmGAuPhdV8LgFDXvf
- Cola de Componentes – https://claude.ai/artifact/HTaHxJbAdTNybw8zWoGXcw
- Tensão, corrente e resistência com água – https://claude.ai/artifact/Ds3ipa6rbnngaATACh1xd4
- O fio em paralelo: a corrente se divide? – https://claude.ai/artifact/BdFpeZkw5R9wSVsYYSSrej

### computacao
- Reprodução ICSE '24 (Bouzenia & Pradel): relatório PT https://claude.ai/artifact/MrjPaQGPzJSFHfQsXQWgK2 · EN https://claude.ai/artifact/HqYddZkcHtShMEh78s1YMJ · slides https://claude.ai/artifact/FSeMtRAhoyQS6C3NqEcYNz
- Mapa da grade EngComp (vira a página inicial / mapa de matérias) – https://claude.ai/artifact/WU1DQYYicj2mKMeb1Lfm8p

### Como migrar um artefato
1. Ler o artefato inteiro.
2. Separar: texto → MDX; fórmulas → KaTeX/`<Formula>`; interações → bloco existente ou bloco novo em `src/blocos/`.
3. Quebrar em notas por tópico quando o artefato misturar vários assuntos.
4. Preencher `origem` no frontmatter.
5. Adicionar wikilinks para notas relacionadas que já existem.

---

## 11. Fases

| Fase | Entrega | Pronto quando |
|---|---|---|
| **0. Esqueleto** ✅ | Astro + Starlight + KaTeX, as 4 áreas e matérias, blocos básicos, wikilinks/backlinks, CI e preview no GitHub Pages | Site no ar e push publica sozinho |
| **1. Blocos + Cálculo 4** | Blocos principais extraídos do Lab de Sinais; Cálculo 4 migrado | Cálculo 4 navegável com as interações do Lab |
| **2. Login + progresso** ✅ (código) | D1, Drizzle, Better Auth (Google/GitHub), progresso e favoritos | Logar, marcar nota como "entendi" e ver em "minha conta" |
| **3. Resto da migração** | Física, Circuitos, Computação | Todos os artefatos de estudo no site |
| **4. Cara de Obsidian** | Wikilinks, backlinks, grafo de notas | Grafo navegável na home |
| **5. Edição no site** | Feature `editor` (commit via API do GitHub) | Editar uma nota pelo celular sem abrir o Claude |

---

## 12. Decisões em aberto

- Física FIS4002 é Física 2? ENG4420 é Circuitos 1?
- Login com Google (precisa de tela de consentimento no Google Cloud).
- Domínio próprio (ex.: `.com.br`) ou ficar no `workers.dev`.
- Licença do conteúdo (sugestão: CC BY-NC-SA 4.0 para as notas, MIT para o código).
