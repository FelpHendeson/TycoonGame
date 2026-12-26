import { Preferences } from '@capacitor/preferences';
import { deTexto, paraTexto, type Estado } from '../core/estado';
/** Duas copias alternadas: se uma gravacao falhar no meio, a outra continua boa. */
const COPIAS = ['fazenda-a', 'fazenda-b'];
let vez = 0, fila: Promise<unknown> = Promise.resolve();
export function salvar(e: Estado): Promise<boolean> {
  const texto = paraTexto(e), chave = COPIAS[(vez = 1 - vez)];
  const p = fila.then(() => Preferences.set({ key: chave, value: texto })).then(() => true, () => false); fila = p; return p;
}
export async function carregar(): Promise<{ estado: Estado | null; estragado: boolean }> {
  let melhor: Estado | null = null, erros = 0;
  for (const [i, key] of COPIAS.entries()) {
    try { const { value } = await Preferences.get({ key }); if (!value) continue; const e = deTexto(value); if (!melhor || e.salvoEm > melhor.salvoEm) { melhor = e; vez = i; } } catch { erros++; }
  }
  return { estado: melhor, estragado: !melhor && erros > 0 };
}
export async function apagarTudo() { await fila; for (const key of COPIAS) await Preferences.remove({ key }); }
