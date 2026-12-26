"""Bonecos em camadas, a partir da prancha de personagens aprovada (03-personagens.png).
Cabelos, chapeus e lenco sao recortados da prancha pixel a pixel; corpo e roupa sao desenhados aqui, em letras.
Saida: public/arte/gente.png. Cada linha e uma camada, com 9 quadros (frente, costas, lado x parado, passo A, passo B).
Vermelho = material, verde = tom (128 e a cor cheia). O jogo pinta com as cores escolhidas em src/theme/personagem.ts."""
import os, sys
import numpy as np
from PIL import Image
W, H, TOPO = 25, 44, 4
FONTE = os.environ.get('ARTE', '/mnt/project-files/arte') + '/2026-12-26-teste/03-personagens.png'
AQUI = os.path.dirname(os.path.abspath(__file__)); SAIDA = os.path.join(AQUI, '../../public/arte/gente.png')
CONTORNO, PELE, CABELO, CIMA, BAIXO, PE, CABECA, FIXO = range(1, 9)
LETRA = {'K': (CONTORNO, 128), '1': (PELE, 134), '2': (PELE, 118), '3': (PELE, 94), 'B': (PELE, 108), 'E': (FIXO, 20), 'W': (FIXO, 245), 'G': (FIXO, 90), 'a': (CIMA, 150), 'b': (CIMA, 128), 'c': (CIMA, 98), 'd': (CIMA, 74),
         'p': (BAIXO, 150), 'q': (BAIXO, 126), 'r': (BAIXO, 94), 'm': (PE, 156), 'n': (PE, 126), 'o': (PE, 88)}
vazio = lambda: np.zeros((H, W, 2), 'uint8')

def letras(linhas, y0, espelha=False, x0=0, tela=None):
    t = vazio() if tela is None else tela
    for j, l in enumerate(linhas):
        if espelha: l = l + l[-2::-1]
        for i, c in enumerate(l):
            if c not in '. ' and 0 <= y0 + j < H and 0 <= x0 + i < W: t[y0 + j, x0 + i] = LETRA[c]
    return t
def poe(a, b): m = b[..., 0] > 0; a[m] = b[m]; return a
def move(a, dx, dy): r = vazio(); r[max(0, dy):H + min(0, dy), max(0, dx):W + min(0, dx)] = a[max(0, -dy):H - max(0, dy), max(0, -dx):W - max(0, dx)]; return r

# ---------- recorte da prancha ----------
CAIXAS = [(80, 775, 205, 990), (222, 775, 332, 990), (352, 775, 472, 990), (576, 775, 680, 990), (700, 775, 820, 990), (848, 775, 948, 990), (1048, 775, 1168, 990), (1186, 775, 1308, 990), (1334, 775, 1446, 990)]
def prancha():
    a = np.array(Image.open(FONTE).convert('RGB')).astype(int); r = []
    for x0, y0, x1, y1 in CAIXAS:
        c = a[y0 - 6:y1 + 6, x0 - 8:x1 + 8]; m = abs(c - np.array([254, 230, 199])).sum(2) > 70; ys, xs = np.where(m.any(1))[0], np.where(m.any(0))[0]
        a0, a1, b0, b1 = ys[0], ys[-1] + 1, xs[0], xs[-1] + 1; h, w = round((a1 - a0) / 5.4), round((b1 - b0) / 5.4); py, px = (a1 - a0) / h, (b1 - b0) / w; o = np.zeros((h, w, 4), int)
        for j in range(h):
            for i in range(w):
                f = (slice(int(a0 + j * py + 1.3), int(a0 + (j + 1) * py - .3)), slice(int(b0 + i * px + 1.3), int(b0 + (i + 1) * px - .3)))
                if m[f].mean() > .5: o[j, i, :3] = np.median(c[f].reshape(-1, 3), axis=0); o[j, i, 3] = 1
        r.append(o)
    return r
P = prancha()
luz = lambda c: c[..., 0] * .4 + c[..., 1] * .45 + c[..., 2] * .15
def pega(k, dx, quer, material, base, y1=39):
    """copia os pixels de P[k] em que quer(x, y, rgb, luz) for verdade; escuro demais vira contorno"""
    t = vazio(); s = P[k]; L = luz(s)
    for y in range(min(y1, s.shape[0])):
        for x in range(s.shape[1]):
            if s[y, x, 3] and 0 <= x + dx < W and quer(x, y, s[y, x], L[y, x]):
                v = L[y, x]; t[y + TOPO, x + dx] = (CONTORNO, 128) if v < 30 else (material, int(np.clip(v / base * 128, 50, 215)))
    return t
pele = lambda c: c[0] > 170 and c[0] - c[2] > 60 and c[1] < 195
amarelo = lambda c: c[0] > 125 and c[1] > c[0] * .52 and c[2] < c[1] * .75 and c[0] - c[2] > 70

def limpa(t, material, base=None):
    """tira sobras soltas, tapa furos e fecha o contorno (sem riscar por cima do rosto, que e `base`)"""
    for _ in range(2):
        m = t[..., 0] == material; n = sum(np.roll(m, d, (0, 1)) for d in ((0, 1), (0, -1), (1, 0), (-1, 0))); t[m & (n < 2)] = 0; m = t[..., 0] == material
        n = sum(np.roll(m, d, (0, 1)) for d in ((0, 1), (0, -1), (1, 0), (-1, 0))); furo = (t[..., 0] == 0) & (n >= 3)
        for y, x in zip(*np.where(furo)): t[y, x] = (material, int(np.median([t[y + a, x + b, 1] for a, b in ((0, 1), (0, -1), (1, 0), (-1, 0)) if t[y + a, x + b, 0] == material])))
    m = t[..., 0] == material; v = np.zeros_like(m); v[1:] |= m[:-1]; v[:-1] |= m[1:]; v[:, 1:] |= m[:, :-1]; v[:, :-1] |= m[:, 1:]
    k = t[..., 0] == CONTORNO; t[k & ~v] = 0
    livre = (t[..., 0] == 0) & v
    if base is not None: livre &= base[..., 0] == 0
    t[livre] = (CONTORNO, 128); return t

# ---------- cabeca careca ----------
ROSTO = [letras([
    '.........KKKK', '.......KK1111', '......K111111', '.....K1111111', '.....K1111111', '....K11111111', '....K11111111', '....K11111111', '...K211111111',
    '...K3111EE111', '...K3211EE111', '....K221EE111', '.....K2111111', '.....K2211133', '......KK22222', '........KKKKK'], TOPO + 1, True),
  letras(['.........KKKK', '.......KK1111', '......K111111', '.....K1111111', '.....K1111111', '....K11111111', '....K11111111', '....K11111111', '...K211111111', '...K321111111', '...K322111111', '....K22222222', '.....K2222222', '.....K2222222', '......KK33333', '........KKKKK'], TOPO + 1, True),
  letras(['.........KKKKKK..........', '.......KK111111KK........', '......K1111111111K.......', '.....K111111111111K......', '.....K111111111111K......', '....K11111111111111K.....', '....K11111111111111K.....', '....K11111111111111K.....', '....K1111111111E111K.....',
          '....K1111132111EE11K.....', '....K2111133211EE111K....', '.....K221122211EE111K....', '.....K222222111111K......', '......K2222221113K.......', '.......KK222222KK........', '.........KKKKKK..........'], TOPO + 1)]
CILIOS = [letras(['......K', '......K'], TOPO + 10, False), vazio(), letras(['.................K'], TOPO + 9)]
CILIOS[0] = letras(['......K.....' + '.'], TOPO + 10, True)

# ---------- cabelos e chapeus, da prancha ----------
def cabelo(tipo, d):
    frente = lambda x, y, c, l: y <= 15 and not (5 <= x <= 13 and y >= 7 and (pele(c) or y >= 9)) and not pele(c) and not (c.max() - c.min() < 45 and l > 85)
    if d == 0: t = pega(3, 3, frente, CABELO, 58)
    elif d == 1: t = pega(5, 3, lambda x, y, c, l: y <= 15 and not (c.max() - c.min() < 45 and l > 85), CABELO, 58)
    else: t = pega(4, 0, lambda x, y, c, l: y <= 16 and not pele(c) and not (x >= 13 and y >= 9) and not (x >= 10 and y >= 11) and not (c.max() - c.min() < 45 and l > 85) and not (x > 9 and y > 13), CABELO, 58)
    yy, xx = np.mgrid[0:H, 0:W]; y = yy - TOPO
    if tipo == 0:
        t[(y >= 11) if d == 0 else (y >= 15)] = 0
        if d == 0: t[(y >= 8) & ((xx < 5) | (xx > 19))] = 0; t[(xx < 4) | (xx > 20)] = 0
        if d == 1: t[(xx < 4) | (xx > 20)] = 0
        if d == 2: t[(xx < 6)] = 0; t[(y > 11) & (xx < 8)] = 0
    if d == 1 and tipo in (1, 3):
        n = (ROSTO[1][..., 0] == PELE) & (t[..., 0] == 0) & (y < 13); t[n] = (CABELO, 96)
    if d == 2 and tipo in (0, 3):
        n = (ROSTO[2][..., 0] == PELE) & (t[..., 0] == 0) & (xx <= 9) & (y < 14); t[n] = (CABELO, 100)
    if tipo == 1 and d == 1:   # o rabo cai pelas costas
        r = letras(['..........KKKKK', '.........Kaabbb'[:15], '.........KaabbK', '.........KabbbK', '.........KabbcK', '.........KabbcK', '..........KbcK.', '..........KccK.', '...........KK..'], TOPO + 9); m = r[..., 0] == CIMA; r[m, 0] = CABELO; poe(t, r)
    if tipo == 2:              # cacheado e comprido, da Jussara
        if d == 0: j = pega(6, 2, lambda x, y, c, l: 5 <= y <= 16 and (x <= 5 or x >= 15) and not pele(c) and not amarelo(c) and l < 90, CABELO, 48); poe(j, t); t = j; t[(y > 7) & (xx >= 8) & (xx <= 16)] = 0; e = t[:, 1:12].copy(); t[:, 13:24] = np.where((y[:, 13:24] >= 6)[..., None], e[:, ::-1], t[:, 13:24])
        if d == 1: j = pega(8, 2, lambda x, y, c, l: 9 <= y <= 19 and not amarelo(c) and l < 90, CABELO, 48); poe(t, j); t[(y >= 17) & ((xx < 6) | (xx > 18))] = 0
        if d == 2: j = pega(7, -1, lambda x, y, c, l: 3 <= y <= 18 and x <= 9 and not amarelo(c) and l < 90, CABELO, 48); t[(xx < 6)] = 0; poe(j, t); t = j
    if tipo == 3:              # coque
        if d == 2: t[xx < 6] = 0; t[(y > 11) & (xx < 8)] = 0
        if d == 0: t[(y >= 12)] = 0
        b = letras(['...KKKKK', '..KaaabbK', '..KaabbbK', '..KabbbcK', '...KKKKK'], 2, x0=(4 if d == 2 else 7)); m = b[..., 0] == CIMA; b[m, 0] = CABELO; t2 = b; poe(t2, t); t = t2
    t = limpa(t, CABELO, ROSTO[d])
    if d == 0: t[(abs(xx - 12) <= 4) & (y >= 9) & (y <= 14)] = 0   # a franja nunca tapa os olhos
    return t
def chapeu(tipo, d):
    if tipo == 0:
        k, dx = [(0, 1), (2, 1), (1, 2)][d]; fim = [lambda x: 6 if 5 <= x <= 16 else 12, lambda x: 13, lambda x: 12 - (x * .38 if x > 3 else 0)][d]
        t = pega(k, dx, lambda x, y, c, l: y <= fim(x) and not (c.max() - c.min() < 45 and l > 85) and (l > 60 or l < 30) and (d != 0 or y < 6 or not (6 <= x <= 15)), CABECA, 172)
        return limpa(t, CABECA, None)
    if tipo == 2:
        if d == 0: t = pega(6, 2, lambda x, y, c, l: amarelo(c) and y <= 17 and (y <= 3 or (y <= 8 and (x <= 3 or x >= 14)) or x >= 16), CABECA, 165)
        elif d == 1: t = pega(8, 2, lambda x, y, c, l: amarelo(c) and y <= 16, CABECA, 165)
        else: t = pega(7, -1, lambda x, y, c, l: amarelo(c) and not (x > 11 and y > 8), CABECA, 165)
        return limpa(t, CABECA, None)
    q = [['.........KKKKKKK.........', '.......KKaaabbbKK........', '......Kaaaabbbbbck.......'.replace('k', 'K'), '.....KaaaabbbbbbccK......', '....KaaaabbbbbbbbccK.....', '....KaaabbbbbbbbbccK.....', '...KabbbbbbbbbbbbcccK....', '...KKKKKKKKKKKKKKKKKK....', '....KccccccccccccccK.....', '.....KKKKKKKKKKKKKK......'],
         ['.........KKKKKKK.........', '.......KKaaabbbKK........', '......KaaaabbbbbcK.......', '.....KaaaabbbbbbccK......', '....KaaaabbbbbbbbccK.....', '....KaaabbbbbbbbbccK.....', '...KabbbbbbbbbbbbcccK....', '...KabbbbKKKKKbbbcccK....', '...KcccccK...KcccccdK....', '....KKKKKK...KKKKKKK.....'],
         ['.........KKKKKK..........', '.......KKaaabbbKK........', '......KaaaabbbbbcK.......', '.....KaaaabbbbbbbcK......', '....KaaaabbbbbbbbbcK.....', '....KaaabbbbbbbbbbcK.....', '....KabbbbbbbbbbbbccKKKK.', '....KbbbbbbbbccccddddddcK', '.....KccccccKKKKKKKKKKKK.', '......KKKKKK.............']][d]
    t = letras(q, TOPO); m = t[..., 0] == CIMA; t[m, 0] = CABECA; return t

# ---------- corpo ----------
TRONCO = ['.......KKbb33', '......Kaabb33', '.....Kaaabbb3', '......aaabbbb', '........bbbbb', '........bbbbb', '........bbbbb', '........bbbbc', '........bbbcc', '........bbccc', '.......KKKKKK']
TRONCO_L = ['.........KKKKKK', '........KaabbcK', '.......KaaabbbcK', '.......KaabbbbcK', '.......KaabbbbcK', '.......KaabbbbcK', '.......KabbbbbcK', '.......KabbbbbcK', '.......KabbbbccK', '.......KbbbbcccK', '.......KKKKKKKKK']
PERNA = ['.......KpppqK', '.......KppqqK', '......KpppqqK', '......KpppqrK', '......KppqqrK', '......KpqqqrK', '......KqqqrrK']
PES = [['......KKKKKKK', '......KmmnnoK', '.....KmmnnnoK', '.....KnnnnooK', '.....KKKKKKKK'], ['......KKKKKKK', '......KmmmnoK', '......KKKKKKK', '......KmmnnoK', '......KmmnnoK', '.....KmmnnnoK', '.....KnnnnooK', '.....KKKKKKKK'], ['......KKKKKKK', '......KnnnooK', '.....KmnnnnoK', '.....KooooooK', '.....KKKKKKKK']]
PES_L = [['.......KKKKKK', '.......KmmnnK', '.......KmnnnnKK', '.......KnnnnnnoK', '.......KKKKKKKKK'], ['.......KKKKKK', '.......KmmnnK', '.......KKKKKK', '.......KmmnnK', '.......KmmnnK', '.......KmmnnnKK', '.......KnnnnnnoK', '.......KKKKKKKKK'], ['.......KKKKKK', '.......KmnnoK', '.......KmnnnnKK', '.......KooooooK', '.......KKKKKKKKK']]
BRACO = {'curta': ['.....KK', '....Kaab', '....KabbK', '...KabbcK', '...KccccK', '...K1122K', '...K1122K', '...K1122K', '....KKKK'], 'longa': ['.....KK', '....Kaab', '....KabbK', '...KabbcK', '...KabbcK', '...KcccdK', '...K1122K', '...K1122K', '....KKKK']}
def material(t, m): r = t.copy(); r[~np.isin(r[..., 0], m)] = 0; return r
def corpo(d, q):
    """devolve funcoes que montam cada camada de corpo para a direcao e o quadro"""
    Y = TOPO + 16; sobe = 0 if q == 0 else -1
    def par(l, y, dy_e, dy_d):
        a = letras(l, y); b = letras([s.ljust(13, '.')[::-1].rjust(25, '.') for s in l], y); r = vazio(); return poe(poe(r, move(a, 0, dy_e)), move(b, 0, dy_d))
    e, f = (-2, 0) if q == 1 else (0, -2) if q == 2 else (0, 0)
    def pernas(curta=False):
        l = PERNA if not curta else [s for s in PERNA[:3]] + ['......KKKKKKK'] + [s.replace('p', '1').replace('q', '1').replace('r', '2') for s in PERNA[4:]]
        if d < 2: return par(l, TOPO + 27, e, f)
        l = [s.replace('.......KpppqK', '.......KpppqqK').replace('.......KppqqK', '.......KpppqqK') for s in ['.......KpppqK', '.......KppqqK'] + ['.......KppqqrK'] * 5]
        if curta: l = l[:3] + ['.......KKKKKKK'] + ['.......K1112K'] * 3
        return lado(l, TOPO + 27)
    def lado(l, y):
        if q == 0: return move(letras(l, y), 1, 0)
        longe, perto = (3, -1) if q == 1 else (-1, 3); a = move(letras(l, y), longe, -1 if q == 1 else 0); a[..., 1] = (a[..., 1] * .78).astype('uint8'); return poe(a, move(letras(l, y), perto, 0 if q == 1 else -1))
    def braco(tipo):
        l = BRACO[tipo]; y = TOPO + 18
        if d < 2: r = par(l, y, 0, 0); k = {0: (0, 0), 1: (-1, 1), 2: (1, -1)}[q]; r = par(l, y + sobe, k[0], k[1]); return r
        t = letras(l, y, x0=5); r = vazio(); s = {0: 0, 1: -2, 2: 2}[q]
        for i in range(H): r[i] = move(t[i:i + 1].repeat(H, 0), round(s * min(1, max(0, i - y - 1) / 5)), 0)[0]
        return move(r, 0, sobe)
    def tronco(): return move(letras([l.replace('3', 'b') for l in TRONCO] if d == 1 else TRONCO, TOPO + 17, True) if d < 2 else letras(TRONCO_L, TOPO + 17, x0=1), 0, sobe)
    def pes(tipo): 
        l = PES[tipo] if d < 2 else PES_L[tipo]; y = TOPO + 39 - len(l); return par(l, y, e, f) if d < 2 else lado(l, y)
    return pernas, braco, tronco, pes, sobe
def camada(nome, d, q):
    pernas, braco, tronco, pes, sobe = corpo(d, q); cab = lambda t: move(t, 0, sobe)
    if nome == 'pele':
        t = pernas(True); t[t[..., 0] == BAIXO, 0] = PELE; r = tronco(); r[r[..., 0] == CIMA, 0] = PELE; poe(t, r); b = braco('curta'); b[b[..., 0] == CIMA, 0] = PELE; poe(t, b); return poe(t, cab(ROSTO[d]))
    if nome == 'cilios': return cab(CILIOS[d])
    if nome.startswith('cabelo'): return cab(cabelo(int(nome[-1]), d))
    if nome.startswith('cabeca'): return cab(chapeu(int(nome[-1]), d))
    if nome.startswith('calcado'): return pes(int(nome[-1]))
    tb = braco('curta' if nome == 'cima1' else 'longa')
    if nome.startswith('cima'):
        t = tronco(); yy, xx = np.mgrid[0:H, 0:W]; y = yy - TOPO - 17 - sobe; m = t[..., 0] == CIMA; b = tb.copy()
        if nome == 'cima0':
            for u in (t, b): k = u[..., 0] == CIMA; u[k & (y % 4 == 2), 1] = 88; u[k & (xx % 4 == 2), 1] = np.minimum(200, u[k & (xx % 4 == 2), 1].astype(int) + 34)
            if d == 0: a = (xx >= 11) & (xx <= 13) & (y >= 1) & m; t[a] = (FIXO, 236); t[(xx == 12) & (y > 1) & m] = (FIXO, 214)
        if nome == 'cima1' and d == 0: t[(xx == 12) & (y % 3 == 0) & (y > 2) & m, 1] = 80
        if nome == 'cima2':
            if d == 0: t[(abs(xx - 12) <= 2) & (y <= 1) & m] = (FIXO, 245); t[(xx == 12) & (y >= 1) & (y <= 7) & m] = (FIXO, 60); t[(abs(xx - 12) <= 1) & (y == 6) & m] = (FIXO, 60)
            k = b[..., 0] == CIMA
        t[(t[..., 0] == PELE)] = 0; braco_todo = b[..., 0] > 0; t[braco_todo] = 0; b[b[..., 0] == PELE] = 0; poe(t, b); return t if d or nome != 'cima1' else t
    if nome.startswith('baixo'):
        t = pernas(nome == 'baixo2'); t[t[..., 0] == PELE] = 0; s = tronco(); yy, xx = np.mgrid[0:H, 0:W]; y = yy - TOPO - 17 - sobe
        if nome == 'baixo1':
            pt = s[..., 0] == CIMA; peito = pt & (((abs(xx - 12) <= 4) & (y >= 4)) if d < 2 else ((y >= 4) & (xx >= 10))); alca = pt & (y < 4) & ((abs(xx - 12) == 3) if d < 2 else (xx == 12)); 
            for a, v in ((peito, 128), (alca, 112)): t[a] = (BAIXO, v)
            if d == 0: t[(abs(xx - 12) == 3) & (y == 4) & pt] = (FIXO, 235); t[(abs(xx - 12) <= 2) & (y == 6) & pt] = (BAIXO, 92); t[(abs(xx - 12) <= 2) & (y > 6) & (y < 9) & pt] = (BAIXO, 150)
            b = braco('curta')[..., 0] > 0; t[b & (y < 10 - (d == 2))] = 0
        return t
CAMADAS = ['pele', 'cilios', 'baixo0', 'baixo1', 'baixo2', 'calcado0', 'calcado1', 'calcado2', 'cima0', 'cima1', 'cima2', 'cabelo0', 'cabelo1', 'cabelo2', 'cabelo3', 'cabeca0', 'cabeca1', 'cabeca2']
def main():
    f = np.zeros((H * len(CAMADAS), W * 9, 4), 'uint8')
    for i, n in enumerate(CAMADAS):
        for d in range(3):
            for q in range(3): t = camada(n, d, q); c = f[i * H:(i + 1) * H, (d * 3 + q) * W:(d * 3 + q + 1) * W]; c[..., 0] = t[..., 0] * 20; c[..., 1] = t[..., 1]; c[..., 3] = (t[..., 0] > 0) * 255
    Image.fromarray(f).save(SAIDA); print('gente.png', f.shape)
if __name__ == '__main__': main()
