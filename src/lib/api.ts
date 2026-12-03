// Utilitários das rotas de API (servidor).

export function json(dados: unknown, status = 200): Response {
  return new Response(JSON.stringify(dados), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });
}

export const naoLogado = () => json({ erro: 'é preciso entrar' }, 401);
export const invalido = (motivo: string) => json({ erro: motivo }, 400);

/** id de nota como o Starlight gera: "matematica/calculo-4/cola-de-euler". */
const ID_NOTA = /^[a-z0-9-]+(\/[a-z0-9-]+){0,6}$/;
export const notaValida = (v: unknown): v is string => typeof v === 'string' && v.length <= 200 && ID_NOTA.test(v);

export async function corpoJson(req: Request): Promise<Record<string, unknown> | null> {
  try {
    const dados = await req.json();
    return dados && typeof dados === 'object' ? (dados as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}
