"""Gera toda a arte do jogo em public/arte.
Uso: python3 tools/arte/montar.py <pasta das imagens aprovadas>
Junta recortes das imagens aprovadas, desenhos por codigo e a historia; empacota o que vai para o mapa em um atlas."""
import sys, os, json, glob, subprocess, tempfile, shutil
from PIL import Image
FONTE = sys.argv[1] if len(sys.argv) > 1 else '/mnt/project-files/arte'
AQUI = os.path.dirname(os.path.abspath(__file__)); SAI = 'public/arte'
T = tempfile.mkdtemp(); py = [sys.executable]
shutil.rmtree(SAI, ignore_errors=True); os.makedirs(SAI)
subprocess.run(py + [f'{AQUI}/desenhar.py', T], check=True)
subprocess.run(py + [f'{AQUI}/recortar.py', FONTE, T], check=True)
subprocess.run(py + [f'{AQUI}/historia.py', T, FONTE, SAI], check=True)
subprocess.run(py + [f'{AQUI}/icone.py', T], check=True)
# o que ainda e do desenho antigo entra no dobro do tamanho; o visual novo escreve por cima
os.remove(f'{T}/chao.png')
for f in glob.glob(f'{T}/*.png'): im = Image.open(f).convert('RGBA'); im.resize((im.width * 2, im.height * 2), Image.NEAREST).save(f)
subprocess.run(py + [f'{AQUI}/visual.py', FONTE, T, SAI], check=True)
pecas, W, x, y, h, quadros = [], 1024, 2, 2, 0, {}
for f in sorted(glob.glob(f'{T}/*.png')):
    n = os.path.basename(f)[:-4]; im = Image.open(f).convert('RGBA')
    im.save(f'{SAI}/{n}.png'); pecas.append((n, im))
pecas.sort(key=lambda p: -p[1].height)
folha = Image.new('RGBA', (W, 1024))
for n, im in pecas:
    if x + im.width + 2 > W: x, y, h = 2, y + h + 2, 0
    folha.paste(im, (x, y)); quadros[n] = {'frame': {'x': x, 'y': y, 'w': im.width, 'h': im.height}}; x += im.width + 2; h = max(h, im.height)
assert y + h < 1024, 'atlas cheio'
folha.save(f'{SAI}/atlas.png'); json.dump({'frames': quadros, 'meta': {'size': {'w': W, 'h': 1024}}}, open(f'{SAI}/atlas.json', 'w'))
shutil.rmtree(T); print(len(quadros), 'pecas')
