"""Recorta das imagens aprovadas as pecas usadas no mapa e reduz para o tamanho real do jogo.
Uso: python3 tools/arte/recortar.py <pasta das imagens> <pasta de saida>"""
import sys, os
from collections import deque
import numpy as np
from PIL import Image

ORI, SAI = sys.argv[1:3]
I5, I6, I7 = ('2026-12-26-estilo-jogo/' + n + '.png' for n in ('05-jogo-inicio', '06-criacao-galinhas', '07-evolucao-construcoes'))
# nome: (imagem, caixa, largura final)
PECAS = {
    'casa-1': (I5, (12, 56, 290, 247), 62), 'coop-1': (I5, (304, 132, 442, 264), 40),
    'bananeira': (I5, (532, 26, 770, 258), 46), 'ipe': (I5, (778, 0, 1054, 248), 54),
    'galinha-branca': (I5, (446, 180, 508, 240), 14), 'galinha-branca-b': (I5, (446, 262, 502, 322), 13),
    'balao-ovo': (I5, (437, 96, 511, 172), 16), 'balao-coracao': (I5, (115, 258, 188, 328), 16), 'balao-moeda': (I5, (676, 275, 750, 345), 16),
    'pedra': (I5, (391, 517, 438, 550), 11), 'alface': (I5, (397, 398, 455, 450), 13),
    'casa-2': (I6, (247, 54, 571, 282), 62), 'coop-2': (I6, (606, 122, 934, 327), 62),
    'galo': (I6, (580, 402, 708, 538), 22), 'galinha-marrom': (I6, (714, 503, 786, 580), 14),
    'galinha-chocando': (I6, (819, 450, 924, 540), 20), 'pintinho': (I6, (822, 604, 864, 652), 8),
    'galinha-cisca': (I6, (1102, 563, 1184, 640), 15), 'mangueira': (I6, (990, 280, 1278, 542), 54),
    'ninhos': (I6, (167, 402, 440, 512), 50),
}
# modo de recorte: 'contorno' para no contorno escuro; 'linha' tambem preenche cada linha
MODO = {'galo': 'contorno', 'galinha-marrom': 'contorno', 'galinha-cisca': 'contorno', 'pintinho': 'contorno', 'mangueira': 'uniao'}
VERDE5 = np.array([100, 205, 40])

def recorta(im, caixa, modo=None):
    if modo == 'uniao':
        p, s = recorta(im, caixa, 'linha'), recorta(im, caixa)
        p[..., 3] = np.maximum(p[..., 3], s[..., 3]); p[:, :14, 3] = np.where(np.arange(p.shape[0])[:, None] < 70, 0, p[:, :14, 3]); return p
    a = np.asarray(im.crop(caixa)).astype(int)
    h, w, _ = a.shape
    lum = a @ [.3, .59, .11]
    if im.info.get('chapado'):
        r, g, b = a[..., 0], a[..., 1], a[..., 2]
        livre = (np.abs(a - VERDE5).sum(2) < 90) | ((g > r + 45) & (g > b + 45) & (lum < 125)) | ((np.abs(a - [218, 98, 76]).sum(2) < 60))
    elif modo:
        livre = lum > 52
    else:
        r, g, b = a[..., 0], a[..., 1], a[..., 2]
        parede = lum <= 58
        p = np.pad(parede, 2)  # engrossa o contorno para fechar frestas
        parede = np.any([p[2 + dy:2 + dy + h, 2 + dx:2 + dx + w] for dy in (-1, 0, 1) for dx in (-1, 0, 1)], 0)
        livre = ~parede & (g > r) & (g > b + 12)
    fora = np.zeros((h, w), bool); q = deque()
    for x in range(w): q += [(0, x), (h - 1, x)]
    for y in range(h): q += [(y, 0), (y, w - 1)]
    while q:
        y, x = q.popleft()
        if 0 <= y < h and 0 <= x < w and not fora[y, x] and livre[y, x]:
            fora[y, x] = True; q += [(y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)]
    m = ~fora
    # guarda so o maior pedaco ligado
    rot = np.zeros((h, w), int); melhor = (0, 0); k = 0
    for sy, sx in zip(*np.nonzero(m)):
        if rot[sy, sx]: continue
        k += 1; n = 0; q = deque([(sy, sx)]); rot[sy, sx] = k
        while q:
            y, x = q.popleft(); n += 1
            for yy, xx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                if 0 <= yy < h and 0 <= xx < w and m[yy, xx] and not rot[yy, xx]: rot[yy, xx] = k; q.append((yy, xx))
        melhor = max(melhor, (n, k))
    m = rot == melhor[1]
    if modo == 'linha':
        for y in range(h):
            xs = np.nonzero(m[y])[0]
            if len(xs): m[y, xs[0]:xs[-1] + 1] = True
    return np.dstack([a, m * 255]).astype(np.uint8)

def reduz(rgba, larg):
    ys, xs = np.nonzero(rgba[..., 3]); rgba = rgba[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    alt = max(1, round(larg * rgba.shape[0] / rgba.shape[1]))
    im = Image.fromarray(rgba, 'RGBA').resize((larg, alt), Image.BOX)
    a = np.asarray(im).copy(); op = a[..., 3] > 120
    q = Image.fromarray(a[..., :3]).quantize(56, dither=0).convert('RGB')
    a[..., :3] = np.asarray(q); a[..., 3] = op * 255; a[~op] = 0
    # contorno marrom escuro de 1 pixel, por dentro da borda
    p = np.pad(op, 1); borda = op & ~(p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:])
    a[borda, :3] = (a[borda, :3] * .35 + np.array([38, 24, 20]) * .65).astype(np.uint8)
    return Image.fromarray(a, 'RGBA')

if __name__ == '__main__':
    os.makedirs(SAI, exist_ok=True); cache = {}
    for n, (f, cx, l) in PECAS.items():
        if f not in cache:
            cache[f] = Image.open(os.path.join(ORI, f)).convert('RGB'); cache[f].info['chapado'] = f == I5
        im = cache[f]; reduz(recorta(im, cx, MODO.get(n)), l).save(f'{SAI}/{n}.png')
