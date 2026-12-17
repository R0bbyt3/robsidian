import { api, usuarioAtual } from '../features/auth/cliente';

type RecordState = { feito: boolean; respostas: { texto: string; criadoEm: number }[] };

type Lesson = {
  openExercise: (index: number) => void;
  connectLesson: (options: {
    ids: string[];
    items: Record<string, RecordState>;
    status: string;
    save: (index: number, text: string) => Promise<string>;
  }) => void;
};

export async function connectProgress(root: HTMLElement, lesson: Lesson) {
  const ids = Array.from(root.querySelectorAll<HTMLElement>('[data-code-id]'), (el) => el.dataset.codeId!);
  function open() {
    const index = ids.findIndex((id) => location.hash === '#ex-' + id);
    if (index >= 0) {
      lesson.openExercise(index);
      root.scrollIntoView({ block: 'start' });
    }
  }
  window.addEventListener('hashchange', open);
  open();
  const user = await usuarioAtual().catch(() => null);
  let items: Record<string, RecordState> = {};
  let status = 'Entre na conta para salvar as respostas.';
  if (user) {
    try {
      const data = await api<{ itens: typeof items }>('api/exercicios?ids=' + ids.join(','));
      items = data.itens;
      status = 'Respostas corretas ficam salvas na sua conta.';
    } catch {
      status = 'Não foi possível carregar o progresso.';
    }
  }
  lesson.connectLesson({
    ids,
    items,
    status,
    async save(index, text) {
      if (!user) return status;
      const id = ids[index];
      if (!id) throw new Error('Exercício inválido');
      if (!items[id]?.feito || !items[id].respostas.some((r) => r.texto === text)) {
        await api('api/exercicios/respostas', 'POST', { exercicio: id, texto: text });
        const entry = (items[id] ??= { feito: false, respostas: [] });
        entry.feito = true;
        entry.respostas.unshift({ texto: text, criadoEm: Date.now() });
      }
      return 'Resposta salva.';
    },
  });
}
