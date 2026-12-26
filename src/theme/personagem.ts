import { CABELOS, CORES, PELES } from '../data/catalogo';
import type { Aparencia } from '../core/estado';
/**
 * Boneco em camadas. As camadas vem prontas de arte/gente.png (tools/arte/gente.py) e aqui so recebem as cores.
 * Folha: 3 direcoes (baixo, cima, lado) x 3 quadros (parado, passo, passo).
 */
export const QW = 25, QH = 44;
const CAMADAS = ['pele', 'cilios', 'baixo0', 'baixo1', 'baixo2', 'calcado0', 'calcado1', 'calcado2', 'cima0', 'cima1', 'cima2', 'cabelo0', 'cabelo1', 'cabelo2', 'cabelo3', 'cabeca0', 'cabeca1', 'cabeca2'];
const CONTORNO = 1, FIXO = 8, L = QW * 9, ABA = 7;
let camadas: Uint8ClampedArray | null = null;
export async function carregarGente() {
  const i = new Image(); i.src = 'arte/gente.png'; await i.decode();
  const t = document.createElement('canvas'); t.width = i.width; t.height = i.height; const d = t.getContext('2d', { willReadFrequently: true })!; d.drawImage(i, 0, 0); camadas = d.getImageData(0, 0, t.width, t.height).data;
}
const rgb = (c: string) => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };

export function folha(a: Aparencia): HTMLCanvasElement {
  const t = document.createElement('canvas'); t.width = QW * 3; t.height = QH * 3; if (!camadas) return t;
  const d = t.getContext('2d')!, im = d.createImageData(t.width, t.height), o = im.data, chapeu = a.cabeca >= 0;
  const cores = [[], [36, 22, 18], rgb(PELES[a.pele]), rgb(CABELOS[a.corCabelo]), rgb(CORES[a.corCima]), rgb(CORES[a.corBaixo]), rgb(CORES[a.corCalcado]), rgb(CORES[a.corCabeca]), [255, 247, 230]];
  const ordem = ['pele', a.corpo === 'f' ? 'cilios' : '', a.baixo === 1 ? '' : 'baixo' + a.baixo, 'calcado' + a.calcado, 'cima' + a.cima, a.baixo === 1 ? 'baixo1' : '', 'cabelo' + a.cabelo, chapeu ? 'cabeca' + a.cabeca : ''];
  for (const nome of ordem) {
    const n = CAMADAS.indexOf(nome); if (n < 0) continue;
    for (let y = chapeu && nome.startsWith('cabelo') ? ABA : 0; y < QH; y++) for (let x = 0; x < L; x++) {   // com chapeu, o alto do cabelo fica escondido
      const s = ((n * QH + y) * L + x) * 4; if (!camadas[s + 3]) continue;
      const m = Math.round(camadas[s] / 20), v = camadas[s + 1] / 128, c = cores[m], q = Math.floor(x / QW), k = ((Math.floor(q / 3) * QH + y) * t.width + (q % 3) * QW + (x % QW)) * 4;
      for (let i = 0; i < 3; i++) o[k + i] = m === CONTORNO ? c[i] : m === FIXO ? (c[i] * camadas[s + 1]) / 255 : v <= 1 ? c[i] * v : c[i] * (1 + (v - 1) * 0.75) + (v - 1) * 14;
      o[k + 3] = 255;
    }
  }
  d.putImageData(im, 0, 0); return t;
}
export function retrato(a: Aparencia, dir = 0): string { const f = folha(a), t = document.createElement('canvas'); t.width = QW; t.height = QH; t.getContext('2d')!.drawImage(f, 0, dir * QH, QW, QH, 0, 0, QW, QH); return t.toDataURL(); }
export const JUSSARA: Aparencia = { corpo: 'f', pele: 2, cabelo: 2, corCabelo: 0, cima: 1, corCima: 2, baixo: 0, corBaixo: 5, calcado: 0, corCalcado: 4, cabeca: 2, corCabeca: 3 };
export const ANSELMO: Aparencia = { corpo: 'm', pele: 2, cabelo: 0, corCabelo: 4, cima: 0, corCima: 1, baixo: 0, corBaixo: 4, calcado: 0, corCalcado: 4, cabeca: 0, corCabeca: 3 };
