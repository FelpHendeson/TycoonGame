import { CABELOS, CORES, PELES } from '../data/catalogo';
import type { Aparencia } from '../core/estado';
/**
 * Bonecos prontos de arte/bonecos.png (tools/arte/visual.py). Em cima, a cor original; embaixo, um mapa com o material e o tom de cada pixel,
 * que aqui recebe a cor escolhida. Folha: 3 direcoes (baixo, cima, lado) x 3 quadros (parado, passo, passo).
 */
export const QW = 60, QH = 78;
const L = QW * 9;
let pixels: Uint8ClampedArray | null = null;
export async function carregarGente() {
  const i = new Image(); i.src = 'arte/bonecos.png'; await i.decode();
  const t = document.createElement('canvas'); t.width = i.width; t.height = i.height; const d = t.getContext('2d', { willReadFrequently: true })!; d.drawImage(i, 0, 0); pixels = d.getImageData(0, 0, t.width, t.height).data;
}
const rgb = (c: string) => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };

export function folha(a: Aparencia): HTMLCanvasElement {
  const t = document.createElement('canvas'); t.width = QW * 3; t.height = QH * 3; if (!pixels) return t;
  const d = t.getContext('2d')!, im = d.createImageData(t.width, t.height), o = im.data, original = a === JUSSARA || a === ANSELMO, linha = a === ANSELMO ? 2 : a.corpo === 'f' ? 1 : 0;
  const cores = [[], [], rgb(PELES[a.pele]), rgb(CABELOS[a.corCabelo]), rgb(CORES[a.corCima]), rgb(CORES[a.corBaixo]), rgb(CORES[a.corCalcado]), rgb(CORES[a.corCabeca])];
  for (let y = 0; y < QH; y++) for (let x = 0; x < L; x++) {
    const s = ((linha * QH + y) * L + x) * 4; if (!pixels[s + 3]) continue;
    const u = (((linha + 3) * QH + y) * L + x) * 4, m = original ? 0 : Math.round(pixels[u] / 20), v = pixels[u + 1] / 128, q = Math.floor(x / QW), k = ((Math.floor(q / 3) * QH + y) * t.width + (q % 3) * QW + (x % QW)) * 4;
    for (let i = 0; i < 3; i++) o[k + i] = m ? (v <= 1 ? cores[m][i] * v : cores[m][i] * (1 + (v - 1) * 0.6) + (v - 1) * 22) : pixels[s + i];
    o[k + 3] = pixels[s + 3];
  }
  d.putImageData(im, 0, 0); return t;
}
export function retrato(a: Aparencia, dir = 0): string { const f = folha(a), t = document.createElement('canvas'); t.width = QW; t.height = QH; t.getContext('2d')!.drawImage(f, 0, dir * QH, QW, QH, 0, 0, QW, QH); return t.toDataURL(); }
export const JUSSARA: Aparencia = { corpo: 'f', pele: 2, cabelo: 2, corCabelo: 0, cima: 1, corCima: 2, baixo: 0, corBaixo: 5, calcado: 0, corCalcado: 4, cabeca: 2, corCabeca: 3 };
export const ANSELMO: Aparencia = { corpo: 'm', pele: 2, cabelo: 0, corCabelo: 4, cima: 0, corCima: 1, baixo: 0, corBaixo: 4, calcado: 0, corCalcado: 4, cabeca: 0, corCabeca: 3 };
