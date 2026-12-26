"""Quatro quadros da abertura (240x135) e o retrato da Jussara.  Uso: historia.py <pecas> <imagens aprovadas> <saida>"""
import sys, random
from PIL import Image, ImageDraw
P, FONTE, SAI = sys.argv[1:4]
W, H = 240, 135
def hx(s): return tuple(int(s[i:i + 2], 16) for i in (0, 2, 4)) + (255,)
def q(): im = Image.new('RGBA', (W, H)); return im, ImageDraw.Draw(im)
def peca(n, k=1):
    im = Image.open(f'{P}/{n}.png').convert('RGBA'); return im.resize((im.width * k, im.height * k), 0)
def ceu(d, faixas, y0, y1):
    n = len(faixas)
    for i, c in enumerate(faixas):
        a, b = y0 + (y1 - y0) * i // n, y0 + (y1 - y0) * (i + 1) // n; d.rectangle((0, a, W, b), fill=hx(c))
        if i:
            for x in range(0, W, 2): d.point((x + a % 2, a - 1), fill=hx(c))
K = hx('261814')
def R(d, a, b, c, e, f, o=True): d.rectangle((a, b, c, e), fill=hx(f), outline=K if o else None)
r = random.Random(3)

# 1. escritorio de noite
im, d = q(); d.rectangle((0, 0, W, 100), fill=hx('3a4258')); d.rectangle((0, 100, W, H), fill=hx('4a3a34'))
for x in range(0, W, 24): d.line((x, 100, x - 20, H), fill=hx('3f302b'))
R(d, 20, 12, 128, 78, '141c34')
for x, y, w in ((26, 40, 16), (44, 28, 14), (60, 46, 18), (80, 22, 15), (97, 38, 13), (112, 30, 13)):
    d.rectangle((x, y, x + w, 77), fill=hx('222c4a'))
    for j in range(y + 4, 74, 6):
        for i in range(x + 2, x + w - 2, 5):
            if r.random() < .5: d.rectangle((i, j, i + 2, j + 2), fill=hx(r.choice(('f6c445', 'ffe98a', '4a5578'))))
d.ellipse((108, 16, 118, 26), fill=hx('f4ecd0')); d.line((74, 12, 74, 78), fill=K); d.line((20, 45, 128, 45), fill=K)
R(d, 150, 14, 176, 40, 'fff0d8'); d.ellipse((153, 17, 173, 37), outline=K); d.line((163, 27, 163, 20), fill=K); d.line((163, 27, 157, 30), fill=K)
R(d, 60, 88, 228, 98, 'a9683a'); R(d, 66, 98, 76, 130, '8a512c'); R(d, 212, 98, 222, 130, '8a512c')
R(d, 84, 54, 130, 82, '2c2624'); d.rectangle((87, 57, 127, 79), fill=hx('8fd0e0')); [d.line((90, y, 90 + r.randrange(12, 34), y), fill=hx('3f7f9c')) for y in range(60, 78, 4)]; R(d, 102, 82, 112, 88, '2c2624')
R(d, 142, 76, 153, 88, 'fff0d8'); d.arc((151, 78, 158, 85), 270, 90, fill=K); d.rectangle((144, 77, 151, 78), fill=hx('4a2c1a'))
d.ellipse((172, 64, 202, 86), fill=hx('f08a94'), outline=K); d.ellipse((196, 70, 208, 81), fill=hx('f6a6ae'), outline=K); d.point((203, 75), fill=K); d.point((205, 75), fill=K); d.polygon([(192, 66), (196, 59), (199, 67)], fill=hx('f08a94'), outline=K); d.rectangle((177, 84, 182, 88), fill=hx('d86a78')); d.rectangle((192, 84, 197, 88), fill=hx('d86a78')); d.rectangle((182, 65, 190, 66), fill=K)
for i, (x, y) in enumerate(((184, 56), (178, 60), (212, 84), (216, 84), (214, 80))): d.ellipse((x, y, x + 7, y + 5), fill=hx('f6c445'), outline=K)
[R(d, 18 + i, 100 - i * 5, 50 + i, 105 - i * 5, 'e8e0cc') for i in range(5)]; R(d, 16, 105, 56, 110, 'a9683a'); im.save(f'{SAI}/historia-1.png')

# 2. anuncio no jornal
im, d = q(); d.rectangle((0, 0, W, H), fill=hx('8a5a38'))
for y in range(0, H, 15): d.line((0, y, W, y), fill=hx('744a2d'))
R(d, 28, 8, 212, 128, 'efe6d0'); d.rectangle((34, 13, 206, 21), fill=hx('4a4038')); d.line((34, 25, 206, 25), fill=hx('4a4038'))
for cx in (34, 160):
    for y in range(30, 122, 4): d.line((cx, y, cx + 44 - r.randrange(0, 14), y), fill=hx('b0a48c'))
d.rectangle((84, 30, 154, 122), fill=hx('fff6e0'), outline=hx('d8453a'), width=2)
m = Image.new('RGBA', (62, 44), hx('bfe3f0')); md = ImageDraw.Draw(m); md.ellipse((40, 4, 52, 16), fill=hx('f6c445')); md.ellipse((-10, 22, 44, 70), fill=hx('6fa83a')); md.ellipse((24, 26, 80, 70), fill=hx('5f8a2c')); md.polygon([(14, 26), (21, 19), (28, 26)], fill=hx('e07a35')); md.rectangle((16, 26, 26, 33), fill=hx('fff0d8')); im.paste(m, (88, 50)); d.rectangle((88, 50, 149, 93), outline=K)
d.rectangle((92, 36, 146, 44), fill=hx('a8452a')); [d.line((90, y, 148 - (y % 3) * 6, y), fill=hx('6b5444')) for y in range(99, 119, 5)]
R(d, 186, 96, 206, 116, 'fff0d8'); d.ellipse((189, 99, 203, 113), fill=hx('4a2c1a')); im.save(f'{SAI}/historia-2.png')

# 3. onibus na poeira
im, d = q(); ceu(d, ('f7a85a', 'f9b868', 'fbc97c', 'fdd996', 'fee6b0'), 0, 74); d.ellipse((168, 34, 200, 66), fill=hx('fff0c0'))
d.ellipse((-60, 48, 110, 140), fill=hx('5f8a2c')); d.ellipse((70, 56, 270, 150), fill=hx('6f9931')); d.rectangle((0, 86, W, H), fill=hx('78a236'))
d.polygon([(0, 104), (W, 92), (W, 122), (0, 134)], fill=hx('c4754a')); d.line((0, 104, W, 92), fill=hx('9c5633'))
for _ in range(60): x = r.randrange(W); y = 98 + r.randrange(30); d.line((x, y, x + 4, y), fill=hx('b96a41') if 104 - x * .05 < y < 134 - x * .05 else hx('6f9931'))
R(d, 150, 68, 222, 104, 'e8eef0'); d.rectangle((151, 86, 221, 92), fill=hx('3f7f9c'))
for x in range(155, 215, 13): R(d, x, 73, x + 9, 82, '6f98a8')
for x in (160, 206): d.ellipse((x, 98, x + 12, 110), fill=hx('2c2624')); d.ellipse((x + 3, 101, x + 9, 107), fill=hx('9aa3a6'))
for i in range(44):
    x = 150 - int(r.random() ** 1.5 * 100); s = r.randrange(4, 11); y = 96 + r.randrange(-12, 12); d.ellipse((x - s, y - s, x + s, y + s // 1), fill=hx(r.choice(('e0b48c', 'd9a67c', 'ecc8a4'))))
R(d, 34, 96, 58, 114, '8a512c'); d.arc((40, 90, 52, 100), 180, 360, fill=K, width=2); d.rectangle((38, 96, 40, 114), fill=hx('f6c445')); d.rectangle((52, 96, 54, 114), fill=hx('f6c445'))
im.save(f'{SAI}/historia-3.png')

# 4. a casa
im, d = q(); ceu(d, ('8fc8e0', 'a4d4e6', 'bbe0ea', 'd4ecec'), 0, 60); d.rectangle((0, 58, W, H), fill=hx('78a236')); d.ellipse((-40, 40, 110, 90), fill=hx('5f8a2c')); d.ellipse((120, 44, 290, 92), fill=hx('5f8a2c')); d.rectangle((0, 74, W, H), fill=hx('78a236'))
for n, x, y in (('arvore-0', 2, 34), ('arvore-1', 196, 30), ('ipe', 176, 42)): im.alpha_composite(peca(n), (x, y))
d.polygon([(104, 112), (140, 112), (170, H), (84, H)], fill=hx('c4754a'))
im.alpha_composite(peca('casa-1', 2), (62, 28))
for _ in range(26):
    x, y = r.randrange(W), r.randrange(100, H); [d.line((x + i, y, x + i, y - h), fill=hx('4d7a26')) for i, h in ((0, 3), (2, 6), (4, 4), (6, 3))]
for x, y in ((74, 96), (68, 108), (82, 112), (60, 118)): d.polygon([(x, y), (x + 8, y - 3), (x + 9, y + 2), (x + 1, y + 4)], fill=hx('e07a35'), outline=K)
for x, y in ((66, 84), (78, 88), (56, 98)): d.ellipse((x, y, x + 5, y + 4), fill=hx('ecdcc4'))
im.alpha_composite(peca('placa'), (30, 104)); im.alpha_composite(peca('galo'), (184, 100)); im.alpha_composite(peca('galinha-marrom'), (206, 110)); im.alpha_composite(peca('galinha-branca'), (164, 114)); im.save(f'{SAI}/historia-4.png')

ju = Image.open(f'{FONTE}/2026-12-26-teste/03-personagens.png').convert('RGB').crop((1118, 20, 1378, 280)); ju = ju.resize((65, 65), Image.BOX)
ju.quantize(48).convert('RGB').save(f'{SAI}/jussara.png')
