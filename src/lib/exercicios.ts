// Lista, no build, todos os <Exercicio id="…"> das notas. Usado pela página /exercicios/.
// Falha o build se dois exercícios tiverem o mesmo id (as respostas guardadas iam se misturar).
import { areas } from './estrutura.mjs';
import { todasAsNotas, urlDa } from './notas';

export type ExercicioDoSite = { id: string; titulo: string; fonte?: string; nota: string; tituloNota: string; url: string; area: string; materia: string };

const TAG = /<Exercicio(?:Codigo)?\b([^>]*)>/g;
const ATRIBUTO = /(\w+)="([^"]*)"/g;

export async function exerciciosDoSite(): Promise<ExercicioDoSite[]> {
  const saida: ExercicioDoSite[] = [];
  const onde = new Map<string, string>();
  for (const nota of await todasAsNotas()) {
    const corpo = (nota.body ?? '').replace(/^(```|~~~)[\s\S]*?^\1/gm, ''); // exemplos em bloco de código não contam
    for (const m of corpo.matchAll(TAG)) {
      const a = Object.fromEntries([...m[1].matchAll(ATRIBUTO)].map((x) => [x[1], x[2]]));
      if (!a.id) continue;
      if (onde.has(a.id)) throw new Error(`Exercício com id repetido "${a.id}": em ${onde.get(a.id)} e em ${nota.id}. Cada <Exercicio> precisa de um id único.`);
      onde.set(a.id, nota.id);
      const [area = '', materia = ''] = nota.id.split('/');
      saida.push({ id: a.id, titulo: a.titulo || a.id, fonte: a.fonte, nota: nota.id, tituloNota: nota.data.title, url: `${urlDa(nota)}#ex-${a.id}`, area, materia });
    }
  }
  return saida;
}

/** Nome bonito da área e da matéria, na ordem do menu. */
export function ordemEMateria(area: string, materia: string) {
  const ia = areas.findIndex((a) => a.slug === area);
  const a = areas[ia];
  const im = a?.materias.findIndex((m) => m.slug === materia) ?? -1;
  return {
    ordem: (ia < 0 ? 99 : ia) * 100 + (im < 0 ? 99 : im),
    nome: [a?.titulo, a?.materias[im]?.titulo].filter(Boolean).join(' · ') || 'Outros',
  };
}
