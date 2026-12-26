"""Compara clientes, veiculos, insumos e peixes (paginas 16, 21 e 22, em docs). Numeros de partida."""
import sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import simulador_fazenda as S
# veiculo: cargas, combustivel por minuto rodado
V={'Caminhonete velha':(10,8),'Caminhonete nova':(20,14)}
# cliente: preco, minutos so de ida
C={'Busca na fazenda':(.90,0),'Dona Zuleide':(1.0,0),'Padaria do Largo':(1.10,1),'Feira':(1.20,2),'Restaurante da estrada':(1.40,4)}
CARGA=360   # 40 ovos de R$ 9
print('10 cargas de ovos, caminhonete velha: liquido, % do preco base e liquido por minuto de viagem')
for n,(p,m) in C.items():
    q,g=V['Caminhonete velha']; bruto=q*CARGA*p; liq=bruto-g*2*m
    print(f'  {n:24}{bruto:8.0f}{liq:8.0f}{liq/(q*CARGA):7.0%}', '' if not m else f'{(liq-q*CARGA*.9)/(2*m):7.0f} por min acima da busca na fazenda')
print('racao: comprada 30% do valor; milho proprio 22%; moinho proprio 15%')
for n,c in (('comprada',.30),('com milharal',.22),('com moinho',.15)): print(f'  {n:14}{(1-c)/.70:6.0%} da renda do Catalogo')
print('lavoura: nada 100%; adubo da composteira +15%; fertilizante +25% e custa 8%; os dois +32% e custa 8%')
for n,g,c in (('nada',1,0),('composteira',1.15,0),('fertilizante',1.25,.08),('os dois',1.32,.08)): print(f'  {n:14}{g-c:6.0%}')
print('lago, nivel 1: 300 peixes em 12 h')
b=7400/.7*12/300; print(f'  preco da tilapia viva para dar R$ 7.400/h: {b:.0f}')
for f in (0,.4): print(f'  pesque e pague com {f:.0%} dos peixes a +40%: {((1-f)+f*1.4-.3)/.7:.0%} da renda')
base=S.P[:]
for m in (1,.9,1.2):
    S.P=[(n,l,c,r*m) for n,l,c,r in base]
    h,*_=S.run(3,days=200); print(f'renda x{m}: dia do nivel',{k:h.get(k,(">200",))[0] for k in (5,10,18,26,36,50)})
