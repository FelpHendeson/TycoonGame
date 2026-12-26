"""Desenha por codigo o que a IA nao faz bem: chao que se repete, caminhos com emenda, cercas, plantas, veiculo e icones.
Uso: python3 tools/arte/desenhar.py <pasta de saida>"""
import sys, os, random
from PIL import Image, ImageDraw
SAI = sys.argv[1]; os.makedirs(SAI, exist_ok=True)
K = (38, 24, 20, 255)
def hx(s): return tuple(int(s[i:i + 2], 16) for i in (0, 2, 4)) + (255,)
def novo(w, h): im = Image.new('RGBA', (w, h)); return im, ImageDraw.Draw(im)
def salva(n, im): im.save(f'{SAI}/{n}.png')
def esc(c, f): return tuple(max(0, min(255, int(v * f))) for v in c[:3]) + (255,)
def contorna(im, cor=K):
    """contorno de 1 pixel por fora do desenho"""
    w, h = im.size; o = Image.new('RGBA', (w + 2, h + 2)); o.paste(im, (1, 1)); s = o.copy(); a, b = s.load(), o.load()
    for y in range(h + 2):
        for x in range(w + 2):
            if a[x, y][3] == 0 and any(0 <= x + i < w + 2 and 0 <= y + j < h + 2 and a[x + i, y + j][3] for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1))): b[x, y] = cor
    return o
def mapa(linhas, cores):
    im, _ = novo(max(map(len, linhas)), len(linhas)); p = im.load()
    for y, l in enumerate(linhas):
        for x, c in enumerate(l):
            if c in cores: p[x, y] = hx(cores[c]) if isinstance(cores[c], str) else cores[c]
    return im

# ---------- chao ----------
G = [hx('78a236'), hx('6f9931'), hx('82ac3e'), hx('5f8a2c')]; T = [hx('c4754a'), hx('b96a41'), hx('cf8256')]; M = [hx('3f6f2b'), hx('376527'), hx('4a7c31'), hx('2c5420')]
S = [hx('8a5a38'), hx('7a4d2f'), hx('9a6842')]
def base(cs, sem, n=7):
    r = random.Random(sem); im, d = novo(16, 16); d.rectangle((0, 0, 15, 15), fill=cs[0])
    for _ in range(n):
        x, y, w = r.randrange(16), r.randrange(16), r.randrange(2, 5); c = r.choice(cs[1:3])
        d.rectangle((x, y, min(15, x + w), min(15, y + r.randrange(0, 2))), fill=c)
    return im
def tufo(im, x, y, c):
    d = ImageDraw.Draw(im)
    for dx, h in ((0, 2), (2, 4), (4, 3), (6, 2)): d.line((x + dx, y, x + dx, y - h), fill=c)
    d.line((x, y, x + 6, y), fill=c)
def flor(im, x, y, c):
    p = im.load()
    for i, j in ((0, 1), (2, 1), (1, 0), (1, 2)): p[x + i, y + j] = c
    p[x + 1, y + 1] = hx('f6c445'); p[x + 1, y + 3] = G[3]
tiles = [base(G, i, 5 + i % 3) for i in range(4)]
t = base(G, 9); tufo(t, 4, 11, G[3]); tiles.append(t)
t = base(G, 10); tufo(t, 7, 7, hx('4d7a26')); tiles.append(t)
t = base(G, 11); flor(t, 5, 6, hx('fff6e0')); flor(t, 10, 9, hx('fff6e0')); tiles.append(t)
t = base(G, 12); flor(t, 4, 9, hx('f2d14a')); tiles.append(t)
for m in range(16):  # 8..23: caminho, bits N1 L2 S4 O8 dizem onde ha vizinho
    r = random.Random(50 + m); a = base(T, 30 + m, 8); g = tiles[m % 4]; pa, pg = a.load(), g.load()
    for y in range(16):
        for x in range(16):
            jj = [2 if (k // 2 * 7 + m) % 5 < 2 else 1 for k in range(16)]
            fora = (not m & 1 and y < jj[x]) or (not m & 4 and y > 15 - jj[x]) or (not m & 8 and x < jj[y]) or (not m & 2 and x > 15 - jj[y])
            fora = fora or (not m & 1 and not m & 8 and x + y < 5) or (not m & 1 and not m & 2 and 15 - x + y < 5) or (not m & 4 and not m & 8 and x + 15 - y < 5) or (not m & 4 and not m & 2 and 30 - x - y < 5)
            if fora: pa[x, y] = pg[x, y]
    c = a.copy(); pc = c.load()
    for y in range(16):  # sombra na borda de cima do caminho
        for x in range(16):
            if pa[x, y] in T and y and pa[x, y - 1] not in T: pc[x, y] = hx('9c5633')
    tiles.append(c)
tiles += [base(M, 70 + i, 9) for i in range(3)]                 # 24..26 mato fechado
t = base(M, 75); tufo(t, 3, 12, M[3]); tufo(t, 8, 7, M[3]); tiles.append(t)
tiles += [base(S, 80 + i, 7) for i in range(2)]                 # 28..29 terra do cercado
t = base(S, 85, 4); d = ImageDraw.Draw(t)                       # 30 canteiro arado
for y in (3, 7, 11, 15): d.line((0, y, 15, y), fill=hx('643c24')); d.line((0, y - 2, 15, y - 2), fill=hx('9a6842'))
tiles.append(t); tiles.append(base([hx('d9b98c'), hx('cfae80'), hx('e3c69c')], 90, 6))  # 31 calcamento claro
im, _ = novo(8 * 16, 4 * 16)
for i, t in enumerate(tiles): im.paste(t, (i % 8 * 16, i // 8 * 16))
salva('chao', im)

# ---------- cercas ----------
mad, mad2 = hx('a9683a'), hx('8a512c')
im, d = novo(16, 16); d.rectangle((0, 5, 15, 13), fill=(214, 220, 222, 110))
for x in range(0, 16, 4):
    for y in range(5, 14, 4): d.line((x, y, x + 3, y + 3), fill=(230, 234, 236, 220)); d.line((x + 3, y, x, y + 3), fill=(170, 178, 182, 220))
d.line((0, 4, 15, 4), fill=hx('dfe3e4')); d.line((0, 14, 15, 14), fill=hx('9aa3a6')); salva('tela', im)
im, d = novo(4, 16); d.rectangle((1, 0, 2, 15), fill=hx('c9d0d2')); d.line((1, 0, 1, 15), fill=hx('8f999c')); salva('tela-lado', im)
im, d = novo(4, 14); d.rectangle((0, 0, 3, 13), fill=mad); d.line((3, 1, 3, 13), fill=mad2); d.line((0, 0, 3, 0), fill=hx('c98a52')); salva('mourao', contorna(im))
im, d = novo(18, 13); d.rectangle((0, 0, 17, 12), fill=mad); d.rectangle((3, 3, 14, 9), fill=hx('5c351d')); d.line((3, 3, 14, 9), fill=mad); d.line((14, 3, 3, 9), fill=mad); d.rectangle((0, 0, 1, 12), fill=mad2); d.rectangle((16, 0, 17, 12), fill=mad2); salva('portao', contorna(im))
im, d = novo(16, 14)
for y in (3, 8): d.rectangle((0, y, 15, y + 2), fill=mad); d.line((0, y + 2, 15, y + 2), fill=mad2)
d.rectangle((6, 0, 9, 13), fill=hx('b97846')); d.line((9, 0, 9, 13), fill=mad2); salva('cerca', contorna(im))

# ---------- plantas ----------
v1, v2, v3 = hx('4f9a2f'), hx('6fbf3c'), hx('357222')
for i in range(3):
    im, d = novo(16, 26); h = (6, 14, 24)[i]; d.line((8, 25, 8, 25 - h), fill=v3); d.line((7, 25, 7, 26 - h), fill=v2)
    for k in range(1 + i * 2):
        y = 23 - k * 4; s = -1 if k % 2 else 1; d.line((8, y, 8 + s * 4, y - 3), fill=v1); d.line((8 + s * 4, y - 3, 8 + s * 6, y - 1), fill=v2); d.line((8, y - 1, 8 + s * 3, y - 4), fill=v2)
    if i == 2:
        for x, y in ((10, 11), (4, 15)): d.rectangle((x, y, x + 2, y + 5), fill=hx('f6c445')); d.line((x + 2, y, x + 2, y + 5), fill=hx('d79a26')); d.line((x, y + 5, x + 1, y + 6), fill=v1)
        d.line((6, 1, 8, 3), fill=hx('e8c26a')); d.line((10, 1, 8, 3), fill=hx('e8c26a'))
    salva(f'milho-{i}', contorna(im, hx('24481a')))
for n, (a, b, c) in {'rucula': ('4f9a2f', '79c24a', '2f6b22'), 'alface': ('63c22e', '9be04a', '2f7d22'), 'couve': ('3f8f5a', '6fbf86', '24603a')}.items():
    a, b, c = hx(a), hx(b), hx(c)
    for i in range(3):
        im, d = novo(14, 12); r = (1, 3, 5)[i]
        if n == 'rucula':
            for k in range(-r, r + 1, 2): d.line((7, 11, 7 + k, 10 - r - (2 if k % 4 else 0)), fill=a); d.point((7 + k, 9 - r), fill=b); d.point((7 + k + 1, 10 - r), fill=b)
        else:
            d.ellipse((7 - r, 11 - r * 2 + (0 if r > 1 else -1), 7 + r, 11), fill=a); d.ellipse((7 - r // 2, 11 - r * 2 + 1, 7 + r // 2, 11 - r // 2), fill=b)
            d.line((7, 11, 7, 11 - r), fill=esc(b, 1.12) if n == 'alface' else hx('cfe8c8'))
            if r > 2: d.line((7 - r, 8, 7 - r + 2, 6), fill=c); d.line((7 + r, 8, 7 + r - 2, 6), fill=c)
        salva(f'{n}-{i}', contorna(im, hx('1f3f18')))
r = random.Random(4)
def copa(w, h, cs, sem):
    r = random.Random(sem); im, d = novo(w, h)
    for k in range(26):
        x, y = r.randrange(5, w - 5), r.randrange(5, h - 5)
        if ((x - w / 2) / (w / 2)) ** 2 + ((y - h / 2) / (h / 2)) ** 2 < .62:
            c = cs[0] if y > h * .55 else cs[1] if y > h * .3 else cs[2]; d.ellipse((x - 6, y - 5, x + 6, y + 5), fill=c)
    p = im.load()
    for _ in range(w * h // 14):
        x, y = r.randrange(w), r.randrange(h)
        if p[x, y][3]: p[x, y] = r.choice(cs)
    return im
for i in range(3):
    im, d = novo(40, 48); d.rectangle((17, 30, 22, 47), fill=hx('7a4a2a')); d.line((17, 30, 17, 47), fill=hx('9a6238')); d.line((15, 47, 24, 47), fill=hx('5c351d'))
    c = copa(40, 36, [hx('2f6b2a'), hx('3f8434'), hx('5da23f')], 20 + i); im.paste(c, (0, 0), c); salva(f'arvore-{i}', contorna(im, hx('1b3516')))
for i in range(2):
    im = copa(22, 16, [hx('2f6b2a'), hx('3f8434'), hx('5da23f')], 40 + i); d = ImageDraw.Draw(im)
    if i:
        for x, y in ((6, 6), (12, 4), (15, 9), (9, 10)): d.rectangle((x, y, x + 1, y + 1), fill=hx('f6c445'))
    salva(f'arbusto-{i}', contorna(im, hx('1b3516')))

# ---------- predios ----------
def telhas(d, x0, y0, x1, y1, inc=0):
    for y in range(y0, y1 + 1):
        a = (y - y0) * inc // max(1, y1 - y0) if inc else 0
        for x in range(x0 - a, x1 + a + 1):
            k = (y - y0) % 4; c = hx('e07a35') if k < 3 else hx('a8482a')
            if (x + (y - y0) // 4 * 3) % 6 == 0: c = hx('b9532c')
            d.point((x, y), fill=c)
def tabuas(d, x0, y0, x1, y1, c, v=True):
    d.rectangle((x0, y0, x1, y1), fill=c)
    for k in range(x0, x1, 5) if v else range(y0, y1, 5): d.line((k, y0, k, y1) if v else (x0, k, x1, k), fill=esc(c, .8))
im, d = novo(60, 50); tabuas(d, 3, 20, 56, 49, hx('a9683a')); d.rectangle((7, 24, 28, 49), fill=hx('3a251c')); d.rectangle((32, 24, 53, 49), fill=hx('3a251c'))
d.rectangle((7, 44, 28, 49), fill=hx('5c4636')); d.rectangle((32, 44, 53, 49), fill=hx('5c4636')); d.rectangle((29, 22, 31, 49), fill=hx('c98a52')); telhas(d, 6, 2, 53, 20, 5)
d.ellipse((35, 34, 45, 44), fill=hx('4a4a4a')); d.ellipse((38, 37, 42, 41), fill=hx('9aa3a6')); salva('garagem', contorna(im))
im, d = novo(60, 58); tabuas(d, 4, 22, 55, 57, hx('a8452a')); d.rectangle((20, 34, 39, 57), fill=hx('5c2a1c')); d.rectangle((20, 34, 39, 57), outline=hx('fff0d8')); d.line((20, 34, 39, 57), fill=hx('fff0d8')); d.line((39, 34, 20, 57), fill=hx('fff0d8'))
telhas(d, 9, 2, 50, 22, 7); d.rectangle((26, 24, 33, 30), fill=hx('3a251c')); d.rectangle((26, 24, 33, 30), outline=hx('fff0d8'))
for x, y in ((6, 49), (13, 49), (9, 43), (43, 49), (49, 49)): d.rounded_rectangle((x, y, x + 6, y + 8), 2, fill=hx('d9b98c')); d.line((x + 1, y + 2, x + 5, y + 2), fill=hx('a8845a'))
salva('paiol', contorna(im))
im, d = novo(60, 40)
for i, c in enumerate(('5a7a35', '6b4a2c', '4a3020')):
    x = i * 20; d.rectangle((x, 6, x + 19, 39), fill=hx('8a512c')); d.rectangle((x + 2, 10, x + 17, 32), fill=hx('4a2c1a')); d.pieslice((x + 2, 12, x + 17, 44), 180, 360, fill=hx(c)); d.rectangle((x + 2, 28, x + 17, 32), fill=hx(c))
    for k in range(5): d.point((x + 4 + k * 3, 17 + k * 5 % 11), fill=hx('e8c26a') if i == 0 else hx('8a6242'))
    d.rectangle((x, 32, x + 19, 35), fill=hx('b97846')); d.rectangle((x, 36, x + 19, 39), fill=hx('a9683a')); d.line((x + 19, 6, x + 19, 39), fill=hx('5c351d'))
salva('composteira', contorna(im))
im, d = novo(60, 34)  # abrigo do pasto
tabuas(d, 4, 14, 55, 33, hx('b97846')); d.rectangle((9, 19, 50, 33), fill=hx('3a251c')); d.rectangle((9, 28, 50, 33), fill=hx('e8c26a')); telhas(d, 6, 1, 53, 14, 4); salva('abrigo', contorna(im))
im, d = novo(34, 40)  # porteira do sitio
d.rectangle((0, 4, 4, 39), fill=mad); d.rectangle((29, 4, 33, 39), fill=mad); d.rectangle((0, 2, 33, 8), fill=hx('b97846')); d.line((0, 8, 33, 8), fill=mad2); d.rectangle((6, 0, 27, 10), fill=hx('e3c69c')); d.rectangle((6, 0, 27, 10), outline=mad2)
for x in (9, 13, 17, 21): d.line((x, 4, x + 2, 4), fill=mad2); d.line((x, 6, x + 1, 6), fill=mad2)
salva('porteira', contorna(im))
im, d = novo(18, 20); d.rectangle((7, 8, 10, 19), fill=mad2); d.rectangle((0, 0, 17, 10), fill=hx('e3c69c')); d.rectangle((0, 0, 17, 10), outline=mad); d.line((4, 3, 13, 3), fill=mad2); d.line((4, 6, 11, 6), fill=mad2); salva('placa', contorna(im))

# ---------- caminhonete ----------
az, az2, vid, pn = hx('3f7f9c'), hx('2f6178'), hx('cfe8ee'), hx('2c2624')
def roda(d, x, y): d.ellipse((x, y, x + 7, y + 7), fill=pn); d.ellipse((x + 2, y + 2, x + 5, y + 5), fill=hx('b8bdbf'))
for cheia in (0, 1):
    im, d = novo(42, 24); d.rectangle((0, 10, 22, 18), fill=az); d.rectangle((0, 10, 22, 11), fill=esc(az, 1.25)); d.rectangle((23, 9, 41, 18), fill=az); d.rectangle((23, 2, 33, 10), fill=az); d.rectangle((25, 4, 32, 9), fill=vid); d.rectangle((34, 9, 41, 10), fill=esc(az, 1.25))
    d.line((23, 10, 23, 18), fill=az2); d.line((0, 18, 41, 18), fill=az2); d.rectangle((40, 12, 41, 14), fill=hx('ffe98a')); d.rectangle((9, 14, 14, 17), fill=hx('8a5a38')); d.rectangle((30, 12, 31, 12), fill=az2)
    if cheia:
        for x in (1, 8, 15): d.rectangle((x, 4, x + 6, 10), fill=hx('c98a52')); d.rectangle((x, 4, x + 6, 10), outline=mad2); d.ellipse((x + 1, 2, x + 5, 5), fill=hx('fff0d8'))
    roda(d, 4, 16); roda(d, 30, 16); salva(f'caminhonete-lado-{cheia}', contorna(im))
    im, d = novo(22, 28); d.rectangle((1, 4, 20, 24), fill=az); d.rectangle((3, 1, 18, 6), fill=az); d.rectangle((4, 4, 17, 10), fill=vid); d.rectangle((1, 13, 20, 14), fill=esc(az, 1.25)); d.rectangle((6, 17, 15, 21), fill=hx('9aa3a6')); d.rectangle((2, 17, 4, 20), fill=hx('ffe98a')); d.rectangle((17, 17, 19, 20), fill=hx('ffe98a')); d.rectangle((1, 23, 20, 24), fill=hx('b8bdbf')); d.rectangle((2, 25, 5, 27), fill=pn); d.rectangle((16, 25, 19, 27), fill=pn); salva(f'caminhonete-baixo-{cheia}', contorna(im))
    im, d = novo(22, 28); d.rectangle((3, 0, 18, 8), fill=az); d.rectangle((5, 2, 16, 6), fill=vid); d.rectangle((1, 8, 20, 24), fill=az); d.rectangle((3, 10, 18, 17), fill=hx('8a5a38') if not cheia else hx('c98a52'))
    if cheia: d.ellipse((4, 8, 10, 13), fill=hx('fff0d8')); d.ellipse((11, 8, 17, 13), fill=hx('fff0d8'))
    d.rectangle((1, 18, 20, 24), fill=az2); d.rectangle((2, 20, 4, 22), fill=hx('d8453a')); d.rectangle((17, 20, 19, 22), fill=hx('d8453a')); d.rectangle((8, 20, 13, 22), fill=hx('fff0d8')); d.rectangle((2, 25, 5, 27), fill=pn); d.rectangle((16, 25, 19, 27), fill=pn); salva(f'caminhonete-cima-{cheia}', contorna(im))

# ---------- bichos ----------
C = {'a': '6b7a4a', 'b': '4a5633', 'c': 'cfc68a', 'k': '1c1512', 'v': 'd8453a'}
for i, l in enumerate((
    ['......................', '...............aaaa...', '....aaaaaaaaaaaakaaa..', '..aabbaabbaabbaaaaaavv', 'aaa..ccccccccccccc....', 'a....ab...ab..ab......', '....bb...bb....bb.....'],
    ['......................', '...............aaaa...', '....aaaaaaaaaaaakaaa..', 'aaaabbaabbaabbaaaaaa..', '.....ccccccccccccc....', '......ab.ab....ab.....', '.....bb...bb..bb......'])):
    salva(f'teiu-{i}', contorna(mapa(l, C)))
C = {'m': 'c98a52', 'e': '9a6238', 'k': '1c1512', 'b': 'fff0d8', 'r': 'd8453a'}
for i, l in enumerate((
    ['..........ee.....', 'm.........mmmm...', 'mm........mkmmk..', '.mmmmmmmmmmmbbb..', '..mmmmmmmmmrrb...', '..mmmmmmmmmbb....', '..mm.....mm......', '..ee.....ee......'],
    ['..........ee.....', '..........mmmm...', 'mm........mkmmk..', '.mmmmmmmmmmmbbb..', '..mmmmmmmmmrrb...', '..mmmmmmmmmbb....', '.mm.mm..mm.mm....', '.ee..e..ee..e....'])):
    salva(f'cachorro-{i}', contorna(mapa(l, C)))
C = {'g': '8fce3a', 'h': '6aa62a', 'k': '1c1512'}
salva('lagarta', contorna(mapa(['.gg..gg...', 'ghhgghhgkg', 'gggggggggg', '.h.h.h.h..'], C)))

# ---------- sombra ----------
im, d = novo(16, 6); d.ellipse((0, 0, 15, 5), fill=(30, 40, 15, 80)); salva('sombra', im)

# ---------- moveis da casa ----------
def mov(n, w, h, f): im, d = novo(w, h); f(d); salva('m-' + n, contorna(im))
B, L, V, Z = hx('a9683a'), hx('d9a066'), hx('a8452a'), hx('fff0d8')
R = lambda d, *c, f: d.rectangle(c, fill=f)
mov('colchao', 30, 16, lambda d: (R(d, 0, 2, 29, 15, f=hx('cfc6b0')), R(d, 1, 3, 8, 10, f=Z), R(d, 10, 4, 29, 15, f=hx('8aa0b8'))))
mov('cama', 30, 24, lambda d: (R(d, 0, 0, 3, 23, f=B), R(d, 3, 6, 29, 20, f=Z), R(d, 5, 7, 10, 13, f=hx('ffffff')), R(d, 12, 6, 29, 20, f=V), R(d, 27, 10, 29, 23, f=B)))
mov('mesa', 30, 20, lambda d: (R(d, 0, 0, 29, 9, f=L), R(d, 0, 10, 29, 12, f=B), R(d, 1, 13, 3, 19, f=B), R(d, 26, 13, 28, 19, f=B)))
mov('cadeira', 12, 20, lambda d: (R(d, 0, 0, 11, 10, f=B), R(d, 2, 2, 9, 8, f=L), R(d, 0, 11, 11, 14, f=L), R(d, 0, 15, 2, 19, f=B), R(d, 9, 15, 11, 19, f=B)))
mov('fogao', 28, 26, lambda d: (R(d, 0, 6, 27, 25, f=hx('c4754a')), R(d, 0, 6, 27, 9, f=hx('6b5444')), R(d, 8, 15, 19, 25, f=hx('2c1a14')), R(d, 11, 20, 16, 25, f=hx('ff9a3a')), R(d, 5, 1, 12, 6, f=hx('9aa3a6')), R(d, 17, 3, 23, 6, f=hx('4a4a4a'))))
mov('geladeira', 16, 30, lambda d: (R(d, 0, 0, 15, 29, f=hx('cfe0d6')), R(d, 0, 10, 15, 11, f=hx('8aa89a')), R(d, 12, 4, 13, 8, f=hx('6b7a74')), R(d, 12, 14, 13, 20, f=hx('6b7a74'))))
mov('armario', 26, 30, lambda d: (R(d, 0, 0, 25, 29, f=B), R(d, 2, 3, 11, 26, f=L), R(d, 14, 3, 23, 26, f=L), R(d, 10, 14, 11, 16, f=K), R(d, 14, 14, 15, 16, f=K)))
mov('estante', 28, 28, lambda d: (R(d, 0, 0, 27, 27, f=B), [R(d, 2, y, 25, y + 6, f=hx('5c351d')) for y in (2, 11, 20)], R(d, 5, 5, 8, 8, f=hx('f6c445')), R(d, 14, 14, 18, 17, f=Z), R(d, 20, 4, 22, 8, f=V)))
mov('sofa', 34, 20, lambda d: (R(d, 0, 4, 33, 19, f=hx('7a8f4a')), R(d, 3, 0, 30, 10, f=hx('8fa65a')), R(d, 4, 10, 29, 15, f=hx('a4bb6a')), R(d, 20, 11, 25, 14, f=V)))
mov('tapete', 32, 20, lambda d: (R(d, 0, 0, 31, 19, f=V), R(d, 3, 3, 28, 16, f=hx('e8c26a')), R(d, 6, 6, 25, 13, f=V)))
mov('cortina', 30, 16, lambda d: (R(d, 0, 0, 29, 1, f=B), R(d, 0, 2, 9, 15, f=hx('d8644a')), R(d, 20, 2, 29, 15, f=hx('d8644a')), R(d, 10, 2, 19, 13, f=hx('bfe3f0'))))
mov('rede', 38, 18, lambda d: (R(d, 0, 0, 1, 17, f=B), R(d, 36, 0, 37, 17, f=B), d.chord((1, -10, 36, 14), 0, 180, fill=Z), [d.line((x, 3, x + 3, 12), fill=V) for x in range(9, 28, 6)]))
mov('luminaria', 10, 26, lambda d: (R(d, 1, 0, 8, 8, f=hx('ffe98a')), R(d, 4, 9, 5, 23, f=B), R(d, 1, 24, 8, 25, f=B)))
mov('radio', 16, 12, lambda d: (R(d, 0, 2, 15, 11, f=B), R(d, 1, 4, 7, 9, f=hx('5c351d')), R(d, 9, 4, 14, 6, f=hx('ffe98a')), d.line((12, 0, 15, 2), fill=hx('9aa3a6'))))
mov('quadro', 18, 14, lambda d: (R(d, 0, 0, 17, 13, f=hx('c98a52')), R(d, 2, 2, 15, 11, f=hx('bfe3f0')), R(d, 2, 8, 15, 11, f=hx('6fa83a')), R(d, 10, 3, 12, 5, f=hx('f6c445'))))
mov('vaso', 12, 22, lambda d: (d.ellipse((0, 0, 11, 13), fill=hx('4f9a2f')), d.ellipse((2, 1, 7, 6), fill=hx('7cc24a')), R(d, 2, 13, 9, 21, f=hx('c4754a'))))
mov('bau', 22, 16, lambda d: (R(d, 0, 0, 21, 15, f=B), R(d, 0, 5, 21, 6, f=hx('5c351d')), R(d, 9, 4, 12, 9, f=hx('f6c445'))))
mov('relogio', 12, 14, lambda d: (d.ellipse((0, 0, 11, 11), fill=B), d.ellipse((2, 2, 9, 9), fill=Z), d.line((5, 5, 5, 3), fill=K), d.line((5, 5, 7, 6), fill=K)))
mov('ventilador', 14, 24, lambda d: (d.ellipse((0, 0, 13, 13), fill=hx('8fc0d0')), d.line((2, 6, 11, 6), fill=Z), d.line((6, 2, 6, 11), fill=Z), R(d, 6, 14, 7, 21, f=hx('6b7a74')), R(d, 3, 22, 10, 23, f=hx('6b7a74'))))
mov('filtro', 12, 24, lambda d: (R(d, 1, 0, 10, 10, f=hx('c4754a')), R(d, 0, 11, 11, 20, f=hx('b05f38')), R(d, 5, 17, 6, 18, f=K), R(d, 2, 21, 9, 23, f=B)))
im, d = novo(16, 16); tabuas(d, 0, 0, 15, 15, hx('b98a5a'), False); d.line((7, 0, 7, 4), fill=hx('8f6640')); d.line((3, 5, 3, 9), fill=hx('8f6640')); d.line((12, 10, 12, 14), fill=hx('8f6640')); salva('piso-madeira', im)
im, d = novo(16, 48); d.rectangle((0, 0, 15, 47), fill=hx('ead9b8')); d.rectangle((0, 0, 15, 3), fill=hx('8a5a38')); d.rectangle((0, 42, 15, 47), fill=hx('8a5a38')); d.line((3, 14, 5, 14), fill=hx('dcc8a2')); d.line((10, 28, 13, 28), fill=hx('dcc8a2')); salva('parede', im)

# ---------- icones 16x16 ----------
def ic(n, f): im, d = novo(14, 14); f(d); salva('i-' + n, contorna(im))
E = lambda d, *c, f: d.ellipse(c, fill=f)
ouro, ouro2 = hx('f6c445'), hx('d79a26'); fo = hx('4f9a2f')
ic('ovo', lambda d: (E(d, 2, 1, 11, 13, f=hx('fbe6c6')), E(d, 4, 3, 7, 7, f=hx('ffffff'))))
ic('moeda', lambda d: (E(d, 0, 0, 13, 13, f=ouro2), E(d, 1, 1, 11, 11, f=ouro), R(d, 5, 4, 7, 9, f=ouro2)))
ic('xp', lambda d: d.polygon([(7, 0), (9, 5), (13, 5), (10, 8), (11, 13), (7, 10), (3, 13), (4, 8), (0, 5), (5, 5)], fill=ouro))
ic('milho', lambda d: (E(d, 4, 0, 10, 11, f=ouro), [d.point((x, y), fill=ouro2) for x in (5, 7, 9) for y in (3, 5, 7)], d.polygon([(1, 5), (6, 13), (4, 6)], fill=fo), d.polygon([(13, 5), (7, 13), (10, 6)], fill=fo)))
ic('racao', lambda d: (d.rounded_rectangle((1, 1, 12, 13), 3, fill=hx('d9b98c')), R(d, 1, 3, 12, 3, f=hx('a8845a')), E(d, 4, 6, 9, 10, f=ouro)))
ic('adubo', lambda d: (d.rounded_rectangle((1, 1, 12, 13), 3, fill=hx('7a5a3a')), d.line((7, 11, 7, 7), fill=hx('8fce3a')), E(d, 3, 5, 7, 8, f=hx('8fce3a')), E(d, 7, 4, 11, 7, f=hx('8fce3a'))))
ic('fertilizante', lambda d: (d.rounded_rectangle((1, 1, 12, 13), 3, fill=hx('e8eef0')), R(d, 1, 5, 12, 9, f=hx('3f7fb0')), d.line((7, 9, 7, 6), fill=Z)))
ic('casa', lambda d: (d.polygon([(7, 0), (13, 6), (0, 6)], fill=hx('e07a35')), R(d, 2, 6, 11, 13, f=Z), R(d, 6, 9, 8, 13, f=hx('5c351d'))))
ic('equipe', lambda d: (E(d, 4, 0, 10, 6, f=hx('d9a066')), R(d, 2, 1, 12, 2, f=ouro), R(d, 3, 7, 11, 13, f=hx('3f7f9c'))))
ic('vender', lambda d: (R(d, 0, 6, 8, 10, f=az), R(d, 9, 4, 13, 10, f=az), R(d, 10, 5, 12, 7, f=vid), E(d, 1, 9, 4, 12, f=pn), E(d, 9, 9, 12, 12, f=pn), R(d, 1, 2, 6, 6, f=hx('c98a52'))))
ic('construir', lambda d: (d.line((3, 12, 9, 5), fill=B, width=3), R(d, 5, 1, 13, 5, f=hx('9aa3a6'))))
ic('coletar', lambda d: (d.arc((2, 0, 11, 10), 180, 360, fill=B), R(d, 1, 6, 12, 12, f=hx('c98a52')), d.line((1, 8, 12, 8), fill=B), d.line((1, 10, 12, 10), fill=B)))
ic('regar', lambda d: (R(d, 3, 5, 9, 12, f=hx('7fb6d6')), d.line((9, 9, 13, 4), fill=hx('4f8fb0'), width=2), d.arc((1, 1, 9, 9), 180, 360, fill=hx('4f8fb0'))))
ic('plantar', lambda d: (d.line((7, 13, 7, 6), fill=fo), E(d, 1, 3, 7, 7, f=hx('6fbf3c')), E(d, 7, 1, 13, 6, f=hx('8fce3a')), R(d, 3, 12, 11, 13, f=hx('7a4d2f'))))
ic('defesa', lambda d: (d.polygon([(7, 0), (13, 2), (12, 9), (7, 13), (2, 9), (1, 2)], fill=hx('3f7f9c')), d.polygon([(7, 2), (7, 11), (3, 8), (3, 3)], fill=hx('7fb6d6'))))
ic('encomenda', lambda d: (R(d, 1, 0, 12, 13, f=hx('fff6e0')), [d.line((3, y, 10, y), fill=hx('a8845a')) for y in (4, 7, 10)], R(d, 5, 0, 8, 1, f=V)))
ic('terreno', lambda d: (R(d, 0, 4, 13, 13, f=hx('78a236')), R(d, 6, 4, 7, 13, f=T[0]), R(d, 0, 8, 13, 9, f=T[0]), R(d, 2, 0, 3, 5, f=B), R(d, 3, 0, 8, 3, f=V)))
ic('caminho', lambda d: (R(d, 0, 0, 13, 13, f=hx('78a236')), R(d, 4, 0, 9, 13, f=T[0]), R(d, 0, 5, 13, 9, f=T[0])))
ic('apagar', lambda d: (d.line((1, 1, 12, 12), fill=hx('d8453a'), width=3), d.line((12, 1, 1, 12), fill=hx('d8453a'), width=3)))
ic('mover', lambda d: (d.line((7, 0, 7, 13), fill=B, width=2), d.line((0, 7, 13, 7), fill=B, width=2), [d.polygon(p, fill=B) for p in ([(4, 3), (10, 3), (7, 0)], [(4, 11), (10, 11), (7, 13)], [(3, 4), (3, 10), (0, 7)], [(11, 4), (11, 10), (13, 7)])]))
ic('cortado', lambda d: (R(d, 0, 4, 4, 9, f=T[0]), R(d, 9, 4, 13, 9, f=T[0]), d.line((4, 1, 9, 12), fill=hx('d8453a'), width=2)))
ic('alerta', lambda d: (E(d, 0, 0, 13, 13, f=hx('d8453a')), R(d, 6, 2, 7, 8, f=Z), R(d, 6, 10, 7, 11, f=Z)))
ic('conversa', lambda d: (d.rounded_rectangle((0, 0, 13, 9), 3, fill=Z), d.polygon([(3, 9), (7, 9), (3, 13)], fill=Z), [R(d, x, 4, x + 1, 5, f=B) for x in (3, 6, 9)]))
ic('coracao', lambda d: d.polygon([(7, 13), (0, 6), (0, 2), (3, 0), (7, 3), (10, 0), (13, 2), (13, 6)], fill=hx('e24b4b')))
ic('config', lambda d: (E(d, 1, 1, 12, 12, f=hx('9aa3a6')), E(d, 5, 5, 8, 8, f=hx('4a4a4a')), [R(d, *c, f=hx('9aa3a6')) for c in ((6, 0, 7, 13), (0, 6, 13, 7))], E(d, 5, 5, 8, 8, f=hx('4a4a4a'))))
ic('diario', lambda d: (R(d, 1, 0, 12, 13, f=V), R(d, 3, 1, 12, 12, f=Z), [d.line((5, y, 10, y), fill=hx('a8845a')) for y in (4, 7)]))
ic('roupa', lambda d: d.polygon([(4, 0), (9, 0), (13, 3), (11, 6), (10, 5), (10, 13), (3, 13), (3, 5), (2, 6), (0, 3)], fill=hx('c4523a')))
ic('morro', lambda d: (d.polygon([(0, 13), (6, 3), (13, 13)], fill=fo), E(d, 8, 0, 12, 4, f=ouro)))
ic('passo', lambda d: (E(d, 1, 4, 6, 12, f=B), E(d, 7, 0, 12, 8, f=B)))
ic('sol', lambda d: (E(d, 3, 3, 10, 10, f=ouro), [d.line(c, fill=ouro2) for c in ((7, 0, 7, 1), (7, 12, 7, 13), (0, 7, 1, 7), (12, 7, 13, 7))]))

im, d = novo(22, 24); d.rounded_rectangle((0, 0, 21, 19), 6, fill=hx('fff6e0')); d.polygon([(8, 19), (13, 19), (10, 23)], fill=hx('fff6e0')); d.line((4, 19, 7, 19), fill=hx('d9c8a0')); d.line((14, 19, 17, 19), fill=hx('d9c8a0')); salva('balao', contorna(im))
