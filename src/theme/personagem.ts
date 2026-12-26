import { CABELOS, CORES, PELES } from '../data/catalogo';
import type { Aparencia } from '../core/estado';
/**
 * Bonecos em camadas, de arte/bonecos.png (tools/arte/visual.py), 9 quadros por linha: 3 direcoes (baixo, cima, lado) x 3 quadros (parado, passo, passo).
 * Nas linhas de cabeca so ha um quadro por direcao. Alfa 254 marca pixel de material: vermelho / 20 e o material, verde e o tom, e a cor vem da escolha do jogador.
 */
export const QW = 60, QH = 86;
const L = QW * 9, LINHA = { jussara: 0, anselmo: 1, pernas: 2, cima: 8, peito: 11, cabelo: 12, cabeca: 16 };
let pixels: Uint8ClampedArray | null = null;
export async function carregarGente() {
  const i = new Image(); i.src = 'arte/bonecos.png'; await i.decode();
  const t = document.createElement('canvas'); t.width = i.width; t.height = i.height; const d = t.getContext('2d', { willReadFrequently: true })!; d.drawImage(i, 0, 0); pixels = d.getImageData(0, 0, t.width, t.height).data;
}
const rgb = (c: string) => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };

export function folha(a: Aparencia): HTMLCanvasElement {
  const t = document.createElement('canvas'); t.width = QW * 3; t.height = QH * 3; if (!pixels) return t; const px = pixels;
  const d = t.getContext('2d')!, im = d.createImageData(t.width, t.height), o = im.data;
  const cores = [[], [], rgb(PELES[a.pele]), rgb(CABELOS[a.corCabelo]), rgb(CORES[a.corCima]), rgb(CORES[a.corBaixo]), rgb(CORES[a.corCalcado]), rgb(CORES[a.corCabeca])];
  // sombra no chao
  for (let q = 0; q < 9; q++) for (let y = -4; y <= 3; y++) for (let x = -16; x <= 16; x++) if ((x / 16) ** 2 + (y / 4) ** 2 <= 1) { const k = ((Math.floor(q / 3) * QH + QH - 5 + y) * t.width + (q % 3) * QW + QW / 2 + 1 + x) * 4; o[k] = 24; o[k + 1] = 40; o[k + 2] = 20; o[k + 3] = 88; }
  const camada = (linha: number, porDirecao = false, corta?: number[][]) => {
    for (let q = 0; q < 9; q++) for (let x = 0; x < QW; x++) for (let y = corta ? corta[Math.floor(q / 3)][x] : 0; y < QH; y++) {
      const s = ((linha * QH + y) * L + (porDirecao ? Math.floor(q / 3) : q) * QW + x) * 4; if (px[s + 3] < 128) continue;
      const m = px[s + 3] < 255 ? Math.round(px[s] / 20) : 0, v = px[s + 1] / 128, k = ((Math.floor(q / 3) * QH + y) * t.width + (q % 3) * QW + x) * 4;
      for (let i = 0; i < 3; i++) o[k + i] = m ? (v <= 1 ? cores[m][i] * v : cores[m][i] * (1 + (v - 1) * 0.6) + (v - 1) * 22) : px[s + i]; o[k + 3] = 255;
    }
  };
  if (a === JUSSARA || a === ANSELMO) camada(a === JUSSARA ? LINHA.jussara : LINHA.anselmo);
  else {
    camada(LINHA.pernas + (a.baixo === 2 ? 3 : 0) + a.calcado); camada(LINHA.cima + a.cima); if (a.baixo === 1) camada(LINHA.peito);
    if (a.cabeca < 0) camada(LINHA.cabelo + a.cabelo, true);
    else {   // o cabelo que ficaria por cima do chapeu some
      const linha = LINHA.cabeca + a.cabeca, topo = [0, 1, 2].map((q) => { const c = Array.from({ length: QW }, (_, x) => { for (let y = 0; y < QH; y++) if (px[((linha * QH + y) * L + q * QW + x) * 4 + 3] > 128) return y; return -1; }), de = c.findIndex((v) => v >= 0), ate = QW - 1 - [...c].reverse().findIndex((v) => v >= 0); return c.map((_, x) => c[Math.max(de, Math.min(ate, x))]); });
      camada(LINHA.cabelo + a.cabelo, true, topo); camada(linha, true);
    }
  }
  d.putImageData(im, 0, 0); return t;
}
export function retrato(a: Aparencia, dir = 0): string { const f = folha(a), t = document.createElement('canvas'); t.width = QW; t.height = QH; t.getContext('2d')!.drawImage(f, 0, dir * QH, QW, QH, 0, 0, QW, QH); return t.toDataURL(); }
export const JUSSARA: Aparencia = { corpo: 'f', pele: 2, cabelo: 2, corCabelo: 0, cima: 1, corCima: 2, baixo: 0, corBaixo: 5, calcado: 0, corCalcado: 4, cabeca: 2, corCabeca: 3 };
export const ANSELMO: Aparencia = { corpo: 'm', pele: 2, cabelo: 0, corCabelo: 4, cima: 0, corCima: 1, baixo: 0, corBaixo: 4, calcado: 0, corCalcado: 4, cabeca: 0, corCabeca: 3 };
