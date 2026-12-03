// Login no navegador, sem biblioteca (fetch direto nas rotas do Better Auth).
//
// Economia do plano grátis: quem nunca entrou não faz NENHUMA requisição ao servidor.
// Uma marca no localStorage ("rb-logado") diz se vale a pena perguntar a sessão.

const BASE = import.meta.env.BASE_URL.replace(/\/?$/, '/');
const MARCA = 'rb-logado';

export const rota = (caminho: string) => BASE + caminho.replace(/^\//, '');

export type UsuarioCliente = { id: string; name: string; email: string; image?: string | null; role?: string };

function marcar(logado: boolean) {
  try {
    if (logado) localStorage.setItem(MARCA, '1');
    else localStorage.removeItem(MARCA);
  } catch {
    /* navegação privada: sem marca, só perde a otimização */
  }
}
function temMarca() {
  try {
    return localStorage.getItem(MARCA) === '1';
  } catch {
    return true;
  }
}

let pedido: Promise<UsuarioCliente | null> | undefined;

/** Usuário logado (uma requisição por página, no máximo). `forcar` ignora a marca (usado na página da conta). */
export function usuarioAtual(forcar = false): Promise<UsuarioCliente | null> {
  if (!forcar && !temMarca()) return Promise.resolve(null);
  pedido ??= fetch(rota('api/auth/get-session'), { credentials: 'same-origin' })
    .then((r) => (r.ok ? r.json() : null))
    .then((d) => {
      const u = (d?.user as UsuarioCliente | undefined) ?? null;
      marcar(Boolean(u));
      return u;
    })
    .catch(() => null);
  return pedido;
}

/** Vai para o GitHub e volta para a página da conta, que depois devolve para `voltar`. */
export async function entrarComGitHub(voltar = location.pathname) {
  const callbackURL = `${rota('conta/')}?voltar=${encodeURIComponent(voltar)}`;
  const r = await fetch(rota('api/auth/sign-in/social'), {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ provider: 'github', callbackURL }),
  });
  const d = await r.json().catch(() => null);
  if (!r.ok || !d?.url) throw new Error('não foi possível iniciar o login');
  location.href = d.url;
}

export async function sair() {
  await fetch(rota('api/auth/sign-out'), {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'content-type': 'application/json' },
    body: '{}',
  }).catch(() => null);
  marcar(false);
  pedido = undefined;
}

export function lembrarLogado() {
  marcar(true);
}

/** Chamada JSON para as rotas de API do site. Lança erro se a resposta não for ok. */
export async function api<T = unknown>(caminho: string, metodo = 'GET', corpo?: unknown): Promise<T> {
  const r = await fetch(rota(caminho), {
    method: metodo,
    credentials: 'same-origin',
    headers: corpo === undefined ? undefined : { 'content-type': 'application/json' },
    body: corpo === undefined ? undefined : JSON.stringify(corpo),
  });
  if (r.status === 401) marcar(false);
  if (!r.ok) throw new Error(`${metodo} ${caminho}: ${r.status}`);
  return r.json() as Promise<T>;
}
