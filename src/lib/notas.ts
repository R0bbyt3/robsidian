// Utilitários para consultar as notas (usados por componentes, nunca no cliente).
import { getCollection, type CollectionEntry } from 'astro:content';
import { alvosDeWikilinks } from './remark-wikilinks.mjs';

export type Nota = CollectionEntry<'docs'>;

let cache: Nota[] | undefined;
export async function todasAsNotas(): Promise<Nota[]> {
  cache ??= await getCollection('docs');
  return cache;
}

/** Resolve um alvo de [[...]] ou de `relacionados` para a nota correspondente. */
export function resolverAlvo(alvo: string, notas: Nota[]): Nota | undefined {
  const limpo = alvo.trim().replace(/^\/|\/$/g, '');
  const exato = notas.find((n) => n.id === limpo);
  if (exato) return exato;
  const porNome = notas.filter((n) => n.id.split('/').pop() === limpo);
  return porNome.length === 1 ? porNome[0] : undefined;
}

/** Notas que apontam para `id` com [[...]] no texto ou em `relacionados`. */
export async function mencoes(id: string): Promise<Nota[]> {
  const notas = await todasAsNotas();
  return notas.filter((n) => {
    if (n.id === id) return false;
    const alvos = [...alvosDeWikilinks(n.body ?? ''), ...(n.data.relacionados ?? [])];
    return alvos.some((a) => resolverAlvo(a, notas)?.id === id);
  });
}

/** URL de uma nota respeitando o base path (GitHub Pages usa /robsidian/). */
export function urlDa(nota: Nota | string): string {
  const id = typeof nota === 'string' ? nota : nota.id;
  const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');
  return id && id !== 'index' ? `${base}${id}/` : base;
}
