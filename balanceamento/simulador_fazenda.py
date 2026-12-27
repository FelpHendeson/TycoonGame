"""Simulador da economia da fazenda (pagina 03, em docs). Uso: python3 simulador_fazenda.py
Modelo agregado: cada producao rende R$/h, para quando o estoque enche, e so rende longe do jogo se tiver funcionario.
Experiencia = valor produzido. O jogador compra o que se paga mais rapido entre o que o nivel libera."""
import sys
# nome, nivel que libera, custo inicial, receita liquida por hora no nivel 1
P=[("Granja: ovos",1,810,900),
   ("Horta de alface",2,1400,1500),
   ("Horta de rucula",3,1900,1800),
   ("Granja: criacao",3,2400,1800),
   ("Horta de couve",4,2400,1700),
   ("Milharal",5,4200,2600),
   ("Pomar",7,7300,3700),
   ("Apiario",8,13000,5200),
   ("Lago de peixes",9,22000,7400),
   ("Curral leiteiro",10,38000,10000),
   ("Ovelhas",12,66000,15000),
   ("Codornas e patos",13,110000,21000),
   ("Soja e trigo",15,200000,30000),
   ("Queijaria",16,340000,43000),
   ("Gado de corte",18,590000,60000),
   ("Moinho e racao",19,1000000,86000),
   ("Cafezal",21,1800000,120000),
   ("Fabrica de conservas",23,3100000,170000),
   ("Haras",25,5300000,250000),
   ("Casa de doces",26,9200000,350000),
   ("Visitacao: aves",28,16000000,500000),
   ("Pousada",31,28000000,700000),
   ("Restaurante rural",33,48000000,1000000),
   ("Recinto da onca",36,83000000,1400000),
   ("Recinto do leao",40,140000000,2000000),
   ("Marca e exportacao",44,250000000,2900000)]
# experiencia acumulada para chegar em cada nivel (posicao = nivel)
XP=[0, 0, 30, 150, 2200, 6300, 210000, 670000, 1500000, 2700000, 4500000, 8500000, 12000000, 18000000, 26000000, 34000000, 46000000, 62000000, 79000000, 120000000, 180000000, 240000000, 320000000, 410000000, 530000000, 650000000, 830000000, 1100000000, 1400000000, 1900000000, 2300000000, 2800000000, 3400000000, 4000000000, 4900000000, 5800000000, 6700000000, 8200000000, 9800000000, 11000000000, 13000000000, 15000000000, 18000000000, 20000000000, 22000000000, 26000000000, 29000000000, 32000000000, 36000000000, 39000000000, 42000000000]
MAXL=10
def run(sess=3,minutes=10,days=180,cap=8,manual=1.0,wage=.20,sinks=.25,loss=.03):
    lv=[0]*len(P);st=[False]*len(P);cash=2000.;xp=0.;lvl=1;hist={1:0};opened={};inc=[];caixa=[]
    gap=24/sess-minutes/60
    rate=lambda i:P[i][3]*(1+.5*(lv[i]-1)) if lv[i] else 0
    def buy():
        nonlocal cash
        while True:
            best=None
            for i,(n,ul,c,r) in enumerate(P):
                if ul>lvl: continue
                if lv[i]==0: x=(c/r,c,i,'n')
                else:
                    x=None
                    if lv[i]<MAXL:
                        k=c*.6*1.38**(lv[i]-1); x=(k/(r*.5),k,i,'u')
                    if not st[i] and lvl>=4:
                        k=c*.8; y=(k/(rate(i)*4),k,i,'f'); x=min(x,y) if x else y
                if x and (best is None or x<best): best=x
            if not best or best[1]>cash: return
            cash-=best[1];i=best[2]
            if best[3]=='f': st[i]=True
            else:
                lv[i]+=1
                if best[3]=='n': opened[P[i][0]]=(day+1,s+1)
    def earn(v):
        nonlocal cash,xp,lvl
        xp+=v; cash+=v*(1-loss)*(1-sinks)
        while lvl<50 and xp>=XP[lvl+1]: lvl+=1; hist[lvl]=(day+1,s+1,t if s==0 and day==0 else None)
    day=s=0;t=0
    for day in range(days):
        d0=xp
        for s in range(sess):
            t=0
            if day or s:
                earn(sum(rate(i)*(min(gap,min(20,cap+.5*(lvl-4)))*(1-wage) if st[i] else min(gap,manual)) for i in range(len(P))))
            for t in range(1,minutes*4+1):
                buy(); earn(sum(rate(i) for i in range(len(P)))/240)
        inc.append(xp-d0);caixa.append(cash)
    return hist,opened,lv,caixa,inc
if __name__=='__main__':
    for n,u,c,r in P: print(f'{n:24} nivel {u:2}  custo {c:>12,}  renda/h {r:>10,}')
    for ss in (5,3,1):
        h,o,l,c,inc=run(ss,days=200)
        print('\n==',ss,'sessoes de 10 min por dia')
        print('dia em que chega ao nivel:',{k:h.get(k,('>200',))[0] for k in (2,5,10,18,26,36,50)})
        print('dia em que abre:',{k:v[0] for k,v in o.items()})
        print('dinheiro parado, em dias de renda:',{d:round(c[d-1]/inc[d-1],1) for d in (5,10,20,30,50,80,100)})
        print('minutos ate cada nivel na 1a sessao:',{k:h[k][2]/4 for k in h if h[k] and h[k][2]})
