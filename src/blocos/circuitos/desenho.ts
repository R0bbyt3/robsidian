/**
 * Peças de desenho de circuito em SVG (strings), para montar diagramas simples de montagem.
 * Funções puras: rodam no build (Astro) e no navegador (ilhas). Cores só por classe; o CSS
 * de quem usa define as classes (ver `circuitos.css` abaixo, importado pelos blocos de circuitos).
 *
 *   fonte(10, 40, { tensao: '12 V', nota: 'até 1,25 A' })
 *   caixa(170, 45, 'DRIVER', 'limita 1,40 A')
 *   fio('M110 60 H170 M110 100 H170')
 *   fluxo('M110 60 H170', 'ok', 1.2)          ← corrente andando no fio (tracejado animado)
 *   bobina(290, 60, 445, 100)                   ← bobina entre (x1, y1) e volta em y2
 *   resistor(400, 64, 96)                       ← zigue-zague vertical entre y1 e y2
 *
 * Estados de cor: 'ok' (verde), 'atencao' (amarelo), 'ruim' (vermelho), 'corrente' (laranja), 'tensao' (azul).
 */
export type Estado = 'ok' | 'atencao' | 'ruim' | 'corrente' | 'tensao' | 'neutro';

/** número com vírgula: 1.25 → "1,25" */
export const fmt = (n: number, casas = 2) => (Number.isFinite(n) ? n : 0).toFixed(casas).replace('.', ',');

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

export const texto = (x: number, y: number, t: string, cls = '', ancora: 'start' | 'middle' | 'end' = 'middle') =>
  `<text x="${x}" y="${y}" text-anchor="${ancora}" class="${cls}">${esc(t)}</text>`;

export const fio = (d: string) => `<path class="ct-fio" d="${d}"/>`;

/** corrente andando: quanto maior `amperes`, mais rápido o tracejado anda */
export const fluxo = (d: string, estado: Estado, amperes: number) => {
  const dur = Math.max(0.2, Math.min(3, 1.1 / Math.max(amperes, 0.01)));
  return `<path class="ct-fluxo e-${estado}" style="--dur:${dur.toFixed(2)}s" d="${d}"/>`;
};

/** caixa com título e uma linha de nota (fonte, driver, placa…) */
export const caixa = (x: number, y: number, titulo: string, nota = '', w = 100, h = 70) =>
  `<rect class="ct-caixa" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
  texto(x + w / 2, y + h / 2 - (nota ? 4 : -5), titulo, 'ct-tit') +
  (nota ? texto(x + w / 2, y + h / 2 + 16, nota, 'ct-nota') : '');

/** fonte de bancada: caixa com a tensão em destaque e o teto de corrente */
export const fonte = (x: number, y: number, o: { tensao: string; nota?: string }) =>
  `<rect class="ct-caixa" x="${x}" y="${y}" width="100" height="80" rx="8"/>` +
  texto(x + 50, y + 26, 'FONTE', 'ct-tit') +
  texto(x + 50, y + 46, o.tensao, 'ct-valor e-tensao') +
  (o.nota ? texto(x + 50, y + 65, o.nota, 'ct-nota') : '');

/** caminho de uma bobina: sai de (x1, y1), faz 4 laços, desce até y2 e volta até x1 */
export const caminhoBobina = (x1: number, y1: number, x2: number, y2: number) =>
  `M${x1} ${y1} H${x1 + 20} q8 -18 16 0 q8 -18 16 0 q8 -18 16 0 q8 -18 16 0 H${x2} V${y2} H${x1}`;

export const bobina = (x1: number, y1: number, x2: number, y2: number) => fio(caminhoBobina(x1, y1, x2, y2));

/** resistor em zigue-zague, vertical, centrado em x, de y1 a y2 */
export const resistor = (x: number, y1: number, y2: number) => {
  const p = (y2 - y1) / 6;
  const pts = [`${x},${y1}`];
  for (let i = 1; i < 6; i++) pts.push(`${x + (i % 2 ? -12 : 12)},${y1 + p * i}`);
  pts.push(`${x},${y2}`);
  return `<polyline class="ct-fio" points="${pts.join(' ')}"/>`;
};

/** classe de estado pela fração de um limite: até 80% ok, até 100% atenção, acima ruim */
export const estadoPorLimite = (valor: number, limite: number): Estado =>
  valor > limite + 1e-9 ? 'ruim' : valor > 0.8 * limite ? 'atencao' : 'ok';
