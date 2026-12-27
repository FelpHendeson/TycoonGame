import { ENCOMENDAS, ENFEITES, type Cultura, type Insumo, type Item, type TipoEnfeite, type TipoPredio } from '../data/catalogo';
import { estagio, idx, nascerMato, QUADRA_INICIAL, tamanho, type Enfeite, type Predio, type Terreno } from './mapa';

export const VERSAO = 3;
export type Estoque = Partial<Record<Item, number>>;
export interface Aparencia { corpo: 'm' | 'f'; pele: number; cabelo: number; corCabelo: number; cima: number; corCima: number; baixo: number; corBaixo: number; calcado: number; corCalcado: number; cabeca: number; corCabeca: number }
export interface Funcionario { id: number; nome: string; funcao: 'granjeiro' | 'agricultor'; eficiencia: number; cuidado: number; preco: number; fala: string; visual: Aparencia; predio: number }
export type Destino = 'perguntar' | 'pintinho' | 'frango' | 'botar' | 'adulto';
export type Fase = 'choco' | 'pintinho' | 'jovem' | 'adulto';
/** idade em horas; pedir: fase em que o lote espera uma resposta */
export interface Lote { id: number; idade: number; machos: number; femeas: number; pedir?: Fase; resolvida?: Fase }
export interface Prod { guardado: number; horas: number; cuidado: number; praga?: number; adubo?: boolean; fertilizante?: boolean; solta?: boolean; extras?: number; tela?: boolean; nomeGalinha?: string }
export interface Viagem { cliente: string; itens: Estoque; valor: number; fim: number; inicio: number; insumo?: { tipo: Insumo; n: number } }
/** tam: posicao em TAMANHOS. guardar: a venda comum nao mexe no que este pedido precisa. premio: movel que vem junto */
export interface Encomenda { i: number; surge: number; tam: number; pede: Estoque; guardar?: boolean; premio?: string }
export interface Coop { chegou: number; vai: number; caixas: { item: Item; n: number; ok?: boolean }[]; premio?: string }
export interface Movel { id: number; tipo: string; x: number; y: number; vira?: boolean }
export interface Estado extends Terreno {
  v: number; salvoEm: number; semente: number; proximo: number; tempo: number;
  dinheiro: number; xp: number; nivel: number; nome: string; fazenda: string; visual: Aparencia;
  prod: Record<number, Prod>; estoque: Estoque; insumos: Record<Insumo, number>; usarMilho: boolean; autoCompra: Partial<Record<Insumo, number>>;
  entregas: { tipo: Insumo; n: number; fim: number }[]; viagem: Viagem | null; zuleide: number; encomendas: Encomenda[]; coop: Coop | null; proximaCoop: number;
  lotes: Lote[]; reproduz: boolean; destino: Destino; galos: number; composto: number;
  equipe: Funcionario[]; candidatos: Record<string, Funcionario[]>; cachorro: string | null;
  proximoTeiu: number; teius: number; defesas: number; proximaPraga: number;
  casa: number; moveis: Movel[]; objetos: number; limpezas: number;
  conquistas: string[]; conta: { ovos: number; verduras: number; milho: number; vendas: number; ganho: number; encomendas: number; aves: number };
  minutos: { fazendeiro: number; gestor: number }; tutorial: number; dicas: string[];
  opcoes: { som: number; musica: number; vibrar: boolean; calmo: boolean };
}
export const VISUAL_PADRAO: Record<'m' | 'f', Aparencia> = {
  m: { corpo: 'm', pele: 0, cabelo: 0, corCabelo: 1, cima: 0, corCima: 0, baixo: 0, corBaixo: 1, calcado: 2, corCalcado: 4, cabeca: 0, corCabeca: 3 },
  f: { corpo: 'f', pele: 0, cabelo: 1, corCabelo: 1, cima: 1, corCima: 5, baixo: 1, corBaixo: 1, calcado: 1, corCalcado: 2, cabeca: -1, corCabeca: 3 },
};
export const prodNova = (): Prod => ({ guardado: 0, horas: 0, cuidado: 0 });
export function novoPredio(e: { proximo: number }, tipo: TipoPredio, x: number, y: number, nivel = 1): Predio { return { id: e.proximo++, tipo, x, y, nivel, ...tamanho(tipo, nivel) }; }
export function novoEnfeite(e: { proximo: number }, tipo: TipoEnfeite, x: number, y: number): Enfeite { return { id: e.proximo++, tipo, x, y, w: ENFEITES[tipo].w, h: ENFEITES[tipo].h }; }

export function novoJogo(semente = 7): Estado {
  const e: Estado = {
    v: VERSAO, salvoEm: 0, semente, proximo: 1, tempo: 0, dinheiro: 1200, xp: 0, nivel: 1, nome: '', fazenda: '', visual: { ...VISUAL_PADRAO.m },
    quadras: [QUADRA_INICIAL], caminhos: new Set(), predios: [], enfeites: [], prod: {}, estoque: {}, insumos: { racao: 8, semente: 0, adubo: 0, fertilizante: 0 }, usarMilho: false, autoCompra: {},
    entregas: [], viagem: null, zuleide: 0, encomendas: [], coop: null, proximaCoop: 0, lotes: [], reproduz: true, destino: 'perguntar', galos: 1, composto: 0,
    equipe: [], candidatos: {}, cachorro: null, proximoTeiu: 0, teius: 0, defesas: 0, proximaPraga: 0, casa: 1, moveis: [], objetos: 0, limpezas: 0,
    conquistas: [], conta: { ovos: 0, verduras: 0, milho: 0, vendas: 0, ganho: 0, encomendas: 0, aves: 0 }, minutos: { fazendeiro: 0, gestor: 0 }, tutorial: 0, dicas: [],
    opcoes: { som: 0.8, musica: 0.5, vibrar: true, calmo: false },
  };
  for (let y = 108; y < 122; y++) for (const x of [60, 61]) e.caminhos.add(idx(x, y));
  for (let x = 56; x < 66; x++) for (const y of [108, 109]) e.caminhos.add(idx(x, y));
  e.predios.push(novoPredio(e, 'casa', 56, 110), novoPredio(e, 'granja', 62, 110), novoPredio(e, 'paiol', 56, 104), novoPredio(e, 'garagem', 62, 104));
  const g = e.predios[1]; e.prod[g.id] = { ...prodNova(), guardado: 14 };
  e.moveis.push({ id: e.proximo++, tipo: 'colchao', x: 1, y: 3 });
  nascerMato(e, QUADRA_INICIAL, () => e.proximo++, semente);
  return e;
}

/** Os caminhos viram trechos [inicio, tamanho]: ocupa pouco e serve para o mapa inteiro. */
export function paraTexto(e: Estado): string {
  const c = [...e.caminhos].sort((a, b) => a - b), t: number[] = [];
  for (const i of c) { const n = t.length; if (n && t[n - 2] + t[n - 1] === i) t[n - 1]++; else t.push(i, 1); }
  return JSON.stringify({ ...e, caminhos: t });
}
type Antigo = { predios: { id: number; tipo: string }[]; prod?: Record<number, { cultura?: Cultura }>; candidatos?: Record<string, Funcionario[]>; encomendas?: Encomenda[]; estoque?: Estoque; tutorial?: number };
const MIGRA: Record<number, (d: Antigo) => void> = {
  /** ate a 0.1.3 a horta unica trocava de cultura: vira a horta do que estava plantado, com o mesmo nivel, lugar e funcionario */
  1: (d) => {
    let ficou: Cultura | null = null;
    for (const p of d.predios) { if (p.tipo !== 'horta') continue; const s = d.prod?.[p.id]; ficou = s?.cultura ?? 'alface'; p.tipo = ficou; delete s?.cultura; if (d.candidatos?.horta) { d.candidatos[ficou] = d.candidatos.horta; delete d.candidatos.horta; } }
    // pedido de verdura que a fazenda nao planta mais, nem tem guardada, sai para dar lugar a outro
    d.encomendas = d.encomendas?.filter((o) => (Object.entries(ENCOMENDAS[o.i]?.pede ?? {}) as [Item, number][]).every(([i, n]) => !['alface', 'couve', 'rucula'].includes(i) || i === ficou || (d.estoque?.[i] ?? 0) >= n));
  },
  /** ate a 0.1.4 o pedido tinha quantidade fixa, e o tutorial nao falava do segundo predio (passo 12) */
  2: (d) => { d.encomendas = d.encomendas?.filter((o) => ENCOMENDAS[o.i]).map((o) => ({ i: o.i, surge: o.surge, tam: 0, pede: { ...ENCOMENDAS[o.i].pede } })); if ((d.tutorial ?? 0) >= 12) d.tutorial!++; },
};
/** Aceita qualquer versao antiga: aplica as migracoes e completa campos que ainda nao existiam. */
export function deTexto(texto: string): Estado {
  const d = JSON.parse(texto);
  if (!d || typeof d !== 'object' || !Array.isArray(d.predios) || !Array.isArray(d.caminhos) || typeof d.v !== 'number') throw new Error('Este texto não é uma fazenda salva.');
  if (d.v > VERSAO) throw new Error('Esta fazenda é de uma versão mais nova do jogo.');
  while (d.v < VERSAO) { MIGRA[d.v]?.(d); d.v++; }
  const base = novoJogo(d.semente ?? 7), caminhos = new Set<number>();
  for (let i = 0; i < d.caminhos.length; i += 2) for (let k = 0; k < d.caminhos[i + 1]; k++) caminhos.add(d.caminhos[i] + k);
  const e: Estado = { ...base, ...d, caminhos, opcoes: { ...base.opcoes, ...d.opcoes }, conta: { ...base.conta, ...d.conta }, insumos: { ...base.insumos, ...d.insumos }, minutos: { ...base.minutos, ...d.minutos } };
  for (const k of ['dinheiro', 'xp', 'tempo', 'nivel'] as const) if (!Number.isFinite(e[k])) throw new Error('Este texto está incompleto.');
  for (const p of e.predios) if (estagio(p.tipo, p.nivel) === 2 && p.w < 10) p.w = 10;
  return e;
}
