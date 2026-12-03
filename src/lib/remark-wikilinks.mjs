// Plugin remark: transforma [[slug]] e [[slug|texto]] em links internos.
//
// O slug pode ser:
//   - o nome do arquivo:            [[transformada-do-pulso]]
//   - o caminho completo da nota:   [[matematica/calculo-4/transformada-do-pulso]]
//   - o nome da pasta de uma matéria ou área (aponta para o index): [[calculo-4]]
//   - com âncora:                   [[cola-de-euler#modulo-e-angulo]]
//
// Link para nota que não existe, ou nome ambíguo, FAZ O BUILD FALHAR (de propósito).
// Não usa dependências: só lê a pasta de conteúdo.

import fs from 'node:fs';
import path from 'node:path';

const PASTA = path.resolve(process.cwd(), 'src/content/docs');
const EXTENSOES = /\.(mdx|md)$/;

/** Lista os ids das notas, no mesmo formato que o Starlight usa (sem extensão, index → pasta). */
function listarNotas(dir = PASTA, prefixo = '') {
  /** @type {string[]} */
  const ids = [];
  if (!fs.existsSync(dir)) return ids;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name.startsWith('_') || ent.name.startsWith('.')) continue;
    const rel = prefixo ? `${prefixo}/${ent.name}` : ent.name;
    if (ent.isDirectory()) ids.push(...listarNotas(path.join(dir, ent.name), rel));
    else if (EXTENSOES.test(ent.name)) {
      const semExt = rel.replace(EXTENSOES, '');
      ids.push(semExt === 'index' ? '' : semExt.replace(/\/index$/, ''));
    }
  }
  return ids;
}

/** Monta o índice: id completo e último segmento → id. Nomes repetidos ficam marcados como ambíguos. */
function indexar() {
  /** @type {Map<string, string | null>} */
  const curto = new Map();
  const completos = new Set();
  for (const id of listarNotas()) {
    completos.add(id);
    const nome = id.split('/').pop() || '';
    if (!nome) continue;
    curto.set(nome, curto.has(nome) ? null : id);
  }
  return { curto, completos };
}

/** @param {{ base?: string }} [opcoes] */
export function remarkWikilinks(opcoes = {}) {
  const base = (opcoes.base || '/').replace(/\/?$/, '/');
  const RE = /\[\[([^\]|#]+)(#[^\]|]+)?(?:\|([^\]]+))?\]\]/g;

  return (arvore, arquivo) => {
    const { curto, completos } = indexar();
    const onde = arquivo?.path ? path.relative(process.cwd(), arquivo.path) : 'nota';

    /** @param {string} alvo */
    function resolver(alvo) {
      const limpo = alvo.trim().replace(/^\/|\/$/g, '');
      if (completos.has(limpo)) return limpo;
      const achado = curto.get(limpo);
      if (achado === null) throw new Error(`[wikilinks] "${alvo}" é ambíguo em ${onde}: use o caminho completo (ex.: [[area/materia/${limpo}]]).`);
      if (achado === undefined) throw new Error(`[wikilinks] "[[${alvo}]]" em ${onde} não aponta para nenhuma nota.`);
      return achado;
    }

    /** @param {any} no */
    function visitar(no) {
      if (!no || !Array.isArray(no.children)) return;
      const novos = [];
      for (const filho of no.children) {
        if (filho.type === 'text' && filho.value.includes('[[')) {
          novos.push(...dividir(filho.value));
        } else {
          if (!['code', 'inlineCode', 'math', 'inlineMath'].includes(filho.type)) visitar(filho);
          novos.push(filho);
        }
      }
      no.children = novos;
    }

    /** @param {string} texto */
    function dividir(texto) {
      const partes = [];
      let ultimo = 0;
      for (const m of texto.matchAll(RE)) {
        const [inteiro, alvo, ancora = '', rotulo] = m;
        const id = resolver(alvo);
        if (m.index > ultimo) partes.push({ type: 'text', value: texto.slice(ultimo, m.index) });
        partes.push({
          type: 'link',
          url: `${base}${id ? `${id}/` : ''}${ancora}`,
          data: { hProperties: { className: ['wikilink'] } },
          children: [{ type: 'text', value: (rotulo || alvo.split('/').pop() || '').trim() }],
        });
        ultimo = m.index + inteiro.length;
      }
      if (ultimo < texto.length) partes.push({ type: 'text', value: texto.slice(ultimo) });
      return partes;
    }

    visitar(arvore);
  };
}

/** Usado pelos backlinks: extrai os alvos de [[...]] de um texto cru. */
export function alvosDeWikilinks(texto = '') {
  const RE = /\[\[([^\]|#]+)(?:#[^\]|]+)?(?:\|[^\]]+)?\]\]/g;
  return [...texto.matchAll(RE)].map((m) => m[1].trim().replace(/^\/|\/$/g, ''));
}
