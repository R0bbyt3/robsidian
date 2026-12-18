import { createRunner } from '../../executar.js';
import { createLab } from './laboratorio.js';
import { tests } from './casos.js';

export function mountLists(root) {
  const area = root.closest('.rb-aula');
  const main = root.closest('main');
  const reveal = () => {
    if (document.fullscreenElement === main || main.classList.contains('rb-focus')) main.scrollTop = 0;
    else if (area.getBoundingClientRect().top < 48) area.scrollIntoView({ block: 'start' });
  };
  const markerStyles = {
    head: [0, 'var(--rb-vermelho)'],
    last: [3, 'var(--rb-verde)'],
    current: [1, 'var(--rb-azul)'],
    prev: [3, 'var(--rb-verde)'],
    new: [2, 'var(--rb-laranja)'],
    removed: [2, 'var(--rb-laranja)'],
    node_a: [1, 'var(--rb-azul)'],
    node_b: [2, 'var(--rb-laranja)'],
    tail: [3, 'var(--rb-verde)'],
  };
  const groups = new WeakMap();
  function pointAt(host, entries) {
    const pins = groups.get(host) || new Map();
    groups.set(host, pins);
    for (const [key, pin] of pins) {
      if (!entries.some(([name]) => name === key) || pin.parentElement !== host) {
        pin.remove();
        pins.delete(key);
      }
    }
    for (const [key, target] of entries) {
      const [form, color] = markerStyles[key];
      let pin = pins.get(key);
      if (!pin) {
        pin = document.createElement('div');
        pin.className = 'ptr arrive';
        pin.dataset.form = form;
        pin.style.setProperty('--ink', color);
        const label = document.createElement('strong');
        label.textContent = key;
        pin.append(label);
        host.append(pin);
        pins.set(key, pin);
      }
      const peers = entries.filter((e) => e[1] === target);
      const rank = peers.findIndex((e) => e[0] === key);
      const stacked = peers.length > 1;
      const len = target.classList.contains('linked')
        ? 12
        : target.id === 'stopMark'
          ? 22
          : target.id === 'nodenull' && target.style.top === '157px'
            ? 24
            : stacked
              ? 26 + rank * 24
              : 35;
      const isStage = host.id === 'stage';
      const left = isStage ? parseFloat(target.style.left) : target.offsetLeft;
      const top = isStage ? parseFloat(target.style.top) : target.offsetTop;
      const atEnd =
        target.id === 'stopMark' ||
        target.classList.contains('linked') ||
        (target.id === 'nodenull' && target.style.top === '157px');
      const x = left + target.offsetWidth / 2 - 1 - (stacked ? rank * 12 : 0) + (atEnd ? 15 : 0);
      const y = top - len - 6;
      pin.classList.toggle('stacked', stacked);
      pin.classList.toggle(
        'flip',
        !stacked && x + key.length * 8 + 14 > host.clientWidth && x > key.length * 8 + 14,
      );
      pin.style.setProperty('--len', len + 'px');
      pin.style.transform = 'translate(' + x + 'px,' + y + 'px)';
    }
  }
  function walkPins(i) {
    const list = [];
    if (i > 0) list.push(['head', $('firstNode')]);
    if (i >= 4) list.push(['tail', $('secondNode')]);
    if (i >= 5) list.push(['current', $(i === 5 ? 'firstNode' : i === 6 ? 'secondNode' : 'stopMark')]);
    pointAt($('walk'), list);
  }
  function chainPicture(id, values, pointers) {
    const host = $(id);
    host.querySelectorAll('.item,.gap,.terminal').forEach((el) => el.remove());
    const targets = {};
    values.forEach((value, j) => {
      if (value === 'end' || (value === '→' && values[j + 1] === 'end')) return;
      const el = document.createElement('div');
      el.className =
        value === '→' || value === '←' || value === '·' ? 'gap' : value === 'end' ? 'terminal' : 'item';
      el.textContent = value === 'end' ? '⊥ ' + nil() : value;
      if (value === '←') el.classList.add('reverse');
      if (value === '·') el.classList.add('space');
      if (values[j - 1] === '·' || values[j - 1] === '←') el.classList.add('off');
      if (
        typeof value === 'number' &&
        (values[j + 1] !== '→' || values[j + 2] === 'end') &&
        values[j - 1] !== '←'
      ) {
        el.dataset.end = nil();
        const label = document.createElement('small');
        label.textContent = 'next';
        el.append(label);
      }
      host.append(el);
      targets[value] = el;
    });
    pointAt(
      host,
      Object.entries(pointers).map(([key, value]) => [key, targets[value]]),
    );
  }
  let prevMoved = false;
  function drawSmall() {
    if (pageIndex === 1) chainPicture('valueView', [10, '→', 20, '→', 'end'], { head: 10 });
    if (pageIndex === 2)
      chainPicture('prevView', [10, '→', 20, '→', 30, '→', 'end'], { head: 10, prev: prevMoved ? 20 : 10 });
    if (pageIndex === 3) renderInsertion();
    if (pageIndex === 4)
      chainPicture(
        'removeView',
        removed || removeStep === 2 ? [10, '→', 30, '←', 20] : [10, '→', 20, '→', 30, '→', 'end'],
        removeStep ? { prev: 10, removed: 20 } : { head: 10 },
      );
  }

  let inC = false;
  const nil = () => (inC ? 'NULL' : 'None');
  const cBase = `#include <stddef.h>
typedef struct Node {
    int value;
    struct Node *next;
} Node;

typedef struct {
    Node *head;
} List;`;
  const cMethods = [
    `int insert(List *list, int index, Node *new, int value) {
    if (index < 0)
        return 0;
    *new = (Node){value, NULL};
    if (index == 0) {
        new->next = list->head;
        list->head = new;
        return 1; }
    Node *prev = list->head;
    for (int i = 0; i < index - 1; i++) {
        if (prev == NULL)
            return 0;
        prev = prev->next; }
    if (prev == NULL)
        return 0;
    new->next = prev->next;
    prev->next = new;
    return 1;
}`,
    `Node *remove_at(List *list, int index) {
    if (index < 0 || list->head == NULL)
        return NULL;
    if (index == 0) {
        Node *removed = list->head;
        list->head = removed->next;
        return removed; }
    Node *prev = list->head;
    for (int i = 0; i < index - 1; i++) {
        if (prev->next == NULL)
            return NULL;
        prev = prev->next; }
    if (prev->next == NULL)
        return NULL;
    Node *removed = prev->next;
    prev->next = removed->next;
    return removed;
}`,
    `int find(List *list, int value) {
    Node *current = list->head;
    int index = 0;
    while (current != NULL) {
        if (current->value == value)
            return index;
        current = current->next;
        index++; }
    return -1;
}`,
  ];
  const cMerge = `Node *merge(Node *node_a, Node *node_b) {
    Node dummy = {0, NULL};
    Node *tail = &dummy;

    while (node_a && node_b) {
        if (node_a->value <= node_b->value) {
            tail->next = node_a;
            node_a = node_a->next;
        } else {
            tail->next = node_b;
            node_b = node_b->next; }
        tail = tail->next;
        tail->next = NULL; }

    tail->next = node_a ? node_a : node_b;
    return dummy.next;
}`;
  function linePanel(id, lines, active) {
    const box = $(id);
    box.replaceChildren();
    lines.forEach((text, i) => {
      const row = document.createElement('div'),
        num = document.createElement('i');
      num.textContent = i + 1;
      row.append(num, text);
      if (active.includes(i)) row.className = 'active';
      box.append(row);
    });
    const current = box.children[active[0]];
    if (current) box.scrollTop = current.offsetTop - box.clientHeight / 2 + current.offsetHeight / 2;
  }
  let mergeFocus = [5],
    mergeMsg;
  const nodeSources = [
    [
      'class Node:',
      '    def __init__(self, value):',
      '        self.value = value',
      '        self.next = None',
    ],
    ['typedef struct Node {', '    int value;', '    struct Node *next;', '} Node;'],
  ];
  const buildSteps = [
    [
      'O que é um nó?',
      'Uma lista encadeada é uma sequência de nós. Cada nó é uma estrutura que reúne um valor e uma ligação. Vamos definir essa estrutura antes de criar o primeiro nó.',
      'Adicionar o valor',
    ],
    [
      'O que vamos guardar?',
      'O primeiro campo, value, guarda o dado do nó. Vamos usar números inteiros, como 10 e 20.',
      'Adicionar a ligação',
    ],
    [
      'Como chegar ao próximo?',
      'O campo next indica qual nó vem depois. O tipo Node está definido. Agora podemos criar um nó com esses dois campos.',
      'Criar o primeiro nó',
    ],
  ];
  function buildNode(k) {
    const [title, explanation, action] = buildSteps[k];
    $('introTitle').textContent = title;
    $('opening').textContent = explanation;
    $('follow').textContent = action;
    $('valueField').hidden = k < 1;
    $('nextField').hidden = k < 2;
    $('valueField').classList.toggle('fresh', k === 1);
    $('nextField').classList.toggle('fresh', k === 2);
    const active = (inC ? [[0], [1], [2, 3]] : [[0], [1, 2], [3]])[k];
    const lines = nodeSources[+inC].slice(0, active.at(-1) + 1);
    linePanel('introCode', lines, active);
    $('syntax').textContent = (
      inC
        ? [
            'struct agrupa campos. Ao fechar a definição, daremos ao tipo o nome Node.',
            'int indica que value guarda um inteiro.',
            'O asterisco indica um ponteiro. Ele guarda o endereço de outro nó ou NULL se não houver próximo.',
          ]
        : [
            'class define um tipo de objeto. Chamamos esse tipo de Node.',
            '__init__ prepara cada novo nó. self é o próprio nó que recebe o valor.',
            'Cada nó começa com next igual a None, ou seja, sem ligação.',
          ]
    )[k];
  }
  const introRows = [
    [
      'Agora existe um nó chamado first. Seu campo value guarda 10 e next ainda está vazio.',
      'first = Node(10)',
      'Node first = {10, NULL};',
      'Definir o início',
    ],
    [
      'A seta rosa marca head, a referência para o primeiro nó. A ligação next fica na parte de baixo de cada nó.',
      'head = first',
      'Node *head = &first;',
      'Criar outro nó',
    ],
    [
      'Criamos o nó 20. Por enquanto ele está separado. Como o 10 vai saber quem vem depois?',
      'second = Node(20)',
      'Node second = {20, NULL};',
      'Ligar os dois nós',
    ],
    [
      'next guarda a ligação com o próximo nó. Esta linha faz o 10 apontar para o 20.',
      'head.next = second',
      'head->next = &second;',
      'Guardar o último nó',
    ],
    [
      'tail guarda o último nó. Com ele, podemos inserir no fim sem percorrer a lista. Se o último mudar, precisamos atualizar tail.',
      'tail = second',
      'Node *tail = &second;',
      'Começar o percurso',
    ],
    [
      'A seta azul marca current, a posição do percurso. Ela começa no mesmo nó que head.',
      'current = head',
      'Node *current = head;',
      'Avançar um nó',
    ],
    [
      'Ao seguir next, current chega ao 20. head continua no 10. Nenhum nó mudou de lugar.',
      'current = current.next',
      'current = current->next;',
      'Seguir a última seta',
    ],
    [
      'O 20 não tem sucessor. Agora current vale None, que significa ausência de nó. O percurso terminou.',
      'current = current.next',
      'current = current->next;',
      'Testar o que aprendi',
    ],
  ];
  function walk(i) {
    walkIndex = i;
    const building = i < 0;

    $('walk').hidden = building;
    $('typeView').hidden = !building;
    $('introCode').classList.toggle('typing', building);
    $('again').disabled = i === -3;
    $('walkCount').textContent = i + 4 + ' / 11';
    if (building) {
      buildNode(i + 3);
      return;
    }
    $('introTitle').textContent = [
      'O primeiro nó',
      'Onde a lista começa',
      'Um segundo nó',
      'A primeira ligação',
      'Onde a lista termina',
      'Como percorrer a lista',
      'Um passo adiante',
      'O fim da lista',
    ][i];
    const data = introRows[i];
    $('opening').textContent = data[0].replace('None', nil());
    $('follow').textContent = data[3];

    $('walk').dataset.phase = i;
    $('firstLabel').textContent = i === 0 ? 'first' : '';
    $('secondLabel').textContent = i === 2 ? 'second' : '';
    $('secondNode').hidden = i < 2;
    $('connection').style.visibility = i >= 3 ? 'visible' : 'hidden';
    $('stopMark').style.visibility = i >= 3 ? 'visible' : 'hidden';

    $('stopMark').textContent = nil();
    $('firstNode').classList.toggle('lit', i < 2 || i === 3 || i === 5);
    $('secondNode').classList.toggle('lit', i === 2 || i === 4 || i === 6);
    $('stopMark').classList.toggle('reached', i === 7);
    for (const node of [$('firstNode'), $('secondNode')]) {
      node.querySelector('small').textContent = 'next';
      if (i < 3) node.dataset.empty = nil();
      else delete node.dataset.empty;
    }
    const last = $('secondNode'),
      end = $('stopMark');
    end.style.left = last.offsetLeft + (last.offsetWidth - end.offsetWidth) / 2 + 'px';
    end.style.top = last.offsetTop + last.offsetHeight + (end.offsetWidth < 45 ? 32 : 43) + 'px';
    walkPins(i);
    linePanel(
      'introCode',
      introRows.slice(0, i + 1).map((d) => d[inC ? 2 : 1]),
      [i],
    );
    $('syntax').textContent = (
      inC
        ? [
            'Os valores entre chaves seguem a ordem dos campos de Node. Primeiro value, depois next.',
            '* declara um ponteiro. &first fornece o endereço do primeiro nó.',
            'second é o nome do segundo nó.',
            'O operador -> acessa um campo através de um ponteiro.',
            'tail aponta para second, cujo next é NULL.',
            'Copiamos o endereço guardado em head.',
            'Lemos a ligação do nó atual e atualizamos current.',
            'Pare aqui. Não se pode acessar current->next quando current é NULL.',
          ]
        : [
            'Node(10) cria um objeto do tipo Node. O número 10 é passado para __init__.',
            'O sinal = faz head se referir ao mesmo objeto que first.',
            'second é o nome do segundo nó.',
            'O ponto acessa um campo do objeto.',
            'tail aponta para second, cujo next é None.',
            'As duas variáveis se referem ao mesmo nó.',
            'Primeiro lemos o lado direito. Depois atualizamos current.',
            'Pare aqui. Não se pode acessar current.next quando current é None.',
          ]
    )[i];
  }
  function paintCode() {
    const line = frames[pos].line;
    const lines = (inC ? cMethods : methods)[mode].split('\n');
    $('call').textContent = inC
      ? [
          'insert(&list, ' + index + ', &node, ' + value + ')',
          'remove_at(&list, ' + index + ')',
          'find(&list, ' + value + ')',
        ][mode]
      : ['insert(' + index + ', ' + value + ')', 'remove_at(' + index + ')', 'find(' + value + ')'][mode];
    linePanel('code', lines, inC && mode === 0 && line === 16 ? [16, 17] : [line]);
    $('liveLine').textContent = lines[line].trim();
  }
  function simNote(s) {
    if (!inC) return s.msg;
    if (s.msg.startsWith('IndexError'))
      return 'Índice inválido. A função devolve ' + (mode ? 'NULL' : '0') + '. A lista permanece igual.';
    if (mode === 0 && s.line === 3) return 'Inicializamos o nó reservado e deixamos next em NULL.';
    if (mode === 2 && s.line === 8) return 'Retorno -1. O valor não aparece na lista.';
    if (mode === 1 && [6, 16].includes(s.line))
      return 'A função devolve um ponteiro para o nó retirado, de valor ' + s.nodes[s.refs.removed].v + '.';
    return s.msg.replaceAll('None', 'NULL');
  }

  const $ = (id) => root.querySelector('#' + id),
    methods = [
      `def insert(self, index, value):
    if index < 0:
        raise IndexError(index)
    new = Node(value)
    if index == 0:
        new.next = self.head
        self.head = new
        return
    prev = self.head
    for _ in range(index - 1):
        if prev is None:
            raise IndexError(index)
        prev = prev.next
    if prev is None:
        raise IndexError(index)
    new.next = prev.next
    prev.next = new`,
      `def remove_at(self, index):
    if index < 0 or self.head is None:
        raise IndexError(index)
    if index == 0:
        removed = self.head
        self.head = removed.next
        return removed.value
    prev = self.head
    for _ in range(index - 1):
        if prev.next is None:
            raise IndexError(index)
        prev = prev.next
    if prev.next is None:
        raise IndexError(index)
    removed = prev.next
    prev.next = removed.next
    return removed.value`,
      `def find(self, value):
    current = self.head
    index = 0
    while current is not None:
        if current.value == value:
            return index
        current = current.next
        index += 1
    return None`,
    ];
  $('full').textContent =
    `class Node:
    def __init__(self, value):
        self.value = value
        self.next = None


class LinkedList:
    def __init__(self):
        self.head = None

` +
    methods.map((m) => m.replace(/^/gm, '    ')).join('\n\n') +
    `


linked = LinkedList()
for i, value in enumerate([10, 20, 30, 40]):
    linked.insert(i, value)
linked.insert(2, 25)
print(linked.find(25))     # 2
print(linked.remove_at(2))  # 25`;
  let base = [],
    frames = [],
    pos = 0,
    timer,
    mode,
    index,
    value,
    valid,
    dist = 0;
  function chain(s) {
    let ids = [];
    for (let i = s.head; i !== null; i = s.nodes[i].next) ids.push(i);
    return ids;
  }
  function trace() {
    const n = base.length,
      s = {
        head: n ? 0 : null,
        nodes: base.map((v, i) => ({ v, next: i + 1 < n ? i + 1 : null })),
        refs: {},
        moves: 0,
      };
    const step = (line, msg) => frames.push({ ...structuredClone(s), line, msg });
    const fail = (line) => {
      valid = false;
      step(line, 'IndexError. Esse índice não existe para esta operação. A lista permanece igual.');
    };
    const r = s.refs,
      nodes = s.nodes,
      del = mode === 1;
    step(
      0,
      mode === 2
        ? 'Vamos comparar cada valor, começando pelo primeiro nó.'
        : index === 0
          ? 'O alvo está no início. Vamos trabalhar diretamente com head.'
          : 'Para alterar o índice ' + index + ', procure o nó anterior, no índice ' + (index - 1) + '.',
    );
    if (mode === 2) {
      r.current = s.head;
      step(1, 'current começa em head.');
      s.i = 0;
      step(2, 'Começamos a contar em zero.');
      while (true) {
        step(3, r.current === null ? 'Chegamos a None.' : 'Ainda há um nó para examinar.');
        if (r.current === null) {
          step(8, 'Retorno None. O valor não aparece na lista.');
          return;
        }
        const v = nodes[r.current].v;
        step(4, v === value ? v + ' é o valor procurado.' : v + ' é diferente de ' + value + '.');
        if (v === value) {
          step(5, 'Primeira ocorrência no índice ' + s.i + '.');
          return;
        }
        r.current = nodes[r.current].next;
        s.moves++;
        step(6, 'Siga a seta até o próximo nó ou None.');
        s.i++;
        step(7, 'Atualize o índice para ' + s.i + '.');
      }
    }
    const bad = index < 0 || (del && !n);
    step(1, bad ? 'Índice negativo ou lista vazia na remoção.' : 'A verificação inicial passou.');
    if (bad) return fail(2);
    if (!del) {
      nodes.push({ v: value, next: null });
      r.new = n;
      step(3, 'Criamos um nó separado. Seu next começa em None.');
    }
    step(
      del ? 3 : 4,
      index === 0 ? 'Sim. Vamos mudar head.' : 'Não é o início. Vamos localizar o antecessor.',
    );
    if (index === 0) {
      if (del) {
        r.removed = s.head;
        step(4, 'Guarde o primeiro nó para devolver seu valor.');
        s.head = nodes[r.removed].next;
        step(5, 'head passa ao sucessor. O antigo primeiro nó saiu da lista.');
        step(6, 'Retorno ' + base[0] + '.');
      } else {
        nodes[n].next = s.head;
        step(
          5,
          n ? 'O novo nó aponta para o antigo primeiro.' : 'A lista está vazia. O novo nó aponta para None.',
        );
        s.head = n;
        step(6, 'Agora head aponta para o novo nó.');
        step(7, 'Fim da inserção.');
      }
      return;
    }
    const d = del ? 1 : 0;
    r.prev = s.head;
    step(8 - d, 'prev começa em head. Precisamos avançar ' + (index - 1) + ' vez(es).');
    const missing = () => (del ? nodes[r.prev].next === null : r.prev === null);
    for (let j = 0; j < index - 1; j++) {
      step(9 - d, 'Avanço ' + (j + 1) + ' de ' + (index - 1) + '.');
      step(10 - d, missing() ? 'O caminho terminou cedo demais.' : 'Podemos seguir a referência next.');
      if (missing()) return fail(11 - d);
      r.prev = nodes[r.prev].next;
      s.moves++;
      step(12 - d, 'Só prev mudou. As ligações continuam iguais.');
    }
    step(9 - d, 'Fim do laço. Nenhum avanço restante.');
    step(13 - d, missing() ? 'Falta um nó para concluir a operação.' : 'A posição é válida.');
    if (missing()) return fail(14 - d);
    const p = nodes[r.prev];
    if (del) {
      r.removed = p.next;
      step(14, 'Guarde o nó que vem depois de prev.');
      p.next = nodes[r.removed].next;
      step(15, 'A seta de prev pula o nó removido e aponta para o sucessor dele.');
      step(16, 'Retorno ' + nodes[r.removed].v + '.');
    } else {
      nodes[n].next = p.next;
      step(
        15,
        p.next === null
          ? 'Estamos no fim. O novo nó aponta para None.'
          : 'Salve o caminho para ' + nodes[p.next].v + ' antes de mudar a seta de prev.',
      );
      p.next = n;
      step(16, 'prev agora aponta para o novo nó. A cadeia está completa.');
    }
  }
  function stop() {
    clearTimeout(timer);
    timer = null;
    $('play').textContent = '▶ Reproduzir';
  }
  function show(k) {
    pos = k;
    const s = frames[k],
      ids = chain(s),
      last = k === frames.length - 1;
    $('seek').value = k;
    $('count').textContent = 'Passo ' + (k + 1) + ' de ' + frames.length;
    $('back').disabled = !k;
    $('next').disabled = last;
    $('apply').disabled = !last || !valid || mode === 2;
    $('note').textContent = simNote(s);
    $('stats').textContent =
      ids.length + ' nós · ' + s.moves + ' avanços' + (s.i == null ? '' : ' · index = ' + s.i);
    Array.from($('code').children).forEach((el, i) => (el.className = i === s.line ? 'active' : ''));
    const stage = $('stage'),
      refs = { head: s.head, ...s.refs },
      coords = new Map(),
      width = 126 * Math.max(1, ids.length + (s.nodes.length > ids.length ? 1 : 0)) + 18;
    stage.style.width = width + 'px';
    stage.querySelector('svg').setAttribute('width', width);
    const xy = (i, j) =>
      i === null
        ? [36 + 126 * Math.max(0, ids.length - 1), ids.length ? 157 : 45]
        : [16 + 126 * (j < 0 ? Math.min(ids.length, Math.max(0, index)) : j), j < 0 ? 245 : 45];
    let focus = null;
    for (let i of [...s.nodes.keys(), null]) {
      const j = i === null ? ids.length : ids.indexOf(i),
        [x, y] = xy(i, j),
        names = Object.keys(refs).filter((key) => refs[key] === i);
      coords.set(i, [x, y]);
      let el = $('node' + i);
      if (!el) {
        el = document.createElement('div');
        el.id = 'node' + i;
        stage.append(el);
        el.animate(
          [
            { opacity: 0, transform: 'translateY(14px)' },
            { opacity: 1, transform: 'none' },
          ],
          380,
        );
      }
      el.className = 'node' + (j < 0 ? ' loose' : i === null ? ' end' : '');
      el.style.left = x + 'px';
      el.style.top = y + 'px';
      delete el.dataset.end;
      delete el.dataset.final;
      if (i !== null && s.nodes[i].next === null) {
        if (j < 0) el.dataset.end = nil();
        else el.dataset.final = '';
      }
      el.innerHTML =
        i === null
          ? nil()
          : s.nodes[i].v + '<b>next</b><span>' + (j < 0 ? 'fora da lista' : 'índice ' + j) + '</span>';
      if (names.some((a) => a !== 'head')) focus = x;
    }
    stage.querySelectorAll('.node').forEach((el) => {
      if (el.id !== 'nodenull' && +el.id.slice(4) >= s.nodes.length) el.remove();
    });
    stage.querySelector('g').innerHTML = s.nodes
      .map(({ next }, i) => {
        const [x, y] = coords.get(i),
          [a, b] = coords.get(next);
        const source = 'M' + (x + 82) + ' ' + (y + 52);
        let path;
        if (next === null && y > 200) return '';
        if (next === null) path = 'M' + (x + 41) + ' ' + (y + 68) + ' V' + (b - 3);
        else if (y === b) path = source + ' H' + (a - 3);
        else if (a === x) path = source + ' h22 V' + (b + 50) + ' H' + (a + 85);
        else if (a > x + 150) path = source + ' H' + (a + 41) + ' V' + (b + 72);
        else
          path =
            source +
            ' C' +
            (x + 125) +
            ' ' +
            (y + 52) +
            ' ' +
            (a - 35) +
            ' ' +
            (b + 50) +
            ' ' +
            (a - 3) +
            ' ' +
            (b + 50);
        return (
          '<path d="' +
          path +
          '" fill="none" stroke="var(--rb-verde)" stroke-width="3" marker-end="url(#arrow)"/>'
        );
      })
      .join('');
    pointAt(
      stage,
      Object.entries(refs).map(([key, id]) => [key, $('node' + id)]),
    );
    paintCode();
    $('apply').hidden = !last || !valid || mode === 2;
    const box = $('scroll');
    const scale = Math.min(1, Math.max(0.69, box.clientWidth / width));
    stage.style.height = (s.nodes.length > ids.length ? 392 : 220) + 'px';
    stage.querySelector('svg').style.height = stage.style.height;
    stage.style.zoom = scale;
    if (
      focus !== null &&
      (focus < box.scrollLeft / scale + 8 || focus + 185 > (box.scrollLeft + box.clientWidth) / scale)
    )
      box.scrollLeft = (focus - 145) * scale;
    if (k === 0) box.scrollLeft = 0;
    if (last) stop();
  }
  function fields() {
    const m = $('op').selectedIndex,
      p = $('place').selectedIndex;
    $('placeLabel').hidden = m === 2;
    $('idxLabel').hidden = $('idx').disabled = m === 2 || p !== 1;
    $('valLabel').hidden = $('val').disabled = m === 1;
  }
  function prepare() {
    stop();
    fields();
    if (!$('config').reportValidity()) return;
    mode = $('op').selectedIndex;
    index = [0, +$('idx').value, Math.max(0, base.length - (mode === 1 ? 1 : 0))][$('place').selectedIndex];
    value = +$('val').value;
    $('error').textContent = '';
    frames = [];
    valid = true;
    trace();
    $('call').textContent = [
      'insert(' + index + ', ' + value + ')',
      'remove_at(' + index + ')',
      'find(' + value + ')',
    ][mode];
    $('code').innerHTML = methods[mode]
      .split('\n')
      .map((line, i) => '<div><i>' + (i + 1) + '</i>' + line.replaceAll('<', '&lt;') + '</div>')
      .join('');
    $('stage')
      .querySelectorAll('.node')
      .forEach((e) => e.remove());
    $('scroll').scrollLeft = 0;
    $('seek').max = frames.length - 1;
    show(0);
  }
  function setList(arr) {
    base = arr;
    $('values').value = arr.join(', ');
    prepare();
  }
  $('edit').onsubmit = (e) => {
    e.preventDefault();
    const raw = $('values').value.trim(),
      arr = raw ? raw.split(',').map((x) => x.trim()) : [];
    if (arr.length > 50 || arr.some((x) => !/^[-]?\d{1,3}$/.test(x))) {
      $('error').textContent = 'Use até 50 inteiros entre −999 e 999, separados por vírgulas.';
      return;
    }
    setList(arr.map(Number));
  };
  $('config').onsubmit = (e) => {
    e.preventDefault();
    prepare();
    toggleSettings(false);
  };
  $('op').onchange = $('place').onchange = fields;
  $('back').onclick = () => {
    stop();
    show(pos - 1);
  };
  $('next').onclick = () => {
    stop();
    show(pos + 1);
  };
  $('seek').oninput = (e) => {
    stop();
    show(+e.target.value);
  };
  $('play').onclick = () => {
    if (timer) return stop();
    if (pos === frames.length - 1) show(0);
    $('play').textContent = 'Ⅱ Pausar';
    function tick() {
      show(pos + 1);
      rememberStep();
      if (pos < frames.length - 1) timer = setTimeout(tick, +$('speed').value);
    }
    timer = setTimeout(tick, 350);
  };
  $('apply').onclick = () => {
    const s = frames.at(-1);
    setList(chain(s).map((i) => s.nodes[i].v));
  };
  function demo(m, p, v, list) {
    $('op').selectedIndex = m;
    $('place').selectedIndex = p;
    $('idx').value = 2;
    $('val').value = v;
    setList(list);
  }
  $('reset').onclick = () => demo(0, 1, 25, [10, 20, 30, 40]);
  root.querySelectorAll('[data-demo]').forEach(
    (b, i) =>
      (b.onclick = () =>
        demo(
          ...[
            [0, 0, 7, []],
            [1, 2, 0, [10, 20, 30, 40]],
            [2, 1, 8, [3, 8, 5, 8]],
            [1, 0, 0, [42]],
          ][i],
        )),
  );
  $('reset').click();
  const solved = new Set();
  let previousLesson = 0;
  $('copy').onclick = () => {
    const s = frames[pos];
    lab.reset(
      chain(s).map((i) => s.nodes[i].v),
      [],
    );
    goPage(9);
  };
  let blobURL;
  function clearPlayer() {
    $('player').replaceChildren();
    if (blobURL) URL.revokeObjectURL(blobURL);
    blobURL = null;
    $('watch').hidden = true;
    $('videoNote').textContent = '';
  }
  $('closeVideo').onclick = () => {
    clearPlayer();
    $('file').value = '';
    $('url').value = '';
  };
  $('file').onchange = () => {
    const file = $('file').files[0];
    if (!file) return;
    clearPlayer();
    const player = document.createElement('video');
    player.controls = true;
    player.playsInline = true;
    player.onerror = () => {
      $('videoNote').textContent = 'O navegador não conseguiu reproduzir o arquivo. Tente outro formato.';
    };
    player.src = blobURL = URL.createObjectURL(file);
    $('player').append(player);
  };
  function youtubeId(input) {
    const u = new URL(input),
      host = u.hostname.replace(/^(www\.|m\.)/, '');
    const parts = u.pathname.split('/');
    if (!['https:', 'http:'].includes(u.protocol)) return '';
    const id =
      host === 'youtu.be'
        ? parts[1]
        : ['youtube.com', 'youtube-nocookie.com'].includes(host)
          ? parts[1] === 'watch'
            ? u.searchParams.get('v')
            : ['embed', 'shorts', 'live'].includes(parts[1])
              ? parts[2]
              : ''
          : '';
    return /^[\w-]{11}$/.test(id || '') ? id : '';
  }
  $('videoForm').onsubmit = (e) => {
    e.preventDefault();
    let id;
    try {
      id = youtubeId($('url').value);
    } catch {}
    if (!id) {
      $('videoNote').textContent = 'Insira o link completo de um vídeo do YouTube.';
      return;
    }
    clearPlayer();
    $('file').value = '';
    const frame = document.createElement('iframe');
    frame.title = 'Vídeo de apoio';
    frame.allowFullscreen = true;
    frame.src = 'https://www.youtube-nocookie.com/embed/' + id;
    $('watch').href = 'https://www.youtube.com/watch?v=' + id;
    $('watch').hidden = false;
    $('videoNote').textContent =
      'O YouTube exige internet. Se o player não abrir neste arquivo, use o link acima.';
    $('player').append(frame);
  };
  const mergePython = `def merge(node_a, node_b):
    dummy = Node(0)
    tail = dummy

    while node_a and node_b:
        if node_a.value <= node_b.value:
            tail.next = node_a
            node_a = node_a.next
        else:
            tail.next = node_b
            node_b = node_b.next
        tail = tail.next
        tail.next = None

    tail.next = node_a or node_b
    return dummy.next`;
  const startMerge = () => ({ a: [1, 4, 7], b: [2, 3, 8], out: [] });
  let scene = startMerge(),
    historyMerge = [];
  function choose(s, key) {
    const { a, b } = s;
    if (!a.length || !b.length) {
      const rest = a.length ? 'a' : 'b';
      if (!s[rest].length || rest !== key) return false;
      while (s[rest].length) s.out.push([s[rest].shift(), rest]);
      return true;
    }
    if (key !== (a[0] <= b[0] ? 'a' : 'b')) return false;
    s.out.push([s[key].shift(), key]);
    return true;
  }
  function drawMerge(note, highlight = [5]) {
    const { a, b, out } = scene;
    const done = !a.length && !b.length;
    const wrong = !!note && note.startsWith('Você escolheu');
    $('mergeAsk').textContent = done
      ? 'Lista completa'
      : a.length && b.length
        ? 'Qual valor entra agora?'
        : 'Só resta uma lista. Como terminar?';
    $('why').classList.toggle('bad', wrong);
    $('mergePanel').hidden = !out.length && !wrong;
    $('mergeGoal').textContent = done
      ? 'Todos os valores ficaram em ordem crescente. O resultado começa no 1.'
      : !out.length
        ? 'As listas já estão ordenadas. O menor valor disponível só pode estar no início de A ou de B. Compare 1 e 2 e escolha o menor.'
        : 'Compare os primeiros valores que restam. O escolhido vai para o fim do resultado.';
    $('mergePicks').hidden = done;
    if (pageIndex === 7) {
      $('bottom').hidden = !done;
      practiceNow();
    }
    const oldRows = Array.from($('rows').querySelectorAll('.chain'));
    let ri = 0;
    $('rows').replaceChildren();
    for (const [label, items] of [
      ['A · node_a', a.map((v) => [v, 'a'])],
      ['B · node_b', b.map((v) => [v, 'b'])],
      ['Resultado · dummy.next', out],
    ]) {
      const name = document.createElement('small'),
        row = oldRows[ri++] || document.createElement('div');
      row.querySelectorAll('.chip,.nextLink,.nil').forEach((el) => el.remove());
      name.textContent = label.split(' · ')[0];
      row.className = 'chain';
      for (const [v, origin] of items) {
        const node = document.createElement('span');
        node.className = 'chip' + (origin === 'b' ? ' gold' : '');
        node.textContent = v;
        if (row.querySelector('.chip')) {
          const arrow = document.createElement('span');
          arrow.className = 'nextLink';
          arrow.textContent = '→';
          row.append(arrow);
        }
        row.append(node);
      }
      const end = document.createElement('span');
      end.className = 'nil';
      end.textContent = nil();
      row.append(end);
      $('rows').append(name, row);
      const key = ['node_a', 'node_b', 'tail'][ri - 1];
      const chips = row.querySelectorAll('.chip');
      if (chips.length) {
        if (ri <= 2) chips[0].classList.add(wrong ? 'compareError' : 'compare');
        const lastNode = chips[chips.length - 1];
        end.classList.add('linked');
        end.style.left = lastNode.offsetLeft + (lastNode.offsetWidth - end.offsetWidth) / 2 + 'px';
        end.style.top = lastNode.offsetTop + lastNode.offsetHeight + 20 + 'px';
      }
      pointAt(
        row,
        ri === 3 && (!chips.length || done)
          ? []
          : [[key, ri === 3 ? chips[chips.length - 1] : chips[0] || end]],
      );
      if (ri === 3) row.scrollLeft = row.scrollWidth;
    }
    $('progress').textContent = out.length + ' / 6 nós';
    $('why').textContent =
      note || 'O primeiro valor escolhido será o início do resultado. Se houver empate, escolha A.';
    $('undoMerge').disabled = !historyMerge.length;
    for (const k of ['A', 'B']) {
      const btn = $('pick' + k);
      btn.disabled = !scene[k.toLowerCase()].length;
      btn.hidden = btn.disabled;
      btn.textContent =
        !a.length || !b.length ? 'Anexar o restante de ' + k : k + '  ·  ' + scene[k.toLowerCase()][0];
    }
    mergeFocus = highlight;
    mergeMsg = note;
    const lines = (inC ? cMerge : mergePython).split('\n');
    const visible = lines.filter((line, i) => highlight.includes(i)).map((line) => line.trim());
    linePanel(
      'mergeCode',
      visible,
      visible.map((_, i) => i),
    );
  }
  function pick(key, record = true) {
    const prev = structuredClone(scene),
      x = prev.a[0],
      y = prev.b[0];
    if (!choose(scene, key)) {
      drawMerge(
        'Você escolheu ' +
          prev[key][0] +
          '. Se ele entrar agora, ' +
          Math.min(x, y) +
          ' ficará depois de um número maior. A lista não mudou. Tente de novo.',
        [5],
      );
      return;
    }
    historyMerge.push(prev);
    if (!scene.a.length && !scene.b.length) {
      if (record) void saveGuided(7, scene.out.map(([value]) => value).join(' → '));
      drawMerge(
        'Pronto! Uma ligação anexou o restante. dummy é o nó auxiliar que guarda o início do resultado em next.',
        [14, 15],
      );
      return;
    }
    const v = prev[key][0];
    drawMerge(
      'Correto! ' +
        v +
        ' entrou no resultado. tail marca o último nó escolhido. ' +
        (!scene.a.length || !scene.b.length
          ? 'Uma lista terminou. Anexe toda a outra de uma vez.'
          : 'Agora compare os novos primeiros valores.'),
      key === 'a' ? [6, 7, 11, 12] : [9, 10, 11, 12],
    );
  }
  $('pickA').onclick = () => pick('a');
  $('pickB').onclick = () => pick('b');
  $('undoMerge').onclick = () => {
    scene = historyMerge.pop();
    drawMerge('Escolha novamente a partir deste ponto.', scene.a.length && scene.b.length ? [5] : [14]);
  };
  $('resetMerge').onclick = () => {
    scene = startMerge();
    historyMerge = [];
    drawMerge();
  };

  const lab = createLab($, nil);
  const run = createRunner();
  let account,
    busy = false;
  const guidedPages = [1, 2, 3, 4, 7];
  let connected;
  const ready = new Promise((resolve) => {
    connected = resolve;
  });
  async function saveAnswer(index, text) {
    if (!account) {
      await Promise.race([ready, new Promise((resolve) => setTimeout(resolve, 6000))]);
    }
    if (!account) return 'Sem conexão com a conta. Resposta não salva.';
    try {
      return await account.save(index, text);
    } catch {
      return 'Não foi possível salvar. Tente novamente.';
    }
  }
  async function saveGuided(page, text) {
    const index = taskKeys.length + guidedPages.indexOf(page);
    solved.add('guided-' + page);
    const status = await saveAnswer(index, text);
    if (page === pageIndex) $('guidedStatus').textContent = status;
  }
  const practiceData = {
    read: [
      'Leia o número guardado no segundo nó a partir de head.',
      'head.next.value',
      '20',
      'Siga next uma vez e depois leia o campo value.',
    ],
    advance: [
      'current aponta para 10. Escreva a atribuição que o faz avançar até 20.',
      'current = current.next',
      'current aponta para 20. head continua no 10.',
      'A variável que muda é current. Use a ligação do nó atual.',
    ],
    first: [
      'O novo nó já aponta para o início antigo. Faça head apontar para new.',
      'head = new',
      'O novo nó passa a ser o primeiro.',
      'Mude a variável que guarda o início, sem alterar next.',
    ],
    last: [
      'last já aponta para o último nó. Ligue esse nó a new.',
      'last.next = new',
      'O último nó antigo agora aponta para new.',
      'A ligação a substituir é o campo next de last.',
    ],
    middle: [
      'prev aponta para 20 e new para 25. Copie para new a ligação que leva ao 30.',
      'new.next = prev.next',
      'Agora os dois nós apontam para 30.',
      'Leia o campo next de prev antes de alterá-lo.',
    ],
    remove: [
      'removed guarda o nó 20. Faça o nó anterior, prev, apontar para o sucessor de removed.',
      'prev.next = removed.next',
      'O percurso agora vai de 10 direto a 30.',
      'Você precisa escrever no campo next do nó anterior.',
    ],
    search: [
      'Escreva a condição que confirma que o nó current, já existente, guarda o valor 30.',
      'current.value == 30',
      'A comparação é verdadeira no nó 30.',
      'Compare value com 30 usando ==.',
    ],
    merge: [
      'O primeiro nó de B é o menor. Ligue o último nó do resultado, tail, a node_b.',
      'tail.next = node_b',
      'O resultado acaba de receber o primeiro nó de B.',
      'Altere o campo next de tail.',
    ],
  };
  let practiceKey = '',
    tries = 0;
  const taskKeys = Object.keys(practiceData);
  const taskNames = [
    'Ler o segundo valor',
    'Avançar um nó',
    'Inserir no início',
    'Inserir no fim',
    'Inserir no meio',
    'Remover o nó 20',
    'Procurar o valor 30',
    'Intercalar duas listas',
  ];
  const diagrams = [
    [[[10, 'head'], [20]]],
    [[[10, 'head · current'], [20]]],
    [[[5, 'new'], [10, 'head'], [20]]],
    [
      [
        [10, 'head'],
        [20, 'last'],
      ],
      [[30, 'new']],
    ],
    [[[20, 'prev'], [30]], [[25, 'new']]],
    [[[10, 'prev'], [20, 'removed'], [30]]],
    [[[30, 'current']]],
    [[[1, 'tail']], [[4, 'node_a']], [[2, 'node_b']]],
  ];
  let taskIndex = 0;
  const drafts = new Map();
  function drawTask() {
    $('workCount').textContent = 'EXERCÍCIO ' + (taskIndex + 1) + ' DE 8';
    $('workTitle').textContent = taskNames[taskIndex];
    $('workView').innerHTML = diagrams[taskIndex]
      .map(
        (row) =>
          '<div class="workRow">' +
          row
            .map(
              ([value, label]) =>
                '<div class="workNode"><strong>' + (label || '') + '</strong>' + value + '<b>next</b></div>',
            )
            .join('<i>⟶</i>') +
          '<i>⟶</i><em>' +
          nil() +
          '</em></div>',
      )
      .join('');
    $('backTask').textContent = taskIndex ? '← Anterior' : '← Voltar à busca';
    $('aheadTask').textContent = taskIndex === 7 ? 'Intercalar listas →' : 'Próximo exercício →';
  }
  function moveTask(step) {
    const next = taskIndex + step;
    if (next < 0 || next >= taskKeys.length) return goPage(step < 0 ? 5 : 7);
    taskIndex = next;
    rememberStep();
    practiceNow();
    reveal();
  }
  $('backTask').onclick = () => moveTask(-1);
  $('aheadTask').onclick = () => moveTask(1);
  $('lineInput').addEventListener('input', () => {
    drafts.set(practiceKey + inC, $('lineInput').value);
    $('lineFeedback').textContent = '';
  });
  function offerPractice(key) {
    if (pageIndex === 6) drawTask();
    if (!key) {
      $('drill').hidden = true;
      practiceKey = '';
      return;
    }
    if (key !== practiceKey) {
      practiceKey = key;
      tries = 0;
      $('lineInput').value = drafts.get(key + inC) || '';
      $('lineFeedback').textContent = '';
      $('lineSolution').hidden = true;
    }
    $('drill').hidden = false;
    $('lineGoal').textContent = practiceData[key][0];
    const { before, end } = tests[key][+inC],
      lines = before.split('\n');
    $('prefixCode').textContent = lines.pop().trimStart();
    $('contextCode').textContent = lines.map((l) => l.trimStart()).join('\n');
    $('suffixCode').textContent = end;
    $('lineInput').placeholder = before.endsWith('= ') ? 'expressão' : 'atribuição' + (inC ? ' com ;' : '');
    $('submitLine').textContent = inC ? 'Compilar e testar' : 'Executar e testar';
    $('modeLabel').textContent = account?.status || 'Execução no navegador.';
  }
  const openExercise = (index) => {
    if (index >= taskKeys.length) {
      const page = guidedPages[index - taskKeys.length];
      if (!page) return;
      if (page === 4) removeStep = 3;
      goPage(page, false);
      if (page === 3) setSection(3);
      return;
    }
    if (!taskKeys[index]) return;
    taskIndex = index;
    goPage(6, false);
  };
  const connectLesson = (options) => {
    account = options;
    connected();
    options.ids.forEach((id, i) => {
      const item = options.items[id],
        key = taskKeys[i];
      if (!key) {
        if (item?.feito) solved.add('guided-' + guidedPages[i - taskKeys.length]);
        return;
      }
      if (item?.feito) solved.add(key);
      for (const { texto } of [...(item?.respostas || [])].sort((a, b) => b.criadoEm - a.criadoEm)) {
        const match = /^(Python|C)\n(.+)$/.exec(texto);
        if (!match) continue;
        const draft = key + (match[1] === 'C');
        if (!drafts.has(draft)) drafts.set(draft, match[2]);
      }
    });
    $('modeLabel').textContent = account.status;
    if (!$('lineInput').value) $('lineInput').value = drafts.get(practiceKey + inC) || '';
  };
  $('lineForm').onsubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    const key = practiceKey,
      line = $('lineInput').value.trim(),
      c = inC,
      out = $('lineFeedback');
    if (!line) {
      out.textContent = 'Complete a linha para testar.';
      return;
    }
    busy = true;
    $('submitLine').disabled = true;
    out.classList.remove('bad');
    out.textContent =
      'Preparando ' + (c ? 'Clang' : 'Python') + '… A primeira execução pode levar alguns segundos.';
    try {
      const { passed, error } = await run({ ...tests[key][+c], c, line });
      let message =
        error || (!passed ? 'Tente de novo. ' + practiceData[key][3] : 'Correto! ' + practiceData[key][2]);
      if (passed) {
        solved.add(key);
        message += ' ' + (await saveAnswer(taskKeys.indexOf(key), (c ? 'C' : 'Python') + '\n' + line));
      }
      if (key !== practiceKey || c !== inC || line !== $('lineInput').value.trim()) return;
      out.textContent = message;
      out.classList.toggle('bad', !passed);
      $('lineSolution').hidden = passed || ++tries < 2;
    } finally {
      busy = false;
      $('submitLine').disabled = false;
    }
  };
  $('lineSolution').onclick = () => {
    const ref = practiceData[practiceKey][1];
    $('lineFeedback').textContent =
      'Uma solução possível · ' + (inC ? ref.replaceAll('.', '->') + (ref.includes(' = ') ? ';' : '') : ref);
    $('lineFeedback').classList.remove('bad');
  };
  function practiceNow() {
    const key =
      pageIndex === 6
        ? taskKeys[taskIndex]
        : pageIndex === 1 && answers[0] === 2
          ? 'read'
          : pageIndex === 2 && answers[1] === 0
            ? 'advance'
            : pageIndex === 3 && section === 0 && positionStep === 3
              ? 'first'
              : pageIndex === 3 && section === 1 && positionStep === 4
                ? 'last'
                : pageIndex === 3 && insertion === 6
                  ? 'middle'
                  : pageIndex === 4 && removed
                    ? 'remove'
                    : pageIndex === 5 && searchStep === 7
                      ? 'search'
                      : pageIndex === 7 && scene.out.length === 6
                        ? 'merge'
                        : '';
    offerPractice(key);
  }

  let searchStep = 0;
  function searchDemo(k) {
    searchStep = k;
    const notes = [
      'Temos uma lista que começa em 10. Queremos descobrir se o número 30 aparece nela. Só podemos seguir uma ligação de cada vez.',
      'Começamos no primeiro nó. current guarda a posição que vamos examinar. head continua marcando o início.',
      'A condição pergunta se existe um nó aqui e se ele é diferente de 30. O valor é 10, então vamos avançar.',
      'Seguimos a seta de 10. Agora current aponta para 20.',
      'Voltamos à mesma condição. Como 20 também é diferente de 30, precisamos avançar mais uma vez.',
      'A seta do 20 leva ao 30. Agora vamos verificar a condição pela última vez.',
      'O valor já é 30. A condição do laço ficou falsa, então paramos sem seguir a última seta.',
      'Encontramos 30 após dois avanços. current aponta para esse nó. Se o valor não existisse, current chegaria a ' +
        nil() +
        '.',
    ];
    const lines = inC
      ? [
          'Node *current = head;',
          'while (current != NULL &&',
          '       current->value != 30) {',
          '    current = current->next;',
          '}',
        ]
      : [
          'current = head',
          'while current is not None and current.value != 30:',
          '    current = current.next',
        ];
    const test = inC ? [1, 2] : [1],
      advance = inC ? [3] : [2];
    const highlight = [[], [0], test, advance, test, advance, test, []][k];
    const n = k === 0 ? 0 : k === 1 ? 1 : k === 2 ? test.at(-1) + 1 : lines.length;
    $('searchTitle').textContent = k === 7 ? 'Encontramos o 30' : 'Como encontrar o 30?';
    $('searchExplain').textContent = notes[k];
    $('searchCode').parentElement.hidden = k === 0;
    $('searchCount').textContent = k === 0 ? 'Objetivo' : k === 7 ? 'Resultado' : 'Passo ' + k + ' de 6';
    $('searchNext').textContent = [
      'Começar',
      'Verificar o 10',
      'Avançar para o próximo nó',
      'Verificar o 20',
      'Seguir a próxima seta',
      'Verificar o 30',
      'Ver resultado',
      'Rever',
    ][k];
    $('searchBack').hidden = !k;
    $('bottom').hidden = k !== 7;
    chainPicture(
      'searchView',
      [10, '→', 20, '→', 30, '→', 'end'],
      k ? { head: 10, current: k < 3 ? 10 : k < 5 ? 20 : 30 } : { head: 10 },
    );
    practiceNow();
    if (k) linePanel('searchCode', lines.slice(0, n), highlight);
  }
  $('searchNext').onclick = () => searchDemo((searchStep + 1) % 8);
  $('searchBack').onclick = () => searchDemo(Math.max(0, searchStep - 1));

  function chooseTopic() {
    const select = $('topics'),
      items = root.querySelectorAll('.topic');
    items.forEach((el, i) => {
      select.options[i].hidden = el.firstElementChild.hidden;
    });
    if (select.selectedOptions[0].hidden) select.selectedIndex = 0;
    items.forEach((el, i) => (el.hidden = select.selectedIndex !== i));
    if ($('player').closest('.topic').hidden) clearPlayer();
    if (!$('advanced').closest('.topic').hidden) show(pos);
  }
  $('topics').onchange = chooseTopic;
  function costDemo() {
    const n = +$('sizeDemo').value;
    $('costPath').textContent =
      Array.from({ length: n }, (_, i) => i + 1).join(' → ') +
      '  ·  ' +
      (n - 1) +
      (n === 2 ? ' avanço' : ' avanços');
  }
  $('sizeDemo').oninput = costDemo;
  const titles = [
    'Do tipo à lista',
    'Nó ou valor',
    'Referências',
    'Inserir um nó',
    'Remover um nó',
    'Buscar um valor',
    'Exercícios',
    'Intercalar listas',
    'Custo das operações',
    'Laboratório livre',
    'Para consultar',
  ];
  const pages = Array.from(root.querySelectorAll('.page'));
  let pageIndex = 0,
    walkIndex = -3;
  const slugs = [
    'introducao',
    'no-ou-valor',
    'referencias',
    'insercao',
    'remocao',
    'busca',
    'exercicios',
    'intercalacao',
    'complexidade',
    'laboratorio',
    'consulta',
  ];
  const menu = document.querySelector('[data-rb-capitulos]');
  const chapterLinks = titles.map((title, index) => {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = '#' + slugs[index];
    link.textContent = title;
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      document.querySelector('starlight-menu-button button[aria-expanded="true"]')?.click();
      goPage(index);
    });
    item.append(link);
    menu?.append(item);
    return link;
  });
  if (menu) menu.hidden = false;

  function goPage(i, navigate = true) {
    chapterLinks.forEach((link, index) => {
      if (i === index) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    cancelAnimationFrame(linkFrame);
    previousPhase = -1;
    stop();
    if (pageIndex === titles.length - 1 && i !== pageIndex) {
      $('player').querySelector('video')?.pause();
      if ($('player').querySelector('iframe')) clearPlayer();
    }
    if (i === titles.length - 1) {
      $('sessionProgress').textContent =
        solved.size + ' de ' + (taskKeys.length + guidedPages.length) + ' exercícios resolvidos.';
      $('resume').textContent = 'Última etapa visitada antes desta consulta · ' + titles[previousLesson];
      $('syncStatus').textContent = account?.status || '';
    } else previousLesson = i;
    pageIndex = i;
    $('guidedStatus').textContent = solved.has('guided-' + i) ? 'Prática concluída.' : '';
    if (i === 6) {
      $('workSlot').append($('drill'));
      $('goalSlot').append($('lineGoal'));
    } else {
      $('drillHome').append($('drill'));
      $('lineForm').before($('lineGoal'));
    }

    pages.forEach((p, j) => (p.hidden = i !== j));
    $('prior').hidden = i === 0;
    $('bottom').hidden = i === 0 || i === 6;
    $('forward').textContent = i === 10 ? 'Voltar ao início' : 'A seguir · ' + titles[i + 1] + ' →';

    if (i === 9) lab.render();
    if (i === 5) searchDemo(searchStep);
    if (i === 8) costDemo();
    if (i === 10) chooseTopic();
    if (i === 7) drawMerge(mergeMsg, mergeFocus);
    if (i === 0) walk(walkIndex);
    drawSmall();
    updateQuiz();
    practiceNow();
    if (navigate) {
      rememberStep();
      reveal();
    }
  }
  $('prior').onclick = () => goPage(pageIndex - 1);
  $('forward').onclick = () => goPage(pageIndex === 10 ? 0 : pageIndex + 1);
  $('follow').onclick = () => (walkIndex === 7 ? goPage(1) : walk(walkIndex + 1));
  $('again').onclick = () => walk(Math.max(-3, walkIndex - 1));
  walk(-3);
  let removed = false,
    removeStep = 0;
  $('teachRemoval').onclick = () => {
    removeStep++;
    updateQuiz();
  };
  const correct = [2, 0, 1, 1],
    answers = [-1, -1, -1, -1];
  const feedback = [
    [
      '10 é o valor do primeiro nó. A expressão head.next segue a seta que sai dele.',
      '20 é o valor guardado no segundo nó. Para ler esse número, use head.next.value.',
      'head.next leva ao nó que guarda 20. Com head.next.value, você lê o número 20.',
    ],
    [
      'head.value continua em 10. Só prev avançou, então prev.value passou a 20.',
      '20 é o valor de prev.value depois do avanço. A pergunta é sobre head.value, que continua em 10.',
      '30 é o último valor. Após um avanço, prev.value vale 20 e head.value continua em 10.',
    ],
    [
      'O 20 agora aponta para 25, mas o 25 ainda aponta para None. O caminho até 30 se perdeu. Tente salvar essa ligação primeiro.',
      'O 25 já aponta para 30. Agora você pode mudar a ligação do 20 sem perder o restante da lista.',
    ],
    [
      'Se mudar apenas prev, a seta que sai do 10 continua apontando para 20. Altere o campo next do 10.',
      'O 10 aponta direto para 30. O 20 ficou fora da lista e removed ainda permite acessá-lo.',
      'Essa linha corta a lista no 10. Para manter o 30, use a ligação guardada pelo nó removido.',
    ],
  ];
  let insertion = 0,
    attempt = -1;
  let section = 0,
    positionStep = 0,
    objective = true;
  function setSection(n) {
    section = n;
    positionStep = 0;
    attempt = -1;
    objective = n !== 3;
    insertion = n === 3 ? 4 : 0;
    renderInsertion();
  }
  function teachPosition() {
    const start = section === 0,
      i = positionStep;
    const steps = start
      ? [
          [
            'Onde começa a lista?',
            'O primeiro nó é o 20. Para colocar 10 antes dele, vamos mudar a referência head.',
            'Criar o 10',
          ],
          ['Crie o novo nó', 'O 10 ainda está separado. A lista continua começando no 20.', 'Ligar 10 a 20'],
          [
            'Guarde o início antigo',
            'O 10 passa a apontar para o 20. Se mudássemos head antes, perderíamos a referência ao início antigo.',
            'Mover head para o 10',
          ],
          [
            'Agora a lista começa no 10',
            'head aponta para o novo nó. Não foi preciso percorrer a lista. Na lista vazia, os mesmos passos também funcionam.',
            'Ver inserção no fim →',
          ],
        ]
      : [
          [
            'Onde termina a lista?',
            'Queremos colocar o 30 depois do 20. Como só temos head, começamos no primeiro nó. A variável last vai procurar o último.',
            'Verificar o próximo nó',
          ],
          ['Siga a ligação', 'O 10 tem um sucessor. Avançamos last para o 20.', 'Verificar o 20'],
          [
            'Encontramos o último nó',
            'O campo next do 20 está vazio. É aqui que vamos ligar o novo nó.',
            'Criar o 30',
          ],
          [
            'Crie o novo nó',
            'O 30 ainda está separado. Seu next está vazio, como deve ser no último nó.',
            'Ligar 20 a 30',
          ],
          [
            'Agora a lista termina no 30',
            'Mudamos o next do 20. O início não mudou. O trabalho foi chegar ao último nó. Se a lista estivesse vazia, bastaria fazer head apontar para o novo nó.',
            'Ver inserção no meio →',
          ],
        ];
    const code = start
      ? inC
        ? [
            'Node *head = &first;',
            'Node item = {10, NULL};',
            'Node *new = &item;',
            'new->next = head;',
            'head = new;',
          ]
        : ['head = first', 'new = Node(10)', 'new.next = head', 'head = new']
      : inC
        ? [
            'Node *last = head;',
            'while (last->next != NULL)',
            '    last = last->next;',
            'Node item = {30, NULL};',
            'Node *new = &item;',
            'last->next = new;',
          ]
        : [
            'last = head',
            'while last.next is not None:',
            '    last = last.next',
            'new = Node(30)',
            'last.next = new',
          ];
    const active = (
      start
        ? inC
          ? [[0], [1, 2], [3], [4]]
          : [[0], [1], [2], [3]]
        : inC
          ? [[0], [1, 2], [1], [3, 4], [5]]
          : [[0], [1, 2], [1], [3], [4]]
    )[i];
    linePanel('insertCode', code.slice(0, !start && i === 2 ? 3 : active.at(-1) + 1), active);
    $('insertStep').textContent =
      (start ? 'No início' : 'No fim') + '　·　Passo ' + (i + 1) + ' de ' + steps.length;
    $('insertTitle').textContent = steps[i][0];
    $('insertText').textContent = steps[i][1];
    $('insertNext').textContent = steps[i][2];
    $('insertNext').hidden = false;
    $('insertBack').hidden = i === 0;
    $('insertBack').textContent = '← Voltar';
    $('insertChoices').hidden = true;
    $('insertReply').textContent = '';
    $('insertCaption').textContent = start
      ? [
          'first é o nó que guarda 20.',
          'new guarda o novo nó.',
          'O novo nó aponta para o antigo primeiro nó.',
          'O primeiro nó mudou. Nenhum percurso foi necessário.',
        ][i]
      : [
          'Começamos em uma lista com dois nós.',
          'A condição é verdadeira.',
          'A condição é falsa. O laço termina.',
          'O novo nó ainda não tem sucessor.',
          'Com tail atualizado, poderíamos ir direto ao último nó.',
        ][i];
    const host = $('diagram'),
      a = $('fromNode'),
      b = $('addedNode'),
      c = $('toNode');
    host.classList.add('flat');
    const fresh = start ? a : c,
      exists = start ? i > 0 : i >= 3,
      linked = start ? i >= 2 : i === 4;
    for (const [j, n] of [a, b, c].entries()) {
      n.hidden = n === fresh && !exists;
      n.classList.remove('low');
      n.classList.toggle('detached', n === fresh && !linked);
      n.querySelector('b').textContent = [10, 20, 30][j];
      n.dataset.nil = n === c || (n === fresh && !linked) || (!start && n === b && !linked) ? nil() : '';
    }
    const path = (n, t) =>
      'M' +
      (n.offsetLeft + n.offsetWidth) +
      ' ' +
      (n.offsetTop + n.offsetHeight * 0.76) +
      ' H' +
      (t.offsetLeft - 5);
    $('pathA').setAttribute('d', !start || linked ? path(a, b) : '');
    $('pathB').setAttribute('d', start || linked ? path(b, c) : '');
    const pointers = [['head', start && i < 3 ? b : a]];
    if (!start) pointers.push(['last', i > 0 ? b : a]);
    if (exists) pointers.push(['new', fresh]);
    pointAt(host, pointers);
  }
  function nextInsertion() {
    if (objective) {
      objective = false;
      renderInsertion();
      return;
    }
    if (section < 2) {
      if (positionStep === (section === 0 ? 3 : 4)) setSection(section + 1);
      else {
        positionStep++;
        renderInsertion();
      }
    } else if (section === 2 && insertion === 3) setSection(3);
    else setInsertion(Math.min(4, insertion + 1));
  }
  function backInsertion() {
    if (section !== 3 && (section < 2 ? positionStep : insertion) === 0) {
      objective = true;
      renderInsertion();
      return;
    }
    if (section < 2) {
      positionStep = Math.max(0, positionStep - 1);
      renderInsertion();
    } else if (insertion === 4) setSection(2);
    else setInsertion(Math.max(0, insertion - 1));
  }
  root
    .querySelectorAll('[data-section]')
    .forEach((btn) => (btn.onclick = () => setSection(+btn.dataset.section)));

  let linkFrame = 0;
  let previousPhase = -1;
  function connectInsertion(phase, fromTop) {
    const host = $('diagram'),
      a = $('fromNode'),
      b = $('addedNode'),
      c = $('toNode');
    const targetTop = b.offsetTop;
    const entries = objective
      ? [['head', a]]
      : phase
        ? [
            ['prev', a],
            ['new', b],
          ]
        : [['prev', a]];
    function draw() {
      const y = (node) => node.offsetTop + node.offsetHeight * 0.76;
      function link(source, dest) {
        const x = source.offsetLeft + source.offsetWidth,
          end = dest.offsetLeft - 5;
        const startY = y(source),
          endY = y(dest),
          mid = (x + end) / 2;
        if (startY === endY) return 'M' + x + ' ' + startY + ' H' + end;
        return (
          'M' + x + ' ' + startY + ' C' + mid + ' ' + startY + ' ' + mid + ' ' + endY + ' ' + end + ' ' + endY
        );
      }
      $('pathA').setAttribute('d', link(a, phase === 3 ? b : c));
      $('pathB').setAttribute('d', phase >= 2 ? link(b, c) : '');
      pointAt(host, entries);
    }
    const moving =
      phase >= 2 &&
      previousPhase >= 2 &&
      fromTop !== targetTop &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    previousPhase = phase;
    if (!moving) {
      draw();
      return;
    }
    const start = performance.now();
    function tick(now) {
      const t = Math.max(0, Math.min(1, (now - start) / 280));
      b.style.top = t === 1 ? '' : fromTop + (targetTop - fromTop) * t * t * (3 - 2 * t) + 'px';
      draw();
      if (t < 1) linkFrame = requestAnimationFrame(tick);
    }
    tick(start);
  }
  function renderInsertion() {
    cancelAnimationFrame(linkFrame);
    const fromTop = $('addedNode').offsetTop;
    $('addedNode').style.top = '';
    if (section < 2) previousPhase = -1;

    practiceNow();
    root
      .querySelectorAll('[data-section]')
      .forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.section === section)));
    $('bottom').hidden = section !== 3 || insertion !== 6;
    $('insertCode').parentElement.hidden = objective;
    if (section < 2) {
      teachPosition();
      if (!objective) $('insertBack').hidden = false;
      if (objective) introPosition();
      return;
    }
    $('fromNode').hidden = false;
    $('toNode').hidden = false;
    $('fromNode').dataset.nil = '';
    $('fromNode').classList.remove('detached');
    $('toNode').classList.remove('detached');
    $('toNode').querySelector('b').textContent = 30;
    const practice = insertion >= 4,
      phase = practice ? insertion - 3 : insertion;
    const left = practice ? 20 : 10,
      middle = practice ? 25 : 20;
    const text = [
      'Na lista 10 → 30, queremos inserir 20. Guardamos o nó anterior à nova posição em prev. Aqui, ele é o próprio 10.',
      'Criamos o 20. Ele ainda está separado da lista, porque o 10 continua apontando para o 30.',
      'Primeiro, fazemos o 20 apontar para o 30. Copiamos a ligação que o 10 já tinha. Assim, não perdemos o caminho até o 30.',
      'Agora, fazemos o 10 apontar para o 20. A lista ficou em ordem: 10, 20, 30.',
      'Vamos inserir 25 entre 20 e 30. Primeiro, escolha o destino de next no nó 25.',
      'Isso! O 25 já aponta para o 30. Agora escolha o nó cuja seta precisa passar a apontar para 25.',
      'Partindo do 20, chegamos ao 25 e depois ao 30. As duas ligações estão corretas.',
    ];
    $('insertTitle').textContent = [
      'Como inserir um nó?',
      'Crie o novo nó',
      'Ligue o 20 ao 30',
      'Ligue o 10 ao 20',
      'Qual nó deve vir logo depois do 25?',
      'Qual nó deve vir logo antes do 25?',
      'O 25 entrou na lista',
    ][insertion];
    $('insertStep').textContent = practice
      ? 'Pergunta 3 de 4　·　Inserção'
      : 'No meio　·　' + (insertion + 1) + ' de 4';
    $('insertText').textContent = text[insertion];
    const lines = inC
      ? [
          'Node *prev = head;',
          'Node item = {' + middle + ', NULL};',
          'Node *new = &item;',
          'new->next = prev->next;',
          'prev->next = new;',
        ]
      : ['prev = head', 'new = Node(' + middle + ')', 'new.next = prev.next', 'prev.next = new'];
    const active = inC ? [[0], [1, 2], [3], [4]][phase] : [phase];
    linePanel('insertCode', lines.slice(0, active.at(-1) + 1), active);
    $('insertCaption').textContent = [
      'prev guarda o nó anterior à posição de inserção.',
      'new aponta para o nó que acabamos de criar.',
      'A ligação de new mudou. A de prev continua igual.',
      'A ligação de prev agora leva ao novo nó.',
    ][phase];
    const host = $('diagram');
    host.classList.toggle('flat', phase === 0 || phase === 3);
    const a = $('fromNode'),
      b = $('addedNode'),
      c = $('toNode');
    a.querySelector('b').textContent = left;
    b.querySelector('b').textContent = middle;
    b.hidden = phase === 0;
    b.classList.toggle('detached', phase !== 3);
    b.classList.toggle('low', phase < 3);
    b.dataset.nil = phase === 1 ? nil() : '';
    c.dataset.nil = nil();
    $('insertChoices').hidden = ![4, 5].includes(insertion);
    $('insertNext').hidden = insertion >= 4;
    $('insertNext').textContent =
      ['Criar o 20 →', 'Fazer a primeira ligação →', 'Completar a inserção →', 'Agora é sua vez →'][
        insertion
      ] || '';
    $('insertBack').hidden = objective;
    $('insertBack').textContent = insertion === 4 ? 'Rever exemplo' : '← Voltar';
    $('insertReply').textContent =
      attempt < 0
        ? ''
        : insertion === 4
          ? 'Se o 25 apontar para 20, você voltará ao início. Qual valor deve vir depois de 25?'
          : 'Se o 30 apontar para o 25, os dois formarão um ciclo. Qual nó vem antes do 25?';
    $('insertChoices')
      .querySelectorAll('button')
      .forEach((btn, k) => {
        btn.textContent = 'O nó ' + [20, 30][k];
        btn.classList.toggle('wrong', k === attempt);
      });
    if (objective) introPosition();
    connectInsertion(phase, fromTop);
    $('forward').classList.toggle('ready', insertion === 6);
  }
  function introPosition() {
    $('insertTitle').textContent = ['Inserir no início', 'Inserir no fim', 'Inserir no meio'][section];
    $('insertText').textContent = [
      'A lista começa em 20 e termina em 30. Queremos colocar 10 antes do 20, sem perder nenhum dos dois nós.',
      'A lista contém 10 e 20. Queremos colocar 30 depois do último nó. Só sabemos onde a lista começa.',
      'O 10 aponta diretamente para o 30. Vamos encaixar o 20 entre eles, mantendo o 30 na lista.',
    ][section];
    $('insertStep').textContent = 'Objetivo';
    $('insertCaption').textContent = '';
    $('insertBack').hidden = true;
    $('insertNext').textContent = 'Começar';
    pointAt($('diagram'), [['head', section === 0 ? $('addedNode') : $('fromNode')]]);
  }
  function setInsertion(value) {
    insertion = value;
    attempt = -1;
    renderInsertion();
  }
  $('insertChoices')
    .querySelectorAll('button')
    .forEach(
      (btn, k) =>
        (btn.onclick = () => {
          if ((insertion === 4 && k === 1) || (insertion === 5 && k === 0)) {
            setInsertion(insertion + 1);
            if (insertion === 6) void saveGuided(3, '20 → 25 → 30');
          } else {
            attempt = k;
            renderInsertion();
          }
        }),
    );
  $('insertNext').onclick = nextInsertion;
  $('insertBack').onclick = backInsertion;

  function updateQuiz() {
    practiceNow();
    if (pageIndex === 3) return;
    if (pageIndex < 1 || pageIndex > 4) {
      $('forward').classList.remove('ready');
      return;
    }
    const id = pageIndex - 1,
      page = pages[pageIndex],
      answer = answers[id],
      ok = answer === correct[id];
    const line = page.querySelector('output');
    if (id === 1)
      $('prevCode').textContent = inC
        ? 'Node *prev = head;\nprev = prev->next;'
        : 'prev = head\nprev = prev.next';
    if (id === 1)
      page.querySelector('.instruction').textContent = prevMoved
        ? translate('Executamos prev = prev.next. Compare as duas setas.')
        : translate('Os dois começam no 10. Imagine executar prev = prev.next uma vez.');
    if (id === 3)
      $('removalLine').textContent = inC
        ? 'Node *removed = prev->next;' + (removed ? '\nprev->next = removed->next;' : '')
        : 'removed = prev.next' + (removed ? '\nprev.next = removed.next' : '');
    if (id === 3)
      page.querySelector('.instruction').textContent = removed
        ? 'O nó 20 saiu da cadeia, mas ainda aponta para 30.'
        : 'prev aponta para 10. Guardamos o nó 20 em removed.';
    page.querySelectorAll('[data-answer]').forEach((btn, k) => {
      btn.setAttribute('aria-pressed', String(answer === k));
      btn.classList.toggle('wrong', answer === k && !ok);
    });
    line.replaceChildren();
    line.classList.toggle('retry', !ok);
    if (answer >= 0) {
      const heading = document.createElement('strong');
      heading.textContent = ok ? 'Acertou!' : 'Tente de novo';
      const text = feedback[id][answer];
      line.append(heading, translate(text));
    }
    $('forward').classList.toggle('ready', ok);
    if (id === 1) $('stepPrev').hidden = answer < 0;
    if (id === 3) {
      $('title3').textContent = [
        'Como tirar o 20 da lista?',
        'Guarde o nó que vai sair',
        'Ligue o 10 diretamente ao 30',
        'Qual linha liga o 10 ao 30?',
      ][removeStep];
      $('removeExplain').textContent = [
        'Queremos passar do 10 direto para o 30. Para isso, precisamos mudar a seta que sai do 10.',
        'prev é o nó 10. Lemos a ligação dele para guardar o 20 em removed. Por enquanto, nenhuma seta mudou.',
        'O próximo nó depois de removed é o 30. Copiamos essa ligação para prev. Ao percorrer a lista, pulamos o 20.',
        'Agora é sua vez. A lista voltou ao início. Escolha a linha que pula o 20.',
      ][removeStep];
      $('teachRemoval').hidden = removeStep === 3;
      $('teachRemoval').textContent = ['Guardar o 20', 'Refazer a ligação', 'Praticar'][removeStep] || '';
      $('removeAnswers').hidden = removeStep !== 3;
      $('removalLine').parentElement.hidden = !removeStep;
      if (removeStep === 2)
        $('removalLine').textContent += inC ? '\nprev->next = removed->next;' : '\nprev.next = removed.next';
      $('removeDemo').hidden = !removed;
      page.querySelector('.instruction').textContent = '';
      $('bottom').hidden = removeStep < 3;
    }
    drawSmall();
  }
  function respond(k) {
    const id = pageIndex - 1;
    answers[id] = k;
    if (id === 1) prevMoved = true;
    if (id === 3) removed = k === 1;
    if (k === correct[id])
      void saveGuided(pageIndex, pages[pageIndex].querySelectorAll('[data-answer]')[k].textContent.trim());
    updateQuiz();
  }
  root.querySelectorAll('[data-answer]').forEach((btn) => (btn.onclick = () => respond(+btn.dataset.answer)));
  $('removeDemo').onclick = () => {
    removed = false;
    answers[3] = -1;
    updateQuiz();
  };
  $('stepPrev').onclick = () => {
    prevMoved = false;
    answers[1] = -1;
    updateQuiz();
  };
  function toggleSettings(open) {
    $('settings').hidden = !open;
    $('tune').textContent = open ? 'Fechar ajustes' : 'Editar lista ou operação';
  }
  $('tune').onclick = () => {
    stop();
    toggleSettings($('settings').hidden);
  };
  root
    .querySelectorAll('[data-demo]')
    .forEach((b) => b.addEventListener('click', () => toggleSettings(false)));
  $('toPractice').onclick = () => goPage(6);
  function translate(t) {
    if (!inC) return t;
    return t
      .replaceAll('self.head', 'head')
      .replaceAll('head.next.value', 'head->next->value')
      .replaceAll('head.value', 'head->value')
      .replaceAll('prev.value', 'prev->value')
      .replaceAll('Uma referência ao nó', 'Um ponteiro para o nó')
      .replaceAll('.next', '->next')
      .replaceAll('None', 'NULL')
      .replaceAll('prev = head', 'Node *prev = head')
      .replaceAll('Você recebeu o nó inteiro', 'Você recebeu um ponteiro para o nó');
  }
  const bilingual = [];
  for (const root of [...pages.slice(1, 5), $('guide'), $('mergeGuide'), $('merge')]) {
    const it = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = it.nextNode(); n; n = it.nextNode()) {
      if (n.parentElement.closest('pre,output,#diagram,#removedText,#rows,#mergeCode,#why,.pyOnly')) continue;
      if (/None|\.next|self.head|prev = head|\.value|Uma referência ao nó/.test(n.data))
        bilingual.push([n, n.data]);
    }
  }
  function setLang(c = false) {
    practiceKey = '';
    inC = c;
    root
      .querySelectorAll('[data-lang]')
      .forEach((btn) => btn.setAttribute('aria-pressed', String((btn.dataset.lang === 'c') === c)));
    root.querySelectorAll('.lang').forEach((e) => (e.textContent = inC ? 'C' : 'Python'));
    root.querySelectorAll('.pyOnly').forEach((e) => (e.hidden = inC));
    root.querySelectorAll('.cOnly').forEach((e) => (e.hidden = !inC));
    bilingual.forEach(([node, t]) => (node.data = translate(t)));
    $('defineNode').textContent = nodeSources[+inC].join('\n');
    $('allMerge').textContent = inC ? cMerge : mergePython;
    $('fullC').textContent = [cBase, ...cMethods, cMerge].join('\n\n');
    drawSmall();

    walk(walkIndex);
    updateQuiz();
    show(pos);
    drawMerge(mergeMsg, mergeFocus);
    lab.render();
    practiceNow();
    if (pageIndex === 8) costDemo();
    if (pageIndex === 5) searchDemo(searchStep);
    if (pageIndex === 10) chooseTopic();
  }
  root
    .querySelectorAll('[data-lang]')
    .forEach((btn) => (btn.onclick = () => setLang(btn.dataset.lang === 'c')));
  window.addEventListener('resize', () => {
    if (pageIndex === 8) costDemo();
    if (pageIndex === 5) searchDemo(searchStep);
    if (pageIndex === 0) walk(walkIndex);
    drawSmall();
    if (pageIndex === 7) drawMerge(mergeMsg, mergeFocus);
  });
  setLang();
  if (typeof ResizeObserver !== 'undefined') {
    const diagramObserver = new ResizeObserver(() => {
      if (pageIndex === 3) renderInsertion();
    });
    diagramObserver.observe($('diagram'));
  }
  const positions = ['inicio', 'fim', 'meio', 'pratica'];
  const simulatorTopic = [...root.querySelectorAll('.topic')].indexOf($('advanced').closest('.topic'));

  function chapterHash() {
    const chapter = '#' + slugs[pageIndex];
    switch (pageIndex) {
      case 0: return chapter + '/' + (walkIndex + 4);
      case 1:
      case 2:
        return chapter + (answers[pageIndex - 1] >= 0 ? '/resposta' : '');
      case 3: {
        const step = section === 3 ? insertion - 3 : objective ? 0 : (section === 2 ? insertion : positionStep) + 1;
        return chapter + '/' + positions[section] + '/' + step;
      }
      case 4: return chapter + '/' + (removeStep + 1) + (removed ? '/resultado' : '');
      case 5: return chapter + '/' + (searchStep + 1);
      case 6: {
        const id = area.querySelectorAll('[data-code-id]')[taskIndex]?.dataset.codeId;
        return id ? '#ex-' + id : chapter;
      }
      case 7: return chapter + '/' + (historyMerge.length + 1);
      case 10: {
        const topic = $('topics').selectedIndex;
        if (topic !== simulatorTopic) return chapter + '/' + (topic + 1);
        return [chapter, topic + 1, pos + 1, mode, index, value, base.join(',')].join('/');
      }
      default: return chapter;
    }
  }

  function rememberStep() {
    const hash = chapterHash();
    const lessonAnswer = answers[pageIndex - 1];
    const state = [1, 2, 4].includes(pageIndex) ? { lessonAnswer } : null;
    if (location.hash !== hash) history.pushState(state, '', hash);
    else if (state) history.replaceState(state, '', hash);
  }

  function restoreMerge(count) {
    scene = startMerge();
    historyMerge = [];
    mergeMsg = undefined;
    mergeFocus = [5];
    for (let i = 0; i < count && (scene.a.length || scene.b.length); i++) {
      const key = !scene.b.length || scene.a[0] <= scene.b[0] ? 'a' : 'b';
      pick(key, false);
    }
  }

  function restoreTopic([topic, frame, op, idx, val, list]) {
    const select = $('topics');
    select.selectedIndex = stepIndex(topic, select.length);
    if (select.selectedIndex !== simulatorTopic) return;
    if (/^[012]$/.test(op) && /^-?\d{1,9}$/.test(idx) && /^-?\d{1,3}$/.test(val)
        && /^(?:-?\d{1,3}(?:,-?\d{1,3}){0,49})?$/.test(list)) {
      $('idx').value = idx;
      $('op').selectedIndex = +op;
      $('place').selectedIndex = 1;
      $('val').value = val;
      setList(list ? list.split(',').map(Number) : []);
    }
    pos = stepIndex(frame, frames.length);
  }

  function stepIndex(raw, length) {
    const n = Number(raw);
    return Number.isInteger(n) && n > 0 && n <= length ? n - 1 : 0;
  }

  function openChapter() {
    if (location.hash.startsWith('#ex-')) return;
    const [slug, ...parts] = location.hash.slice(1).split('/');
    const page = Math.max(0, slugs.indexOf(slug));
    const [step, substep] = parts;
    if (page === 0) walkIndex = stepIndex(step, 11) - 3;
    if (page === 3) {
      section = Math.max(0, positions.indexOf(step));
      const phase = stepIndex(substep, [4, 5, 4, 3][section]);
      objective = section !== 3 && Number(substep) !== phase + 1;
      positionStep = section < 2 ? phase : 0;
      insertion = section === 3 ? phase + 4 : section === 2 ? phase : 0;
      attempt = -1;
    }
    if (page === 4) removeStep = stepIndex(step, 4);
    if ([1, 2, 4].includes(page)) {
      const answer = history.state?.lessonAnswer;
      answers[page - 1] = Number.isInteger(answer) ? answer : -1;
      if (page === 2) prevMoved = answers[1] >= 0;
      if (page === 4) removed = removeStep === 3 && answer === 1;
    }
    if (page === 5) searchStep = stepIndex(step, 8);
    if (page === 6) taskIndex = 0;
    if (page === 7) restoreMerge(stepIndex(step, 7));
    if (page === 10) restoreTopic(parts);
    goPage(page, false);
  }

  const stepSelector = [
    '#follow', '#again', '[data-section]', '#insertNext', '#insertBack', '#insertChoices button',
    '[data-answer]', '#stepPrev', '#removeDemo', '#teachRemoval', '#searchNext', '#searchBack', '#pickA', '#pickB', '#undoMerge', '#resetMerge',
    '#next', '#back', '#apply', '#reset', '[data-demo]',
  ].join(',');
  root.addEventListener('click', (event) => {
    if (event.target.closest(stepSelector)) rememberStep();
  });
  $('topics').addEventListener('change', rememberStep);
  $('seek').addEventListener('change', rememberStep);
  $('config').addEventListener('submit', rememberStep);
  $('edit').addEventListener('submit', rememberStep);
  window.addEventListener('hashchange', openChapter);
  if (location.hash.startsWith('#ex-')) goPage(0, false);
  else openChapter();
  (() => {
    const tip = document.createElement('div');
    tip.id = 'nodeTip';
    tip.hidden = true;
    tip.setAttribute('role', 'tooltip');
    root.append(tip);
    function decorate(root) {
      const it = document.createTreeWalker(root, NodeFilter.SHOW_TEXT),
        nodes = [];
      for (let n = it.nextNode(); n; n = it.nextNode()) {
        if (
          /\bNode\b/.test(n.data) &&
          !n.parentElement.closest('.nodeHint,textarea,select,button,#defineNode,#nodeTip')
        )
          nodes.push(n);
      }
      for (const n of nodes) {
        const parts = n.data.split(/\b(Node)\b/);
        n.replaceWith(
          ...parts.map((s, i) => {
            if (i % 2 === 0) return s;
            const link = document.createElement('span');
            link.className = 'nodeHint';
            link.tabIndex = 0;
            link.textContent = s;
            link.setAttribute('aria-describedby', 'nodeTip');
            return link;
          }),
        );
      }
    }
    const roots = root.querySelectorAll('pre,code,.dark,#introCode,#liveLine,#code,#entry');
    roots.forEach((root) => {
      decorate(root);
      new MutationObserver((records) => {
        if (
          records.some((r) =>
            [...r.addedNodes].some(
              (n) => !n.classList?.contains('nodeHint') && /\bNode\b/.test(n.textContent),
            ),
          )
        )
          decorate(root);
      }).observe(root, { subtree: true, childList: true });
    });
    function showHint(e) {
      const el = e.target.closest?.('.nodeHint');
      if (!el) {
        if (e.type !== 'pointerover') tip.hidden = true;
        return;
      }
      const c = el.closest('#fullC,.cOnly') || (!el.closest('.pyOnly,#code') && inC);
      tip.textContent = nodeSources[+!!c].join('\n');
      tip.hidden = false;
      const r = el.getBoundingClientRect();
      tip.style.left = Math.max(5, Math.min(innerWidth - tip.offsetWidth - 6, r.left)) + 'px';
      tip.style.top = (r.top > tip.offsetHeight + 12 ? r.top - tip.offsetHeight - 8 : r.bottom + 8) + 'px';
    }
    for (const event of ['pointerover', 'focusin', 'click']) document.addEventListener(event, showHint);
    document.addEventListener('pointerout', (e) => {
      if (e.pointerType === 'mouse' && e.target.closest?.('.nodeHint')) tip.hidden = true;
    });
    root.addEventListener('focusout', () => (tip.hidden = true));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') tip.hidden = true;
    });
    window.addEventListener('scroll', () => (tip.hidden = true), true);
  })();

  return { openExercise, connectLesson };
}
