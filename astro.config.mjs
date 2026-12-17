// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import cloudflare from '@astrojs/cloudflare';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { remarkWikilinks } from './src/lib/remark-wikilinks.mjs';
import { menuLateral } from './src/lib/estrutura.mjs';

// Notas são pré-renderizadas (estáticas, grátis e sem limite na Cloudflare).
// Só as rotas com `export const prerender = false` (src/pages/api/*) rodam no servidor.
const base = '/';

export default defineConfig({
  site: 'https://robsidian.pages.dev',
  base,
  output: 'static',
  adapter: cloudflare({
    imageService: 'compile',
    platformProxy: { enabled: true },
  }),
  markdown: {
    remarkPlugins: [remarkMath, [remarkWikilinks, { base }]],
    rehypePlugins: [rehypeKatex],
  },
  integrations: [
    starlight({
      title: 'robsidian',
      description: 'Notas de estudo do Robbie: matemática, física, circuitos e computação.',
      defaultLocale: 'root',
      locales: { root: { label: 'Português', lang: 'pt-BR' } },
      social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/R0bbyt3/robsidian' }],
      editLink: { baseUrl: 'https://github.com/R0bbyt3/robsidian/edit/main/' },
      lastUpdated: true,
      pagination: false,
      sidebar: menuLateral(),
      customCss: [
        '@fontsource/atkinson-hyperlegible/400.css',
        '@fontsource/atkinson-hyperlegible/400-italic.css',
        '@fontsource/atkinson-hyperlegible/700.css',
        'katex/dist/katex.min.css',
        './src/styles/tokens.css',
        './src/styles/notas.css',
        './src/styles/rodape.css',
        './src/styles/impressao.css',
      ],
      components: {
        PageTitle: './src/componentes/TituloNota.astro',
        MarkdownContent: './src/componentes/ConteudoNota.astro',
        SocialIcons: './src/componentes/IconesDoTopo.astro',
        Sidebar: './src/componentes/MenuLateral.astro',
        Search: './src/componentes/BuscaEConta.astro',
      },
    }),
  ],
});
