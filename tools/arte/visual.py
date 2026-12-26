"""Pecas do visual novo: recorta as folhas geradas em fundo magenta e monta o chao com bordas organicas.
Uso: python3 tools/arte/visual.py <pasta das imagens> <pasta de saida> [pasta final do chao]
Tudo sai com 32 pixels por bloco (o dobro da medida do mapa); o jogo mostra pela metade do tamanho."""
import sys, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd

ORI, SAI = sys.argv[1] + '/2026-12-26-visual-novo', sys.argv[2]
FINAL = sys.argv[3] if len(sys.argv) > 3 else SAI
CONTORNO = np.array([46, 28, 24])
# folha: (colunas, linhas, [(nome, largura em pixels, sombra)]) na ordem da grade. sombra: 0 nenhuma, 1 bicho ou objeto, 2 predio, 3 arvore
FOLHAS = {
    '09-construcoes': (4, 2, [('casa-1', 126, 2), ('casa-2', 126, 2), ('coop-1', 112, 2), ('coop-2', 134, 2), ('paiol', 134, 2), ('garagem', 132, 2), ('composteira', 124, 2), ('abrigo', 120, 2)]),
    '10-natureza': (6, 3, [('arvore-0', 100, 3), ('arvore-1', 104, 3), ('arvore-2', 76, 3), ('ipe', 104, 3), ('mangueira', 98, 3), ('palmeira', 92, 3), ('bananeira', 92, 3), ('arbusto-0', 50, 1), ('arbusto-1', 48, 1), ('arbusto-2', 52, 1),
                           ('samambaia', 54, 1), ('bromelia', 48, 1), ('pedra', 30, 1), ('pedrinhas', 22, 0), ('capim', 24, 0), ('flor-branca', 22, 0), ('flor-amarela', 22, 0), ('toco', 38, 1)]),
    '11-objetos': (6, 4, [('caminhonete-lado-0', 92, 1), ('caminhonete-lado-1', 92, 1), ('porteira', 84, 1), ('placa', 42, 1), ('cerca', 44, 1), ('ninhos', 84, 1), ('galinha-branca', 29, 1), ('galinha-marrom', 29, 1), ('galinha-branca-b', 32, 1),
                          ('galo', 40, 1), ('pintinho', 17, 1), ('galinha-chocando', 40, 1), ('cachorro-0', 46, 1), ('teiu-0', 56, 1), ('lagarta', 24, 0), ('alface-2', 30, 0), ('couve-2', 32, 0), ('rucula-2', 30, 0),
                          ('muda', 20, 0), ('muda-media', 24, 0), ('milho-0', 28, 0), ('milho-1', 34, 0), ('milho-2', 38, 0), ('balao', 52, 0)]),
    '13-icones': (6, 5, [('i-' + n, 40, 0) for n in 'adubo alerta apagar caminho casa coletar config construir conversa coracao cortado defesa diario encomenda equipe fertilizante milho moeda morro mover ovo passo plantar racao regar roupa sol terreno vender xp'.split()]),
}
abre = lambda n: np.asarray(Image.open(f'{ORI}/{n}.png').convert('RGB')).astype(int)

def separa(a, cols, lins):
    """um recorte RGBA por celula, juntando os pedacos cujo centro cai nela"""
    rosa = np.minimum(a[..., 0], a[..., 2]) - a[..., 1]; m = ~((rosa > 95) & (a[..., 0] > 120) & (a[..., 2] > 120) & (np.abs(a[..., 0] - a[..., 2]) < 60))
    rot, n = nd.label(m, np.ones((3, 3))); area = nd.sum(m, rot, range(1, n + 1)); meio = nd.center_of_mass(m, rot, range(1, n + 1)); h, w = m.shape; dono = np.zeros(n + 1, int)
    for i in range(n):
        if area[i] > 30: dono[i + 1] = 1 + int(meio[i][0] * lins / h) * cols + int(meio[i][1] * cols / w)
    mapa = dono[rot]; fora = nd.distance_transform_cdt(m) ; a = a.copy()
    suja = m & (fora <= 5) & (rosa > 22) & (a.sum(2) < 520); a[suja] = CONTORNO   # resto de magenta misturado no contorno
    for k in range(1, cols * lins + 1):
        ys, xs = np.nonzero(mapa == k); s = (slice(ys.min(), ys.max() + 1), slice(xs.min(), xs.max() + 1)); yield np.dstack([a[s], (mapa[s] == k) * 255]).astype('uint8')

def reduz(p, larg, cores=64, alt=0):
    h, w = p.shape[:2]
    if alt: larg = max(1, round(alt * w / h))
    alt = alt or max(1, round(larg * h / w)); v = p.astype(float); al = v[..., 3:] / 255; v[..., :3] *= al
    f = lambda c: np.asarray(Image.fromarray(c.astype('float32')).resize((larg, alt), Image.BOX)); o = np.dstack([f(v[..., i]) for i in range(4)]); op = o[..., 3] > 118
    rgb = np.where(op[..., None], o[..., :3] / np.maximum(o[..., 3:], 1) * 255, 0).clip(0, 255).astype('uint8'); q = np.asarray(Image.fromarray(rgb).quantize(cores, dither=0).convert('RGB')).astype(int)
    esc = q.sum(2) < 120; q[esc] = (q[esc] * .4 + CONTORNO * .75).astype(int)      # contorno marrom, nunca preto
    return np.dstack([np.where(op[..., None], q, 0), op * 255]).astype('uint8')

def sombra(p, tipo):
    """sombra no chao, junto da base, caindo um pouco para a direita. A base da peca fica 4 pixels acima do fim da imagem"""
    if not tipo: return Image.fromarray(p)
    h, w = p.shape[:2]; pe = np.nonzero(p[int(h * (.93 if tipo == 3 else .8)):, :, 3].any(0))[0]; x0, x1 = pe[0], pe[-1]; folga = {1: 4, 2: 10, 3: 12}[tipo]; im = Image.new('RGBA', (w + folga * 2, h + 5)); s = Image.new('L', im.size); d = ImageDraw.Draw(s)
    if tipo == 2: d.polygon([(folga + x0 + 3, h - 14), (folga + x1 + 2, h - 14), (folga + x1 + 9, h - 6), (folga + x1 + 9, h + 3), (folga + x0 + 5, h + 3), (folga + x0 + 1, h - 1)], fill=92)
    elif tipo == 3: c = (x0 + x1) / 2 + folga + 3; r = w * .36; d.ellipse((c - r, h - 11, c + r, h + 3), fill=88)
    else: r = max(3, (x1 - x0) * .07); d.ellipse((folga + x0 - 1, h - 3 - r * 1.4, folga + x1 + 4, h + 3), fill=88)
    im.paste(Image.new('RGBA', im.size, (24, 40, 20, 255)), (0, 0)); im.putalpha(s); c = Image.fromarray(p); im.alpha_composite(c, (folga, 0)); return im

def pecas():
    guarda = {}
    for folha, (c, l, lista) in FOLHAS.items():
        for (nome, larg, som), p in zip(lista, separa(abre(folha), c, l)):
            if nome.startswith('i-'):
                q = reduz(p, 0, alt=round(38 * min(1, p.shape[0] / p.shape[1]))); im = Image.new('RGBA', (40, 40)); im.alpha_composite(Image.fromarray(q), ((40 - q.shape[1]) // 2, (40 - q.shape[0]) // 2)); im.save(f'{SAI}/{nome}.png'); continue
            q = reduz(p, larg); guarda[nome] = q; sombra(q, som).save(f'{SAI}/{nome}.png')
    for n in ('alface', 'couve', 'rucula'): Image.fromarray(guarda['muda']).save(f'{SAI}/{n}-0.png'); Image.fromarray(guarda['muda-media']).save(f'{SAI}/{n}-1.png')
    Image.fromarray(guarda['alface-2']).save(f'{SAI}/alface.png'); Image.open(f'{SAI}/galinha-branca-b.png').save(f'{SAI}/galinha-cisca.png')
    for n in ('cachorro', 'teiu'):   # segundo passo: as patas mudam de lugar
        q = guarda[n + '-0'].copy(); h = q.shape[0]; c = int(h * .72); m = q.shape[1] // 2; q[c:, :m] = np.roll(q[c:, :m], 3, 1); q[c:, m:] = np.roll(q[c:, m:], -3, 1); sombra(q, 1).save(f'{SAI}/{n}-1.png')

# ---------- chao ----------
def ruido(n, passo, sem):
    """ruido suave que se repete a cada n pixels, de 0 a 1"""
    r = np.random.default_rng(sem).random((n // passo, n // passo)); r = np.asarray(Image.fromarray(np.tile(r, (3, 3)).astype('float32')).resize((n * 3, n * 3), Image.BICUBIC))[n:2 * n, n:2 * n]; return (r - r.min()) / (r.max() - r.min())
def bloco(a, i, n, lado=512, sem=0, cores=24):
    """a textura i da folha, sem emenda, com n pixels de lado"""
    x, y = i % 3 * 512, i // 3 * 512; t = a[y + 8:y + 8 + lado - 16, x + 8:x + lado - 8]; e = round(n * 1.25); im = Image.fromarray(t.astype('uint8')).resize((e, e), Image.BOX).quantize(cores, dither=0).convert('RGB'); t = np.asarray(im).astype(int); b = e - n; o = t[:n, :n].copy(); r = ruido(n, 8, sem)
    k = (np.arange(b) + .5) / b; m = r[:, :b] > k; o[:, :b] = np.where(m[..., None], t[:n, n:n + b], o[:, :b]); u = t[n:n + b, :n].copy(); u[:, :b] = np.where(m[:b, :, None], t[n:n + b, n:n + b], u[:, :b]); m = r[:b] > k[:, None]; o[:b] = np.where(m[..., None], u, o[:b]); return o
def cercado():
    """tela com reguas de madeira, mourao e bolinha de sombra, no mesmo traco"""
    mad, luz, esc, k = (190, 112, 48, 255), (226, 150, 70, 255), (134, 72, 32, 255), (*CONTORNO, 255); im = Image.new('RGBA', (32, 34)); d = ImageDraw.Draw(im)
    for x in range(-32, 33, 8): d.line((x, 28, x + 24, 4), fill=(120, 104, 84, 255)); d.line((x, 4, x + 24, 28), fill=(120, 104, 84, 255)); d.line((x + 1, 28, x + 25, 4), fill=(222, 220, 206, 255)); d.line((x + 1, 4, x + 25, 28), fill=(222, 220, 206, 255))
    for y in (2, 26): d.rectangle((0, y, 31, y + 6), fill=k); d.rectangle((0, y + 1, 31, y + 5), fill=mad); d.line((0, y + 1, 31, y + 1), fill=luz); d.line((0, y + 5, 31, y + 5), fill=esc)
    im.save(f'{SAI}/tela.png'); im = Image.new('RGBA', (8, 32)); d = ImageDraw.Draw(im); d.rectangle((0, 0, 7, 31), fill=k); d.rectangle((1, 0, 6, 31), fill=mad); d.line((1, 0, 1, 31), fill=luz); d.line((6, 0, 6, 31), fill=esc); d.line((1, 15, 6, 15), fill=esc); im.save(f'{SAI}/tela-lado.png')
    im = Image.new('RGBA', (12, 40)); d = ImageDraw.Draw(im); d.rectangle((0, 1, 11, 39), fill=k); d.rectangle((1, 0, 10, 0), fill=k); d.rectangle((1, 1, 10, 38), fill=mad); d.rectangle((1, 1, 10, 6), fill=luz); d.rectangle((9, 7, 10, 38), fill=esc); d.line((2, 7, 2, 38), fill=luz); im.save(f'{SAI}/mourao.png')
def retrato():
    p = list(separa(abre('14-gente'), 9, 3))[9]; q = reduz(p[:int(p.shape[0] * .62)], 96, 64); im = Image.new('RGBA', (96, 96)); im.paste(Image.fromarray(q), (0, max(0, 96 - q.shape[0]))); im.save(f'{SAI}/jussara.png')
def chao():
    a = abre('12-chao'); g1, g2 = np.tile(bloco(a, 0, 128, sem=1), (2, 2, 1)), np.tile(np.roll(bloco(a, 1, 128, sem=2), 40, 1), (2, 2, 1)); r = ruido(256, 32, 3)
    g = np.where((ruido(256, 64, 4) + ruido(256, 8, 5) * .25 > .82)[..., None], g2, g1).astype(float); g *= (np.round((.95 + r * .1) * 25) / 25)[..., None]; g = g * [.93, .97, 1.05]; Image.fromarray(g.clip(0, 255).astype('uint8')).save(f'{FINAL}/grama.png')
    caminho = bloco(a, 2, 128, sem=6) * .78 + np.array([190, 140, 84]) * .2; mata = bloco(a, 3, 128, sem=7) * np.array([.9, .92, .9]); terreiro = bloco(a, 5, 128, sem=8) * np.array([.9, .9, .9])
    # terra arada: um sulco a cada meio bloco
    s = abre('12-chao')[520:1016, 520:1016]; per = s.sum(2).mean(1); per -= per.mean(); f = np.abs(np.fft.rfft(per)); k = np.argmax(f[4:]) + 4; alt = round(496 / k * 8); arado = np.asarray(Image.fromarray(s[:alt].astype('uint8')).resize((160, 128), Image.BOX)).astype(int); arado = arado[:, :128]; arado[-1] = arado[-2]
    b = Image.new('RGBA', (512, 2048)); yy, xx = np.mgrid[0:128, 0:128]; fx, fy = (xx % 32 + .5) / 32, (yy % 32 + .5) / 32; suave = lambda t: t * t * (3 - 2 * t); fx, fy = suave(fx), suave(fy)
    for mat, (tex, onda, borda, fora, tam) in enumerate([(caminho, .42, (150, 74, 40), (62, 98, 30, 120), .1), (mata, .5, (30, 52, 24), (30, 60, 22, 105), .2), (arado, .12, (74, 40, 24), (70, 100, 34, 130), .1), (terreiro, .22, (168, 112, 58), (66, 100, 34, 110), .1)]):
        n = (ruido(128, 16, 20 + mat) * .6 + np.kron(np.random.default_rng(30 + mat).random((64, 64)), np.ones((2, 2))) * .4 - .5) * onda
        for m in range(16):   # cantos: 1 cima-esquerda, 2 cima-direita, 4 baixo-direita, 8 baixo-esquerda
            c = [1. if m & v else 0. for v in (1, 2, 4, 8)]; campo = (c[0] * (1 - fx) + c[1] * fx) * (1 - fy) + (c[3] * (1 - fx) + c[2] * fx) * fy; v = campo + n * (4 * campo * (1 - campo)); o = np.zeros((128, 128, 4))
            den = v > .5; bei = den & (v < .5 + .13); lado = ~den & (v > .5 - tam); o[den, :3] = tex[den]; o[den, 3] = 255; o[bei, :3] = o[bei, :3] * .45 + np.array(borda) * .55; o[lado] = fora
            for j in range(4):
                for i in range(4): k = m * 16 + j * 4 + i; b.paste(Image.fromarray(o[j * 32:j * 32 + 32, i * 32:i * 32 + 32].clip(0, 255).astype('uint8')), (k % 16 * 32, mat * 512 + k // 16 * 32))
    b.save(f'{FINAL}/bordas.png')

# ---------- gente ----------
QW, QH = 60, 78
PELE, CABELO, CIMA, BAIXO, PE, CABECA = 2, 3, 4, 5, 6, 7
def gente():
    """bonecos.png: em cima a cor original (3 pessoas x 9 quadros), embaixo o mapa de material (vermelho) e tom (verde) para trocar as cores no jogo"""
    ps = list(separa(abre('14-gente'), 9, 3)); f = np.zeros((QH * 6, QW * 9, 4), 'uint8')
    for l in range(3):
        esc = 73 / max(p.shape[0] for p in ps[l * 9:l * 9 + 9]); fila = [reduz(p, 0, 40, round(p.shape[0] * esc)) for p in ps[l * 9:l * 9 + 9]]
        for i, q in enumerate(fila):
            h, w = q.shape[:2]; cab = np.nonzero(q[:h // 3, :, 3].any(0))[0]; cx = round((cab[0] + cab[-1]) / 2) if l != 1 else round(np.nonzero(q[int(h * .6):, :, 3].any(0))[0][[0, -1]].mean()); x0, y0 = QW // 2 - cx, QH - 3 - h
            c = q[..., :3].astype(float) / 255; mx, mn = c.max(2), c.min(2); d = np.maximum(mx - mn, 1e-6); r, g, b = c[..., 0], c[..., 1], c[..., 2]; hue = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60; sat = d / np.maximum(mx, 1e-6)
            y = np.arange(h)[:, None] / h * np.ones(w); m = np.zeros((h, w), int); claro = mx > .24; op = q[..., 3] > 0
            m[(y < .5) & (mx <= .46) & (mx > .2) & (hue < 34)] = CABELO; m[claro & (mx > .5) & (hue > 8) & (hue <= 40) & (y > .2) & (y < .8)] = PELE; m[(y < .5) & (mx > .46) & (hue >= 32) & (hue < 60) & (sat > .62)] = CABECA; m[(y < .2) & claro & (hue < 60)] = CABECA
            corpo = (y > .47) & claro
            if l == 0: m[corpo & ((hue < 14) | (hue > 345)) & (sat > .55) & (y < .8)] = CIMA; m[corpo & (hue > 180) & (hue < 245) & (sat > .3)] = BAIXO
            if l == 1: m[corpo & (hue > 62) & (hue < 130)] = CIMA; m[corpo & (y > .66) & (y < .86) & (hue < 36) & (mx < .62)] = BAIXO
            m[(y > .86) & claro & (hue < 40) & (m != BAIXO)] = PE; m[~op] = 0
            lum = q[..., :3] @ np.array([.4, .45, .15]); tom = np.zeros((h, w))
            for k in (PELE, CABELO, CIMA, BAIXO, PE, CABECA):
                if (m == k).any(): tom[m == k] = (lum[m == k] / max(20, np.percentile(lum[m == k], 88 if k == PELE else 60)) * 128).clip(40, 200)
            quadro = Image.new('RGBA', (QW, QH)); s = Image.new('L', (QW, QH)); ImageDraw.Draw(s).ellipse((QW // 2 - 15, QH - 9, QW // 2 + 17, QH - 1), fill=88); quadro.paste(Image.new('RGBA', (QW, QH), (24, 40, 20, 255))); quadro.putalpha(s)
            t = Image.new('RGBA', (QW, QH)); t.paste(Image.fromarray(q), (x0, y0)); quadro.alpha_composite(t); f[l * QH:(l + 1) * QH, i * QW:(i + 1) * QW] = np.asarray(quadro)
            mp = np.dstack([m * 20, tom, m * 0, (m > 0) * 255]).astype('uint8'); t = Image.new('RGBA', (QW, QH)); t.paste(Image.fromarray(mp), (x0, y0)); f[(l + 3) * QH:(l + 4) * QH, i * QW:(i + 1) * QW] = np.asarray(t)
    Image.fromarray(f).save(f'{FINAL}/bonecos.png')
if __name__ == '__main__': pecas(); cercado(); retrato(); chao(); gente()
