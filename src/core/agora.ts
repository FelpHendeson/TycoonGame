/** O que vale a pena fazer agora: alimenta a lista "O que fazer agora" e os numeros nos botoes. Nao sabe de tela. */
import { ENCOMENDAS, INSUMOS, PREDIOS, type TipoPredio } from '../data/catalogo';
import type { Estado } from './estado';
import * as R from './regras';

/** abre: para onde o toque leva; com predio, a camera vai ate ele */
export interface Tarefa { grupo: 'parado' | 'pronto' | 'crescer'; icone: string; texto: string; sub: string; abre: 'predio' | 'melhorar' | 'contratar' | 'abrir' | 'vender' | 'insumos' | 'casa' | 'terreno' | 'coletar'; predio?: number; tipo?: TipoPredio; falta?: number }
const nome = (t: TipoPredio) => PREDIOS[t].nome;

/** tudo que da para comprar neste nivel, do que se paga mais rapido para o mais lento */
export function compras(e: Estado): (Tarefa & { custo: number })[] {
  const l: (Tarefa & { custo: number; volta: number })[] = [], poe = (custo: number, renda: number, t: Omit<Tarefa, 'grupo'>) => l.push({ grupo: 'crescer', custo, volta: renda ? custo / renda : 1e6 + custo, ...(custo > e.dinheiro ? { falta: Math.ceil(custo - e.dinheiro) } : {}), ...t });
  for (const p of e.predios) {
    const d = PREDIOS[p.tipo], casa = p.tipo === 'casa', custo = R.custoMelhoria(p), ganho = d.renda ? R.rendaBase(p.tipo, p.nivel + 1) - R.rendaBase(p.tipo, p.nivel) : 0;
    if (d.max > 1 && !R.travaMelhoria(e, p)) poe(custo, ganho, { icone: casa ? 'casa-2' : d.icone, abre: casa ? 'casa' : 'melhorar', predio: p.id, texto: casa ? 'Reformar a casa' : `Melhorar ${d.nome} para o nível ${p.nivel + 1}`, sub: casa ? 'Libera mais uma granja e mais uma plantação de cada tipo.' : ganho ? `+${R.dinheiro(ganho)} por hora` : 'Ajuda a fazenda toda.' });
    if (d.funcao && e.nivel >= 4 && !R.funcionarioDe(e, p)) poe(R.custoContratar(p), R.rendaBase(p.tipo, p.nivel) * 0.5, { icone: 'i-equipe', abre: 'contratar', predio: p.id, texto: `Contratar alguém: ${d.nome}`, sub: 'Trabalha 8 horas ou mais com o jogo fechado.' });
  }
  for (const t of Object.keys(PREDIOS) as TipoPredio[]) { const d = PREDIOS[t]; if (d.custo && !R.travaAbrir(e, t)) poe(R.custoAbrir(e, t), d.renda ?? 0, { icone: d.icone, abre: 'abrir', tipo: t, texto: `Construir ${R.predio(e, t) ? (t === 'milharal' ? 'mais um: ' : 'mais uma: ') : ''}${nome(t)}`, sub: d.renda ? `Cerca de ${R.dinheiro(d.renda)} por hora` : d.texto }); }
  const x = R.proximaExpansao(e); if (x && e.nivel >= x.nivel) poe(x.custo, 0, { icone: 'i-terreno', abre: 'terreno', texto: 'Comprar uma quadra vizinha', sub: 'Mais espaço para construir.' });
  return l.sort((a, b) => a.volta - b.volta);
}
export function tarefas(e: Estado): Tarefa[] {
  const l: Tarefa[] = [], colher: number[] = [], g = R.gastos(e);
  for (const p of e.predios) {
    const s = R.simbolo(e, p); if (s === 'colher') colher.push(p.id);
    if (s === 'cortado') l.push({ grupo: 'parado', icone: 'i-cortado', texto: `${nome(p.tipo)} está sem caminho`, sub: 'Parado até ligar à porteira.', abre: 'predio', predio: p.id });
    if (s === 'praga') l.push({ grupo: 'parado', icone: 'lagarta', texto: `Lagartas em ${nome(p.tipo)}`, sub: 'Rende metade até tirar.', abre: 'predio', predio: p.id });
    if (s === 'decidir') l.push({ grupo: 'pronto', icone: 'galo', texto: 'Um lote espera a sua decisão', sub: 'Vender, criar ou pôr na granja.', abre: 'predio', predio: p.id });
  }
  for (const t of R.acabando(e)) { const min = Math.floor((e.insumos[t] / g[t]) * 60); l.push({ grupo: 'parado', icone: INSUMOS[t].icone, texto: min < 1 ? `Acabou: ${INSUMOS[t].nome.toLowerCase()}` : `${INSUMOS[t].nome} só para ${min} min`, sub: 'Reponha tudo com um toque em Insumos.', abre: 'insumos' }); }
  if (colher.length) l.push({ grupo: 'pronto', icone: 'i-coletar', texto: colher.length === 1 ? `Coletar: ${nome(e.predios.find((p) => p.id === colher[0])!.tipo)}` : `Coletar ${colher.length} construções`, sub: 'Vai tudo para o paiol.', abre: 'coletar' });
  for (const o of e.encomendas) if (R.prontaPara(e, o)) l.push({ grupo: 'pronto', icone: 'i-encomenda', texto: `Entregar para ${ENCOMENDAS[o.i].quem}`, sub: `Paga ${R.dinheiro(R.pagaEncomenda(o))}`, abre: 'vender' });
  const n = caixasProntas(e); if (n) l.push({ grupo: 'pronto', icone: 'caminhonete-lado-1', texto: `Encher ${n} ${n > 1 ? 'caixas' : 'caixa'} da cooperativa`, sub: 'Paga 25% acima e dá prêmio se completar.', abre: 'vender' });
  // a primeira reforma vem na frente quando algum predio ja bateu no limite: e ela que libera o segundo de cada
  const cheio = e.casa < 2 && e.predios.some((p) => PREDIOS[p.tipo].insumo && R.iguais(e, p.tipo).length >= R.limite(e, p.tipo)), c = compras(e).sort((a, b) => cheio ? Number(b.abre === 'casa') - Number(a.abre === 'casa') : 0);
  const pode = c.filter((x) => !x.falta).slice(0, 3); return [...l.sort((a, b) => Number(a.grupo !== 'parado') - Number(b.grupo !== 'parado')), ...(pode.length ? pode : c.slice().sort((a, b) => a.custo - b.custo).slice(0, 2))];
}
/** caixas que da para encher uma depois da outra com o que ha no paiol */
export function caixasProntas(e: Estado) { const usa: Record<string, number> = {}; return (e.coop?.caixas ?? []).filter((c) => { if (c.ok || R.temPara(e, c.item) < (usa[c.item] ?? 0) + c.n) return false; usa[c.item] = (usa[c.item] ?? 0) + c.n; return true; }).length; }
/** numeros nos botoes de baixo */
export const bolhas = (e: Estado) => ({ vender: e.encomendas.filter((o) => R.prontaPara(e, o)).length + caixasProntas(e), insumos: R.acabando(e).length, equipe: e.nivel < 4 ? 0 : e.predios.filter((p) => PREDIOS[p.tipo].funcao && !R.funcionarioDe(e, p) && e.dinheiro >= R.custoContratar(p)).length });
