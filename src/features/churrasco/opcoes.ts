// ⚠️ PROVISÓRIO — NÃO SERÁ MANTIDO (ver LEIA-ME.md nesta pasta).
// Página /churrasco: quem vai, as etapas da viagem e as listas de opções.
// Tudo é comprado pronto (nada é cozinhado além da churrasqueira e do jantar fubango): itens caros ou
// trabalhosos ficaram de fora (picanha, costela, sobremesas individuais, coisas que precisam ser preparadas).
// Preços: aproximados, de supermercado, pesquisados em dez/2026. Só para dar noção.

export const PESSOAS = ['Robbie', 'Mario', 'Johny', 'Juliana', 'Carla', 'Arthur', 'Ricardo', 'Enzo', 'Coutinho', 'Julia', 'Lorena'] as const;

export type Item = { id: string; nome: string; preco?: string; descricao?: string; detalhe?: string };
export type Lista = { id: string; titulo: string; ajuda?: string; itens: Item[] };

const i = (id: string, nome: string, extra: Partial<Item> = {}): Item => ({ id, nome, ...extra });

export const LISTAS: Record<string, Lista> = {
  cafe: {
    id: 'cafe',
    titulo: 'O que você gosta no café e no lanche',
    ajuda: 'Primeiro por alto. Depois abra cada grupo para detalhar.',
    itens: [
      i('paes', 'Pães', { detalhe: 'cafe-paes' }),
      i('recheios', 'Frios e coisas de passar', { detalhe: 'cafe-recheios' }),
      i('doces', 'Doces de passar', { detalhe: 'cafe-doces' }),
      i('frutas', 'Frutas', { detalhe: 'cafe-frutas' }),
      i('iogurte', 'Iogurte e cereais', { detalhe: 'cafe-iogurte' }),
      i('quentes', 'Café, leite e achocolatado', { detalhe: 'cafe-quentes' }),
      i('biscoitos', 'Bolo pronto e biscoitos', { detalhe: 'cafe-biscoitos' }),
    ],
  },
  'cafe-paes': { id: 'cafe-paes', titulo: 'Pães', itens: [i('frances', 'Pão francês (fresco da padaria)'), i('forma', 'Pão de forma'), i('integral', 'Pão integral'), i('bisnaguinha', 'Bisnaguinha'), i('torrada', 'Torrada pronta')] },
  'cafe-recheios': {
    id: 'cafe-recheios',
    titulo: 'Frios e coisas de passar',
    itens: [i('manteiga', 'Manteiga'), i('requeijao', 'Requeijão'), i('minas', 'Queijo minas'), i('mussarela', 'Muçarela'), i('presunto', 'Presunto'), i('peru', 'Peito de peru'), i('cream-cheese', 'Cream cheese')],
  },
  'cafe-doces': { id: 'cafe-doces', titulo: 'Doces de passar', itens: [i('geleia', 'Geleia'), i('doce-leite', 'Doce de leite'), i('avela', 'Creme de avelã'), i('mel', 'Mel'), i('goiabada', 'Goiabada')] },
  'cafe-frutas': {
    id: 'cafe-frutas',
    titulo: 'Frutas',
    itens: [i('banana', 'Banana'), i('mamao', 'Mamão'), i('melancia', 'Melancia'), i('abacaxi', 'Abacaxi'), i('manga', 'Manga'), i('maca', 'Maçã'), i('uva', 'Uva'), i('tangerina', 'Tangerina')],
  },
  'cafe-iogurte': {
    id: 'cafe-iogurte',
    titulo: 'Iogurte e cereais',
    itens: [i('natural', 'Iogurte natural'), i('morango', 'Iogurte de morango'), i('grego', 'Iogurte grego'), i('granola', 'Granola'), i('aveia', 'Aveia'), i('sucrilhos', 'Sucrilhos'), i('nescau-cereal', 'Nescau Cereal')],
  },
  'cafe-quentes': { id: 'cafe-quentes', titulo: 'Café, leite e achocolatado', itens: [i('cafe', 'Café preto'), i('cafe-leite', 'Café com leite'), i('achocolatado', 'Achocolatado (Toddy/Nescau)'), i('cha', 'Chá'), i('leite', 'Leite puro')] },
  'cafe-biscoitos': {
    id: 'cafe-biscoitos',
    titulo: 'Bolo pronto e biscoitos',
    itens: [i('bolo-mercado', 'Bolo pronto de mercado'), i('cream-cracker', 'Cream cracker'), i('maizena', 'Maisena / Maria'), i('recheado', 'Biscoito recheado'), i('cookies', 'Cookies'), i('rosquinha', 'Rosquinha')],
  },

  carnes: {
    id: 'carnes',
    titulo: 'Carnes',
    ajuda: 'Picanha e costela ficaram de fora: caras ou demoradas demais.',
    itens: [
      i('alcatra', 'Alcatra'),
      i('contrafile', 'Contrafilé'),
      i('fraldinha', 'Fraldinha'),
      i('toscana', 'Linguiça toscana', { preco: '≈ R$ 26/kg' }),
      i('ling-frango', 'Linguiça de frango'),
      i('coracao', 'Coração de galinha', { preco: '≈ R$ 33–54/kg' }),
      i('asinha', 'Asinha temperada', { preco: '≈ R$ 33/kg' }),
      i('sobrecoxa', 'Sobrecoxa', { preco: '≈ R$ 15–26/kg' }),
      i('medalhao', 'Medalhão de frango com bacon'),
      i('lombo', 'Lombo ou pernil suíno'),
      i('panceta', 'Panceta'),
      i('kafta', 'Kafta'),
    ],
  },
  acomp: {
    id: 'acomp',
    titulo: 'Acompanhamentos',
    ajuda: 'Só coisa que vem pronta ou vai direto na grelha.',
    itens: [
      i('pao-alho', 'Pão de alho', { preco: '≈ R$ 13 o pacote' }),
      i('coalho', 'Queijo coalho no espeto'),
      i('farofa', 'Farofa pronta'),
      i('vinagrete', 'Vinagrete pronto'),
      i('maionese', 'Maionese de batata pronta'),
      i('salada', 'Salada de folhas pronta'),
      i('milho', 'Milho na brasa'),
      i('abacaxi', 'Abacaxi com canela na brasa'),
    ],
  },
  sobremesas: {
    id: 'sobremesas',
    titulo: 'Sobremesas',
    ajuda: 'Tudo comprado pronto, até ~R$ 40–50 a unidade. Abra bolo e sorvete para escolher o tipo.',
    itens: [
      i('bolo', 'Bolo', { preco: '≈ R$ 45–50 o grande', detalhe: 'bolo' }),
      i('sorvete', 'Sorvete de pote', { preco: '≈ R$ 20–38 (1,5 L)', detalhe: 'sorvete' }),
      i('acai', 'Açaí de pote', { preco: '≈ R$ 38 (1,5 L)' }),
      i('picole', 'Picolé (caixa)'),
      i('bombom', 'Caixa de bombom'),
      i('pacoca', 'Paçoca / pé de moleque'),
    ],
  },
  bolo: {
    id: 'bolo',
    titulo: 'Bolo (tipo Vó Alzira)',
    itens: [
      i('chocolate', 'Chocolate com brigadeiro'),
      i('cenoura', 'Cenoura com chocolate'),
      i('fuba', 'Fubá'),
      i('laranja', 'Laranja'),
      i('limao', 'Limão'),
      i('milho', 'Milho'),
      i('coco', 'Coco / beijinho'),
      i('formigueiro', 'Formigueiro'),
      i('ovomaltine', 'Ovomaltine'),
      i('banoffee', 'Banoffee'),
    ],
  },
  sorvete: {
    id: 'sorvete',
    titulo: 'Sorvete de pote (Kibon, Nestlé…)',
    itens: [
      i('napolitano', 'Napolitano'),
      i('flocos', 'Flocos'),
      i('creme', 'Creme'),
      i('chocolate', 'Chocolate'),
      i('chicabon', 'Chicabon'),
      i('morango', 'Morango'),
      i('coco', 'Coco'),
      i('limao-maracuja', 'Limão e maracujá'),
    ],
  },

  fubango: {
    id: 'fubango',
    titulo: 'Comida fubango',
    ajuda: 'Barato, uma panela só, qualquer um faz. Vale para o jantar de sábado e o almoço de domingo.',
    itens: [
      i('macarronada', 'Macarronada à bolonhesa', { descricao: 'Macarrão, molho de tomate pronto e carne moída.' }),
      i('salsicha', 'Macarrão com salsicha', { descricao: 'Macarrão com molho pronto e salsicha picada.' }),
      i('alho-oleo', 'Alho e óleo com calabresa', { descricao: 'Macarrão, alho, óleo e calabresa fatiada.' }),
      i('strogonoff', 'Strogonoff de frango', { descricao: 'Frango, creme de leite e molho de tomate, com arroz e batata palha.' }),
      i('carreteiro', 'Arroz carreteiro com sobra do churrasco', { descricao: 'Arroz refogado com a carne que sobrou. Custa quase nada.' }),
      i('cachorro-quente', 'Cachorro-quente', { descricao: 'Pão, salsicha, molho, batata palha e o que tiver.' }),
      i('arroz-feijao', 'Arroz, feijão e frango', { descricao: 'O clássico, com feijão de lata e frango grelhado.' }),
      i('lasanha', 'Lasanha congelada', { descricao: 'Só esquentar no forno.' }),
      i('pizza-congelada', 'Pizza congelada', { descricao: 'Só esquentar no forno.' }),
    ],
  },

  sucos: {
    id: 'sucos',
    titulo: 'Sucos (de caixa, tipo Del Valle)',
    ajuda: '≈ R$ 10–11 o litro.',
    itens: [i('uva', 'Uva'), i('laranja', 'Laranja'), i('maracuja', 'Maracujá'), i('manga', 'Manga'), i('pessego', 'Pêssego'), i('goiaba', 'Goiaba'), i('caju', 'Caju'), i('abacaxi', 'Abacaxi'), i('maca', 'Maçã'), i('limao', 'Limão')],
  },
  refri: {
    id: 'refri',
    titulo: 'Refrigerante normal',
    ajuda: '≈ R$ 9–11 a garrafa de 2 L.',
    itens: [
      i('coca', 'Coca-Cola'),
      i('guarana', 'Guaraná Antarctica'),
      i('fanta-laranja', 'Fanta Laranja'),
      i('fanta-uva', 'Fanta Uva'),
      i('sprite', 'Sprite'),
      i('pepsi', 'Pepsi'),
      i('sukita', 'Sukita'),
      i('soda', 'Soda Limonada'),
      i('schweppes', 'Schweppes Citrus'),
    ],
  },
  'refri-zero': {
    id: 'refri-zero',
    titulo: 'Refrigerante zero',
    itens: [
      i('coca', 'Coca-Cola Zero'),
      i('guarana', 'Guaraná Antarctica Zero'),
      i('fanta-laranja', 'Fanta Laranja Zero'),
      i('sprite', 'Sprite sem açúcar'),
      i('pepsi', 'Pepsi Black'),
      i('soda', 'Soda Zero'),
      i('schweppes', 'Schweppes Citrus Zero'),
    ],
  },
  outras: {
    id: 'outras',
    titulo: 'Outras bebidas',
    itens: [i('mate', 'Mate gelado (Matte Leão)'), i('cha-gelado', 'Chá gelado'), i('h2oh', 'H2OH!'), i('tonica', 'Água tônica')],
  },
};

/** Abas (telas). Cada uma mostra estas listas, nesta ordem. */
export const SECOES = [
  { id: 'cafe', titulo: 'Café e lanche', listas: ['cafe'] },
  { id: 'churrasco', titulo: 'Churrasco', listas: ['carnes', 'acomp', 'sobremesas'] },
  { id: 'fubango', titulo: 'Comida fubango', listas: ['fubango'] },
  { id: 'bebidas', titulo: 'Bebidas', listas: ['sucos', 'refri', 'refri-zero', 'outras'] },
] as const;

/** A viagem, na ordem. Etapas que apontam para a mesma seção usam as mesmas escolhas. */
export const ETAPAS = [
  { id: 'sex-noite', dia: 'Sex', nome: 'Noite', o: 'Lanche simples', secao: 'cafe' },
  { id: 'sab-cafe', dia: 'Sáb', nome: 'Café', o: 'Café da manhã', secao: 'cafe' },
  { id: 'sab-churrasco', dia: 'Sáb', nome: 'Churrasco', o: 'O churrasco', secao: 'churrasco' },
  { id: 'sab-jantar', dia: 'Sáb', nome: 'Jantar', o: 'Jantar fubango', secao: 'fubango' },
  { id: 'dom-cafe', dia: 'Dom', nome: 'Café', o: 'Café da manhã', secao: 'cafe' },
  { id: 'dom-almoco', dia: 'Dom', nome: 'Almoço', o: 'Almoço fubango e volta', secao: 'fubango' },
] as const;

export const MAX_FAVORITOS = 3;

/** sim = come/bebe · nao = não consome · fav = até 3 favoritos (sempre dentro de sim) */
export type Escolha = { sim: string[]; nao: string[]; fav: string[] };
export type Dados = {
  escolhas: Record<string, Escolha>;
  /** perguntas de sim/não sobre refrigerante (undefined = ainda não respondeu) */
  semRefriNormal?: boolean;
  semRefriZero?: boolean;
  aguaComGas?: 'muito' | 'tomo' | 'nao';
  pizza?: 'fubango' | 'pizza' | 'tanto';
  restricoes?: string;
  /** listas em que a pessoa já passou pela tela de favoritos */
  favFeito?: string[];
  restricoesVisto?: boolean;
  /** chegou ao fim pelo menos uma vez */
  fim?: boolean;
};

/** Listas que ganham tela de favoritos no fim (se a pessoa come pelo menos 2 itens). Sempre itens específicos, nunca os grupos gerais do café. */
export const LISTAS_FAVORITOS = [
  'cafe-paes', 'cafe-recheios', 'cafe-doces', 'cafe-frutas', 'cafe-iogurte', 'cafe-quentes', 'cafe-biscoitos',
  'carnes', 'acomp', 'sobremesas', 'bolo', 'sorvete', 'fubango', 'sucos', 'refri', 'refri-zero', 'outras',
];

/** Listas de favoritos que a pessoa ainda deve (come 2+ itens e não passou pela tela). Não mexe nos dados. */
export function favoritosPendentes(d: Pick<Dados, 'escolhas' | 'favFeito'>): string[] {
  return LISTAS_FAVORITOS.filter((l) => (d.escolhas?.[l]?.sim?.length ?? 0) >= 2 && !d.favFeito?.includes(l));
}

/** Terminou de verdade: chegou ao fim e não deve nenhuma tela de favoritos (inclusive as criadas depois). */
export const terminou = (d: Dados) => !!d.fim && favoritosPendentes(d).length === 0;

/** Confere e limpa o que veio do navegador: só ids conhecidos; favoritos só entre o que come, no máximo 3. */
export function limpar(bruto: unknown): Dados | null {
  if (!bruto || typeof bruto !== 'object') return null;
  const b = bruto as Record<string, unknown>;
  const escolhas: Record<string, Escolha> = {};
  const e = (b.escolhas ?? {}) as Record<string, unknown>;
  for (const [lista, v] of Object.entries(e)) {
    const def = LISTAS[lista];
    if (!def || !v || typeof v !== 'object') continue;
    const ids = new Set(def.itens.map((x) => x.id));
    const arr = (x: unknown) => (Array.isArray(x) ? [...new Set(x.filter((y): y is string => typeof y === 'string' && ids.has(y)))] : []);
    const nao = arr((v as Escolha).nao);
    const sim = arr((v as Escolha).sim).filter((x) => !nao.includes(x));
    const fav = arr((v as Escolha).fav).filter((x) => sim.includes(x)).slice(0, MAX_FAVORITOS);
    if (sim.length || nao.length) escolhas[lista] = { sim, nao, fav };
  }
  const bool = (x: unknown) => (typeof x === 'boolean' ? x : undefined);
  return {
    escolhas,
    semRefriNormal: bool(b.semRefriNormal),
    semRefriZero: bool(b.semRefriZero),
    aguaComGas: b.aguaComGas === 'muito' || b.aguaComGas === 'tomo' || b.aguaComGas === 'nao' ? b.aguaComGas : undefined,
    pizza: b.pizza === 'fubango' || b.pizza === 'pizza' || b.pizza === 'tanto' ? b.pizza : undefined,
    restricoes: typeof b.restricoes === 'string' ? b.restricoes.slice(0, 500) : undefined,
    favFeito: Array.isArray(b.favFeito) ? b.favFeito.filter((x): x is string => typeof x === 'string' && x in LISTAS) : [],
    restricoesVisto: b.restricoesVisto === true,
    fim: b.fim === true,
  };
}
