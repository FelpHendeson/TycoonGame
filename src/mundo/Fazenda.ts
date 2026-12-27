import Phaser from 'phaser';
import { jogo } from '../jogo';
import * as M from '../core/mapa';
import * as R from '../core/regras';
import { ehHorta, ehLavoura, ENFEITES, ITENS, PREDIOS } from '../data/catalogo';
import { ANSELMO, folha, JUSSARA, QH, QW } from '../theme/personagem';
import { tocar } from '../platform/som';
import type { Aparencia } from '../core/estado';
import { gestos, type Ponto } from './gestos';

const B = 16, MARGEM = 20, LADO = M.TAM + MARGEM * 2, FOLGA = 16;
type Camada = Phaser.Tilemaps.TilemapLayer; type Img = Phaser.GameObjects.Image; type Spr = Phaser.GameObjects.Sprite;
interface Bicho { s: Spr; area: M.Ret; vx: number; vy: number; troca: number; v: number }
interface Boneco { s: Spr; chave: string; area?: M.Ret; vx: number; vy: number; troca: number }
interface Vista { chave: string; objs: Img[]; plantas: Img[]; planta: string; bichos: Bicho[]; balao: Img; icone: Img; tipoBalao: string }
export interface Perto { icone: string; rotulo: string; faz: () => void; ver?: () => void }
/** a arte tem 32 pixels por bloco e aparece pela metade */
const ARTE = 0.5;
const mistura = (x: number, y: number) => (((x * 73856093) ^ (y * 19349663)) >>> 0) % 997;

export class Fazenda extends Phaser.Scene {
  private grama!: Camada; private terra!: Camada; private roca!: Camada; private mata!: Camada; private detalhes: Img[] = []; private grade!: Phaser.GameObjects.Graphics; private fantasma!: Phaser.GameObjects.Graphics; private marca!: Phaser.GameObjects.Graphics; private fantasmaImg!: Img; private mudas: Img[] = []; private escondido = -1;
  private vistas = new Map<number, Vista>(); private enfeites = new Map<number, Img>(); private floresta: Img[] = []; private placas: { q: number; i: Img }[] = []; private solidos: M.Ret[] = [];
  jogador!: Boneco; private jussara!: Boneco; private anselmo!: Boneco; private equipe = new Map<number, Boneco>(); private cachorro: Bicho | null = null; private caminhonete!: Img; private coop!: Img; private viajando = false;
  private teiu: { s: Spr; foge: boolean; pronto: boolean; cao: boolean } | null = null; private lagartas: Img[] = []; /** quantos passos o jogador aproximou (ou afastou) em cada modo */ private zoom = { gestor: 0, fazendeiro: 0 }; private solta = false; private embalo = { x: 0, y: 0 };
  private toque: { x: number; y: number; cx: number; cy: number; ux: number; uy: number; ut: number; tipo: 'camera' | 'obra' | 'caminho'; bloco?: { x: number; y: number }; off?: { x: number; y: number }; agora: Ponto } | null = null;
  private previa: number[] = []; private relogio = 0; private passos = 0; perto: Perto | null = null;
  constructor() { super('Fazenda'); }

  preload() { this.load.atlas('a', 'arte/atlas.png', 'arte/atlas.json'); this.load.image('grama', 'arte/grama.png'); this.load.image('bordas', 'arte/bordas.png'); }
  create() {
    // cada camada tem a borda desencontrada em meio bloco: a figura de cada casa depende dos quatro cantos, e por isso a beirada sai redonda
    const camada = (img: string, d: number, meio: number) => { const m = this.make.tilemap({ width: LADO + 1, height: LADO + 1, tileWidth: 32, tileHeight: 32 }), l = m.createBlankLayer(img, m.addTilesetImage(img, img, 32, 32)!, -MARGEM * B - meio, -MARGEM * B - meio)! as Camada; return l.setScale(ARTE).setDepth(d); };
    this.grama = camada('grama', -14, 0); this.roca = camada('bordas', -13, 8); this.terra = camada('bordas', -12, 8); this.mata = camada('bordas', -11, 8);
    this.grade = this.add.graphics().setDepth(-5); this.marca = this.add.graphics().setDepth(98990); this.fantasma = this.add.graphics().setDepth(99990); this.fantasmaImg = this.img(0, 0, 'coop-1').setAlpha(0.75).setVisible(false).setDepth(99991);
    for (const [k, f] of [['teiu', 6], ['cachorro', 8]] as const) this.anims.create({ key: k, frames: [{ key: 'a', frame: k + '-0' }, { key: 'a', frame: k + '-1' }], frameRate: f, repeat: -1 });
    this.jogador = this.boneco('jogador', jogo.e.visual, 61, 113); this.jussara = this.boneco('jussara', JUSSARA, 59, 114.6); this.anselmo = this.boneco('anselmo', ANSELMO, 66.5, 107.5);
    this.caminhonete = this.img(0, 0, 'caminhonete-lado-0'); this.coop = this.img((M.PORTEIRA.x + 6) * B, (M.TAM - 1) * B + 10, 'caminhonete-lado-1').setTint(0x9fe0a0).setVisible(false).setDepth((M.TAM - 1) * B + 10);
    gestos(this.game.canvas, { desce: (p) => this.desce(p), arrasta: (p) => this.arrasta(p), solta: (p, m) => this.soltar(p, m), segura: (p) => this.segura(p), cancela: () => { this.toque = null; this.previa = []; this.obra(); }, dois: (c, d, k) => this.doisDedos(c, d, k), roda: (p, d) => { if (!jogo.parado) this.mudaZoom(d > 0 ? -1 : 1, p); } });
    jogo.on('mapa', () => this.mapa()); jogo.on('modo', () => { this.solta = false; this.modo(); }); jogo.on('obra', () => this.obra()); jogo.on('visual', () => this.visual()); jogo.on('mudou', () => this.atualizar());
    jogo.on('voou', (x, bx, by, i) => this.voar(x, bx * B, by * B, i)); jogo.on('teiu', () => this.chegaTeiu()); jogo.on('sel', () => this.marcar()); jogo.on('viagem', (v) => (v === 'saiu' ? this.sair() : this.voltar()));
    this.scale.on(Phaser.Scale.Events.RESIZE, () => this.modo()); this.mapa(); this.visual(); this.modo(); this.cameras.main.centerOn(61 * B, 111 * B);
  }
  private img(x: number, y: number, f: string) { return this.add.image(x, y, 'a', f).setOrigin(0.5, 1).setScale(ARTE); }

  // ---------- desenho do mapa ----------
  private mapa() {
    const e = jogo.e, meu = new Uint8Array(LADO * LADO);
    for (const q of e.quadras) { const r = M.comRuas(q); for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) meu[(y + MARGEM) * LADO + x + MARGEM] = 1; }
    const estrada = (x: number, y: number) => y >= M.TAM && (x === M.PORTEIRA.x || x === M.PORTEIRA.x + 1), trilha = (x: number, y: number) => estrada(x, y) || (x >= 0 && y >= 0 && x < M.TAM && y < M.TAM && e.caminhos.has(M.idx(x, y)));
    // 2 terra arada, 3 terreiro
    const chao = new Uint8Array(M.TAM * M.TAM); for (const p of e.predios) { const cor = ehLavoura(p.tipo) ? 2 : p.tipo === 'criacao' || p.tipo === 'granja' ? 3 : 0; for (let y = p.y; y < p.y + p.h; y++) for (let x = p.x; x < p.x + p.w; x++) chao[M.idx(x, y)] = cor || 1; }
    const noMapa = (x: number, y: number) => x >= 0 && y >= 0 && x < M.TAM && y < M.TAM, dentro = (x: number, y: number) => x >= -MARGEM && y >= -MARGEM && x < LADO - MARGEM && y < LADO - MARGEM && meu[(y + MARGEM) * LADO + x + MARGEM] === 1;
    // a mata entra e sai um pouco em relacao ao terreno, para a beirada nao ficar reta
    const mato = new Uint8Array(LADO * LADO), eMato = (x: number, y: number) => mato[Phaser.Math.Clamp(y + MARGEM, 0, LADO - 1) * LADO + Phaser.Math.Clamp(x + MARGEM, 0, LADO - 1)] === 1;
    for (let y = -MARGEM; y < LADO - MARGEM; y++) for (let x = -MARGEM; x < LADO - MARGEM; x++) {
      const f = Math.round(1.6 + 1.7 * Math.sin(x * 0.7 + Math.sin(y * 0.45) * 2) * Math.cos(y * 0.6 + x * 0.21)); let livre = dentro(x, y) || (y >= M.TAM - 1 && Math.abs(x - 60.5) < 3 + (mistura(x >> 1, y >> 1) % 2)); for (let j = -f; j <= f && !livre; j++) for (let i = -f; i <= f && !livre; i++) livre = dentro(x + i, y + j); mato[(y + MARGEM) * LADO + x + MARGEM] = livre ? 0 : 1;
    }
    const poe = (l: Camada, i: number, j: number, k: number) => { const t = l.getTileAt(i, j, true); if (t && t.index !== k) t.index = k; };
    const cantos = (eh: (x: number, y: number) => boolean, x: number, y: number) => (eh(x - 1, y - 1) ? 1 : 0) + (eh(x, y - 1) ? 2 : 0) + (eh(x, y) ? 4 : 0) + (eh(x - 1, y) ? 8 : 0), figura = (mat: number, m: number, i: number, j: number) => (m ? mat * 256 + m * 16 + (j % 4) * 4 + (i % 4) : -1);
    const arado = (x: number, y: number) => noMapa(x, y) && chao[M.idx(x, y)] === 2, terreiro = (x: number, y: number) => noMapa(x, y) && chao[M.idx(x, y)] === 3;
    for (let j = 0; j <= LADO; j++) for (let i = 0; i <= LADO; i++) {
      const x = i - MARGEM, y = j - MARGEM, a = cantos(arado, x, y); poe(this.grama, i, j, (j % 8) * 8 + (i % 8)); poe(this.terra, i, j, figura(0, cantos(trilha, x, y), i, j)); poe(this.mata, i, j, figura(1, cantos(eMato, x, y), i, j)); poe(this.roca, i, j, a ? figura(2, a, i, j) : figura(3, cantos(terreiro, x, y), i, j));
    }
    // miudezas do gramado
    this.detalhes.forEach((d) => d.destroy()); this.detalhes = [];
    for (let y = 0; y < M.TAM; y++) for (let x = 0; x < M.TAM; x++) {
      if (eMato(x, y) || !dentro(x, y) || trilha(x, y) || chao[M.idx(x, y)]) continue; const h = mistura(x * 7 + 3, y * 11 + 5), perto = trilha(x + 1, y) || trilha(x - 1, y) || trilha(x, y + 1) || trilha(x, y - 1); if (h % 100 > (perto ? 20 : 11)) continue;
      this.detalhes.push(this.img(x * B + 4 + (h % 9), y * B + 8 + (h % 7), perto && h % 3 === 0 ? 'pedrinhas' : ['capim', 'flor-branca', 'capim', 'flor-amarela', 'flor-branca'][h % 5]).setDepth(-4));
    }
    // floresta em volta: plantas baixas na beirada, arvores no fundo
    this.floresta.forEach((f) => f.destroy()); this.floresta = []; this.placas.forEach((p) => p.i.destroy()); this.placas = [];
    const b = this.limites(), venda = M.vizinhasAVenda(e);
    const marcos = venda.map((q) => { const viz = e.quadras.find((m) => M.distQuadras(m, q) === 1)!, r = M.comRuas(viz), d = M.comRuas(q); return { q, x: d.x === r.x ? r.x + 13 : d.x > r.x ? r.x + r.w + 1 : r.x - 2, y: d.y === r.y ? r.y + 13 : d.y > r.y ? r.y + r.h + 2 : r.y - 2 }; });
    for (let y = b.y - 1; y < b.y + b.h + 5; y++) for (let x = b.x - 1; x < b.x + b.w + 1; x++) {
      const h = mistura(x * 3 + 1, y * 5 + 2); if (!eMato(x, y) || marcos.some((m) => Math.abs(m.x - x) < 3 && Math.abs(m.y - y) < 3)) continue;
      const beira = !eMato(x - 1, y) || !eMato(x + 1, y) || !eMato(x, y - 1) || !eMato(x, y + 1), tapa = !eMato(x, y - 2) || !eMato(x, y - 3) || !eMato(x - 1, y - 2) || !eMato(x + 1, y - 2); let f = '';
      if (beira || tapa) { if (h % 10 < 7) f = ['arbusto-0', 'samambaia', 'arbusto-0', 'arbusto-1', 'samambaia', 'arbusto-2', 'bromelia', 'arbusto-0', 'toco', 'samambaia', 'pedra'][h % 11]; }
      else if ((x + y * 2) % 3 === 0 && h % 10 < 9) f = h % 17 === 0 ? 'ipe' : h % 7 === 0 ? 'bananeira' : h % 11 === 0 ? 'palmeira' : `arvore-${h % 3}`; else if (h % 9 === 0) f = 'samambaia';
      if (f) { const py = y * B + 10 + (h % 6); this.floresta.push(this.img(x * B + 4 + (h % 9), py, f).setDepth(py).setFlipX(h % 2 === 0).setTint(beira || tapa ? 0xffffff : 0xcfdcc4)); }
    }
    if (R.proximaExpansao(e)) for (const m of marcos) { const i = this.img(m.x * B + 8, m.y * B + 14, 'placa').setDepth(m.y * B + 14); this.placas.push({ q: m.q, i }); }
    const porta = this.enfeites.get(-1) ?? this.img(61 * B, M.TAM * B, 'porteira').setDepth(M.TAM * B); this.enfeites.set(-1, porta);
    this.solidos = e.predios.map((p) => ({ x: p.x * B, y: p.y * B + 4, w: p.w * B, h: (p.h - (ehLavoura(p.tipo) ? 4 : 1)) * B - 4 })).filter((r) => r.h > 0).concat(e.enfeites.map((o) => ({ x: o.x * B + 2, y: o.y * B + 6, w: o.w * B - 4, h: 9 })));
    this.enfeitar(); this.predios(); this.atualizar(); this.marcar(); this.obra(); this.modo();
  }
  private limites(): M.Ret { let x0 = 999, y0 = 999, x1 = 0, y1 = 0; for (const q of jogo.e.quadras) { const r = M.comRuas(q); x0 = Math.min(x0, r.x); y0 = Math.min(y0, r.y); x1 = Math.max(x1, r.x + r.w); y1 = Math.max(y1, r.y + r.h); } return { x: x0 - FOLGA, y: y0 - FOLGA, w: x1 - x0 + FOLGA * 2, h: y1 - y0 + FOLGA * 2 }; }
  private enfeitar() {
    const vivos = new Set([-1]); for (const o of jogo.e.enfeites) { vivos.add(o.id); const i = this.enfeites.get(o.id) ?? this.img(0, 0, o.tipo), y = (o.y + o.h) * B - 1; i.setPosition((o.x + o.w / 2) * B, y).setDepth(y); this.enfeites.set(o.id, i); }
    for (const [id, i] of this.enfeites) if (!vivos.has(id)) { i.destroy(); this.enfeites.delete(id); }
  }
  private predios() {
    const e = jogo.e, vivos = new Set(e.predios.map((p) => p.id));
    for (const [id, v] of this.vistas) if (!vivos.has(id)) { this.apaga(v); this.vistas.delete(id); }
    for (const p of e.predios) {
      const s = e.prod[p.id], chave = [p.x, p.y, p.nivel, p.w, e.casa, s?.solta, s?.tela, s?.extras, p.tipo === 'criacao' ? e.galos + e.lotes.map((l) => l.id + R.faseDe(l) + l.femeas).join() : ''].join('|'), v = this.vistas.get(p.id);
      if (v?.chave === chave) continue; if (v) this.apaga(v); this.vistas.set(p.id, this.montar(p, chave));
    }
  }
  private apaga(v: Vista) { [...v.objs, ...v.plantas, ...v.bichos.map((b) => b.s), v.balao, v.icone].forEach((o) => o.destroy()); }
  private montar(p: M.Predio, chave: string): Vista {
    const e = jogo.e, x = p.x * B, y = p.y * B, fim = y + p.h * B, objs: Img[] = [], plantas: Img[] = [], bichos: Bicho[] = [], poe = (f: string, px: number, py: number, d = py) => { const i = this.img(px, py, f).setDepth(d); objs.push(i); return i; };
    const cerca = (x0: number, y0: number, w: number, h: number) => { for (let i = 0; i < w; i++) { poe('tela', x0 + i * B + 8, y0 + 14, y0 + 10); poe('tela', x0 + i * B + 8, y0 + h * B, y0 + h * B); } for (let j = 0; j < h; j++) for (const k of [2, w * B - 2]) poe('tela-lado', x0 + k, y0 + j * B + 16, y0 + j * B + 12); for (const [a, b] of [[3, 15], [w * B - 3, 15], [3, h * B], [w * B - 3, h * B]]) poe('mourao', x0 + a, y0 + b, y0 + b + 1); };
    const bicho = (f: string, area: M.Ret, v = 10) => { const s = this.add.sprite(area.x + Math.random() * area.w, area.y + Math.random() * area.h, 'a', f).setOrigin(0.5, 1).setScale(ARTE); bichos.push({ s, area, vx: 0, vy: 0, troca: Math.random() * 2, v }); };
    switch (p.tipo) {
      case 'casa': poe('casa-' + e.casa, x + 32, fim - 2); break;
      case 'granja': {
        const s = e.prod[p.id], g2 = p.w === 10; poe(g2 ? 'coop-2' : 'coop-1', x + 32, fim - (g2 ? 10 : 8)); if (g2) { poe('ninhos', x + 122, y + 26); if (s.tela) cerca(x + 64, y, 6, 4); } else if (s.tela) for (let i = 0; i < 4; i++) poe('tela', x + i * B + 8, fim + 1);
        const n = Math.min(g2 ? 9 : 5, 4 + Math.floor(p.nivel / 2) + (s.extras ?? 0)), area = s.solta ? { x: x - 30, y: fim - 8, w: p.w * B + 60, h: 44 } : g2 ? { x: x + 74, y: y + 32, w: 78, h: 28 } : { x: x + 6, y: fim - 4, w: 52, h: 9 };
        for (let i = 0; i < n; i++) bicho(i % 3 === 1 ? 'galinha-marrom' : i % 3 === 2 ? 'galinha-branca-b' : 'galinha-branca', area); bicho('galo', area, 8); break;
      }
      case 'alface': case 'rucula': case 'couve': case 'milharal': for (let j = 0; j < p.h; j++) for (let i = 0; i < p.w; i++) plantas.push(this.img(x + i * B + 8, y + j * B + 14, 'milho-0').setDepth(y + j * B + 14)); break;
      case 'criacao': {
        cerca(x, y, p.w, p.h); if (p.w === 10) poe('abrigo', x + 122, y + 42); poe('ninhos', x + 32, y + 28); const area = { x: x + 10, y: y + 36, w: p.w * B - 20, h: 24 };
        for (let i = 0; i < Math.min(3, e.galos); i++) bicho('galo', area, 8);
        for (const l of e.lotes) { const f = R.faseDe(l); if (f === 'choco') { poe('galinha-chocando', x + 16 + (l.id % 2) * 24, y + 40); continue; } const n = Math.min(6, l.machos + l.femeas); for (let i = 0; i < n; i++) bicho(f === 'pintinho' ? 'pintinho' : f === 'jovem' ? 'galinha-cisca' : 'galinha-branca', area, f === 'pintinho' ? 16 : 10); } break;
      }
      case 'garagem': poe('garagem', x + 32, fim - 2); break;
      default: poe(p.tipo, x + 32, fim - 2);
    }
    const bx = x + (p.w === 10 && p.tipo === 'granja' ? 32 : (p.w * B) / 2), by = y + (ehLavoura(p.tipo) || p.tipo === 'criacao' ? 20 : p.tipo === 'granja' && p.w === 4 ? 12 : 4);
    const balao = this.img(bx, by, 'balao').setDepth(99000).setVisible(false), icone = this.img(bx, by - 10, 'i-ovo').setScale(0.3).setDepth(99001).setVisible(false);
    return { chave, objs, plantas, planta: '', bichos, balao, icone, tipoBalao: '' };
  }
  /** o que muda sem redesenhar: plantas, baloes, cor de isolado */
  private atualizar() {
    const e = jogo.e, lig = R.ligadosDe(e); this.predios();
    for (const p of e.predios) {
      const v = this.vistas.get(p.id)!, s = e.prod[p.id], ok = lig.has(p.id) || p.tipo === 'casa', cor = ok ? 0xffffff : 0x8a8a8a; [...v.objs, ...v.plantas, ...v.bichos.map((b) => b.s)].forEach((o) => { if (o.tintTopLeft !== cor) o.setTint(cor); });
      if (v.plantas.length) { const r = R.ritmo(e, p).porHora, parte = R.funcionarioDe(e, p) ? ((e.tempo / 600e3) % 1) : Math.min(1, s.guardado / Math.max(1, r * R.horasDeposito(e, p))), k = ehHorta(p.tipo) ? p.tipo : 'milho', ch = k + Math.floor(parte * 6); if (v.planta !== ch) { v.planta = ch; v.plantas.forEach((i, n) => i.setFrame(`${k}-${Math.max(0, Math.min(2, Math.floor(parte * 3 + ((n * 7) % 5) / 6)))}`)); } }
      const sim = R.simbolo(e, p), b = sim === 'colher' ? ITENS[R.itemDe(e, p)].icone : sim ? { cortado: 'i-cortado', praga: 'lagarta', decidir: 'i-alerta', insumo: 'i-alerta' }[sim] : '';
      if (b !== v.tipoBalao) { v.tipoBalao = b; v.balao.setVisible(!!b); v.icone.setVisible(!!b); if (b) v.icone.setFrame(b); }
    }
    this.coop.setVisible(!!e.coop);
    const g = R.predio(e, 'garagem'); if (g && !this.viajando) this.caminhonete.setVisible(!e.viagem).setFrame('caminhonete-lado-0').setPosition(g.x * B + 30, (g.y + g.h) * B + 1).setDepth((g.y + g.h) * B);
    if (g) this.anselmo.s.setVisible(!e.viagem && !this.viajando).setPosition(g.x * B + 58, (g.y + g.h) * B + 4).setDepth((g.y + g.h) * B + 4);
    const c = R.predio(e, 'casa')!; this.jussara.area = { x: c.x * B - 4, y: (c.y + 4) * B + 6, w: 60, h: 14 };
    for (const f of e.equipe) { const p = e.predios.find((x) => x.id === f.predio); if (!p) continue; const b = this.equipe.get(f.id) ?? this.boneco('eq' + f.id, f.visual, p.x, p.y + p.h); b.area = { x: p.x * B + 6, y: (p.y + p.h) * B - 8, w: p.w * B - 12, h: 16 }; if (!this.equipe.has(f.id)) this.equipe.set(f.id, b); }
    for (const [id, b] of this.equipe) if (!e.equipe.some((f) => f.id === id)) { b.s.destroy(); this.equipe.delete(id); }
    if (e.cachorro && !this.cachorro) { const gr = R.predio(e, 'granja') ?? c; this.cachorro = { s: this.add.sprite(gr.x * B, (gr.y + 5) * B, 'a', 'cachorro-0').setOrigin(0.5, 1).setScale(ARTE), area: { x: gr.x * B - 10, y: (gr.y + 4) * B + 4, w: 90, h: 24 }, vx: 0, vy: 0, troca: 0, v: 26 }; }
    const h = R.comPraga(e), praga = !!h; if (h && !this.lagartas.length) for (let i = 0; i < 5; i++) this.lagartas.push(this.img((h.x + 0.7 + Math.random() * (h.w - 1.4)) * B, (h.y + 0.8 + Math.random() * (h.h - 1)) * B, 'lagarta').setDepth(98000)); if (!praga && this.lagartas.length) { this.lagartas.forEach((l) => l.destroy()); this.lagartas = []; }
  }

  // ---------- gente ----------
  private textura(chave: string, a: Aparencia) { if (this.textures.exists(chave)) this.textures.remove(chave); this.textures.addSpriteSheet(chave, folha(a) as unknown as HTMLImageElement, { frameWidth: QW, frameHeight: QH }); }
  private boneco(chave: string, a: Aparencia, x: number, y: number): Boneco { this.textura(chave, a); return { s: this.add.sprite(x * B, y * B, chave, 0).setOrigin(0.5, 1).setScale(ARTE), chave, vx: 0, vy: 0, troca: 1 }; }
  private visual() { if (!this.jogador) return; const s = this.jogador.s; s.setTexture('a', 'sombra'); this.textura('jogador', jogo.e.visual); s.setTexture('jogador', 0); }
  private anda(b: Boneco, vx: number, vy: number, t: number) {
    const s = b.s, mexe = Math.abs(vx) + Math.abs(vy) > 1; if (mexe) { if (Math.abs(vx) > Math.abs(vy)) { s.setData('d', 2); s.setFlipX(vx < 0); } else { s.setData('d', vy < 0 ? 1 : 0); s.setFlipX(false); } }
    const d = (s.getData('d') as number) ?? 0, q = mexe ? [1, 0, 2, 0][Math.floor(t / 110) % 4] : 0; s.setFrame(d * 3 + q); s.setDepth(s.y);
  }
  private passeia(b: { s: Spr; area?: M.Ret; vx: number; vy: number; troca: number }, v: number, dt: number) {
    const a = b.area; if (!a) return; b.troca -= dt; if (b.troca <= 0) { b.troca = 0.8 + Math.random() * 2.6; const an = Math.random() * 6.28, p = Math.random() < 0.5; b.vx = p ? 0 : Math.cos(an) * v; b.vy = p ? 0 : Math.sin(an) * v * 0.6; }
    const s = b.s; if (s.x < a.x) b.vx = Math.abs(b.vx) || v; if (s.x > a.x + a.w) b.vx = -(Math.abs(b.vx) || v); if (s.y < a.y) b.vy = Math.abs(b.vy) || v; if (s.y > a.y + a.h) b.vy = -(Math.abs(b.vy) || v); s.x += b.vx * dt; s.y += b.vy * dt;
  }
  private bate(x: number, y: number) { return this.solidos.some((r) => x > r.x - 4 && x < r.x + r.w + 4 && y > r.y && y < r.y + r.h + 3); }
  update(t: number, ms: number) {
    jogo.tique(ms); const dt = Math.min(ms, 60) / 1000, e = jogo.e, s = this.jogador.s;
    let { x, y } = jogo.controle; if (jogo.modo !== 'fazendeiro' || jogo.parado) x = y = 0; const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; }
    const bl = M.idx(Math.floor(s.x / B), Math.floor((s.y - 2) / B)), v = 72 * (1 + R.bonusPasso(e)) * (e.caminhos.has(bl) ? 1.25 : 1), dx = x * v * dt, dy = y * v * dt, preso = this.bate(s.x, s.y);
    const pode = (a: number, b: number) => M.meu(e, Math.floor(a / B), Math.floor((b - 1) / B)) && (preso || !this.bate(a, b)); if (dx && pode(s.x + dx, s.y)) s.x += dx; if (dy && pode(s.x, s.y + dy)) s.y += dy; this.anda(this.jogador, x * 50, y * 50, t);
    if (m > 0.2) { this.passos += dt; if (this.passos > 3) { this.passos = 0; jogo.marca('andou'); } }
    this.passeia(this.jussara, 14, dt); this.anda(this.jussara, this.jussara.vx, this.jussara.vy, t); for (const b of this.equipe.values()) { this.passeia(b, 18, dt); this.anda(b, b.vx, b.vy, t); }
    for (const v2 of this.vistas.values()) for (const b of v2.bichos) { this.passeia(b, b.v, dt); if (b.vx) b.s.setFlipX(b.vx < 0); b.s.setDepth(b.s.y); if (b.vx || b.vy) b.s.setOrigin(0.5, 1 + (Math.floor(t / 130) % 2) * 0.06); }
    if (this.cachorro && !this.teiu?.cao) { const c = this.cachorro; this.passeia(c, c.v, dt); c.s.setFlipX(c.vx < 0).setDepth(c.s.y); if (c.vx) c.s.play('cachorro', true); else c.s.stop(); }
    const pulo = Math.sin(t / 260) * 1.5; for (const v2 of this.vistas.values()) if (v2.tipoBalao) { const p = e.opcoes.calmo ? 0 : pulo; v2.balao.setDisplayOrigin(v2.balao.width / 2, v2.balao.height + p / ARTE); v2.icone.setDisplayOrigin(v2.icone.width / 2, v2.icone.height / 2 + p / 0.3); }
    if (this.teiu) this.andaTeiu(dt); if ((this.relogio += dt) > 0.12) { this.relogio = 0; this.acharPerto(); }
    this.andaCamera(dt); if (m > 0.05) this.solta = false;
    if (jogo.modo === 'fazendeiro' && !this.solta) { const c = this.cameras.main, a = 1 - Math.exp(-dt * 7), al = c.getScroll(s.x, s.y - 12); c.scrollX += (al.x - c.scrollX) * a; c.scrollY += (al.y - c.scrollY) * a; }
  }

  // ---------- modo fazendeiro: o que da para fazer aqui ----------
  private acharPerto() {
    const e = jogo.e, s = this.jogador.s, d = (r: M.Ret) => Math.hypot(Math.max(r.x - s.x, 0, s.x - r.x - r.w), Math.max(r.y - s.y, 0, s.y - r.y - r.h)); this.perto = null; if (jogo.modo !== 'fazendeiro') return;
    if (this.teiu && !this.teiu.foge && Math.hypot(this.teiu.s.x - s.x, this.teiu.s.y - s.y) < 44) { this.perto = { icone: 'i-defesa', rotulo: 'Espantar', faz: () => this.espanta() }; return; }
    let melhor: M.Predio | null = null, dist = 20; for (const p of e.predios) { const k = d({ x: p.x * B, y: p.y * B, w: p.w * B, h: p.h * B }); if (k < dist || (k === dist && !melhor)) { dist = k; melhor = p; } }
    const moita = e.enfeites.filter((o) => ENFEITES[o.tipo].mato).map((o) => ({ o, k: Math.hypot((o.x + o.w / 2) * B - s.x, (o.y + 0.7) * B - s.y) })).sort((a, b) => a.k - b.k)[0], ju = Math.hypot(this.jussara.s.x - s.x, this.jussara.s.y - s.y);
    if (melhor) {
      const p = melhor, q = e.prod[p.id], ver = () => jogo.emit('selecionar', p), nome = PREDIOS[p.tipo].nome;
      if (!R.ligadosDe(e).has(p.id) && p.tipo !== 'casa') this.perto = { icone: 'i-caminho', rotulo: 'Ligar', faz: () => jogo.ligarPorteira(p), ver };
      else if (q?.praga) this.perto = { icone: 'lagarta', rotulo: 'Catar', faz: () => this.cataUma(), ver };
      else if (q && q.guardado >= 1) this.perto = { icone: 'i-coletar', rotulo: p.tipo === 'granja' ? 'Coletar' : 'Colher', faz: () => jogo.coletar(p), ver };
      else if (q && q.cuidado < e.tempo) this.perto = { icone: p.tipo === 'granja' ? 'i-coracao' : 'i-regar', rotulo: p.tipo === 'granja' ? 'Cuidar' : 'Regar', faz: () => jogo.cuidar(p), ver };
      else this.perto = { icone: PREDIOS[p.tipo].icone, rotulo: p.tipo === 'casa' ? 'Entrar' : nome, faz: p.tipo === 'casa' ? () => jogo.emit('entrar') : ver, ver };
    }
    if (ju < 20 && (!melhor || dist > 6)) this.perto = { icone: 'i-conversa', rotulo: 'Conversar', faz: () => jogo.emit('fala', 'dica', '') };
    else if (!this.perto && moita && moita.k < 26) this.perto = { icone: 'i-construir', rotulo: 'Limpar', faz: () => jogo.limpar(moita.o.id) };
    else if (!this.perto) { const pl = this.placas.find((p) => Math.hypot(p.i.x - s.x, p.i.y - s.y) < 44); if (pl) this.perto = { icone: 'i-terreno', rotulo: 'Comprar', faz: () => jogo.emit('quadra', pl.q) }; }
  }
  private cataUma(em?: Img) { const l = em ?? this.lagartas[0]; if (!l) return; this.lagartas = this.lagartas.filter((x) => x !== l); l.destroy(); tocar('limpar'); if (!this.lagartas.length) { jogo.diz(R.tirarLagartas(jogo.e, false), 'coletar'); } }

  // ---------- camera e toques ----------
  /** zoom sempre inteiro, para o pixel nao entortar. No mais longe ainda sobra mapa para os lados, para a camera sempre andar */
  private zoomDe(modo: 'gestor' | 'fazendeiro', passos = this.zoom[modo]) { const h = this.scale.height, min = Math.max(1, Math.round(h / 440), Math.ceil(this.scale.width / (this.limites().w * B * 0.78))), perto = Math.max(min, 2 * Math.round(h / 420)); /* par: cada pixel da arte vira um numero inteiro de pixels da tela */ return Phaser.Math.Clamp((modo === 'gestor' ? Math.max(min, Math.round(h / 300)) : perto) + passos, min, perto + 2); }
  private modo() {
    const c = this.cameras.main, b = this.limites(), g = jogo.modo === 'gestor', meio = c.midPoint, px = meio.x, py = meio.y; c.setZoom(this.zoomDe(jogo.modo)); this.embalo.x = this.embalo.y = 0;
    c.setBounds(b.x * B, b.y * B, b.w * B, b.h * B); if (g || this.solta) c.centerOn(px, py);
  }
  /** muda o zoom sem tirar do lugar o ponto que esta debaixo dos dedos */
  private mudaZoom(d: number, em?: Ponto) {
    if (this.zoomDe(jogo.modo, this.zoom[jogo.modo] + d) === this.zoomDe(jogo.modo)) return; const c = this.cameras.main, p = em ?? { x: c.width / 2, y: c.height / 2 }, w = this.noMundo(p); this.zoom[jogo.modo] += d; this.modo();
    c.setScroll(w.x - c.width / 2 - (p.x - c.width / 2) / c.zoom, w.y - c.height / 2 - (p.y - c.height / 2) / c.zoom); this.prende(); if (jogo.modo === 'fazendeiro' && em) this.solta = true;
  }
  /** conta feita na hora, porque a matriz da camera do Phaser so muda no quadro seguinte */
  private noMundo(p: Ponto) { const c = this.cameras.main, x = c.clampX(c.scrollX), y = c.clampY(c.scrollY); return { x: x + c.width / 2 + (p.x - c.width / 2) / c.zoom, y: y + c.height / 2 + (p.y - c.height / 2) / c.zoom }; }
  private prende() { const c = this.cameras.main; c.scrollX = c.clampX(c.scrollX); c.scrollY = c.clampY(c.scrollY); }
  private predioEm(x: number, y: number) { const l = jogo.e.predios.filter((p) => x >= p.x * B - 3 && x < (p.x + p.w) * B + 3 && y >= p.y * B - 10 && y < (p.y + p.h) * B + 2); return l.sort((a, b) => b.y - a.y)[0] ?? null; }
  private enfeiteEm(x: number, y: number) { return jogo.e.enfeites.filter((o) => Math.abs((o.x + o.w / 2) * B - x) < Math.max(10, o.w * 8) && y < (o.y + o.h) * B + 4 && y > (o.y + o.h) * B - (o.tipo.startsWith('arv') || o.w > 1 ? 40 : 18)).sort((a, b) => b.y - a.y)[0]; }
  /** o simbolo flutua acima do predio, entao tambem vale tocar nele */
  private simboloEm(x: number, y: number) { for (const [id, v] of this.vistas) { const b = v.balao; if (v.tipoBalao && Math.abs(x - b.x) < b.displayWidth / 2 + 4 && y < b.y + 3 && y > b.y - b.displayHeight - 5) return jogo.e.predios.find((p) => p.id === id) ?? null; } return null; }
  /** cantos claros em volta do predio escolhido */
  private marcar() {
    const g = this.marca, p = jogo.e.predios.find((x) => x.id === jogo.sel); g.clear(); if (!p) return; const x0 = p.x * B - 2, y0 = p.y * B - 2, x1 = (p.x + p.w) * B + 2, y1 = (p.y + p.h) * B + 2, c = 9;
    for (const [w, cor] of [[4, 0x3b2a1e], [2, 0xfff6e0]] as const) { g.lineStyle(w, cor, 1); for (const [x, y, i, j] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) { g.lineBetween(x - i * (w / 2), y, x + i * c, y); g.lineBetween(x, y - j * (w / 2), x, y + j * c); } }
  }

  private desce(p: Ponto) {
    this.embalo.x = this.embalo.y = 0; if (jogo.parado) return; this.prende(); const w = this.noMundo(p), c = this.cameras.main, o = jogo.obra, bx = Math.floor(w.x / B), by = Math.floor(w.y / B);
    const t = this.toque = { x: p.x, y: p.y, cx: c.scrollX, cy: c.scrollY, ux: p.x, uy: p.y, ut: this.time.now, tipo: 'camera' as const, agora: p } as NonNullable<Fazenda['toque']>; if (!o) return;
    if (o.ferramenta === 'caminho' || o.ferramenta === 'apagar') { t.tipo = 'caminho'; t.bloco = { x: bx, y: by }; return; }
    const r = jogo.retObra(); if (r && 'x' in o && bx >= r.x - 1 && by >= r.y - 1 && bx <= r.x + r.w && by <= r.y + r.h) { t.tipo = 'obra'; t.off = { x: bx - o.x, y: by - o.y }; }
  }
  /** pega uma construcao ou enfeite para mudar de lugar, ja preso ao dedo */
  private pega(x: M.Predio | M.Enfeite, w: Ponto) { jogo.vibrar(20); this.zoom.gestor = this.cameras.main.zoom - this.zoomDe('gestor', 0); jogo.entrarObra({ ferramenta: 'mover', id: x.id, x: x.x, y: x.y }); if (this.toque) { this.toque.tipo = 'obra'; this.toque.off = { x: Math.floor(w.x / B) - x.x, y: Math.floor(w.y / B) - x.y }; } }
  private segura(p: Ponto) {
    if (jogo.parado || !this.toque || this.toque.tipo !== 'camera' || (jogo.obra && jogo.obra.ferramenta !== 'escolher')) return; const w = this.noMundo(p), x = this.predioEm(w.x, w.y) ?? (jogo.obra || jogo.modo === 'gestor' ? this.enfeiteEm(w.x, w.y) : null); if (x) this.pega(x, w);
  }
  private arrasta(p: Ponto) {
    const q = this.toque; if (!q || jogo.parado) return; q.agora = p; const c = this.cameras.main, w = this.noMundo(p), o = jogo.obra;
    if (q.tipo === 'camera' && o?.ferramenta === 'escolher') { const a = this.noMundo(q), x = q.ut && q.ux === q.x && q.uy === q.y ? this.predioEm(a.x, a.y) : null; if (x) this.pega(x, a); }
    if (q.tipo === 'caminho' && o) { this.previa = M.reta(q.bloco!.x, q.bloco!.y, Math.floor(w.x / B), Math.floor(w.y / B)); this.obra(); }
    else if (q.tipo === 'obra') this.levaObra(p);
    else {
      c.setScroll(q.cx - (p.x - q.x) / c.zoom, q.cy - (p.y - q.y) / c.zoom); this.prende(); if (jogo.modo === 'fazendeiro') this.solta = true;
      const dt = Math.max(1, this.time.now - q.ut); this.embalo.x = this.embalo.x * 0.6 + ((q.ux - p.x) / c.zoom / dt) * 400; this.embalo.y = this.embalo.y * 0.6 + ((q.uy - p.y) / c.zoom / dt) * 400;
    }
    q.ux = p.x; q.uy = p.y; q.ut = this.time.now;
  }
  private levaObra(p: Ponto) { const o = jogo.obra, q = this.toque; if (!o || !('x' in o) || !q?.off) return; const w = this.noMundo(p); this.poeObra(Math.floor(w.x / B) - q.off.x, Math.floor(w.y / B) - q.off.y); }
  private poeObra(x: number, y: number) { const o = jogo.obra; if (!o || !('x' in o)) return; x = Phaser.Math.Clamp(x, 0, M.TAM - 1); y = Phaser.Math.Clamp(y, 0, M.TAM - 1); if (x === o.x && y === o.y) return; o.x = x; o.y = y; this.obra(); jogo.emit('posicao'); }
  private doisDedos(c: Ponto, d: Ponto, abre: number) {
    if (jogo.parado) return true; const k = this.cameras.main; k.setScroll(k.scrollX - d.x / k.zoom, k.scrollY - d.y / k.zoom); this.prende(); if (jogo.modo === 'fazendeiro') this.solta = true;
    if (abre > 1.4 || abre < 1 / 1.4) { this.mudaZoom(abre > 1 ? 1 : -1, c); return true; } return false;
  }
  /** a cada quadro: embalo da camera, e a tela anda sozinha quando a construcao chega na beirada */
  private andaCamera(dt: number) {
    const c = this.cameras.main, q = this.toque;
    if (q?.tipo === 'obra' || q?.tipo === 'caminho') { const bx = c.width * 0.1, by = c.height * 0.14, v = (n: number, t: number, b: number) => (n < b ? -(1 - n / b) : n > t - b ? 1 - (t - n) / b : 0), x = v(q.agora.x, c.width, bx), y = v(q.agora.y, c.height, by); if ((x || y) && Math.hypot(q.agora.x - q.x, q.agora.y - q.y) > 20) { c.scrollX += x * 150 * dt; c.scrollY += y * 150 * dt; this.prende(); if (q.tipo === 'obra') this.levaObra(q.agora); else this.arrasta(q.agora); } return; }
    if (q || (!this.embalo.x && !this.embalo.y)) return; c.scrollX += this.embalo.x * dt; c.scrollY += this.embalo.y * dt; this.prende(); const f = Math.exp(-dt * 6); this.embalo.x *= f; this.embalo.y *= f; if (Math.hypot(this.embalo.x, this.embalo.y) < 4) this.embalo.x = this.embalo.y = 0;
  }
  private soltar(p: Ponto, mexeu: boolean) {
    const q = this.toque; this.toque = null; if (!q || jogo.parado) return; if (mexeu && q.tipo === 'camera') { if (this.time.now - q.ut > 90 || jogo.e.opcoes.calmo) this.embalo.x = this.embalo.y = 0; return; }
    const w = this.noMundo(p), bx = Math.floor(w.x / B), by = Math.floor(w.y / B), o = jogo.obra, dentro = (o ? null : this.simboloEm(w.x, w.y)) ?? this.predioEm(w.x, w.y);
    if (o) {
      if (q.tipo === 'caminho') { const r = this.previa; this.previa = []; if (o.ferramenta === 'apagar' && !mexeu) { const x = this.enfeiteEm(w.x, w.y); if (x) jogo.limpar(x.id); else jogo.mexerCaminhos(M.reta(bx, by, bx, by), false); } else jogo.mexerCaminhos(r.length ? r : M.reta(bx, by, bx, by), o.ferramenta === 'caminho'); this.obra(); }
      else if (!mexeu && o.ferramenta === 'quadra') { const k = M.quadraDe(bx, by); if (jogo.e.quadras.includes(k)) jogo.mexerCaminhos(M.ruasDaQuadra(k, o.partes), true); else jogo.emit('aviso', 'Essa quadra ainda não é sua.', 'ruim'); }
      else if (!mexeu && o.ferramenta === 'escolher') { const x = dentro ?? this.enfeiteEm(w.x, w.y); if (x) { jogo.obra = { ferramenta: 'mover', id: x.id, x: x.x, y: x.y }; tocar('toque'); jogo.emit('obra'); } }
      else if (!mexeu && q.tipo === 'camera') { const r = jogo.retObra(); if (r) { tocar('toque'); this.poeObra(bx - Math.floor(r.w / 2), by - Math.floor(r.h / 2)); } }
      return;
    }
    if (this.teiu && !this.teiu.foge && Math.hypot(this.teiu.s.x - w.x, this.teiu.s.y - 4 - w.y) < 20) { this.espanta(); return; }
    const l = this.lagartas.find((i) => Math.hypot(i.x - w.x, i.y - 3 - w.y) < 14); if (l) { this.cataUma(l); return; }
    if (Math.abs(this.jussara.s.x - w.x) < 11 && w.y < this.jussara.s.y + 3 && w.y > this.jussara.s.y - 40) { jogo.emit('fala', 'dica', ''); return; }
    if (jogo.e.coop && Math.abs(this.coop.x - w.x) < 30 && w.y < this.coop.y + 4 && w.y > this.coop.y - 38) { jogo.emit('vender'); return; }
    if (dentro) { if (R.simbolo(jogo.e, dentro) === 'colher' && jogo.coletar(dentro)) jogo.escolher(null); else jogo.emit('selecionar', dentro); return; }
    if (jogo.sel) { jogo.escolher(null); return; }
    if (jogo.modo === 'gestor' && !M.meu(jogo.e, bx, by)) { const k = M.quadraDe(bx, by); if (M.vizinhasAVenda(jogo.e).includes(k)) jogo.emit('quadra', k); }
    else { const pl = this.placas.find((i) => Math.hypot(i.i.x - w.x, i.i.y - 10 - w.y) < 16); if (pl) jogo.emit('quadra', pl.q); }
  }
  /** centro da tela em blocos, para comecar uma obra onde o jogador esta olhando */
  centro() { const m = this.cameras.main.midPoint; return { x: Math.floor(m.x / B), y: Math.floor(m.y / B) }; }
  mostrar(x: number, y: number) { this.solta = true; this.cameras.main.centerOn(x * B, y * B); }

  private apagado(id: number, a: number) { const v = this.vistas.get(id); if (v) [...v.objs, ...v.plantas, ...v.bichos.map((b) => b.s)].forEach((i) => i.setAlpha(a)); else if (id >= 0) this.enfeites.get(id)?.setAlpha(a); }
  private obra() {
    const o = jogo.obra, g = this.grade, f = this.fantasma; g.clear(); f.clear(); this.fantasmaImg.setVisible(false); this.mudas.forEach((i) => i.setVisible(false));
    const some = o?.ferramenta === 'mover' ? o.id : -1; if (some !== this.escondido) { this.apagado(this.escondido, 1); this.escondido = some; } this.apagado(some, 0.25); if (!o) return;
    for (const q of jogo.e.quadras) { const r = M.comRuas(q); g.lineStyle(1, 0xffffff, 0.16); for (let i = 0; i <= r.w; i++) { g.lineBetween((r.x + i) * B, r.y * B, (r.x + i) * B, (r.y + r.h) * B); g.lineBetween(r.x * B, (r.y + i) * B, (r.x + r.w) * B, (r.y + i) * B); } const d = M.dentroQuadra(q); g.lineStyle(2, 0xfff6e0, 0.8); g.strokeRect(d.x * B, d.y * B, d.w * B, d.h * B); g.lineStyle(1, 0xfff6e0, 0.45); g.strokeRect((d.x + 10) * B, d.y * B, 2 * B, d.h * B); g.strokeRect(d.x * B, (d.y + 10) * B, d.w * B, 2 * B); }
    if (this.previa.length) { const apaga = o.ferramenta === 'apagar'; for (const b of this.previa) { const x = b % M.TAM, y = Math.floor(b / M.TAM), ok = apaga ? jogo.e.caminhos.has(b) : jogo.e.caminhos.has(b) || M.livreParaCaminho(jogo.e, x, y); f.fillStyle(apaga ? 0xd8453a : ok ? 0xf6c445 : 0xd8453a, ok ? 0.65 : 0.35); f.fillRect(x * B, y * B, B, B); } }
    const r = jogo.retObra(); if (!r) return; const ruim = M.porqueNaoCabe(jogo.e, r, r.id), cor = ruim ? 0xd8453a : 0x58c84a; f.fillStyle(cor, 0.35); f.fillRect(r.x * B, r.y * B, r.w * B, r.h * B); f.lineStyle(2, cor, 1); f.strokeRect(r.x * B, r.y * B, r.w * B, r.h * B); if (ruim) { f.lineBetween(r.x * B, r.y * B, (r.x + r.w) * B, (r.y + r.h) * B); f.lineBetween((r.x + r.w) * B, r.y * B, r.x * B, (r.y + r.h) * B); }
    const tipo = o.ferramenta === 'construir' ? o.tipo : o.ferramenta === 'mover' ? jogo.e.predios.find((p) => p.id === o.id)?.tipo : undefined;
    if (tipo && PREDIOS[tipo].renda && r.w === 4) { f.lineStyle(1, 0xfff6e0, 0.9); for (let i = 0; i < 10 * B; i += 8) { f.lineBetween(r.x * B + i, r.y * B, r.x * B + i + 4, r.y * B); f.lineBetween(r.x * B + i, (r.y + 4) * B, r.x * B + i + 4, (r.y + 4) * B); } for (let i = 0; i < 4 * B; i += 8) f.lineBetween((r.x + 10) * B, r.y * B + i, (r.x + 10) * B, r.y * B + i + 4); }
    const nome = o.ferramenta === 'enfeitar' ? o.tipo : o.ferramenta === 'mover' && !tipo ? jogo.e.enfeites.find((x) => x.id === o.id)?.tipo : tipo === 'casa' ? 'casa-' + jogo.e.casa : tipo === 'granja' ? (r.w === 10 ? 'coop-2' : 'coop-1') : tipo === 'criacao' ? 'ninhos' : tipo && PREDIOS[tipo].icone, lavoura = !!tipo && ehLavoura(tipo);
    if (nome) this.fantasmaImg.setFrame(nome).setVisible(!lavoura).setPosition((r.x + Math.min(r.w, 4) / 2) * B, (r.y + r.h) * B - 4);
    if (lavoura) { f.fillStyle(0x7a4a2c, 0.75); for (let j = 0; j < r.h; j++) f.fillRect(r.x * B + 2, (r.y + j) * B + 3, r.w * B - 4, 10); while (this.mudas.length < r.w * r.h) this.mudas.push(this.img(0, 0, nome!).setDepth(99992).setAlpha(0.85)); this.mudas.forEach((i, n) => i.setVisible(n < r.w * r.h).setFrame(nome!).setPosition((r.x + (n % r.w)) * B + 8, (r.y + Math.floor(n / r.w)) * B + 14)); }
  }

  // ---------- efeitos ----------
  private voar(texto: string, x: number, y: number, icone?: string) {
    const f = icone && (icone in ITENS ? ITENS[icone as keyof typeof ITENS].icone : icone), z = this.cameras.main.zoom, t = this.add.text(x + (f ? 10 : 0), y - 4, texto, { fontFamily: '"Baloo 2", sans-serif', fontSize: `${Math.round(13 * z)}px`, color: '#fff6e0', stroke: '#261814', strokeThickness: 4 * z, fontStyle: 'bold' }).setScale(1 / z).setOrigin(0, 0.5).setDepth(99999), l: Phaser.GameObjects.GameObject[] = [t]; if (f) l.push(this.add.image(x, y - 4, 'a', f).setScale(0.4).setDepth(99999));
    this.tweens.add({ targets: l, y: y - 30, alpha: { from: 1, to: 0, delay: 500, duration: 500 }, duration: 1000, ease: 'Quad.easeOut', onComplete: () => l.forEach((o) => o.destroy()) });
    if (!jogo.e.opcoes.calmo && f) for (let i = 0; i < 5; i++) { const p = this.add.image(x + (Math.random() - 0.5) * 24, y + 10, 'a', f).setDepth(99998).setScale(0.25); this.tweens.add({ targets: p, x: p.x + (Math.random() - 0.5) * 40, y: p.y - 20 - Math.random() * 14, duration: 260, ease: 'Quad.easeOut', yoyo: true, onComplete: () => p.destroy() }); }
  }
  /** rota da garagem ate a porteira, pelos caminhos */
  private rota(): { x: number; y: number }[] {
    const e = jogo.e, g = R.predio(e, 'garagem'), pai = new Map<number, number>(), fila = [M.idx(M.PORTEIRA.x, M.PORTEIRA.y)]; if (!g) return []; pai.set(fila[0], -1);
    for (let i = 0; i < fila.length; i++) { const k = fila[i], x = k % M.TAM, y = (k - x) / M.TAM; if (M.encosta(g, new Set([k]))) { const r: { x: number; y: number }[] = []; for (let c = k; c !== -1; c = pai.get(c)!) r.push({ x: (c % M.TAM) * B + 16, y: Math.floor(c / M.TAM) * B + 18 }); return r; } for (const [a, b] of [[x, y - 1], [x + 1, y], [x - 1, y], [x, y + 1]]) { const n = M.idx(a, b); if (a >= 0 && b >= 0 && a < M.TAM && b < M.TAM && e.caminhos.has(n) && !pai.has(n)) { pai.set(n, k); fila.push(n); } } }
    return [];
  }
  private dirige(rota: { x: number; y: number }[], cheia: 0 | 1, fim: () => void) {
    this.viajando = true; const c = this.caminhonete.setVisible(true); let i = 0; const vai = () => { if (i >= rota.length) { this.viajando = false; fim(); return; } const p = rota[i++], dx = p.x - c.x, dy = p.y - c.y; if (Math.abs(dx) > Math.abs(dy)) c.setFrame('caminhonete-lado-' + cheia).setFlipX(dx < 0); else c.setFrame(`caminhonete-${dy < 0 ? 'cima' : 'baixo'}-${cheia}`).setFlipX(false); this.tweens.add({ targets: c, x: p.x, y: p.y, duration: Math.max(20, Math.hypot(dx, dy) * 9), onUpdate: () => c.setDepth(c.y), onComplete: vai }); }; vai();
  }
  private sair() { tocar('motor'); const r = this.rota(); r.push({ x: 61 * B, y: (M.TAM + 9) * B }); this.dirige(r, 1, () => { this.caminhonete.setVisible(!jogo.e.viagem); this.atualizar(); }); }
  private voltar() { tocar('motor'); if (this.viajando) return; this.caminhonete.setPosition(61 * B, (M.TAM + 9) * B); this.dirige([...this.rota()].reverse(), 0, () => { this.caminhonete.setFlipX(false); this.atualizar(); }); }

  // ---------- teiu ----------
  private chegaTeiu() {
    const g = R.alvoTeiu(jogo.e); if (!g) { jogo.teiuSolto = false; return; } const r = M.comRuas(M.quadraDe(g.x + 2, g.y + 2)), esquerda = Math.random() < 0.5, s = this.add.sprite((esquerda ? r.x - 3 : r.x + r.w + 3) * B, (r.y + r.h - 4) * B, 'a', 'teiu-0').setOrigin(0.5, 1).setScale(ARTE).play('teiu'); this.teiu = { s, foge: false, pronto: false, cao: false }; tocar('teiu');
    jogo.emit('aviso', jogo.e.teius ? 'Um teiú está indo para a granja! Toque nele para espantar.' : '"Aquilo é um teiú. Ele acha que o galinheiro é restaurante." Toque nele!', 'ruim');
  }
  private andaTeiu(dt: number) {
    const t = this.teiu!, g = R.alvoTeiu(jogo.e), s = t.s, ax = t.foge || !g ? s.x + (s.flipX ? -99 : 99) : g.x * B + 30, ay = t.foge || !g ? s.y + 20 : (g.y + g.h) * B + 4, dx = ax - s.x, dy = ay - s.y, d = Math.hypot(dx, dy), v = t.foge ? 110 : 20; s.setDepth(s.y);
    if (!t.foge) s.setFlipX(dx < 0); s.x += (dx / d) * v * dt; s.y += (dy / d) * v * dt;
    if (jogo.e.cachorro && this.cachorro && !t.foge && d < 90 && !t.pronto) { t.pronto = true; if (Math.random() < 0.7) { t.cao = true; tocar('latido'); } }
    if (t.cao && this.cachorro) { const c = this.cachorro.s, cx = s.x - c.x, cy = s.y - c.y, k = Math.hypot(cx, cy); c.play('cachorro', true).setFlipX(cx < 0).setDepth(c.y); c.x += (cx / (k || 1)) * 95 * dt; c.y += (cy / (k || 1)) * 95 * dt; if (k < 16 && !t.foge) this.espanta(jogo.e.cachorro!); }
    if (!t.foge && d < 8) { const a: R.Aviso[] = [], n = R.ataqueTeiu(jogo.e, false, a); jogo.emit('aviso', n ? `O teiú almoçou ${n} ovos. ${jogo.e.predios.some((p) => jogo.e.prod[p.id]?.tela) ? 'Um cachorro ajuda.' : 'Uma tela no chão resolve.'}` : 'O teiú olhou, cheirou e desistiu.', n ? 'ruim' : 'bom'); jogo.avisos(a); this.corre(); }
    if (t.foge && !this.cameras.main.worldView.contains(s.x, s.y)) this.someTeiu(); 
  }
  private corre() { const t = this.teiu!; t.foge = true; t.s.setFlipX(!t.s.flipX); this.time.delayedCall(5000, () => this.someTeiu()); }
  private someTeiu() { if (!this.teiu) return; this.teiu.s.destroy(); this.teiu = null; jogo.teiuSolto = false; }
  private espanta(quem = '') { const a: R.Aviso[] = []; R.ataqueTeiu(jogo.e, true, a); tocar(quem ? 'latido' : 'teiu'); jogo.vibrar(30); jogo.emit('aviso', quem ? `${quem} botou o teiú para correr.` : 'Aqui não, teiú! Ele foi embora ofendido.', 'bom'); jogo.avisos(a); this.corre(); }
  /** posicao do jogador em blocos, usada pelo tutorial e pelos testes */
  onde() { return { x: this.jogador.s.x / B, y: this.jogador.s.y / B }; }
}
