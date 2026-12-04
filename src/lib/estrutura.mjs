// Fonte única das áreas e matérias do site.
// O menu lateral (astro.config.mjs) e as páginas de área são gerados a partir daqui.
// Matéria nova: adicionar aqui + criar src/content/docs/<area>/<slug>/index.mdx.

/** @typedef {{ slug: string, titulo: string, codigo?: string }} Materia */
/** @typedef {{ slug: string, titulo: string, descricao: string, materias: Materia[] }} Area */

/** @type {Area[]} */
export const areas = [
  {
    slug: 'matematica',
    titulo: 'Matemática',
    descricao: 'Cálculo, álgebra linear, sinais e tudo que vira ferramenta nas outras áreas.',
    materias: [
      { slug: 'matematica-basica', titulo: 'Matemática Básica' },
      { slug: 'pre-calculo', titulo: 'Pré-Cálculo' },
      { slug: 'calculo-1', titulo: 'Cálculo 1' },
      { slug: 'calculo-2', titulo: 'Cálculo 2' },
      { slug: 'calculo-3', titulo: 'Cálculo 3' },
      { slug: 'calculo-4', titulo: 'Cálculo 4', codigo: 'MAT4174' },
      { slug: 'algebra-linear-1', titulo: 'Álgebra Linear 1' },
      { slug: 'algebra-linear-2', titulo: 'Álgebra Linear 2' },
    ],
  },
  {
    slug: 'fisica',
    titulo: 'Física',
    descricao: 'Mecânica, termodinâmica, eletromagnetismo.',
    materias: [
      { slug: 'fisica-1', titulo: 'Física 1' },
      { slug: 'fisica-2', titulo: 'Física 2' },
      { slug: 'fisica-3', titulo: 'Física 3' },
    ],
  },
  {
    slug: 'circuitos',
    titulo: 'Circuitos',
    descricao: 'Análise de circuitos, componentes, transistores e amplificadores.',
    materias: [
      { slug: 'circuitos-1', titulo: 'Circuitos 1' },
      { slug: 'circuitos-2', titulo: 'Circuitos 2' },
    ],
  },
  {
    slug: 'computacao',
    titulo: 'Computação',
    descricao: 'Estruturas de dados, modelagem, arquitetura e o que mais aparecer.',
    materias: [
      { slug: 'estruturas-de-dados', titulo: 'Estruturas de Dados' },
      { slug: 'modelagem', titulo: 'Modelagem' },
      { slug: 'arquitetura', titulo: 'Arquitetura' },
      { slug: 'pesquisa', titulo: 'Pesquisa' },
    ],
  },
];

/** Itens do menu lateral do Starlight: área → matéria → notas (geradas da pasta). */
export function menuLateral() {
  return [
    ...areas.map((area) => ({
      label: area.titulo,
      collapsed: true,
      items: area.materias.map((m) => ({
        label: m.titulo,
        collapsed: true,
        autogenerate: { directory: `${area.slug}/${m.slug}` },
      })),
    })),
    {
      label: 'Guia',
      collapsed: true,
      autogenerate: { directory: 'guia' },
    },
  ];
}
