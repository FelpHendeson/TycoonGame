/** Simulacao e acoes. Nada aqui sabe de tela: recebe o estado, muda e devolve o que aconteceu. */
import { AVES, ehHorta, CASA_OBRA2, CLIENTES, COMBUSTIVEL, CONQUISTAS, COOP, CUSTO_PAIOL, DEFESAS, ENCOMENDAS, ENFEITES, ENTREGA_MIN, ESPIGAS_POR_SACO, EXPANSOES, FALAS_EQUIPE, FRETE, INSUMOS, ITENS, MOVEIS, NIVEL_MAX, NOMES_EQUIPE, OUTRO_IGUAL, PACOTES, PREDIOS, REMEDIO_LAGARTA, RENDE, TAMANHOS, XP_NIVEL, ZULEIDE_VOLTA_MIN, type Cliente, type Insumo, type Item, type TipoEnfeite, type TipoPredio } from '../data/catalogo';
import { ADUBO_LOTE, HORAS_ADUBO } from '../data/fichas';
import { VISUAL_PADRAO, novoEnfeite, novoPredio, prodNova, type Encomenda, type Estado, type Estoque, type Fase, type Funcionario, type Lote } from './estado';
import { distQuadras, ligados, lugarParaCrescer, matoEm, nascerMato, porqueNaoCabe, quadraDe, sorteio, vizinhasAVenda, type Predio, type Ret } from './mapa';

const H = 3600e3, MIN = 60e3;
export type Aviso = { tipo: 'nivel' | 'conquista' | 'praga' | 'teiu' | 'chegou' | 'viagem' | 'ninhada' | 'pedir' | 'acabou' | 'cresceu' | 'coop'; texto: string; n?: number };
export type Resposta = { ok: true; texto?: string } | { ok: false; texto: string };
const sim = (texto?: string): Resposta => ({ ok: true, texto }), nao = (texto: string): Resposta => ({ ok: false, texto });
export const dinheiro = (v: number) => 'R$ ' + Math.round(v).toLocaleString('pt-BR');
const falta = (e: Estado, custo: number) => nao(`Faltam ${dinheiro(custo - e.dinheiro)}`);
let cacheLigados: { chave: string; r: Set<number> } | null = null;
/** ligacao com a porteira, recalculada so quando o mapa muda */
export function ligadosDe(e: Estado) {
  const chave = e.caminhos.size + '|' + versaoMapa + '|' + e.predios.map((p) => `${p.id},${p.x},${p.y},${p.w}`).join(';');
  if (cacheLigados?.chave !== chave) cacheLigados = { chave, r: ligados(e) };
  return cacheLigados.r;
}
let versaoMapa = 0; export const mapaMudou = () => { versaoMapa++; };

export const predio = (e: Estado, tipo: TipoPredio) => e.predios.find((p) => p.tipo === tipo);
export const iguais = (e: Estado, tipo: TipoPredio) => e.predios.filter((p) => p.tipo === tipo);
export const custoMelhoria = (p: Predio) => (p.tipo === 'paiol' ? CUSTO_PAIOL[p.nivel] : p.tipo === 'casa' ? CASA_OBRA2.custo : Math.round((PREDIOS[p.tipo].custo * 0.6 * 1.38 ** (p.nivel - 1)) / 10) * 10);
export const funcionarioDe = (e: Estado, p: Predio) => e.equipe.find((f) => f.predio === p.id);
export const rendaBase = (tipo: TipoPredio, nivel: number) => (PREDIOS[tipo].renda ?? 0) * (1 + 0.5 * (nivel - 1));
export const horasDeposito = (e: Estado, p: Predio) => (funcionarioDe(e, p) ? Math.min(20, 8 + 0.5 * Math.max(0, p.nivel - 4) + (predio(e, 'paiol')?.nivel ?? 1) - 1) : PREDIOS[p.tipo].enche ?? 1);
export const perdaDistancia = (e: Estado, p: Predio) => { const d = predio(e, 'paiol'); return d ? Math.min(0.1, 0.02 * distQuadras(quadraDe(p.x + p.w / 2, p.y + 2), quadraDe(d.x + 2, d.y + 2))) : 0; };
export const vagasGranja = (n: number) => 12 + 6 * (n - 1), galinhasBase = (n: number) => 10 + 5 * (n - 1);
export const itemDe = (e: Estado, p: Predio): Item => (p.tipo === 'granja' ? (e.prod[p.id].solta ? 'caipira' : 'ovo') : ehHorta(p.tipo) ? p.tipo : 'milho');
/** a fazenda tem como produzir este item hoje */
export const produz = (e: Estado, i: Item) => { const t: TipoPredio = AVES.includes(i) ? 'criacao' : i === 'ovo' || i === 'caipira' ? 'granja' : i === 'milho' ? 'milharal' : (i as TipoPredio); return !!predio(e, t); };
/** simbolo em cima do predio: o toque resolve o que ele mostra. O predio esta cheio o bastante para valer a coleta? */
export function valeColher(e: Estado, p: Predio) { const s = e.prod[p.id]; return !!s && s.guardado >= Math.max(1, Math.min((rendaBase(p.tipo, p.nivel) / ITENS[itemDe(e, p)].xp) * 0.12, 40)); }
export function simbolo(e: Estado, p: Predio): 'cortado' | 'praga' | 'decidir' | 'colher' | 'insumo' | null {
  const s = e.prod[p.id], i = PREDIOS[p.tipo].insumo; if (p.tipo !== 'casa' && !ligadosDe(e).has(p.id)) return 'cortado'; if (s?.praga) return 'praga'; if (p.tipo === 'criacao') return e.lotes.some((l) => l.pedir) ? 'decidir' : null;
  if (valeColher(e, p)) return 'colher'; return i && e.insumos[i] <= 0 && !(i === 'racao' && e.usarMilho) ? 'insumo' : null;
}
export const salario = (f: Funcionario) => 0.2 - 0.01 * (f.preco - 3);

/** unidades por hora agora, com tudo que ajuda e atrapalha */
export function ritmo(e: Estado, p: Predio) {
  const d = PREDIOS[p.tipo]; if (!d.insumo || !e.prod[p.id]) return { porHora: 0, fatores: [] as [string, number][] };
  const s = e.prod[p.id], f: [string, number][] = [], fun = funcionarioDe(e, p);
  const temInsumo = e.insumos[d.insumo] > 0 || (d.insumo === 'racao' && e.usarMilho && (e.estoque.milho ?? 0) >= ESPIGAS_POR_SACO);
  if (!ligadosDe(e).has(p.id)) f.push(['Sem caminho até a porteira', 0]);
  if (!temInsumo) f.push([d.insumo === 'racao' ? 'Sem ração' : 'Sem sementes', 0.5]);
  if (s.praga) f.push(['Lagartas', 0.5]);
  if (s.cuidado > e.tempo) f.push(['Bem cuidado', 1.1]);
  if (fun) f.push([fun.nome, 1 + 0.02 * (fun.eficiencia - 3)]);
  if (s.solta) f.push(['Ovos escondidos no pasto', 0.87]);
  if (s.extras) f.push(['Galinhas criadas aqui', 1 + s.extras / galinhasBase(p.nivel)]);
  const a = s.adubo && e.insumos.adubo > 0, q = s.fertilizante && e.insumos.fertilizante > 0;
  if (a && q) f.push(['Adubo e fertilizante', 1.32]); else if (a) f.push(['Adubo', 1.15]); else if (q) f.push(['Fertilizante', 1.25]);
  const dist = perdaDistancia(e, p); if (dist) f.push(['Longe do paiol', 1 - dist]);
  const x = p.tipo === 'granja' ? ITENS.ovo.xp : ITENS[itemDe(e, p)].xp;
  return { porHora: (rendaBase(p.tipo, p.nivel) / x) * f.reduce((t, [, v]) => t * v, 1), fatores: f };
}
/** sacos por hora com a producao cheia */
export const consumo = (e: Estado, p: Predio) => { const d = PREDIOS[p.tipo]; if (!d.insumo) return 0; const parte = d.insumo === 'racao' ? 0.3 : 0.1; return ((rendaBase(p.tipo, p.nivel) / (1 - parte)) * parte * (1 + (e.prod[p.id]?.extras ?? 0) / galinhasBase(p.nivel))) / INSUMOS[d.insumo].preco; };

function guardar(e: Estado, item: Item, n: number, avisos: Aviso[], limpo = 1) {
  e.estoque[item] = (e.estoque[item] ?? 0) + n * limpo; ganharXp(e, n * ITENS[item].xp, avisos);
  if (item === 'ovo' || item === 'caipira') e.conta.ovos += n; else if (item === 'milho') e.conta.milho += n; else if (!AVES.includes(item)) e.conta.verduras += n;
  conferir(e, avisos);
}
export function ganharXp(e: Estado, v: number, avisos: Aviso[]) {
  e.xp += v;
  while (e.nivel < NIVEL_MAX && e.xp >= XP_NIVEL[e.nivel + 1]) {
    e.nivel++; e.dinheiro += 200 * e.nivel; avisos.push({ tipo: 'nivel', texto: `Nível ${e.nivel}`, n: e.nivel });
    if (e.nivel === 3) { e.proximoTeiu = e.tempo + 12 * MIN; e.proximaPraga = e.tempo + 30 * MIN; }
  }
}
export function progresso(e: Estado, id: string): number {
  switch (id) {
    case 'ovo1': case 'milovos': return e.conta.ovos; case 'verdura': return e.conta.verduras; case 'telhado': return e.casa - 1; case 'teiu': return e.defesas;
    case 'chefe': return e.equipe.length; case 'morro': return Math.min(e.minutos.fazendeiro, e.minutos.gestor); default: return e.nivel;
  }
}
export function conferir(e: Estado, avisos: Aviso[]) {
  for (const c of CONQUISTAS) if (!e.conquistas.includes(c.id) && progresso(e, c.id) >= c.alvo) { e.conquistas.push(c.id); avisos.push({ tipo: 'conquista', texto: c.nome }); }
}

// ---------- criacao ----------
export const FASES: { fase: Fase; ate: number }[] = [{ fase: 'choco', ate: 2 }, { fase: 'pintinho', ate: 5 }, { fase: 'jovem', ate: 8 }, { fase: 'adulto', ate: 14 }];
export const faseDe = (l: Lote): Fase => FASES.find((f) => l.idade < f.ate)?.fase ?? 'adulto';
export const MAX_LOTES = 3;
export function fertilidade(e: Estado) {
  const g = predio(e, 'granja'), precisa = Math.max(1, Math.ceil(galinhasBase(g?.nivel ?? 1) / 12));
  return { precisa, v: e.galos >= precisa ? Math.max(0.6, 1 - 0.1 * (e.galos - precisa)) : e.galos / precisa };
}
export const ninhada = (e: Estado, p: Predio) => Math.max(2, Math.round(12 * (1 + 0.5 * (p.nivel - 1)) * fertilidade(e).v));
function criar(e: Estado, p: Predio, h: number, avisos: Aviso[]) {
  if (!ligadosDe(e).has(p.id)) return;
  if (e.reproduz && e.galos > 0 && e.lotes.length < MAX_LOTES && !e.lotes.some((l) => l.idade < 2)) { const n = ninhada(e, p), m = Math.floor(n / 2); e.lotes.push({ id: e.proximo++, idade: 0, machos: m, femeas: n - m }); }
  for (const l of [...e.lotes]) {
    const n = l.machos + l.femeas, fase = faseDe(l), come = fase === 'choco' || (fase === 'adulto' && l.idade >= 14) ? 0 : fase === 'adulto' ? 0.165 : 0.22;
    const saco = come * n * h, tem = comer(e, saco); if (l.idade < 14) l.idade = Math.min(14, l.idade + h * (tem ? 1 : 0.5));
    const agora = faseDe(l), chegou: Fase | null = agora !== fase ? agora : l.idade >= 14 ? 'adulto' : null;
    if (agora !== fase && agora === 'pintinho') avisos.push({ tipo: 'ninhada', texto: `Nasceram ${n} pintinhos!`, n });
    // a resposta vale para a fase que acabou de completar: pintinho aos 2 h, frango aos 8 h, adulto aos 14 h
    const ponto: Fase | null = chegou === 'pintinho' ? 'pintinho' : chegou === 'adulto' && l.idade < 14 ? 'jovem' : l.idade >= 14 ? 'adulto' : null;
    if (!ponto || l.resolvida === ponto) continue;
    if (e.destino === 'perguntar') { if (l.pedir !== ponto) { l.pedir = ponto; avisos.push({ tipo: 'pedir', texto: 'Um lote espera a sua decisão na Criação.' }); } }
    else if (e.destino === 'pintinho' ? ponto === 'pintinho' : e.destino === 'adulto' ? ponto === 'adulto' : ponto !== 'pintinho') { if (e.destino === 'botar') paraGranja(e, l); separar(e, l, avisos); }
    else l.resolvida = ponto;
  }
}
/** frangas ocupam as vagas livres da granja */
const vagasEm = (e: Estado, g: Predio) => Math.max(0, vagasGranja(g.nivel) - galinhasBase(g.nivel) - (e.prod[g.id].extras ?? 0));
export const vagasLivres = (e: Estado) => iguais(e, 'granja').reduce((t, g) => t + vagasEm(e, g), 0);
function paraGranja(e: Estado, l: Lote) { let foi = 0; for (const g of iguais(e, 'granja')) { const n = Math.min(vagasEm(e, g), l.femeas); if (n) e.prod[g.id].extras = (e.prod[g.id].extras ?? 0) + n; l.femeas -= n; foi += n; } return foi; }
/** tira o lote do cercado e poe no paiol, pronto para vender */
function separar(e: Estado, l: Lote, avisos: Aviso[]) {
  const n = l.machos + l.femeas; e.conta.aves += n;
  if (l.idade >= 14) guardar(e, 'adulto', n, avisos); else if (l.idade >= 8) { if (l.machos) guardar(e, 'frango', l.machos, avisos); if (l.femeas) guardar(e, 'franga', l.femeas, avisos); } else guardar(e, 'pintinho', n, avisos);
  e.lotes = e.lotes.filter((o) => o !== l);
}
export function decidirLote(e: Estado, id: number, o: 'separar' | 'criar' | 'botar' | 'galo', avisos: Aviso[]): Resposta {
  const l = e.lotes.find((x) => x.id === id); if (!l || l.idade < 2) return nao('Ainda estão no ninho.');
  if (o === 'criar') { l.resolvida = l.pedir; delete l.pedir; return sim('Vão continuar crescendo.'); }
  if (o === 'galo') { if (l.idade < 8 || !l.machos) return nao('Precisa de um macho crescido.'); l.machos--; e.galos++; return sim('Tem galo novo no terreiro.'); }
  if (o === 'botar') { if (l.idade < 8) return nao('Ainda são novas para botar.'); const n = paraGranja(e, l); if (!n) return nao('A granja está cheia. Melhore para abrir vagas.'); if (l.machos + l.femeas === 0) e.lotes = e.lotes.filter((x) => x !== l); return sim(`${n} ${n > 1 ? 'frangas foram' : 'franga foi'} para a granja.`); }
  separar(e, l, avisos); return sim('Separadas no paiol, prontas para vender.');
}
export const PRECO_GALO = 600;
export function comprarGalo(e: Estado): Resposta { if (e.dinheiro < PRECO_GALO) return falta(e, PRECO_GALO); e.dinheiro -= PRECO_GALO; e.galos++; return sim('Chegou. E já está cantando.'); }

// ---------- insumos ----------
function comer(e: Estado, sacos: number): boolean {
  if (sacos <= 0) return true;
  while (e.usarMilho && e.insumos.racao < sacos && (e.estoque.milho ?? 0) >= ESPIGAS_POR_SACO) { e.estoque.milho! -= ESPIGAS_POR_SACO; e.insumos.racao++; }
  const tem = e.insumos.racao > 0; e.insumos.racao = Math.max(0, e.insumos.racao - sacos); return tem;
}
export const custoInsumo = (tipo: Insumo, n: number, entrega: boolean) => { const p = [...PACOTES].reverse().find((x) => n >= x.n) ?? PACOTES[0]; return Math.round(INSUMOS[tipo].preco * n * (1 - p.desconto) * (entrega ? 1 + FRETE : 1)); };
export function comprarInsumo(e: Estado, tipo: Insumo, n: number): Resposta {
  const custo = custoInsumo(tipo, n, true); if (e.dinheiro < custo) return falta(e, custo);
  if (e.entregas.length >= 6) return nao('Já tem entrega demais a caminho.');
  e.dinheiro -= custo; e.entregas.push({ tipo, n, fim: e.tempo + ENTREGA_MIN * MIN }); return sim(`Chega em ${ENTREGA_MIN} minutos.`);
}

/** sacos por hora de cada insumo, com tudo ligado como esta agora */
export function gastos(e: Estado): Record<Insumo, number> {
  const g: Record<Insumo, number> = { racao: 0, semente: 0, adubo: 0, fertilizante: 0 };
  for (const p of e.predios) { const i = PREDIOS[p.tipo].insumo, s = e.prod[p.id]; if (!i) continue; g[i] += consumo(e, p); const v = s.adubo || s.fertilizante ? (rendaBase(p.tipo, p.nivel) / ITENS[itemDe(e, p)].xp) * ITENS[itemDe(e, p)].preco : 0; if (s.adubo) g.adubo += v / RENDE.adubo; if (s.fertilizante) g.fertilizante += v / RENDE.fertilizante; }
  g.racao += e.lotes.filter((l) => l.idade >= 2 && l.idade < 14).reduce((t, l) => t + (l.machos + l.femeas) * (l.idade < 8 ? 0.22 : 0.165), 0); return g;
}
const milhoVira = (e: Estado, t: Insumo) => t === 'racao' && e.usarMilho && (e.estoque.milho ?? 0) >= ESPIGAS_POR_SACO;
/** insumos que acabam em menos de meia hora e ainda nao estao a caminho */
export function acabando(e: Estado) { const g = gastos(e); return (Object.keys(INSUMOS) as Insumo[]).filter((t) => g[t] > 0 && e.insumos[t] / g[t] < 0.5 && !milhoVira(e, t) && !e.entregas.some((x) => x.tipo === t) && e.viagem?.insumo?.tipo !== t); }
/** o que comprar para ter 4 horas de tudo que a fazenda usa */
function reposicaoPara(e: Estado, horas: number) {
  const g = gastos(e), itens = (Object.keys(INSUMOS) as Insumo[]).map((t) => ({ tipo: t, n: Math.ceil((g[t] * horas - e.insumos[t] - e.entregas.reduce((s, x) => s + (x.tipo === t ? x.n : 0), 0)) / 5) * 5 })).filter((x) => x.n > 0 && !milhoVira(e, x.tipo));
  return { itens, horas, custo: itens.reduce((t, x) => t + custoInsumo(x.tipo, x.n, true), 0) };
}
/** quatro horas de insumo; se o dinheiro nao da, o maior numero de horas que ele paga */
export function reposicao(e: Estado) { const r = reposicaoPara(e, 4); return r.custo <= e.dinheiro ? r : [3, 2, 1].map((h) => reposicaoPara(e, h)).find((x) => x.itens.length && x.custo <= e.dinheiro) ?? r; }
export function reporTudo(e: Estado): Resposta {
  const r = reposicao(e); if (!r.itens.length) return nao('Já tem insumo para 4 horas.'); if (e.dinheiro < r.custo) return falta(e, r.custo); if (e.entregas.length + r.itens.length > 6) return nao('Já tem entrega demais a caminho.');
  for (const x of r.itens) comprarInsumo(e, x.tipo, x.n); return sim(`Chega em ${ENTREGA_MIN} minutos.`);
}

// ---------- o passo do tempo ----------
/** um passo de ate 1 minuto; ausente: jogo fechado */
export function passo(e: Estado, ms: number, ausente: boolean, avisos: Aviso[]) {
  const h = ms / H; e.tempo += ms;
  for (const p of e.predios) {
    if (p.tipo === 'criacao') { criar(e, p, h, avisos); continue; }
    if (p.tipo === 'composteira') { if (ligadosDe(e).has(p.id)) { e.composto += h / HORAS_ADUBO; if (e.composto >= 1) { e.composto -= 1; e.insumos.adubo += ADUBO_LOTE * p.nivel; avisos.push({ tipo: 'chegou', texto: `A composteira rendeu ${ADUBO_LOTE * p.nivel} sacos de adubo.` }); } } continue; }
    const s = e.prod[p.id], d = PREDIOS[p.tipo]; if (!s || !d.insumo) continue;
    const fun = funcionarioDe(e, p), lim = horasDeposito(e, p), taxa = ritmo(e, p).porHora; if (!ausente && fun) s.horas = 0;
    if (s.horas >= lim || taxa <= 0) continue;
    const dt = Math.min(h, lim - s.horas), n = taxa * dt, gasta = consumo(e, p) * dt; s.horas += dt;
    if (d.insumo === 'racao') comer(e, gasta); else e.insumos.semente = Math.max(0, e.insumos.semente - gasta);
    const valor = (n * ITENS[itemDe(e, p)].preco); if (s.adubo) e.insumos.adubo = Math.max(0, e.insumos.adubo - valor / RENDE.adubo); if (s.fertilizante) e.insumos.fertilizante = Math.max(0, e.insumos.fertilizante - valor / RENDE.fertilizante);
    if (fun) guardar(e, itemDe(e, p), n, avisos, 1 - salario(fun)); else s.guardado += n;
    if (s.praga && fun && e.tempo - s.praga > 2 * MIN) delete s.praga; if (s.praga && e.tempo - s.praga > 20 * MIN) delete s.praga;
  }
  for (const t of e.entregas.filter((x) => x.fim <= e.tempo)) { e.insumos[t.tipo] += t.n; avisos.push({ tipo: 'chegou', texto: `Chegou: ${t.n} ${INSUMOS[t.tipo].um}s de ${INSUMOS[t.tipo].nome.toLowerCase()}.` }); }
  e.entregas = e.entregas.filter((x) => x.fim > e.tempo);
  if (e.viagem && e.viagem.fim <= e.tempo) {
    const v = e.viagem; e.viagem = null; receber(e, v.valor); if (v.insumo) e.insumos[v.insumo.tipo] += v.insumo.n;
    avisos.push({ tipo: 'viagem', texto: `Seu Anselmo voltou com ${dinheiro(v.valor)}${v.insumo ? ` e ${v.insumo.n} ${INSUMOS[v.insumo.tipo].um}s` : ''}.`, n: v.valor });
  }
  if (e.equipe.length) for (const [t, min] of Object.entries(e.autoCompra) as [Insumo, number][]) if (min > 0 && e.insumos[t] < min && !e.entregas.some((x) => x.tipo === t)) comprarInsumo(e, t, e.dinheiro > custoInsumo(t, 20, true) * 2 ? 20 : 5);
  while (e.encomendas.length < 3) { const u = e.encomendas.map((x) => x.i), pode = ENCOMENDAS.map((_, i) => i).filter((i) => ENCOMENDAS[i].nivel <= e.nivel && !u.includes(i) && (Object.keys(ENCOMENDAS[i].pede) as Item[]).every((k) => produz(e, k))); if (!pode.length) break; const nova = !e.conta.encomendas && !u.length ? 0 : pode[Math.floor(sorteio(e.semente + e.tempo + u.length)() * pode.length)]; e.encomendas.push(novaEncomenda(e, nova)); }
  cooperativa(e, avisos);
  if (!ausente && e.proximaPraga && e.tempo > e.proximaPraga) { const hs = e.predios.filter((x) => ehHorta(x.tipo)), p = hs[Math.floor(Math.random() * hs.length)]; e.proximaPraga = e.tempo + (60 + 60 * Math.random()) * MIN; if (p && !hs.some((x) => e.prod[x.id].praga)) { e.prod[p.id].praga = e.tempo; avisos.push({ tipo: 'praga', texto: 'Lagartas na horta! Toque nelas ou chame o remédio.' }); } }
}

export interface Resumo { horas: number; ganho: number; xp: number; estoque: Estoque; cheio: boolean; avisos: Aviso[]; teiu: number | null }
/** o que aconteceu com o jogo fechado */
export function voltar(e: Estado, agora: number): Resumo | null {
  const ms = Math.min(72 * H, Math.max(0, agora - e.salvoEm)); e.salvoEm = agora; if (ms < 5000) return null;
  const antes = { d: e.dinheiro, x: e.xp, q: { ...e.estoque } }, avisos: Aviso[] = [];
  for (let r = ms; r > 0; r -= MIN) passo(e, Math.min(MIN, r), true, avisos);
  const cheio = e.predios.some((p) => e.prod[p.id] && e.prod[p.id].horas >= horasDeposito(e, p)); let teiu: number | null = null;
  if (e.proximoTeiu && ms > 2 * H && Math.random() < 0.5) teiu = ataqueTeiu(e, false, avisos);
  if (e.proximoTeiu) e.proximoTeiu = Math.max(e.proximoTeiu, e.tempo + 5 * MIN);
  const estoque: Estoque = {}; for (const k of Object.keys(e.estoque) as Item[]) { const d = Math.floor((e.estoque[k] ?? 0) - (antes.q[k] ?? 0)); if (d > 0) estoque[k] = d; }
  return { horas: ms / H, ganho: e.dinheiro - antes.d, xp: e.xp - antes.x, estoque, cheio, avisos, teiu };
}

// ---------- coletar e cuidar ----------
export function coletar(e: Estado, p: Predio, avisos: Aviso[]): { item: Item; n: number } | null {
  const s = e.prod[p.id]; if (!s) return null; const n = Math.floor(s.guardado + 1e-6); if (n < 1) return null;
  s.guardado = Math.max(0, s.guardado - n); s.horas = 0; const item = itemDe(e, p); guardar(e, item, n, avisos); return { item, n };
}
export const DURA_CUIDADO = 30;
export function cuidar(e: Estado, p: Predio): Resposta { const s = e.prod[p.id]; if (!s) return nao(''); if (s.cuidado > e.tempo + 5 * MIN) return nao('Já está bem cuidado.'); s.cuidado = e.tempo + DURA_CUIDADO * MIN; return sim('+10% por 30 minutos'); }
export const comPraga = (e: Estado) => e.predios.find((p) => e.prod[p.id]?.praga);
export function tirarLagartas(e: Estado, pagar: boolean): Resposta { const p = comPraga(e); if (!p) return nao(''); if (pagar) { if (e.dinheiro < REMEDIO_LAGARTA) return falta(e, REMEDIO_LAGARTA); e.dinheiro -= REMEDIO_LAGARTA; } delete e.prod[p.id].praga; return sim('Horta limpa. As joaninhas agradecem.'); }

// ---------- teiu ----------
/** devolve quantos ovos ele levou; 0 quando foi defendido */
export const alvoTeiu = (e: Estado) => iguais(e, 'granja').find((g) => !e.prod[g.id].tela) ?? predio(e, 'granja');
export function ataqueTeiu(e: Estado, espantado: boolean, avisos: Aviso[]): number {
  const g = alvoTeiu(e); e.teius++; e.proximoTeiu = e.tempo + (45 + 45 * Math.random()) * MIN * (e.cachorro ? 1.5 : 1); if (!g) return 0;
  const s = e.prod[g.id], fun = funcionarioDe(e, g), quer = 0.1 * (s.solta ? 1.5 : 1) * (s.tela ? 0.5 : 1) * (e.cachorro ? 0.3 : 1) * (fun ? 1 - 0.08 * fun.cuidado : 1);
  const item = itemDe(e, g), base = fun ? Math.min(e.estoque[item] ?? 0, ritmo(e, g).porHora) : s.guardado, n = espantado || e.teius === 1 ? 0 : Math.floor(base * Math.min(0.1, quer));
  if (!n) e.defesas++; else if (fun) e.estoque[item]! -= n; else s.guardado -= n;
  conferir(e, avisos); return n;
}
export function comprarDefesa(e: Estado, d: 'tela' | 'cachorro', nome = 'Caramelo', g = predio(e, 'granja')): Resposta {
  const x = DEFESAS[d]; if (e.nivel < x.nivel) return nao(`Libera no nível ${x.nivel}`); if (e.dinheiro < x.custo) return falta(e, x.custo);
  if (d === 'tela') { if (!g || e.prod[g.id].tela) return nao('Já tem tela.'); e.prod[g.id].tela = true; } else { if (e.cachorro) return nao(`${e.cachorro} ficaria com ciúme.`); e.cachorro = nome.trim().slice(0, 14) || 'Caramelo'; }
  e.dinheiro -= x.custo; return sim(d === 'tela' ? 'Tela enterrada em volta da granja.' : `${e.cachorro} chegou e já achou um lugar no sol.`);
}

// ---------- vender ----------
function receber(e: Estado, v: number) { e.dinheiro += v; e.conta.vendas++; e.conta.ganho += v; }
export interface Venda { cliente: Cliente; itens: Estoque; cargas: number; valor: number; combustivel: number; sobra: number; min: number; trava?: string }
/** o que da para vender agora para cada cliente, do que sobra mais para o que sobra menos */
export function cotar(e: Estado, c: Cliente, quer?: Item[]): Venda {
  const itens: Estoque = {}; let espaco = c.cargas, cargas = 0, valor = 0;
  const lista = c.itens.filter((i) => (!quer || quer.includes(i)) && livre(e, i) > 0).sort((a, b) => ITENS[b].preco * ITENS[b].carga - ITENS[a].preco * ITENS[a].carga);
  for (const i of lista) { const n = Math.min(livre(e, i), espaco === Infinity ? Infinity : Math.floor(espaco * ITENS[i].carga + 1e-9)); if (n < 1) continue; itens[i] = n; espaco -= n / ITENS[i].carga; cargas += n / ITENS[i].carga; valor += n * ITENS[i].preco * c.paga; }
  const min = c.ida * 2, combustivel = min * COMBUSTIVEL, g = predio(e, 'garagem'); let trava: string | undefined;
  if (e.nivel < c.nivel) trava = `Libera no nível ${c.nivel}`;
  else if (!valor) trava = c.itens.some((i) => Math.floor(e.estoque[i] ?? 0) > 0 && !livre(e, i)) ? 'O que ele compra está guardado para encomendas' : 'Nada para vender aqui agora';
  else if (c.id === 'zuleide' && e.zuleide > e.tempo) trava = `Volta em ${Math.ceil((e.zuleide - e.tempo) / MIN)} min`;
  else if (c.ida && e.viagem) trava = 'A caminhonete está na estrada';
  else if (c.ida && (!g || !ligadosDe(e).has(g.id))) trava = 'A garagem está sem caminho até a porteira';
  else if (!predio(e, 'paiol') || !ligadosDe(e).has(predio(e, 'paiol')!.id)) trava = 'O paiol está sem caminho até a porteira';
  else if (valor <= combustivel) trava = 'Não paga o combustível';
  return { cliente: c, itens, cargas, valor, combustivel, sobra: Math.max(0, valor - combustivel), min, trava };
}
export const vendas = (e: Estado, quer?: Item[]) => CLIENTES.filter((c) => c.nivel <= e.nivel).map((c) => cotar(e, c, quer)).sort((a, b) => Number(!!a.trava) - Number(!!b.trava) || b.sobra - a.sobra);
export function vender(e: Estado, id: string, quer?: Item[], insumo?: { tipo: Insumo; n: number }): Resposta {
  const c = CLIENTES.find((x) => x.id === id)!, v = cotar(e, c, quer); if (v.trava) return nao(v.trava);
  let custo = 0; if (insumo && c.ida) { custo = custoInsumo(insumo.tipo, insumo.n, false); if (custo > e.dinheiro) return falta(e, custo); }
  for (const [i, n] of Object.entries(v.itens) as [Item, number][]) e.estoque[i]! -= n;
  if (!c.ida) { receber(e, v.valor); if (id === 'zuleide') e.zuleide = e.tempo + ZULEIDE_VOLTA_MIN * MIN; return sim(`+${dinheiro(v.valor)}`); }
  e.dinheiro -= custo; e.viagem = { cliente: id, itens: v.itens, valor: v.sobra, inicio: e.tempo, fim: e.tempo + v.min * MIN, ...(custo ? { insumo } : {}) };
  return sim(`Seu Anselmo saiu. Volta em ${v.min} min.`);
}
// ---------- encomendas ----------
/** unidades por hora que a fazenda faz deste item em ritmo normal, somando os predios iguais */
export const porHoraDe = (e: Estado, i: Item) => e.predios.reduce((t, p) => { if (!PREDIOS[p.tipo].insumo) return t; const k = itemDe(e, p); return k === i || (i === 'ovo' && k === 'caipira') ? t + rendaBase(p.tipo, p.nivel) / ITENS[k].xp : t; }, 0);
/** numero facil de ler, do tamanho certo para a quantidade */
const redondo = (n: number) => { const c = n < 20 ? 1 : n < 100 ? 5 : n < 1000 ? 10 : 50; return Math.max(1, Math.round(n / c) * c); };
const premioDe = (e: Estado, r: () => number) => { const l = Object.keys(MOVEIS).filter((k) => k !== 'colchao' && !e.moveis.some((m) => m.tipo === k)); return l.length ? l[Math.floor(r() * l.length)] : undefined; };
export function novaEncomenda(e: Estado, i: number): Encomenda {
  const d = ENCOMENDAS[i], r = sorteio(e.semente * 3 + e.tempo + i * 977), itens = Object.entries(d.pede) as [Item, number][], tam = d.tam ?? Math.floor(r() * 3), pede: Estoque = {};
  for (const [k, n] of itens) pede[k] = !e.conta.encomendas || AVES.includes(k) ? n : redondo((porHoraDe(e, k) * TAMANHOS[tam].horas) / itens.length);
  return { i, tam, pede, surge: e.conta.encomendas ? e.tempo + 3 * MIN : 0, premio: tam === 2 && e.conta.encomendas ? premioDe(e, r) : undefined };
}
export const pedidos = (o: Encomenda) => Object.entries(o.pede) as [Item, number][];
export const pagaEncomenda = (o: Encomenda) => Math.round(pedidos(o).reduce((t, [k, n]) => t + ITENS[k].preco * n, 0) * (1 + ENCOMENDAS[o.i].extra));
export const prontaPara = (e: Estado, o: Encomenda) => o.surge <= e.tempo && pedidos(o).every(([k, n]) => temPara(e, k) >= n);
const separado = (e: Estado, i: Item) => e.encomendas.reduce((t, o) => t + (o.guardar ? o.pede[i] ?? 0 : 0), 0);
/** o que pode ser vendido sem mexer no que o jogador mandou guardar para encomendas */
export function livre(e: Estado, i: Item) { const n = Math.floor(e.estoque[i] ?? 0), falta = i === 'caipira' ? Math.max(0, separado(e, 'ovo') - Math.floor(e.estoque.ovo ?? 0)) : 0; return Math.max(0, n - separado(e, i) - falta); }
function tirar(e: Estado, k: Item, n: number) { const a = Math.min(n, Math.floor(e.estoque[k] ?? 0)); if (a) e.estoque[k]! -= a; if (n > a) e.estoque.caipira! -= n - a; }
function darMovel(e: Estado, tipo?: string) { if (tipo) e.moveis.push({ id: e.proximo++, tipo, x: -1, y: -1 }); return tipo ? ` e ganhou: ${MOVEIS[tipo].nome}` : ''; }
/** ovo caipira tambem serve quando pedem ovo */
export const temPara = (e: Estado, item: Item) => Math.floor(e.estoque[item] ?? 0) + (item === 'ovo' ? Math.floor(e.estoque.caipira ?? 0) : 0);
export function entregar(e: Estado, i: number): Resposta {
  const o = e.encomendas.find((x) => x.i === i && x.surge <= e.tempo); if (!o) return nao('');
  for (const [k, n] of pedidos(o)) if (temPara(e, k) < n) return nao(`Faltam ${n - temPara(e, k)} ${ITENS[k].nome.toLowerCase()}`);
  for (const [k, n] of pedidos(o)) tirar(e, k, n);
  const v = pagaEncomenda(o); receber(e, v); e.conta.encomendas++; e.encomendas = e.encomendas.filter((x) => x !== o); return sim(`+${dinheiro(v)}${darMovel(e, o.premio)}`);
}
export function recusar(e: Estado, i: number) { e.encomendas = e.encomendas.filter((x) => x.i !== i); e.conta.encomendas ||= 0; }

// ---------- cooperativa ----------
/** o caminhao chega e vai embora sozinho, tambem com o jogo fechado; ir embora incompleto nao tira nada */
function cooperativa(e: Estado, avisos: Aviso[]) {
  if (e.coop && e.tempo >= e.coop.vai) { e.proximaCoop = e.coop.chegou + COOP.cada * H; e.coop = null; avisos.push({ tipo: 'coop', texto: 'O caminhão da cooperativa seguiu viagem. Amanhã tem outro.' }); }
  if (e.coop || e.nivel < COOP.nivel || e.tempo < e.proximaCoop) return;
  const r = sorteio(e.semente * 11 + e.tempo), itens = (['ovo', 'alface', 'rucula', 'couve', 'milho'] as Item[]).filter((i) => porHoraDe(e, i) > 0); if (!itens.length) return;
  const comeco = Math.floor(r() * itens.length), n = Math.min(9, 6 + Math.max(0, itens.length - 3));
  e.coop = { chegou: e.tempo, vai: e.tempo + COOP.fica * H, premio: premioDe(e, r), caixas: Array.from({ length: n }, (_, k) => { const item = itens[(comeco + k) % itens.length]; return { item, n: redondo(porHoraDe(e, item) * COOP.horas * (0.8 + 0.4 * r())) }; }) };
  avisos.push({ tipo: 'coop', texto: 'O caminhão da cooperativa chegou na porteira. Veja em Vender.' });
}
export const pagaCaixa = (c: { item: Item; n: number }) => Math.round(ITENS[c.item].preco * c.n * COOP.paga);
export const bonusCoop = (e: Estado) => Math.round((e.coop?.caixas ?? []).reduce((t, c) => t + pagaCaixa(c), 0) * COOP.bonus);
export function encherCaixa(e: Estado, k: number): Resposta {
  const c = e.coop?.caixas[k]; if (!e.coop || !c || c.ok) return nao(''); const tem = temPara(e, c.item); if (tem < c.n) return nao(`Faltam ${c.n - tem} ${ITENS[c.item].nome.toLowerCase()}`);
  tirar(e, c.item, c.n); c.ok = true; const v = pagaCaixa(c); if (!e.coop.caixas.every((x) => x.ok)) { receber(e, v); return sim(`+${dinheiro(v)}`); }
  const b = bonusCoop(e), m = darMovel(e, e.coop.premio); receber(e, v + b); e.proximaCoop = e.coop.chegou + COOP.cada * H; e.coop = null; return sim(`Caminhão completo! +${dinheiro(v + b)}${m}`);
}

// ---------- construir ----------
/** a casa decide quantas granjas e lavouras de cada tipo cabem na fazenda; o resto e um so */
export const limite = (e: Estado, tipo: TipoPredio) => (PREDIOS[tipo].insumo ? e.casa : 1);
export const custoAbrir = (e: Estado, tipo: TipoPredio) => PREDIOS[tipo].custo * OUTRO_IGUAL ** iguais(e, tipo).length;
export function travaAbrir(e: Estado, tipo: TipoPredio): string | null {
  if (e.nivel < PREDIOS[tipo].nivel) return `Libera no nível ${PREDIOS[tipo].nivel}`; if (iguais(e, tipo).length < limite(e, tipo)) return null;
  return PREDIOS[tipo].insumo && e.casa < 2 ? 'Reforme a casa para ter mais um' : 'Você já tem o máximo desta versão';
}
export function construir(e: Estado, tipo: TipoPredio, x: number, y: number): Resposta {
  const d = PREDIOS[tipo], t = travaAbrir(e, tipo), custo = custoAbrir(e, tipo); if (t) return nao(t); if (e.dinheiro < custo) return falta(e, custo);
  const p = novoPredio(e, tipo, x, y); if (porqueNaoCabe(e, p)) return nao('Não cabe aqui.');
  e.dinheiro -= custo; abrirEspaco(e, p); e.predios.push(p); if (d.insumo) e.prod[p.id] = prodNova(); if (d.insumo === 'semente') e.insumos.semente += 5; mapaMudou(); return sim(`${d.nome} no lugar.`);
}
export function desconstruir(e: Estado, id: number, devolve: number) { e.predios = e.predios.filter((p) => p.id !== id); delete e.prod[id]; e.dinheiro += devolve; mapaMudou(); }
export function enfeitar(e: Estado, tipo: TipoEnfeite, x: number, y: number): Resposta {
  const d = ENFEITES[tipo]; if (e.dinheiro < d.custo) return falta(e, d.custo); const o = novoEnfeite(e, tipo, x, y); if (porqueNaoCabe(e, o)) return nao('Não cabe aqui.');
  e.dinheiro -= d.custo; abrirEspaco(e, o); e.enfeites.push(o); return sim();
}
/** mato no lugar da obra sai junto, sem o jogador precisar limpar antes */
export function abrirEspaco(e: Estado, r: Ret, ignora?: number) { for (const o of matoEm(e, r, ignora)) limpar(e, o.id); }
/** tira mato ou enfeite; de vez em quando aparece um objeto antigo */
export function limpar(e: Estado, id: number): { achou: number | null } | null {
  const o = e.enfeites.find((x) => x.id === id); if (!o) return null; e.enfeites = e.enfeites.filter((x) => x.id !== id);
  if (!ENFEITES[o.tipo].mato) { e.dinheiro += Math.round(ENFEITES[o.tipo].custo / 2); return { achou: null }; }
  e.limpezas++; if (e.limpezas % 5 === 2 && e.objetos < 10) { e.objetos++; return { achou: e.objetos - 1 }; } return { achou: null };
}
export function mover(e: Estado, o: { id: number; x: number; y: number; w: number; h: number }, x: number, y: number): Resposta { if (porqueNaoCabe(e, { ...o, x, y }, o.id)) return nao('Não cabe aqui.'); abrirEspaco(e, { x, y, w: o.w, h: o.h }, o.id); o.x = x; o.y = y; mapaMudou(); return sim(); }
export function travaMelhoria(e: Estado, p: Predio): string | null {
  if (p.nivel >= PREDIOS[p.tipo].max || (p.tipo === 'casa' && e.casa >= 2)) return 'No máximo desta versão';
  if (p.tipo === 'casa' && e.nivel < CASA_OBRA2.nivel) return `Libera no nível ${CASA_OBRA2.nivel}`;
  if (PREDIOS[p.tipo].renda && p.nivel + 1 > Math.max(2, e.nivel)) return `Libera no nível ${p.nivel + 1}`;
  if (!lugarParaCrescer(e, p, p.nivel + 1)) return 'Falta espaço para crescer: precisa de 10 × 4 livres';
  return null;
}
export function melhorar(e: Estado, p: Predio, avisos: Aviso[]): Resposta {
  const t = travaMelhoria(e, p); if (t) return nao(t); const c = custoMelhoria(p); if (e.dinheiro < c) return falta(e, c);
  const r = lugarParaCrescer(e, p, p.nivel + 1)!; e.dinheiro -= c; abrirEspaco(e, r); p.nivel++; const cresceu = r.w !== p.w; Object.assign(p, r); if (p.tipo === 'casa') { e.casa = 2; conferir(e, avisos); } mapaMudou();
  if (cresceu) avisos.push({ tipo: 'cresceu', texto: `${PREDIOS[p.tipo].nome}: agora no estágio 2!`, n: p.id }); return sim(`${PREDIOS[p.tipo].nome} no nível ${p.nivel}`);
}
export const proximaExpansao = (e: Estado) => EXPANSOES[e.quadras.length - 1];
export function comprarQuadra(e: Estado, q: number): Resposta {
  const x = proximaExpansao(e); if (!x) return nao('As outras quadras chegam nas próximas versões.'); if (!vizinhasAVenda(e).includes(q)) return nao('Escolha uma quadra vizinha.');
  if (e.nivel < x.nivel) return nao(`Libera no nível ${x.nivel}`); if (e.dinheiro < x.custo) return falta(e, x.custo);
  e.dinheiro -= x.custo; e.quadras.push(q); nascerMato(e, q, () => e.proximo++, e.semente); mapaMudou(); return sim('Quadra nova. O mato veio de brinde.');
}

// ---------- equipe ----------
export const custoContratar = (p: Predio) => Math.round(PREDIOS[p.tipo].custo * 0.8);
export function candidatos(e: Estado, p: Predio): Funcionario[] {
  const funcao = PREDIOS[p.tipo].funcao!; if (e.candidatos[p.tipo]) return e.candidatos[p.tipo];
  const r = sorteio(e.semente * 7 + p.id * 13 + Math.floor(e.tempo / 1e3)), livre = NOMES_EQUIPE.filter((n) => !e.equipe.some((f) => f.nome === n)), i = (n: number) => Math.floor(r() * n);
  return (e.candidatos[p.tipo] = [0, 1, 2].map((k) => { const nome = livre.splice(i(livre.length), 1)[0], ef = 1 + i(5), cu = 1 + i(5), f = /a$|e$/.test(nome) && nome !== 'Wilson' ? 'f' : 'm'; return { id: e.proximo++, nome, funcao, eficiencia: ef, cuidado: cu, preco: Math.max(1, Math.min(5, 9 - ef - cu)), fala: FALAS_EQUIPE[(k * 3 + i(8)) % 8], predio: p.id, visual: { ...VISUAL_PADRAO[f], pele: i(5), corCabelo: i(5), corCima: i(6), corBaixo: i(6), cabeca: i(4) - 1, corCabeca: 3, cima: i(2), calcado: i(2) } }; }));
}
export function contratar(e: Estado, p: Predio, id: number, avisos: Aviso[]): Resposta {
  if (e.nivel < 4) return nao('Libera no nível 4'); if (funcionarioDe(e, p)) return nao('Já tem alguém aqui.'); const c = custoContratar(p); if (e.dinheiro < c) return falta(e, c);
  const f = candidatos(e, p).find((x) => x.id === id); if (!f) return nao(''); e.dinheiro -= c; e.equipe.push({ ...f, predio: p.id }); delete e.candidatos[p.tipo]; const s = e.prod[p.id]; s.horas = 0; if (s.guardado >= 1) coletar(e, p, avisos); conferir(e, avisos); return sim(`${f.nome} já pegou o chapéu.`);
}
export function dispensar(e: Estado, id: number) { e.equipe = e.equipe.filter((f) => f.id !== id); }

// ---------- casa ----------
export const aconchego = (e: Estado) => e.moveis.filter((m) => m.x >= 0).reduce((t, m) => t + MOVEIS[m.tipo].bom, 0) + (e.casa - 1) * 5;
export const bonusPasso = (e: Estado) => Math.min(0.12, Math.floor(aconchego(e) / 15) * 0.02);
export function comprarMovel(e: Estado, tipo: string): Resposta { const m = MOVEIS[tipo]; if (e.dinheiro < m.custo) return falta(e, m.custo); e.dinheiro -= m.custo; e.moveis.push({ id: e.proximo++, tipo, x: -1, y: -1 }); return sim(`${m.nome} chegou.`); }
