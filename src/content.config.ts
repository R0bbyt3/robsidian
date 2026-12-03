import { defineCollection, z } from 'astro:content';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

// Frontmatter das notas (ARQUITETURA §4). O build falha se uma nota fugir disso.
export const collections = {
  docs: defineCollection({
    loader: docsLoader(),
    schema: docsSchema({
      extend: z.object({
        area: z.enum(['matematica', 'fisica', 'circuitos', 'computacao']).optional(),
        materia: z.string().optional(),
        tags: z.array(z.string()).default([]),
        status: z.enum(['rascunho', 'pronto']).default('rascunho'),
        relacionados: z.array(z.string()).default([]),
        origem: z.string().url().optional(),
      }),
    }),
  }),
};
