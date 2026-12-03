// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { remarkWikilinks } from './src/lib/remark-wikilinks.mjs';
import { menuLateral } from './src/lib/estrutura.mjs';

// BASE_PATH e SITE_URL vêm do CI: no preview do GitHub Pages o site mora em /robsidian/.
// Na Cloudflare (fase 2) o site fica na raiz e as variáveis não são passadas.
const base = process.env.BASE_PATH || '/';
const site = process.env.SITE_URL || 'https://robsidian.workers.dev';

export default defineConfig({
  site,
  base,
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
      sidebar: menuLateral(),
      customCss: [
        '@fontsource/atkinson-hyperlegible/400.css',
        '@fontsource/atkinson-hyperlegible/400-italic.css',
        '@fontsource/atkinson-hyperlegible/700.css',
        'katex/dist/katex.min.css',
        './src/styles/tokens.css',
        './src/styles/notas.css',
        './src/styles/impressao.css',
      ],
      components: {
        MarkdownContent: './src/componentes/ConteudoNota.astro',
      },
    }),
  ],
});
