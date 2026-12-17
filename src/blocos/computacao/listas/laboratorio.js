export function createLab($, nil) {
  const box = $('playground'),
    board = $('board'),
    status = $('labMsg');
  const colors = ['verde', 'laranja', 'azul', 'vermelho', 'foco', 'amarelo'].map(
    (tone) => 'var(--rb-' + tone + ')',
  );
  const forms = ['●', '◆', '■', '▲', '✚', '⬟', '★', '▼', '⬢', '◀', '✦'];
  const color = (i) => colors[i] || 'hsl(' + ((i * 137.508) % 360) + ' 76% 34%)';
  const mark = (i) => forms[i % forms.length];
  let state,
    selection = null,
    drag,
    history = [];
  function makeList(name, values) {
    const tag = state.serial++;
    state.lists.push({ name, tag, items: values.map((v) => ({ v, id: state.id++, tag })) });
  }
  function reset(a = [1, 4, 7], b = [2, 3, 8]) {
    state = { serial: 0, id: 1, lists: [], refs: [] };
    makeList('A', a);
    makeList('B', b);
    for (const [name, target] of [
      ['node_a', state.lists[0].items[0]],
      ['node_b', state.lists[1].items[0]],
      ['prev'],
      ['tail'],
    ])
      state.refs.push({ name, tag: state.serial++, id: target?.id || 0 });
    history = [];
    render();
  }
  function save() {
    history.push(JSON.stringify(state));
    if (history.length > 80) history.shift();
  }
  function find(id) {
    return state.lists.find((l) => l.items.some((n) => n.id === id));
  }
  function refButton(r, i, pin = false) {
    const l = find(r.id);
    return (
      '<button class="' +
      (pin ? 'labPin' : 'labRef') +
      '" style="--ink:' +
      color(r.tag) +
      '" data-ref="' +
      i +
      '" data-shape="' +
      mark(r.tag) +
      '">' +
      (pin ? '' : mark(r.tag) + ' ') +
      r.name +
      (pin
        ? ''
        : ' <small>' +
          (l ? l.name + '[' + l.items.findIndex((n) => n.id === r.id) + ']' : nil()) +
          '</small>') +
      '</button>'
    );
  }
  function render(
    msg = 'Arraste um ponteiro até um nó. Para mover um nó, arraste ou toque nele e escolha um +.',
  ) {
    board.classList.remove('moving');
    selection = null;
    status.textContent = msg;
    $('labUndo').disabled = !history.length;
    $('refBar').innerHTML = state.refs.map((r, i) => refButton(r, i)).join('');
    board.innerHTML = state.lists
      .map((l, j) => {
        const gap = (k) =>
          '<button class="gap" aria-label="Inserir em ' +
          l.name +
          ' na posição ' +
          k +
          '" data-slot="' +
          j +
          ',' +
          k +
          '">+</button>';
        const levels = Math.max(1, ...l.items.map((n) => state.refs.filter((r) => r.id === n.id).length));
        return (
          '<section style="--ink:' +
          color(l.tag) +
          ';--levels:' +
          levels +
          '"><div class="listTools"><button class="listName" data-edit="' +
          j +
          '">Lista ' +
          l.name +
          ' ✎</button><button class="addNode" data-slot="' +
          j +
          ',' +
          l.items.length +
          '">+ Nó</button><button title="Excluir lista" class="dropList" data-drop="' +
          j +
          '" aria-label="Excluir lista">×</button></div><div class="track">' +
          gap(0) +
          l.items
            .map((n, k) => {
              const pins = state.refs.map((r, i) => (r.id === n.id ? refButton(r, i, true) : '')).join('');
              return (
                '<div class="unit"><div class="labPins">' +
                pins +
                '</div><button data-node="' +
                n.id +
                '" style="--ink:' +
                color(n.tag) +
                '"><b>' +
                n.v +
                '</b><small>next</small></button><sub>[' +
                k +
                ']</sub></div>' +
                gap(k + 1)
              );
            })
            .join('') +
          '<span class="labEnd">' +
          nil() +
          '</span></div></section>'
        );
      })
      .join('');
    $('labActions').hidden = true;
  }
  function choose(el) {
    const d = el.dataset;
    if (d.drop != null) {
      if (confirm('Excluir a lista ' + state.lists[d.drop].name + ' e seus nós?')) {
        save();
        state.lists.splice(+d.drop, 1);
        clean();
        render();
      }
      return;
    }
    if (d.edit != null) return editList(+d.edit);
    if (selection && ((selection.node && d.ref != null) || (selection.ref != null && d.node))) {
      const r = state.refs[d.ref ?? selection.ref],
        id = +(d.node ?? selection.node);
      save();
      r.id = id;
      return render(r.name + ' acompanha o nó ' + find(id).items.find((n) => n.id === id).v + '.');
    }
    if (d.slot) {
      const [j, k] = d.slot.split(',').map(Number),
        dest = state.lists[j];
      if (selection?.node) {
        const id = +selection.node,
          src = find(id),
          i = src.items.findIndex((n) => n.id === id);
        save();
        const [node] = src.items.splice(i, 1);
        dest.items.splice(k - Number(src === dest && i < k), 0, node);
        return render('Nó ' + node.v + ' em ' + dest.name + '. As ligações foram atualizadas.');
      }
      const v = numberInput();
      if (v != null) {
        save();
        dest.items.splice(k, 0, { id: state.id++, v, tag: dest.tag });
        render('Nó criado em ' + dest.name + '.');
      }
      return;
    }
    render();
    selection = { ...d };
    if (d.node) board.classList.add('moving');
    box
      .querySelectorAll(d.node ? '[data-node="' + d.node + '"]' : '[data-ref="' + d.ref + '"]')
      .forEach((e) => e.classList.add('chosen'));
    status.textContent = d.node
      ? 'Escolha um + para mover o nó ou um ponteiro para marcá-lo.'
      : 'Escolha o nó de destino.';
    $('labActions').hidden = false;
    $('labDetach').hidden = !!d.node;
    $('labRename').textContent = d.node ? 'Alterar valor' : 'Renomear';
  }
  function numberInput(v = '') {
    const s = prompt('Valor inteiro do nó', v);
    if (s === null) return;
    if (/^-?\d{1,8}$/.test(s.trim())) return Number(s);
    status.textContent = 'Digite um inteiro de até 8 dígitos.';
  }
  function nameInput(old = '') {
    const name = prompt('Nome sem espaços', old)?.trim();
    if (!name) return;
    if (
      !/^[a-zA-Z_]\w{0,13}$/.test(name) ||
      [...state.refs, ...state.lists].some((x) => x.name === name && name !== old)
    ) {
      status.textContent = 'Escolha um nome único de até 14 caracteres, começando por letra ou _.';
      return;
    }
    return name;
  }
  function editList(i) {
    const l = state.lists[i],
      name = nameInput(l?.name);
    if (!name) return;
    const s = prompt(
      'Inteiros separados por vírgula. Deixe vazio para criar uma lista vazia.',
      l?.items.map((n) => n.v).join(', ') ?? '',
    );
    if (s == null) return;
    const values = s.trim() ? s.split(',').map((x) => x.trim()) : [];
    if (values.some((x) => !/^[-]?\d{1,8}$/.test(x))) {
      status.textContent = 'Use números inteiros separados por vírgulas.';
      return;
    }
    save();
    if (!l) makeList(name, values.map(Number));
    else {
      l.name = name;
      l.items = values.map((v, k) => ({ ...(l.items[k] || { id: state.id++, tag: l.tag }), v: +v }));
      clean();
    }
    render();
  }
  function clean() {
    for (const r of state.refs) if (!find(r.id)) r.id = 0;
  }
  $('labList').onclick = () => editList(-1);
  $('labRef').onclick = () => {
    const name = nameInput();
    if (name) {
      save();
      state.refs.push({ name, tag: state.serial++, id: 0 });
      render();
      choose($('refBar').lastElementChild);
    }
  };
  $('labUndo').onclick = () => {
    if (history.length) {
      state = JSON.parse(history.pop());
      render();
    }
  };
  $('labReset').onclick = () => {
    if (confirm('Restaurar o exemplo inicial?')) reset();
  };
  $('labCancel').onclick = () => render();
  $('labDetach').onclick = () => {
    save();
    state.refs[selection.ref].id = 0;
    render();
  };
  $('labRename').onclick = () => {
    if (selection.node) {
      const id = +selection.node,
        n = find(id).items.find((n) => n.id === id),
        v = numberInput(n.v);
      if (v != null) {
        save();
        n.v = v;
        render();
      }
    } else {
      const r = state.refs[selection.ref],
        name = nameInput(r.name);
      if (name) {
        save();
        r.name = name;
        render();
      }
    }
  };
  $('labDelete').onclick = () => {
    save();
    if (selection.node) {
      const l = find(+selection.node);
      l.items = l.items.filter((n) => n.id !== +selection.node);
      clean();
    } else state.refs.splice(+selection.ref, 1);
    render();
  };
  const selector = '[data-node],[data-ref]';
  box.addEventListener('click', (e) => {
    const el = e.target.closest(selector + ',[data-slot],[data-edit],[data-drop]');
    if (el) choose(el);
  });
  box.addEventListener('pointerdown', (e) => {
    const el = e.target.closest(selector);
    if (!el || e.button !== 0) return;
    drag = { el, x: e.clientX, y: e.clientY };
  });
  function clearDrag() {
    if (!selection?.node) board.classList.remove('moving');
    drag?.ghost?.remove();
    drag?.over?.classList.remove('over');
    drag = null;
  }
  document.addEventListener('pointercancel', clearDrag);
  document.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const x = e.clientX,
      y = e.clientY;
    if (!drag.ghost) {
      if (Math.hypot(x - drag.x, y - drag.y) < 6) return;
      if (drag.el.dataset.node) board.classList.add('moving');
      drag.el.setPointerCapture(e.pointerId);
      drag.ghost = document.createElement('div');
      drag.ghost.className = 'labGhost';
      drag.ghost.textContent = drag.el.querySelector('b')?.textContent || drag.el.textContent;
      box.append(drag.ghost);
    }
    Object.assign(drag.ghost.style, { left: x + 12 + 'px', top: y + 10 + 'px' });
    drag.over?.classList.remove('over');
    drag.over = document
      .elementFromPoint(x, y)
      ?.closest(drag.el.dataset.node ? '[data-slot],[data-ref]' : '[data-node]');
    drag.over?.classList.add('over');
  });
  document.addEventListener('pointerup', () => {
    if (drag?.ghost) {
      const { el, over } = drag;
      box.addEventListener(
        'click',
        (e) => {
          if (el.contains(e.target)) e.stopImmediatePropagation();
        },
        { capture: true, once: true, signal: AbortSignal.timeout(90) },
      );
      if (over) {
        selection = { ...el.dataset };
        choose(over);
      }
    }
    clearDrag();
  });
  reset();
  return { reset, render };
}
