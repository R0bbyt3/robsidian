// ⚠️ PROVISÓRIO — NÃO SERÁ MANTIDO (ver LEIA-ME.md nesta pasta).
import type { BancoDoChurrasco as Banco } from './banco';
import { churrasco } from './schema';
import type { Dados } from './opcoes';

export async function todos(db: Banco) {
  const linhas = await db.select().from(churrasco).all();
  return Object.fromEntries(linhas.map((l) => [l.pessoa, { dados: JSON.parse(l.dados) as Dados, atualizadoEm: l.atualizadoEm.getTime() }]));
}

export async function salvar(db: Banco, pessoa: string, dados: Dados) {
  const agora = new Date();
  const texto = JSON.stringify(dados);
  await db
    .insert(churrasco)
    .values({ pessoa, dados: texto, atualizadoEm: agora })
    .onConflictDoUpdate({ target: churrasco.pessoa, set: { dados: texto, atualizadoEm: agora } });
  return agora.getTime();
}
