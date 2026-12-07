/**
 * Ajuda para blocos interativos (JS no navegador): atualiza uma <CaixaEstado> ou marca botões.
 * Fica junto dos blocos genéricos para toda nota interativa mexer nesses componentes do mesmo jeito.
 */
export type EstadoCaixa = 'ok' | 'atencao' | 'ruim' | 'corrente' | 'tensao' | 'neutro';

/** Troca a cor, o título e o texto de uma <CaixaEstado>. */
export function mostrarEstado(el: Element | null, estado: EstadoCaixa, titulo: string, texto = '') {
  if (!el) return;
  for (const c of [...el.classList]) if (c.startsWith('e-')) el.classList.remove(c);
  el.classList.add(`e-${estado}`);
  const t = el.querySelector('strong');
  const p = el.querySelector('span');
  if (t) t.textContent = titulo;
  if (p) p.textContent = texto;
}

/** Marca, entre botões de uma escolha, só o que tem o valor dado em `data-<chave>`. */
export function marcarEscolha(chave: string, valor: string | null) {
  for (const b of document.querySelectorAll<HTMLElement>(`[data-${chave}]`)) b.setAttribute('aria-pressed', String(b.dataset[chave] === valor));
}
