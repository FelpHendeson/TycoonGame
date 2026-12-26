"""Gera o icone do aplicativo a partir do galo aprovado.  Uso: python3 tools/arte/icone.py <pasta dos recortes>"""
import sys
from PIL import Image, ImageDraw
galo = Image.open(f'{sys.argv[1]}/galo.png').convert('RGBA'); R = 'android/app/src/main/res'
galo = galo.crop(galo.getbbox())
def frente(t, ocupa):
    k = max(1, int(t * ocupa / max(galo.size))); g = galo.resize((galo.width * k, galo.height * k), 0)
    im = Image.new('RGBA', (t, t)); im.alpha_composite(g, ((t - g.width) // 2, (t - g.height) // 2)); return im
def fundo(t):
    im = Image.new('RGBA', (48, 48), (246, 196, 69, 255)); d = ImageDraw.Draw(im)
    d.ellipse((9, 7, 39, 37), fill=(255, 226, 130, 255)); d.rectangle((0, 33, 47, 47), fill=(120, 162, 54, 255)); d.rectangle((0, 33, 47, 34), fill=(143, 206, 58, 255))
    return im.resize((t, t), 0)
for n, e in (('mdpi', 1), ('hdpi', 1.5), ('xhdpi', 2), ('xxhdpi', 3), ('xxxhdpi', 4)):
    frente(int(108 * e), .5).save(f'{R}/mipmap-{n}/ic_launcher_foreground.png'); fundo(int(108 * e)).save(f'{R}/mipmap-{n}/ic_launcher_background.png')
    t = int(48 * e); c = fundo(t); c.alpha_composite(frente(t, .8)); c.save(f'{R}/mipmap-{n}/ic_launcher.png')
    m = Image.new('L', (t, t)); ImageDraw.Draw(m).ellipse((0, 0, t - 1, t - 1), fill=255); c.putalpha(m); c.save(f'{R}/mipmap-{n}/ic_launcher_round.png')
g = fundo(512); g.alpha_composite(frente(512, .8)); g.save('public/icone.png')
