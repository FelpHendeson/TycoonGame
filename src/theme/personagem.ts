import { CABELOS, CORES, PELES } from '../data/catalogo';
import type { Aparencia } from '../core/estado';
/** Bonequinho em camadas: corpo, roupa, cabelo e chapeu. 3 direcoes (baixo, cima, lado) x 3 quadros. */
export const QW = 22, QH = 32;
const tom = (c: string, f: number) => { const n = parseInt(c.slice(1), 16), k = (v: number) => Math.max(0, Math.min(255, Math.round(v * f))); return `rgb(${k(n >> 16)},${k((n >> 8) & 255)},${k(n & 255)})`; };
function quadro(d: CanvasRenderingContext2D, ox: number, oy: number, dir: number, q: number, a: Aparencia) {
  const pele = PELES[a.pele], cab = CABELOS[a.corCabelo], cima = CORES[a.corCima], baixo = CORES[a.corBaixo], pe = CORES[a.corCalcado], chap = CORES[a.corCabeca];
  const sobe = q ? 1 : 0, r = (x: number, y: number, w: number, h: number, c: string) => { d.fillStyle = c; d.fillRect(ox + x, oy + y, w, h); };
  const c = (x: number, y: number, w: number, h: number, cor: string) => r(x, y - sobe, w, h, cor);
  const lado = dir === 2, costas = dir === 1, perna = a.baixo === 2 ? pele : baixo;
  // pernas e calcado
  const L = lado ? [[8 + (q === 1 ? -2 : q === 2 ? 2 : 0), 0], [10 + (q === 1 ? 2 : q === 2 ? -2 : 0), 0]] : [[7, q === 1 ? -2 : 0], [12, q === 2 ? -2 : 0]];
  L.forEach(([x, s], i) => {
    const esc = lado && i === 0 ? 0.75 : 1; r(x, 22, 4, 6 + s, tom(perna, esc)); if (a.baixo === 2) r(x, 22, 4, 3, tom(baixo, esc)); else r(x + 3, 22, 1, 6 + s, tom(perna, esc * 0.82));
    const alt = a.calcado === 1 ? 5 : 3; r(x, 30 - alt + s, 4, alt, tom(pe, esc)); if (lado) r(x + 4, 28 + s, 1, 2, tom(pe, esc)); r(x, 29 + s, lado ? 5 : 4, 1, tom(pe, 0.6)); if (a.calcado === 1) r(x, 30 - alt + s, 4, 1, tom(pe, 1.25)); if (a.calcado === 2) r(x + 1, 28 + s, 2, 1, '#8a5a38');
  });
  // tronco
  const fem = a.corpo === 'f' ? 1 : 0, bx = lado ? 8 : 7, bw = lado ? 6 - fem : 9; c(bx, 15, bw, 8, cima); c(bx + bw - 1, 15, 1, 8, tom(cima, 0.8));
  if (a.cima === 0) { for (let y = 16; y < 23; y += 3) c(bx, y, bw, 1, tom(cima, 0.7)); for (let x = bx + 1; x < bx + bw; x += 3) c(x, 15, 1, 8, tom(cima, 1.25)); if (!lado && !costas) c(10, 15, 3, 7, '#f4ecd8'); }
  if (a.cima === 2 && !costas) { c(lado ? 12 : 11, 15, 1, 6, '#5a2a2a'); c(lado ? 11 : 9, 15, lado ? 2 : 5, 1, '#f8f4ea'); }
  if (a.baixo === 1) { if (costas) { c(8, 15, 2, 5, baixo); c(13, 15, 2, 5, baixo); c(7, 20, 9, 3, baixo); } else { c(bx + 1, 17, bw - 2, 6, baixo); c(bx + 1, 15, 1, 2, baixo); c(bx + bw - 2, 15, 1, 2, baixo); c(bx + 3, 18, bw - 6 || 1, 2, tom(baixo, 1.25)); } } else c(bx, 22, bw, 1, '#4a2c1a');
  // bracos
  const manga = a.cima === 1 ? 3 : 5; const braco = (x: number, dy: number, f = 1) => { c(x, 15 + dy, 3, manga, tom(cima, f * 0.92)); c(x, 15 + dy + manga, 3, 8 - manga, tom(pele, f)); };
  if (lado) braco(9 + (q === 1 ? 1 : q === 2 ? -2 : 0), 0, 0.95); else { braco(4 + fem, q === 1 ? -1 : 0); braco(16 - fem, q === 2 ? -1 : 0, 0.9); }
  // cabeca
  c(6, 5, 11, 10, pele); c(7, 14, 9, 1, tom(pele, 0.85)); if (!lado) { c(5, 9, 1, 3, pele); c(17, 9, 1, 3, tom(pele, 0.9)); }
  if (!costas) { const O = '#241612'; if (lado) { c(14, 9, 1, 3, O); c(17, 11, 1, 1, pele); c(13, 12, 1, 1, tom(pele, 0.88)); } else { c(8, 9, 2, 3, O); c(13, 9, 2, 3, O); c(8, 9, 1, 1, '#fff'); c(13, 9, 1, 1, '#fff'); c(10, 13, 3, 1, tom(pele, 0.62)); c(9, 12, 1, 1, tom(pele, 0.72)); c(13, 12, 1, 1, tom(pele, 0.72));  } }
  // cabelo
  const s2 = tom(cab, 1.3), s0 = tom(cab, 0.75);
  if (costas) { c(6, 4, 11, 9, cab); c(7, 5, 4, 1, s2); c(6, 12, 11, 1, s0); } else { c(6, 4, 11, 3, cab); c(7, 4, 5, 1, s2); if (lado) { c(5, 4, 6, 7, cab); c(5, 10, 5, 1, s0); } else { c(5, 5, 2, 5, cab); c(16, 5, 2, 5, cab); c(9, 7, 3, 1, cab); } }
  if (a.cabelo === 1) { if (costas) { c(9, 8, 5, 10, cab); c(9, 17, 5, 1, s0); } else if (lado) { c(2, 6, 4, 9, cab); c(2, 14, 4, 1, s0); } else { c(17, 7, 2, 7, cab); } }
  if (a.cabelo === 2) { if (costas) { c(4, 6, 15, 12, cab); c(5, 8, 3, 1, s2); c(12, 11, 3, 1, s2); } else if (lado) { c(3, 5, 6, 13, cab); c(4, 8, 2, 1, s2); } else { c(3, 6, 3, 11, cab); c(17, 6, 3, 11, cab); c(4, 9, 1, 1, s2); c(18, 12, 1, 1, s2); } }
  if (a.cabelo === 3) c(9, 1, 5, 4, cab);
  // cabeca
  if (a.cabeca === 0) { c(3, 5, 17, 2, chap); c(3, 6, 17, 1, tom(chap, 0.78)); c(7, 1, 9, 4, chap); c(8, 0, 7, 1, tom(chap, 1.15)); c(7, 4, 9, 1, '#a8452a'); }
  if (a.cabeca === 1) { c(6, 2, 11, 4, chap); c(7, 2, 5, 1, tom(chap, 1.25)); if (lado) c(16, 5, 5, 1, tom(chap, 0.7)); else if (!costas) c(6, 6, 11, 1, tom(chap, 0.7)); }
  if (a.cabeca === 2) { c(6, 2, 11, 4, chap); c(5, 4, 1, 4, chap); c(17, 4, 1, 4, chap); for (let x = 7; x < 17; x += 3) c(x, 3 + (x % 2), 1, 1, '#fff6e0'); if (costas) { c(8, 6, 7, 4, chap); c(10, 10, 3, 4, tom(chap, 0.85)); } if (lado) { c(5, 5, 3, 4, chap); c(3, 9, 3, 3, tom(chap, 0.85)); } }
}
/** folha 3 x 3 com contorno escuro */
export function folha(a: Aparencia): HTMLCanvasElement {
  const t = document.createElement('canvas'); t.width = QW * 3; t.height = QH * 3; const d = t.getContext('2d', { willReadFrequently: true })!;
  for (let dir = 0; dir < 3; dir++) for (let q = 0; q < 3; q++) { d.save(); d.beginPath(); d.rect(q * QW + 1, dir * QH + 1, QW - 2, QH - 2); d.clip(); quadro(d, q * QW, dir * QH + 1, dir, q, a); d.restore(); }
  const im = d.getImageData(0, 0, t.width, t.height), p = im.data, o = new Uint8ClampedArray(p), W = t.width, al = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < t.height && p[(y * W + x) * 4 + 3] > 0;
  for (let y = 0; y < t.height; y++) for (let x = 0; x < W; x++) if (!al(x, y) && (al(x - 1, y) || al(x + 1, y) || al(x, y - 1) || al(x, y + 1))) { const i = (y * W + x) * 4; o[i] = 38; o[i + 1] = 24; o[i + 2] = 20; o[i + 3] = 255; }
  im.data.set(o); d.putImageData(im, 0, 0); return t;
}
export function retrato(a: Aparencia, dir = 0): string { const f = folha(a), t = document.createElement('canvas'); t.width = QW; t.height = QH; t.getContext('2d')!.drawImage(f, 0, dir * QH, QW, QH, 0, 0, QW, QH); return t.toDataURL(); }
export const JUSSARA: Aparencia = { corpo: 'f', pele: 2, cabelo: 2, corCabelo: 0, cima: 1, corCima: 2, baixo: 0, corBaixo: 5, calcado: 0, corCalcado: 0, cabeca: 2, corCabeca: 3 };
export const ANSELMO: Aparencia = { corpo: 'm', pele: 2, cabelo: 0, corCabelo: 4, cima: 0, corCima: 1, baixo: 0, corBaixo: 0, calcado: 0, corCalcado: 0, cabeca: 0, corCabeca: 3 };
