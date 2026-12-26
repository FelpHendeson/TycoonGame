/** Malha de quadras: 5 x 5 quadras de 22 blocos, separadas por ruas de 2 blocos. Tudo em blocos. */
import { ENFEITES, type TipoEnfeite, type TipoPredio } from '../data/catalogo';
export const QUADRA = 22, RUA = 2, PASSO = QUADRA + RUA, LADO = 5, TAM = LADO * PASSO + RUA;
export const QUADRA_INICIAL = 4 * LADO + 2;
export const PORTEIRA = { x: 60, y: TAM - 1 };
export interface Ret { x: number; y: number; w: number; h: number }
export interface Predio extends Ret { id: number; tipo: TipoPredio; nivel: number }
export interface Enfeite extends Ret { id: number; tipo: TipoEnfeite }
export interface Terreno { quadras: number[]; caminhos: Set<number>; predios: Predio[]; enfeites: Enfeite[] }

export const idx = (x: number, y: number) => y * TAM + x;
export const cruza = (a: Ret, b: Ret) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
export const dentroQuadra = (q: number): Ret => ({ x: RUA + (q % LADO) * PASSO, y: RUA + Math.floor(q / LADO) * PASSO, w: QUADRA, h: QUADRA });
/** quadra com as ruas em volta */
export const comRuas = (q: number): Ret => ({ x: (q % LADO) * PASSO, y: Math.floor(q / LADO) * PASSO, w: PASSO + RUA, h: PASSO + RUA });
export const quadraDe = (x: number, y: number) => {
  const c = (v: number) => Math.max(0, Math.min(LADO - 1, Math.floor((v - RUA / 2) / PASSO)));
  return c(y) * LADO + c(x);
};
export const distQuadras = (a: number, b: number) => Math.abs((a % LADO) - (b % LADO)) + Math.abs(Math.floor(a / LADO) - Math.floor(b / LADO));
export function meu(t: Terreno, x: number, y: number) {
  return t.quadras.some((q) => { const r = comRuas(q); return x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h; });
}
export function vizinhasAVenda(t: Terreno) {
  const r: number[] = [];
  for (let q = 0; q < LADO * LADO; q++) if (!t.quadras.includes(q) && t.quadras.some((m) => distQuadras(m, q) === 1)) r.push(q);
  return r;
}

const PRODUZ: TipoPredio[] = ['granja', 'criacao', 'horta', 'milharal'];
export const estagio = (tipo: TipoPredio, nivel: number) => (PRODUZ.includes(tipo) && nivel >= 4 ? 2 : 1);
export const tamanho = (tipo: TipoPredio, nivel: number) => ({ w: estagio(tipo, nivel) === 2 ? 10 : 4, h: 4 });

export type Motivo = 'fora' | 'caminho' | 'predio' | 'enfeite' | 'porteira';
/** mato que esta no caminho de uma obra: sai junto com a construcao */
export const matoEm = (t: Terreno, r: Ret, ignora?: number) => t.enfeites.filter((e) => e.id !== ignora && ENFEITES[e.tipo].mato && cruza(e, r));
/** null quando cabe */
export function porqueNaoCabe(t: Terreno, r: Ret, ignora?: number): Motivo | null {
  for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) if (!meu(t, x, y)) return 'fora';
  if (cruza(r, { x: PORTEIRA.x, y: PORTEIRA.y - 1, w: 2, h: 2 })) return 'porteira';
  if (t.predios.some((p) => p.id !== ignora && cruza(p, r))) return 'predio';
  for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) if (t.caminhos.has(idx(x, y))) return 'caminho';
  if (t.enfeites.some((e) => e.id !== ignora && !ENFEITES[e.tipo].mato && cruza(e, r))) return 'enfeite';
  return null;
}
/** onde o predio fica se crescer: para a direita, senao para a esquerda */
export function lugarParaCrescer(t: Terreno, p: Predio, nivel: number): Ret | null {
  const { w, h } = tamanho(p.tipo, nivel);
  if (w === p.w && h === p.h) return { x: p.x, y: p.y, w, h };
  for (const x of [p.x, p.x + p.w - w]) { const r = { x, y: p.y, w, h }; if (!porqueNaoCabe(t, r, p.id)) return r; }
  return null;
}

/** blocos de caminho que chegam na porteira */
export function rede(t: Terreno): Set<number> {
  const visto = new Set<number>(), fila: number[] = [];
  for (const x of [PORTEIRA.x, PORTEIRA.x + 1]) if (t.caminhos.has(idx(x, PORTEIRA.y))) { visto.add(idx(x, PORTEIRA.y)); fila.push(idx(x, PORTEIRA.y)); }
  while (fila.length) {
    const i = fila.pop()!, x = i % TAM, y = (i - x) / TAM;
    for (const [a, b] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
      const k = idx(a, b); if (a >= 0 && b >= 0 && a < TAM && b < TAM && !visto.has(k) && t.caminhos.has(k)) { visto.add(k); fila.push(k); }
    }
  }
  return visto;
}
export function encosta(r: Ret, blocos: Set<number>) {
  for (let x = r.x; x < r.x + r.w; x++) if (blocos.has(idx(x, r.y - 1)) || blocos.has(idx(x, r.y + r.h))) return true;
  for (let y = r.y; y < r.y + r.h; y++) if (blocos.has(idx(r.x - 1, y)) || blocos.has(idx(r.x + r.w, y))) return true;
  return false;
}
export const ligados = (t: Terreno) => { const r = rede(t); return new Set(t.predios.filter((p) => encosta(p, r)).map((p) => p.id)); };

export const livreParaCaminho = (t: Terreno, x: number, y: number) =>
  meu(t, x, y) && !t.predios.some((p) => cruza(p, { x, y, w: 1, h: 1 })) && !t.enfeites.some((e) => !ENFEITES[e.tipo].mato && cruza(e, { x, y, w: 1, h: 1 }));
/** reta de 2 blocos de largura entre dois pontos, no eixo mais comprido */
export function reta(ax: number, ay: number, bx: number, by: number): number[] {
  const r: number[] = [], deitada = Math.abs(bx - ax) >= Math.abs(by - ay);
  const [i, f] = deitada ? [Math.min(ax, bx), Math.max(ax, bx) + 1] : [Math.min(ay, by), Math.max(ay, by) + 1];
  for (let k = i; k <= f; k++) for (const s of [0, 1]) { const x = deitada ? k : ax + s, y = deitada ? ay + s : k; if (x < TAM && y < TAM) r.push(idx(x, y)); }
  return r;
}
/** 1: so o contorno. 2 e 4: tambem divide por dentro */
export function ruasDaQuadra(q: number, partes: 1 | 2 | 4): number[] {
  const r: number[] = [], c = comRuas(q);
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) {
    const borda = x < 2 || y < 2 || x >= c.w - 2 || y >= c.h - 2, meioX = x === 12 || x === 13, meioY = y === 12 || y === 13;
    if (borda || (partes >= 2 && meioX) || (partes === 4 && meioY)) r.push(idx(c.x + x, c.y + y));
  }
  return r;
}
/** menor caminho de 2 blocos que liga o predio a rede; null se nao houver passagem */
export function caminhoAte(t: Terreno, p: Ret): number[] | null {
  const alvo = rede(t); if (!alvo.size) return null;
  const pode = (x: number, y: number) => [[0, 0], [1, 0], [0, 1], [1, 1]].every(([a, b]) => x + a < TAM && y + b < TAM && x >= 0 && y >= 0 && (t.caminhos.has(idx(x + a, y + b)) || livreParaCaminho(t, x + a, y + b)));
  const pai = new Map<number, number>(), fila: number[] = [];
  const poe = (x: number, y: number, de: number) => { const k = idx(x, y); if (pode(x, y) && !pai.has(k)) { pai.set(k, de); fila.push(k); } };
  for (let x = p.x - 1; x < p.x + p.w; x++) { poe(x, p.y + p.h, -1); poe(x, p.y - 2, -1); }
  for (let y = p.y - 1; y < p.y + p.h; y++) { poe(p.x + p.w, y, -1); poe(p.x - 2, y, -1); }
  for (let i = 0; i < fila.length; i++) {
    const k = fila[i], x = k % TAM, y = (k - x) / TAM;
    if ([k, k + 1, k + TAM, k + TAM + 1].some((b) => alvo.has(b))) {
      const r = new Set<number>(); for (let c = k; c !== -1; c = pai.get(c)!) [c, c + 1, c + TAM, c + TAM + 1].forEach((b) => r.add(b));
      return [...r].filter((b) => !t.caminhos.has(b));
    }
    poe(x, y + 1, k); poe(x + 1, y, k); poe(x - 1, y, k); poe(x, y - 1, k);
  }
  return null;
}

export function sorteio(semente: number) { let s = semente >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** mato que vem com cada quadra */
export function nascerMato(t: Terreno, q: number, novoId: () => number, semente: number) {
  const r = sorteio(semente * 31 + q), d = dentroQuadra(q), tipos: TipoEnfeite[] = ['arvore-0', 'arbusto-0', 'arbusto-0', 'pedra', 'arvore-0', 'pedra'];
  for (let i = 0; i < 22; i++) {
    const tipo = tipos[Math.floor(r() * tipos.length)], { w, h } = ENFEITES[tipo], e = { id: novoId(), tipo, x: d.x + Math.floor(r() * (QUADRA - w)), y: d.y + 1 + Math.floor(r() * (QUADRA - 1)), w, h };
    const alto = tipo === 'arvore-0' ? 3 : 1, folga = { x: e.x - 1, y: e.y - alto, w: w + 2, h: h + alto + 1 }; // a copa nao pode cobrir a frente de um predio
    if (!porqueNaoCabe(t, e) && !t.enfeites.some((o) => cruza(o, folga)) && !t.predios.some((o) => cruza(o, folga))) t.enfeites.push(e);
  }
}
