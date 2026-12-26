"""Compara o que rende cada destino da galinha, por vaga ocupada e por hora (pagina 20, em docs).
Escala: 1 dia real = 6 minutos de jogo. Valores ja sem racao."""
OVO=9; POR_HORA=10; POEDEIRA=OVO*POR_HORA
CHOCO=2; CRIA=3; RECRIA=3; ENGORDA=6   # horas (21, 30, 30 e 60 dias reais, arredondado)
NINHADA=12; GALO_CADA=12
VAGA_PINTO=.5
print('so ovos, no cercado      ',POEDEIRA)
print('so ovos, com galo no lote ',round(POEDEIRA*GALO_CADA/(GALO_CADA+1),1))
print('so ovos, soltas           ',round(POEDEIRA*1.25*.90*.97,1),'(+25% preco, 10% dos ovos escondidos, 3% de perda)')
mae=(CHOCO+CRIA)*POEDEIRA/NINHADA           # a mae para de por enquanto choca e cria
def destino(nome,preco,horas_pinto,horas_adulto,chocadeira=False):
    vagas=horas_pinto*VAGA_PINTO+horas_adulto
    v=preco-OVO-(0 if chocadeira else mae)
    print(f'{nome:26}',round(v/vagas,1),'| pronto em',CHOCO+horas_pinto+horas_adulto,'h')
for ch in (False,True):
    print('-- chocadeira' if ch else '-- choco natural')
    destino('pintinho vivo',165,CRIA,0,ch)
    destino('frango vivo',900,CRIA+RECRIA,ENGORDA,ch)
    destino('franga pronta para por',1100,CRIA+RECRIA,ENGORDA+2,ch)
