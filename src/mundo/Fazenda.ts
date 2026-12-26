import Phaser from 'phaser';
import { jogo } from '../jogo';
import * as M from '../core/mapa';
import * as R from '../core/regras';
import { ENFEITES, ITENS, PREDIOS } from '../data/catalogo';
import { ANSELMO, folha, JUSSARA, QH, QW } from '../theme/personagem';
import { tocar } from '../platform/som';
import type { Aparencia } from '../core/estado';

const B = 16, MARGEM = 12, LADO = M.TAM + MARGEM * 2, FOLGA = 6;
type Img = Phaser.GameObjects.Image; type Spr = Phaser.GameObjects.Sprite;
interface Bicho { s: Spr; area: M.Ret; vx: number; vy: number; troca: number; v: number }
interface Boneco { s: Spr; chave: string; area?: M.Ret; vx: number; vy: number; troca: number }
interface Vista { chave: string; objs: Img[]; plantas: Img[]; planta: string; bichos: Bicho[]; balao: Img; icone: Img; tipoBalao: string }
export interface Perto { icone: string; rotulo: string; faz: () => void; ver?: () => void }
const mistura = (x: number, y: number) => (((x * 73856093) ^ (y * 19349663)) >>> 0) % 997;

export class Fazenda extends Phaser.Scene {
  private chao!: Phaser.Tilemaps.TilemapLayer; private grade!: Phaser.GameObjects.Graphics; private fantasma!: Phaser.GameObjects.Graphics; private fantasmaImg!: Img;
  private vistas = new Map<number, Vista>(); private enfeites = new Map<number, Img>(); private floresta: Img[] = []; private placas: { q: number; i: Img }[] = []; private solidos: M.Ret[] = [];
  jogador!: Boneco; private jussara!: Boneco; private anselmo!: Boneco; private equipe = new Map<number, Boneco>(); private cachorro: Bicho | null = null; private caminhonete!: Img; private viajando = false;
  private teiu: { s: Spr; foge: boolean; pronto: boolean; cao: boolean } | null = null; private lagartas: Img[] = []; private zoomGestor = 1; private toque: { x: number; y: number; t: number; cx: number; cy: number; mexeu: boolean; tipo: 'livre' | 'varrer' | 'obra' | 'caminho'; bloco?: { x: number; y: number }; off?: { x: number; y: number } } | null = null;
  private pinca = 0; private previa: number[] = []; private relogio = 0; private passos = 0; perto: Perto | null = null;
  constructor() { super('Fazenda'); }

  preload() { this.load.atlas('a', 'arte/atlas.png', 'arte/atlas.json'); this.load.image('chao', 'arte/chao.png'); }
  create() {
    const mapa = this.make.tilemap({ width: LADO, height: LADO, tileWidth: B, tileHeight: B }), t = mapa.addTilesetImage('chao', 'chao', B, B)!;
    this.chao = mapa.createBlankLayer('chao', t, -MARGEM * B, -MARGEM * B)! as Phaser.Tilemaps.TilemapLayer; this.chao.setDepth(-10);
    this.grade = this.add.graphics().setDepth(-5); this.fantasma = this.add.graphics().setDepth(99990); this.fantasmaImg = this.img(0, 0, 'coop-1').setAlpha(0.75).setVisible(false).setDepth(99991);
    for (const [k, f] of [['teiu', 6], ['cachorro', 8]] as const) this.anims.create({ key: k, frames: [{ key: 'a', frame: k + '-0' }, { key: 'a', frame: k + '-1' }], frameRate: f, repeat: -1 });
    this.jogador = this.boneco('jogador', jogo.e.visual, 61, 113); this.jussara = this.boneco('jussara', JUSSARA, 59, 114.6); this.anselmo = this.boneco('anselmo', ANSELMO, 66.5, 107.5);
    this.caminhonete = this.img(0, 0, 'caminhonete-lado-0'); this.input.addPointer(2);
    this.input.on(Phaser.Input.Events.POINTER_DOWN, this.desce, this); this.input.on(Phaser.Input.Events.POINTER_MOVE, this.move, this); this.input.on(Phaser.Input.Events.POINTER_UP, this.sobe, this); this.input.on(Phaser.Input.Events.POINTER_UP_OUTSIDE, this.sobe, this);
    this.input.on(Phaser.Input.Events.POINTER_WHEEL, (_p: unknown, _o: unknown, _x: number, dy: number) => { if (jogo.modo === 'gestor') this.mudaZoom(dy > 0 ? -1 : 1); });
    jogo.on('mapa', () => this.mapa()); jogo.on('modo', () => this.modo()); jogo.on('obra', () => this.obra()); jogo.on('visual', () => this.visual()); jogo.on('mudou', () => this.atualizar());
    jogo.on('voou', (x, bx, by, i) => this.voar(x, bx * B, by * B, i)); jogo.on('teiu', () => this.chegaTeiu()); jogo.on('viagem', (v) => (v === 'saiu' ? this.sair() : this.voltar()));
    this.scale.on(Phaser.Scale.Events.RESIZE, () => this.modo()); this.mapa(); this.visual(); this.modo(); this.cameras.main.centerOn(61 * B, 111 * B);
  }
  private img(x: number, y: number, f: string) { return this.add.image(x, y, 'a', f).setOrigin(0.5, 1); }

  // ---------- desenho do mapa ----------
  private mapa() {
    const e = jogo.e, meu = new Uint8Array(LADO * LADO);
    for (const q of e.quadras) { const r = M.comRuas(q); for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) meu[(y + MARGEM) * LADO + x + MARGEM] = 1; }
    const estrada = (x: number, y: number) => y >= M.TAM && (x === M.PORTEIRA.x || x === M.PORTEIRA.x + 1), trilha = (x: number, y: number) => estrada(x, y) || (x >= 0 && y >= 0 && x < M.TAM && y < M.TAM && e.caminhos.has(M.idx(x, y)));
    const terra = new Map<number, number>(); for (const p of e.predios) { const cor = p.tipo === 'horta' || p.tipo === 'milharal' ? 30 : p.tipo === 'criacao' ? 28 : p.tipo === 'granja' && p.w === 10 ? 29 : 0; if (cor) for (let y = p.y; y < p.y + p.h; y++) for (let x = p.x + (cor === 29 ? 4 : 0); x < p.x + p.w; x++) terra.set(M.idx(x, y), cor); }
    for (let j = 0; j < LADO; j++) for (let i = 0; i < LADO; i++) {
      const x = i - MARGEM, y = j - MARGEM, h = mistura(x, y); let k: number;
      if (trilha(x, y)) k = 8 + (trilha(x, y - 1) ? 1 : 0) + (trilha(x + 1, y) ? 2 : 0) + (trilha(x, y + 1) ? 4 : 0) + (trilha(x - 1, y) ? 8 : 0);
      else if (!meu[j * LADO + i]) k = h % 11 === 0 ? 27 : 24 + (h % 3); else k = terra.get(M.idx(x, y)) ?? (h % 19 === 0 ? 4 + (h % 4) : h % 4);
      const tile = this.chao.getTileAt(i, j); if (tile) tile.index = k; else this.chao.putTileAt(k, i, j);
    }
    // floresta em volta
    this.floresta.forEach((f) => f.destroy()); this.floresta = []; this.placas.forEach((p) => p.i.destroy()); this.placas = [];
    const dentro = (x: number, y: number) => x >= -MARGEM && y >= -MARGEM && x < LADO - MARGEM && y < LADO - MARGEM && meu[(y + MARGEM) * LADO + x + MARGEM] === 1, b = this.limites(), venda = M.vizinhasAVenda(e);
    const marcos = venda.map((q) => { const viz = e.quadras.find((m) => M.distQuadras(m, q) === 1)!, r = M.comRuas(viz), d = M.comRuas(q); return { q, x: d.x === r.x ? r.x + 13 : d.x > r.x ? r.x + r.w + 1 : r.x - 2, y: d.y === r.y ? r.y + 13 : d.y > r.y ? r.y + r.h + 2 : r.y - 2 }; });
    for (let y = b.y - 1; y < b.y + b.h + 3; y++) for (let x = b.x - 1; x < b.x + b.w + 1; x++) {
      const h = mistura(x * 3, y * 5); if ((x + y * 2) % 3 || h % 10 < 3 || dentro(x, y) || dentro(x + 1, y) || dentro(x - 1, y) || dentro(x, y - 1) || (y >= M.TAM - 1 && Math.abs(x - 60.5) < 3.5) || marcos.some((m) => Math.abs(m.x - x) < 3 && Math.abs(m.y - y) < 3)) continue;
      this.floresta.push(this.img(x * B + 8 + (h % 7), y * B + 12, h % 13 === 0 ? 'ipe' : h % 5 === 0 ? 'arbusto-0' : `arvore-${h % 3}`).setDepth(y * B + 12));
    }
    if (R.proximaExpansao(e)) for (const m of marcos) { const i = this.img(m.x * B + 8, m.y * B + 14, 'placa').setDepth(m.y * B + 14); this.placas.push({ q: m.q, i }); }
    const porta = this.enfeites.get(-1) ?? this.img(61 * B, M.TAM * B, 'porteira').setDepth(M.TAM * B); this.enfeites.set(-1, porta);
    this.solidos = e.predios.map((p) => ({ x: p.x * B, y: p.y * B + 4, w: p.w * B, h: (p.h - (p.tipo === 'horta' || p.tipo === 'milharal' ? 4 : 1)) * B - 4 })).filter((r) => r.h > 0).concat(e.enfeites.map((o) => ({ x: o.x * B + 2, y: o.y * B + 6, w: o.w * B - 4, h: 9 })));
    this.enfeitar(); this.predios(); this.atualizar(); this.obra(); this.modo();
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
      const s = e.prod[p.id], chave = [p.x, p.y, p.nivel, p.w, e.casa, s?.cultura, s?.solta, s?.tela, s?.extras, p.tipo === 'criacao' ? e.galos + e.lotes.map((l) => l.id + R.faseDe(l) + l.femeas).join() : ''].join('|'), v = this.vistas.get(p.id);
      if (v?.chave === chave) continue; if (v) this.apaga(v); this.vistas.set(p.id, this.montar(p, chave));
    }
  }
  private apaga(v: Vista) { [...v.objs, ...v.plantas, ...v.bichos.map((b) => b.s), v.balao, v.icone].forEach((o) => o.destroy()); }
  private montar(p: M.Predio, chave: string): Vista {
    const e = jogo.e, x = p.x * B, y = p.y * B, fim = y + p.h * B, objs: Img[] = [], plantas: Img[] = [], bichos: Bicho[] = [], poe = (f: string, px: number, py: number, d = py) => { const i = this.img(px, py, f).setDepth(d); objs.push(i); return i; };
    const cerca = (x0: number, y0: number, w: number, h: number) => { for (let i = 0; i < w; i++) { poe('tela', x0 + i * B + 8, y0 + 14, y0 + 10); poe('tela', x0 + i * B + 8, y0 + h * B, y0 + h * B); } for (let j = 0; j < h; j++) for (const k of [2, w * B - 2]) poe('tela-lado', x0 + k, y0 + j * B + 16, y0 + j * B + 12); for (const [a, b] of [[3, 15], [w * B - 3, 15], [3, h * B], [w * B - 3, h * B]]) poe('mourao', x0 + a, y0 + b, y0 + b + 1); };
    const bicho = (f: string, area: M.Ret, v = 10) => { const s = this.add.sprite(area.x + Math.random() * area.w, area.y + Math.random() * area.h, 'a', f).setOrigin(0.5, 1); bichos.push({ s, area, vx: 0, vy: 0, troca: Math.random() * 2, v }); };
    switch (p.tipo) {
      case 'casa': poe('casa-' + e.casa, x + 32, fim - 6); break;
      case 'granja': {
        const s = e.prod[p.id], g2 = p.w === 10; poe(g2 ? 'coop-2' : 'coop-1', x + 32, fim - (g2 ? 14 : 18)); if (g2) { poe('ninhos', x + 122, y + 26); if (s.tela) cerca(x + 64, y, 6, 4); } else if (s.tela) for (let i = 0; i < 4; i++) poe('tela', x + i * B + 8, fim + 1);
        const n = Math.min(g2 ? 9 : 5, 4 + Math.floor(p.nivel / 2) + (s.extras ?? 0)), area = s.solta ? { x: x - 30, y: fim - 8, w: p.w * B + 60, h: 44 } : g2 ? { x: x + 74, y: y + 32, w: 78, h: 28 } : { x: x + 6, y: fim - 12, w: 52, h: 10 };
        for (let i = 0; i < n; i++) bicho(i % 3 === 1 ? 'galinha-marrom' : i % 3 === 2 ? 'galinha-branca-b' : 'galinha-branca', area); bicho('galo', area, 8); break;
      }
      case 'horta': case 'milharal': for (let j = 0; j < p.h; j++) for (let i = 0; i < p.w; i++) plantas.push(this.img(x + i * B + 8, y + j * B + 14, 'milho-0').setDepth(y + j * B + 14)); break;
      case 'criacao': {
        cerca(x, y, p.w, p.h); if (p.w === 10) poe('abrigo', x + 122, y + 42); poe('ninhos', x + 32, y + 28); const area = { x: x + 10, y: y + 36, w: p.w * B - 20, h: 24 };
        for (let i = 0; i < Math.min(3, e.galos); i++) bicho('galo', area, 8);
        for (const l of e.lotes) { const f = R.faseDe(l); if (f === 'choco') { poe('galinha-chocando', x + 16 + (l.id % 2) * 24, y + 40); continue; } const n = Math.min(6, l.machos + l.femeas); for (let i = 0; i < n; i++) bicho(f === 'pintinho' ? 'pintinho' : f === 'jovem' ? 'galinha-cisca' : 'galinha-branca', area, f === 'pintinho' ? 16 : 10); } break;
      }
      case 'garagem': poe('garagem', x + 32, fim - 10); break;
      default: poe(p.tipo, x + 32, fim - 4);
    }
    const bx = x + (p.w === 10 && p.tipo === 'granja' ? 32 : (p.w * B) / 2), by = y + (['horta', 'milharal', 'criacao'].includes(p.tipo) ? 20 : p.tipo === 'granja' && p.w === 4 ? 12 : 4);
    const balao = this.img(bx, by, 'balao').setDepth(99000).setVisible(false), icone = this.img(bx, by - 6, 'i-ovo').setDepth(99001).setVisible(false);
    return { chave, objs, plantas, planta: '', bichos, balao, icone, tipoBalao: '' };
  }
  /** o que muda sem redesenhar: plantas, baloes, cor de isolado */
  private atualizar() {
    const e = jogo.e, lig = R.ligadosDe(e); this.predios();
    for (const p of e.predios) {
      const v = this.vistas.get(p.id)!, s = e.prod[p.id], ok = lig.has(p.id) || p.tipo === 'casa', cor = ok ? 0xffffff : 0x8a8a8a; [...v.objs, ...v.plantas, ...v.bichos.map((b) => b.s)].forEach((o) => { if (o.tintTopLeft !== cor) o.setTint(cor); });
      if (v.plantas.length) { const r = R.ritmo(e, p).porHora, parte = R.funcionarioDe(e, p) ? ((e.tempo / 600e3) % 1) : Math.min(1, s.guardado / Math.max(1, r)), k = p.tipo === 'milharal' ? 'milho' : s.cultura!, ch = k + Math.floor(parte * 6); if (v.planta !== ch) { v.planta = ch; v.plantas.forEach((i, n) => i.setFrame(`${k}-${Math.max(0, Math.min(2, Math.floor(parte * 3 + ((n * 7) % 5) / 6)))}`)); } }
      const item = s ? R.itemDe(e, p) : null, hora = s ? R.rendaBase(p.tipo, p.nivel) / ITENS[item!].xp : 0; let b = '';
      if (!ok) b = 'i-cortado'; else if (s?.praga) b = 'lagarta'; else if (p.tipo === 'criacao' && e.lotes.some((l) => l.pedir)) b = 'i-alerta'; else if (s && s.guardado >= Math.max(1, Math.min(hora * 0.12, 40))) b = ITENS[item!].icone; else if (s && PREDIOS[p.tipo].insumo && e.insumos[PREDIOS[p.tipo].insumo!] <= 0 && !(p.tipo === 'granja' && e.usarMilho)) b = 'i-alerta';
      if (b !== v.tipoBalao) { v.tipoBalao = b; v.balao.setVisible(!!b); v.icone.setVisible(!!b); if (b) v.icone.setFrame(b); }
    }
    const g = R.predio(e, 'garagem'); if (g && !this.viajando) this.caminhonete.setVisible(!e.viagem).setFrame('caminhonete-lado-0').setPosition(g.x * B + 30, (g.y + g.h) * B - 1).setDepth((g.y + g.h) * B);
    if (g) this.anselmo.s.setVisible(!e.viagem && !this.viajando).setPosition(g.x * B + 58, (g.y + g.h) * B + 1).setDepth((g.y + g.h) * B + 2);
    const c = R.predio(e, 'casa')!; this.jussara.area = { x: c.x * B - 4, y: (c.y + 4) * B + 6, w: 60, h: 14 };
    for (const f of e.equipe) { const p = e.predios.find((x) => x.id === f.predio); if (!p) continue; const b = this.equipe.get(f.id) ?? this.boneco('eq' + f.id, f.visual, p.x, p.y + p.h); b.area = { x: p.x * B + 6, y: (p.y + p.h) * B - 8, w: p.w * B - 12, h: 16 }; if (!this.equipe.has(f.id)) this.equipe.set(f.id, b); }
    for (const [id, b] of this.equipe) if (!e.equipe.some((f) => f.id === id)) { b.s.destroy(); this.equipe.delete(id); }
    if (e.cachorro && !this.cachorro) { const gr = R.predio(e, 'granja') ?? c; this.cachorro = { s: this.add.sprite(gr.x * B, (gr.y + 5) * B, 'a', 'cachorro-0').setOrigin(0.5, 1), area: { x: gr.x * B - 10, y: (gr.y + 4) * B + 4, w: 90, h: 24 }, vx: 0, vy: 0, troca: 0, v: 26 }; }
    const h = R.predio(e, 'horta'), praga = h && e.prod[h.id].praga; if (praga && !this.lagartas.length) for (let i = 0; i < 5; i++) this.lagartas.push(this.img((h.x + 0.7 + Math.random() * (h.w - 1.4)) * B, (h.y + 0.8 + Math.random() * (h.h - 1)) * B, 'lagarta').setDepth(98000)); if (!praga && this.lagartas.length) { this.lagartas.forEach((l) => l.destroy()); this.lagartas = []; }
  }

  // ---------- gente ----------
  private textura(chave: string, a: Aparencia) { if (this.textures.exists(chave)) this.textures.remove(chave); this.textures.addSpriteSheet(chave, folha(a) as unknown as HTMLImageElement, { frameWidth: QW, frameHeight: QH }); }
  private boneco(chave: string, a: Aparencia, x: number, y: number): Boneco { this.textura(chave, a); return { s: this.add.sprite(x * B, y * B, chave, 0).setOrigin(0.5, 1), chave, vx: 0, vy: 0, troca: 1 }; }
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
    const pulo = Math.sin(t / 260) * 1.5; for (const v2 of this.vistas.values()) if (v2.tipoBalao) { v2.balao.setDisplayOrigin(12, 26 + (e.opcoes.calmo ? 0 : pulo)); v2.icone.setDisplayOrigin(v2.icone.width / 2, v2.icone.height / 2 + 10 + (e.opcoes.calmo ? 0 : pulo)); }
    if (this.teiu) this.andaTeiu(dt); if ((this.relogio += dt) > 0.12) { this.relogio = 0; this.acharPerto(); }
    if (jogo.modo === 'fazendeiro') { const c = this.cameras.main, a = 1 - Math.exp(-dt * 7), al = c.getScroll(s.x, s.y - 12); c.scrollX += (al.x - c.scrollX) * a; c.scrollY += (al.y - c.scrollY) * a; }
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
      else this.perto = { icone: PREDIOS[p.tipo].icone, rotulo: p.tipo === 'casa' ? 'Entrar' : nome, faz: ver };
    }
    if (ju < 20 && (!melhor || dist > 6)) this.perto = { icone: 'i-conversa', rotulo: 'Conversar', faz: () => jogo.emit('fala', 'dica', '') };
    else if (!this.perto && moita && moita.k < 26) this.perto = { icone: 'i-construir', rotulo: 'Limpar', faz: () => jogo.limpar(moita.o.id) };
    else if (!this.perto) { const pl = this.placas.find((p) => Math.hypot(p.i.x - s.x, p.i.y - s.y) < 44); if (pl) this.perto = { icone: 'i-terreno', rotulo: 'Comprar', faz: () => jogo.emit('quadra', pl.q) }; }
  }
  private cataUma(em?: Img) { const l = em ?? this.lagartas[0]; if (!l) return; this.lagartas = this.lagartas.filter((x) => x !== l); l.destroy(); tocar('limpar'); if (!this.lagartas.length) { jogo.diz(R.tirarLagartas(jogo.e, false), 'coletar'); } }

  // ---------- camera e toques ----------
  private zooms() { const h = this.scale.height, a = Math.max(1, Math.round(h / 440)), b = Math.max(a + 1, Math.round(h / 280)), c = Math.max(b + 1, Math.round(h / 180)); return [a, b, c]; }
  private modo() {
    const z = this.zooms(), c = this.cameras.main, b = this.limites(), g = jogo.modo === 'gestor', meio = c.midPoint, px = meio.x, py = meio.y; c.setZoom(g ? z[this.zoomGestor] : z[2]); this.jogador?.s.setVisible(true);
    c.setBounds(b.x * B, b.y * B, b.w * B, b.h * B); if (g) c.centerOn(px, py);
  }
  private mudaZoom(d: number) { const n = Math.max(0, Math.min(2, this.zoomGestor + d)); if (n === this.zoomGestor) return; this.zoomGestor = n; this.modo(); }
  private noMundo(p: Phaser.Input.Pointer) { return this.cameras.main.getWorldPoint(p.x, p.y); }
  private predioEm(x: number, y: number) { const l = jogo.e.predios.filter((p) => x >= p.x * B && x < (p.x + p.w) * B && y >= p.y * B - 10 && y < (p.y + p.h) * B); return l.sort((a, b) => b.y - a.y)[0] ?? null; }
  private pronto(p: M.Predio) { return (jogo.e.prod[p.id]?.guardado ?? 0) >= 1; }
  private desce(p: Phaser.Input.Pointer) {
    if (jogo.parado) return; const w = this.noMundo(p), c = this.cameras.main, o = jogo.obra; if (this.input.pointer1.isDown && this.input.pointer2.isDown) { this.toque = null; this.previa = []; this.obra(); return; }
    this.toque = { x: p.x, y: p.y, t: this.time.now, cx: c.scrollX, cy: c.scrollY, mexeu: false, tipo: 'livre' };
    if (o) { const bx = Math.floor(w.x / B), by = Math.floor(w.y / B); if (o.ferramenta === 'caminho' || o.ferramenta === 'apagar') { this.toque.tipo = 'caminho'; this.toque.bloco = { x: bx, y: by }; } else { const r = jogo.retObra(); if (r && bx >= r.x - 1 && by >= r.y - 1 && bx <= r.x + r.w && by <= r.y + r.h && 'x' in o) { this.toque.tipo = 'obra'; this.toque.off = { x: bx - o.x, y: by - o.y }; } } }
    else if (jogo.modo === 'gestor') { const a = this.predioEm(w.x, w.y); if (a && this.pronto(a) && !jogo.e.prod[a.id].praga) this.toque.tipo = 'varrer'; }
  }
  private move(p: Phaser.Input.Pointer) {
    const { pointer1: a, pointer2: b } = this.input; if (a.isDown && b.isDown) { const d = Phaser.Math.Distance.Between(a.x, a.y, b.x, b.y); if (!this.pinca) this.pinca = d; else if (jogo.modo === 'gestor' && (d > this.pinca * 1.35 || d < this.pinca / 1.35)) { this.mudaZoom(d > this.pinca ? 1 : -1); this.pinca = d; } return; }
    const q = this.toque; if (!q || !p.isDown) return; const c = this.cameras.main, dx = p.x - q.x, dy = p.y - q.y; if (Math.hypot(dx, dy) > 9 * (window.devicePixelRatio || 1)) q.mexeu = true; const w = this.noMundo(p), bx = Math.floor(w.x / B), by = Math.floor(w.y / B), o = jogo.obra;
    if (q.tipo === 'caminho' && o) { this.previa = o.ferramenta === 'apagar' && !q.mexeu ? [] : M.reta(q.bloco!.x, q.bloco!.y, bx, by); this.obra(); }
    else if (q.tipo === 'obra' && o && 'x' in o) { const nx = Phaser.Math.Clamp(bx - q.off!.x, 0, M.TAM - 1), ny = Phaser.Math.Clamp(by - q.off!.y, 0, M.TAM - 1); if (nx !== o.x || ny !== o.y) { o.x = nx; o.y = ny; this.obra(); jogo.emit('mudou'); } }
    else if (q.tipo === 'varrer') { if (q.mexeu) { const k = this.predioEm(w.x, w.y); if (k && this.pronto(k)) jogo.coletar(k); } }
    else if (jogo.modo === 'gestor' && q.mexeu) c.setScroll(q.cx - dx / c.zoom, q.cy - dy / c.zoom);
  }
  private sobe(p: Phaser.Input.Pointer) {
    if (!this.input.pointer1.isDown || !this.input.pointer2.isDown) this.pinca = 0; const q = this.toque; this.toque = null; if (!q || jogo.parado) return; const w = this.noMundo(p), bx = Math.floor(w.x / B), by = Math.floor(w.y / B), o = jogo.obra, dentro = this.predioEm(w.x, w.y), segurou = this.time.now - q.t > 450;
    if (o) {
      const enf = () => jogo.e.enfeites.filter((x) => Math.abs((x.x + x.w / 2) * B - w.x) < Math.max(10, x.w * 8) && w.y < (x.y + x.h) * B + 4 && w.y > (x.y + x.h) * B - (x.tipo.startsWith('arv') || x.w > 1 ? 40 : 18)).sort((a, b) => b.y - a.y)[0];
      if (q.tipo === 'caminho') { const r = this.previa; this.previa = []; if (o.ferramenta === 'apagar' && !q.mexeu) { const x = enf(); if (x) jogo.limpar(x.id); else jogo.mexerCaminhos(M.reta(bx, by, bx, by), false); } else jogo.mexerCaminhos(r.length ? r : M.reta(bx, by, bx, by), o.ferramenta === 'caminho'); this.obra(); }
      else if (!q.mexeu) {
        if (o.ferramenta === 'quadra') { const k = M.quadraDe(bx, by); if (jogo.e.quadras.includes(k)) jogo.mexerCaminhos(M.ruasDaQuadra(k, o.partes), true); else jogo.emit('aviso', 'Essa quadra ainda não é sua.', 'ruim'); }
        else if (o.ferramenta === 'escolher') { const x = dentro ?? enf(); if (x) { jogo.obra = { ferramenta: 'mover', id: x.id, x: x.x, y: x.y }; tocar('toque'); jogo.emit('obra'); } }
        else if ('x' in o) { const r = jogo.retObra()!; o.x = Phaser.Math.Clamp(bx - Math.floor(r.w / 2), 0, M.TAM - 1); o.y = Phaser.Math.Clamp(by - Math.floor(r.h / 2), 0, M.TAM - 1); this.obra(); jogo.emit('mudou'); }
      }
      return;
    }
    if (q.mexeu) return;
    if (this.teiu && !this.teiu.foge && Math.hypot(this.teiu.s.x - w.x, this.teiu.s.y - 4 - w.y) < 20) { this.espanta(); return; }
    const l = this.lagartas.find((i) => Math.hypot(i.x - w.x, i.y - 3 - w.y) < 14); if (l) { this.cataUma(l); return; }
    if (segurou && dentro && jogo.modo === 'gestor') { jogo.vibrar(20); jogo.entrarObra({ ferramenta: 'mover', id: dentro.id, x: dentro.x, y: dentro.y }); return; }
    if (dentro) { if (jogo.modo === 'gestor' && this.pronto(dentro) && !jogo.e.prod[dentro.id].praga) jogo.coletar(dentro); else jogo.emit('selecionar', dentro); return; }
    if (Math.hypot(this.jussara.s.x - w.x, this.jussara.s.y - 14 - w.y) < 16) { jogo.emit('fala', 'dica', ''); return; }
    if (jogo.modo === 'gestor' && !M.meu(jogo.e, bx, by)) { const k = M.quadraDe(bx, by); if (M.vizinhasAVenda(jogo.e).includes(k)) jogo.emit('quadra', k); }
    else { const pl = this.placas.find((i) => Math.hypot(i.i.x - w.x, i.i.y - 10 - w.y) < 16); if (pl) jogo.emit('quadra', pl.q); }
  }
  /** centro da tela em blocos, para comecar uma obra onde o jogador esta olhando */
  centro() { const m = this.cameras.main.midPoint; return { x: Math.floor(m.x / B), y: Math.floor(m.y / B) }; }
  mostrar(x: number, y: number) { this.cameras.main.centerOn(x * B, y * B); }

  private obra() {
    const o = jogo.obra, g = this.grade, f = this.fantasma; g.clear(); f.clear(); this.fantasmaImg.setVisible(false); if (!o) return;
    for (const q of jogo.e.quadras) { const r = M.comRuas(q); g.lineStyle(1, 0xffffff, 0.16); for (let i = 0; i <= r.w; i++) { g.lineBetween((r.x + i) * B, r.y * B, (r.x + i) * B, (r.y + r.h) * B); g.lineBetween(r.x * B, (r.y + i) * B, (r.x + r.w) * B, (r.y + i) * B); } const d = M.dentroQuadra(q); g.lineStyle(2, 0xfff6e0, 0.8); g.strokeRect(d.x * B, d.y * B, d.w * B, d.h * B); g.lineStyle(1, 0xfff6e0, 0.45); g.strokeRect((d.x + 10) * B, d.y * B, 2 * B, d.h * B); g.strokeRect(d.x * B, (d.y + 10) * B, d.w * B, 2 * B); }
    if (this.previa.length) { const apaga = o.ferramenta === 'apagar'; for (const b of this.previa) { const x = b % M.TAM, y = Math.floor(b / M.TAM), ok = apaga ? jogo.e.caminhos.has(b) : jogo.e.caminhos.has(b) || M.livreParaCaminho(jogo.e, x, y); f.fillStyle(apaga ? 0xd8453a : ok ? 0xf6c445 : 0xd8453a, ok ? 0.65 : 0.35); f.fillRect(x * B, y * B, B, B); } }
    const r = jogo.retObra(); if (!r) return; const ruim = M.porqueNaoCabe(jogo.e, r, r.id), cor = ruim ? 0xd8453a : 0x58c84a; f.fillStyle(cor, 0.35); f.fillRect(r.x * B, r.y * B, r.w * B, r.h * B); f.lineStyle(2, cor, 1); f.strokeRect(r.x * B, r.y * B, r.w * B, r.h * B); if (ruim) { f.lineBetween(r.x * B, r.y * B, (r.x + r.w) * B, (r.y + r.h) * B); f.lineBetween((r.x + r.w) * B, r.y * B, r.x * B, (r.y + r.h) * B); }
    const tipo = o.ferramenta === 'construir' ? o.tipo : o.ferramenta === 'mover' ? jogo.e.predios.find((p) => p.id === o.id)?.tipo : undefined;
    if (tipo && PREDIOS[tipo].renda && r.w === 4) { f.lineStyle(1, 0xfff6e0, 0.9); for (let i = 0; i < 10 * B; i += 8) { f.lineBetween(r.x * B + i, r.y * B, r.x * B + i + 4, r.y * B); f.lineBetween(r.x * B + i, (r.y + 4) * B, r.x * B + i + 4, (r.y + 4) * B); } for (let i = 0; i < 4 * B; i += 8) f.lineBetween((r.x + 10) * B, r.y * B + i, (r.x + 10) * B, r.y * B + i + 4); }
    const nome = o.ferramenta === 'enfeitar' ? o.tipo : o.ferramenta === 'mover' && !tipo ? jogo.e.enfeites.find((x) => x.id === o.id)?.tipo : tipo === 'casa' ? 'casa-' + jogo.e.casa : tipo && PREDIOS[tipo].icone; if (nome) this.fantasmaImg.setFrame(nome).setVisible(true).setPosition((r.x + Math.min(r.w, 4) / 2) * B, (r.y + r.h) * B - 4);
  }

  // ---------- efeitos ----------
  private voar(texto: string, x: number, y: number, icone?: string) {
    const f = icone && (icone in ITENS ? ITENS[icone as keyof typeof ITENS].icone : icone), z = this.cameras.main.zoom, t = this.add.text(x + (f ? 10 : 0), y - 4, texto, { fontFamily: '"Baloo 2", sans-serif', fontSize: `${Math.round(13 * z)}px`, color: '#fff6e0', stroke: '#261814', strokeThickness: 4 * z, fontStyle: 'bold' }).setScale(1 / z).setOrigin(0, 0.5).setDepth(99999), l: Phaser.GameObjects.GameObject[] = [t]; if (f) l.push(this.add.image(x, y - 4, 'a', f).setDepth(99999));
    this.tweens.add({ targets: l, y: y - 30, alpha: { from: 1, to: 0, delay: 500, duration: 500 }, duration: 1000, ease: 'Quad.easeOut', onComplete: () => l.forEach((o) => o.destroy()) });
    if (!jogo.e.opcoes.calmo && f) for (let i = 0; i < 5; i++) { const p = this.add.image(x + (Math.random() - 0.5) * 24, y + 10, 'a', f).setDepth(99998).setScale(0.6); this.tweens.add({ targets: p, x: p.x + (Math.random() - 0.5) * 40, y: p.y - 20 - Math.random() * 14, duration: 260, ease: 'Quad.easeOut', yoyo: true, onComplete: () => p.destroy() }); }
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
    const g = R.predio(jogo.e, 'granja'); if (!g) { jogo.teiuSolto = false; return; } const r = M.comRuas(M.quadraDe(g.x + 2, g.y + 2)), esquerda = Math.random() < 0.5, s = this.add.sprite((esquerda ? r.x - 3 : r.x + r.w + 3) * B, (r.y + r.h - 4) * B, 'a', 'teiu-0').setOrigin(0.5, 1).play('teiu'); this.teiu = { s, foge: false, pronto: false, cao: false }; tocar('teiu');
    jogo.emit('aviso', jogo.e.teius ? 'Um teiú está indo para a granja! Toque nele para espantar.' : '"Aquilo é um teiú. Ele acha que o galinheiro é restaurante." Toque nele!', 'ruim');
  }
  private andaTeiu(dt: number) {
    const t = this.teiu!, g = R.predio(jogo.e, 'granja'), s = t.s, ax = t.foge || !g ? s.x + (s.flipX ? -99 : 99) : g.x * B + 30, ay = t.foge || !g ? s.y + 20 : (g.y + g.h) * B + 4, dx = ax - s.x, dy = ay - s.y, d = Math.hypot(dx, dy), v = t.foge ? 110 : 20; s.setDepth(s.y);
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
