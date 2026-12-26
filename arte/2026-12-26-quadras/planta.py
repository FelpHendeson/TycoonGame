"""Planta de exemplo das quadras (pagina 02, em docs). Confere encaixe e ligacao com a porteira."""
from PIL import Image, ImageDraw, ImageFont
from collections import deque
import os
N=50; Z=22; L=300                       # 2x2 quadras de 24 + 2 de caminho na borda
P=[('Casa',2,2,22,10,'#d98a5b'),('Granja',2,14,10,10,'#e8c37a'),('Horta',14,14,4,4,'#8fc05a'),('Queijaria',20,14,4,4,'#e3b1a0'),('Milharal',14,20,10,4,'#c9c04a'),
   ('Pousada',26,2,22,22,'#b99ad0'),
   ('Curral',2,26,22,10,'#c79a6b'),('Ovelhas',2,38,10,10,'#dfe3d0'),('Pomar',14,38,10,10,'#7db36a'),
   ('Apiário',26,26,10,10,'#f0c94d'),('Peixes',38,26,10,10,'#7fb6d6'),('Moinho',32,40,4,4,'#d0b8a0')]
occ={}
for n,x,y,w,h,_ in P:
    assert x+w<=N and y+h<=N
    for i in range(x,x+w):
        for j in range(y,y+h):
            assert (i,j) not in occ,(n,occ.get((i,j))); occ[i,j]=n
R=set()
def rua(x,y,w,h): R.update((i,j) for i in range(x,x+w) for j in range(y,y+h))
for k in (0,24,48): rua(k,0,2,50); rua(0,k,50,2)
rua(2,12,22,2); rua(12,14,2,10); rua(14,18,10,2); rua(18,14,2,4)
rua(2,36,22,2); rua(12,38,2,10); rua(36,26,2,10); rua(26,36,22,2)
for c in [(i,j) for i in range(26,48) for j in range(38,48)]: R.discard(c)
assert not R&set(occ)
gate=(24,49); seen={gate}; q=deque([gate])
while q:
    x,y=q.popleft()
    for c in((x+1,y),(x-1,y),(x,y+1),(x,y-1)):
        if c in R and c not in seen: seen.add(c); q.append(c)
ok={n:any((i+a,j+b) in seen for (i,j),m in occ.items() if m==n for a,b in((1,0),(-1,0),(0,1),(0,-1))) for n,*_ in P}
print(ok); assert [n for n,v in ok.items() if not v]==['Moinho']
im=Image.new('RGB',(N*Z,N*Z+90),'#f6efdc'); d=ImageDraw.Draw(im)
F='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
f=lambda s:ImageFont.truetype(F,s)
d.rectangle((0,0,N*Z,N*Z),fill='#9cc46c')
for i,j in R: d.rectangle((i*Z,j*Z,i*Z+Z,j*Z+Z),fill='#c98a5e')
for k in range(N+1): d.line((k*Z,0,k*Z,N*Z),fill='#86ad5a'); d.line((0,k*Z,N*Z,k*Z),fill='#86ad5a')
for n,x,y,w,h,c in P:
    d.rectangle((x*Z+2,y*Z+2,(x+w)*Z-2,(y+h)*Z-2),fill=c if ok[n] else '#b8b8b8',outline='#3b2a1e',width=4)
    s=17 if w==4 else 26
    d.text(((x+w/2)*Z,(y+h/2)*Z),f'{n}\n{w} × {h}',fill='#3b2a1e',font=f(s if n!='Queijaria' else 14),anchor='mm',align='center')
d.text((37*Z,46*Z),'Sem caminho: parado',fill='#a11d1d',font=f(24),anchor='mm')
d.rectangle((24*Z,48*Z,26*Z,50*Z),fill='#3b2a1e'); d.text((25*Z,50*Z+22),'Porteira',fill='#3b2a1e',font=f(22),anchor='mm')
d.text((N*Z/2,50*Z+62),'Quatro quadras de 22 × 22 blocos, com caminhos de 2 blocos',fill='#3b2a1e',font=f(24),anchor='mm')
im.save(os.path.join(os.path.dirname(os.path.abspath(__file__)),'planta-quadras.png'))
