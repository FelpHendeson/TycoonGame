/** Liga as regras, o mapa e a interface. Um objeto so, usado por todos. */
import { novoJogo, type Estado } from './core/estado';
import * as R from './core/regras';
import * as M from './core/mapa';
import { CONQUISTAS, ENFEITES, LIBERA, OBJETOS, PREDIOS, type TipoEnfeite, type TipoPredio } from './data/catalogo';
import { salvar } from './platform/guardar';
import { tocar, volumes } from './platform/som';

export type Obra =
  | { ferramenta: 'construir'; tipo: TipoPredio; x: number; y: number } | { ferramenta: 'enfeitar'; tipo: TipoEnfeite; x: number; y: number }
  | { ferramenta: 'mover'; id: number; x: number; y: number } | { ferramenta: 'caminho' } | { ferramenta: 'quadra'; partes: 1 | 2 | 4 } | { ferramenta: 'apagar' } | { ferramenta: 'escolher' };
interface Eventos {
  mapa: []; mudou: []; aviso: [texto: string, tom: 'bom' | 'ruim' | 'nota']; festa: [titulo: string, texto: string]; selecionar: [M.Predio | null]; modo: []; obra: []; posicao: []; voou: [texto: string, x: number, y: number, icone?: string];
  teiu: [boolean]; viagem: ['saiu' | 'voltou']; fala: [quem: string, texto: string, depois?: () => void]; visual: []; quadra: [number]; fim: []; entrar: []; vender: []; sel: [];
}
type Nome = keyof Eventos;
class Jogo {
  e: Estado = novoJogo(); modo: 'fazendeiro' | 'gestor' = 'fazendeiro'; obra: Obra | null = null; /** predio escolhido, com as opcoes embaixo */ sel: number | null = null; controle = { x: 0, y: 0 }; pronto = false; parado = false;
  teiuSolto = false; pilha: (() => void)[] = []; private ouvintes = new Map<Nome, ((...a: never[]) => void)[]>(); private resto = 0; private desdeSalvo = 0; private ultimoSalvo = 0; private achados = 0;
  on<K extends Nome>(n: K, f: (...a: Eventos[K]) => void) { const l = this.ouvintes.get(n) ?? []; l.push(f as never); this.ouvintes.set(n, l); }
  emit<K extends Nome>(n: K, ...a: Eventos[K]) { for (const f of this.ouvintes.get(n) ?? []) (f as unknown as (...x: Eventos[K]) => void)(...a); }

  comecar(e: Estado) { this.e = e; this.achados = e.objetos; R.mapaMudou(); volumes(e.opcoes.som, e.opcoes.musica); this.pronto = true; this.emit('mapa'); this.emit('visual'); this.emit('mudou'); }
  /** chamado a cada quadro; a simulacao anda de segundo em segundo */
  tique(ms: number) {
    if (!this.pronto || this.parado) return; this.resto += Math.min(ms, 2000); this.e.minutos[this.modo] += Math.min(ms, 2000) / 60000;
    if (this.resto >= 1000) { const a: R.Aviso[] = []; const viajava = !!this.e.viagem; R.passo(this.e, this.resto, false, a); this.resto = 0; R.conferir(this.e, a); this.avisos(a); if (viajava && !this.e.viagem) this.emit('viagem', 'voltou'); if (this.e.proximoTeiu && this.e.tempo > this.e.proximoTeiu && !this.teiuSolto && !this.obra) { this.teiuSolto = true; this.emit('teiu', true); } this.emit('mudou'); }
    this.desdeSalvo += ms; if (this.desdeSalvo > 10000) this.salvar();
  }
  salvar() { if (!this.pronto) return; this.desdeSalvo = 0; this.ultimoSalvo = Date.now(); this.e.salvoEm = this.ultimoSalvo; void salvar(this.e).then((ok) => { if (!ok) this.emit('aviso', 'Não consegui salvar. Confira o espaço do aparelho.', 'ruim'); }); }
  avisos(a: R.Aviso[]) {
    for (const v of a) {
      if (v.tipo === 'nivel') { tocar('nivel'); this.vibrar(60); this.emit('festa', `Nível ${v.n}`, `Liberou: ${(LIBERA[v.n!] ?? []).join(', ')}. Prêmio de ${R.dinheiro(200 * v.n!)}.`); if (v.n === 6) this.emit('fim'); }
      else if (v.tipo === 'conquista') { tocar('nivel'); const c = CONQUISTAS.find((x) => x.nome === v.texto)!; this.emit('aviso', `Conquista: ${v.texto}. Lembrança: ${c.lembranca}`, 'bom'); }
      else if (v.tipo === 'cresceu') { tocar('nivel'); this.emit('festa', v.texto, 'Cabe mais, rende mais e aparece mais.'); }
      else if (v.tipo === 'ninhada') { tocar('galinha'); this.emit('aviso', v.texto, 'bom'); }
      else if (v.tipo === 'viagem') { tocar('moeda'); this.emit('aviso', v.texto, 'bom'); }
      else this.emit('aviso', v.texto, v.tipo === 'praga' ? 'ruim' : 'nota');
    }
  }
  vibrar(ms: number) { if (this.e.opcoes.vibrar) navigator.vibrate?.(ms); }
  /** mostra a resposta de uma acao e devolve se deu certo */
  diz(r: R.Resposta, som: Parameters<typeof tocar>[0] = 'toque', falar = true) { if (r.ok) { tocar(som); if (r.texto && falar) this.emit('aviso', r.texto, 'bom'); } else { tocar('erro'); if (r.texto) this.emit('aviso', r.texto, 'ruim'); } this.emit('mudou'); return r.ok; }
  mudouMapa() { if (this.e.objetos > this.achados) this.emit('festa', 'Achado no mato', `${OBJETOS[this.e.objetos - 1]}. Foi para o Diário.`); this.achados = this.e.objetos; R.mapaMudou(); this.emit('mapa'); this.emit('mudou'); }
  marca(d: string) { if (!this.e.dicas.includes(d)) this.e.dicas.push(d); }

  coletar(p: M.Predio) { const a: R.Aviso[] = [], r = R.coletar(this.e, p, a); if (!r) return false; tocar(p.tipo === 'granja' ? 'galinha' : 'coletar'); tocar('coletar'); this.vibrar(15); this.emit('voou', `+${r.n}`, p.x + p.w / 2, p.y, r.item); this.avisos(a); this.emit('mudou'); return true; }
  coletarTudo() { let n = 0; for (const p of this.e.predios) if (this.coletar(p)) n++; if (!n) this.emit('aviso', 'Nada pronto ainda. Dá tempo de um café.', 'nota'); }
  cuidar(p: M.Predio) { const r = R.cuidar(this.e, p); if (r.ok) { this.marca('cuidou'); this.emit('voou', '+10%', p.x + p.w / 2, p.y, p.tipo === 'granja' ? 'i-coracao' : 'i-regar'); } this.diz(r, p.tipo === 'granja' ? 'galinha' : 'regar', false); if (!r.ok) return; }
  limpar(id: number) { const o = this.e.enfeites.find((x) => x.id === id); if (!o) return; const mato = ENFEITES[o.tipo].mato, r = R.limpar(this.e, id); tocar('limpar'); this.marca('limpou'); if (r && !mato) this.emit('aviso', `Vendido por ${R.dinheiro(ENFEITES[o.tipo].custo / 2)}`, 'nota'); this.mudouMapa(); }
  trocarModo(m = this.modo === 'gestor' ? 'fazendeiro' as const : 'gestor' as const) { if (m === this.modo) return; this.modo = m; tocar('toque'); this.marca(m); this.controle.x = this.controle.y = 0; if (m === 'fazendeiro' && this.obra) this.sairObra(); this.emit('modo'); }

  escolher(p: M.Predio | null) { const id = p?.id ?? null; if (id === this.sel) return; this.sel = id; this.emit('sel'); }

  // ---------- obra ----------
  entrarObra(o: Obra) { this.trocarModo('gestor'); this.obra = o; this.emit('selecionar', null); this.emit('obra'); }
  sairObra() { this.obra = null; this.pilha = []; this.emit('obra'); }
  retObra(): (M.Ret & { id?: number }) | null { const o = this.obra; if (!o || !('x' in o)) return null; if (o.ferramenta === 'construir') return { x: o.x, y: o.y, ...M.tamanho(o.tipo, 1) }; if (o.ferramenta === 'enfeitar') return { x: o.x, y: o.y, w: ENFEITES[o.tipo].w, h: ENFEITES[o.tipo].h }; const p = this.peca(o.id); return p ? { x: o.x, y: o.y, w: p.w, h: p.h, id: o.id } : null; }
  peca(id: number) { return this.e.predios.find((p) => p.id === id) ?? this.e.enfeites.find((p) => p.id === id); }
  confirmarObra() {
    const o = this.obra; if (!o) return;
    if (o.ferramenta === 'construir') { const n = this.e.proximo; const c = R.custoAbrir(this.e, o.tipo); if (this.diz(R.construir(this.e, o.tipo, o.x, o.y), 'construir')) { this.pilha.push(() => R.desconstruir(this.e, n, c)); this.obra = { ferramenta: 'escolher' }; this.mudouMapa(); this.emit('obra'); } }
    else if (o.ferramenta === 'enfeitar') { const n = this.e.proximo; if (this.diz(R.enfeitar(this.e, o.tipo, o.x, o.y), 'construir')) { const c = ENFEITES[o.tipo].custo; this.pilha.push(() => { this.e.enfeites = this.e.enfeites.filter((x) => x.id !== n); this.e.dinheiro += c; }); o.x += o.x < 118 ? ENFEITES[o.tipo].w : 0; this.mudouMapa(); this.emit('obra'); } }
    else if (o.ferramenta === 'mover') { const p = this.peca(o.id)!, a = { x: p.x, y: p.y }, antes = R.ligadosDe(this.e).has(o.id); if (this.diz(R.mover(this.e, p, o.x, o.y), 'construir')) { this.pilha.push(() => { p.x = a.x; p.y = a.y; }); this.obra = { ferramenta: 'escolher' }; this.mudouMapa(); this.emit('obra'); if (antes && !R.ligadosDe(this.e).has(o.id) && 'tipo' in p && p.tipo !== 'casa') this.emit('aviso', `${PREDIOS[(p as M.Predio).tipo].nome} ficou sem caminho até a porteira. Use Caminho, ou toque nela e escolha Ligar.`, 'ruim'); } }
  }
  mexerCaminhos(blocos: number[], poe: boolean) {
    const mudou = blocos.filter((b) => this.e.caminhos.has(b) !== poe && (!poe || M.livreParaCaminho(this.e, b % M.TAM, Math.floor(b / M.TAM)))); if (!mudou.length) { tocar('erro'); return 0; }
    const antes = M.ligados(this.e); if (poe) mudou.forEach((b) => R.abrirEspaco(this.e, { x: b % M.TAM, y: Math.floor(b / M.TAM), w: 1, h: 1 })); mudou.forEach((b) => (poe ? this.e.caminhos.add(b) : this.e.caminhos.delete(b))); this.pilha.push(() => mudou.forEach((b) => (poe ? this.e.caminhos.delete(b) : this.e.caminhos.add(b)))); if (this.pilha.length > 10) this.pilha.shift();
    const depois = M.ligados(this.e), caiu = this.e.predios.filter((p) => antes.has(p.id) && !depois.has(p.id) && p.tipo !== 'casa'); tocar('caminho');
    if (caiu.length) this.emit('aviso', `Sem caminho até a porteira: ${caiu.map((p) => PREDIOS[p.tipo].nome).join(', ')}. Nada se perde. Use Desfazer se foi sem querer.`, 'ruim'); this.mudouMapa(); this.emit('obra'); return mudou.length;
  }
  desfazer() { const f = this.pilha.pop(); if (!f) return; f(); tocar('caminho'); this.mudouMapa(); this.emit('obra'); }
  ligarPorteira(p: M.Predio) { const c = M.caminhoAte(this.e, p); if (!c) { this.emit('aviso', 'Não achei passagem. Mova algo ou limpe o mato em volta.', 'ruim'); return; } this.mexerCaminhos(c, true); this.emit('aviso', `Caminho feito até a porteira: ${PREDIOS[p.tipo].nome}.`, 'bom'); }
}
export const jogo = new Jogo();
