"""Simulador da economia do Tycoon (página 03). Uso: python3 simulador.py
Comprador guloso por tempo de retorno; toque manual com 70% de aproveitamento;
recomeça quando ganha >=10 Sementes e pelo menos dobra o total; ganho contínuo.
Inclui encomendas, mutirão e vantagens (extras=True). Noite de até 10 h.
26/12/2026: limite fora do jogo passou de 4 h para 8 h."""
import math,sys
N=10
t=[1,3,6,12,20,30,45,60,60,60]  # duração do ciclo (s)
g=[1.07,1.15,1.14,1.13,1.12,1.11,1.10,1.09,1.08,1.07]
costs=[4,30,500,8600,104000,1.24e6,1.49e7,1.79e8,2.15e9,2.58e10]
REC=[1,10,60,360,1800,8100,36450,145800,437400,1312200]  # receita por ciclo, nível 1
# total de Sementes -> vantagem
PERKS={'nivel':10,'cap1':40,'g1':85,'cap2':175,'g23':350,'imp90':700}
MS=[25,50,100,200,300,400]
def run(revs,PB,PD,days=30,sess=5,smin=5,cap=8,eff=.5,thr=1.0,verbose=True,extras=True,perks=PERKS):
    pts=0;life=0;nres=0;T=0;log=[]
    def fresh(): return dict(l=[10 if extras and pts>=perks['nivel'] else 1]+[0]*(N-1),m=[extras and pts>=(perks['g1'] if i==0 else perks['g23'] if i<3 else 1e99) for i in range(N)],u=[0]*N,cash=0.0,runE=0.0,start=T,opened={0:0.0},act=0.0)
    s=fresh()
    def mult(i):
        n=s['l'][i];k=sum(n>=x for x in MS)
        return 2**k*3**s['u'][i]*(1+PB*pts)
    def rate(i,auto): 
        if s['l'][i]==0: return 0
        r=revs[i]/t[i]*s['l'][i]*mult(i)
        return r*(1 if s['m'][i] else (0 if auto else .7))
    act=0;quarto=False;ns=0
    def buy():
        while True:
            best=None
            tot=sum(rate(i,False) for i in range(N))
            for i in range(N):
                n=s['l'][i]
                if n==0 and i>0 and s['l'][i-1]==0: continue
                cost=costs[i]*g[i]**n
                before=rate(i,False); s['l'][i]+=1; 
                gain=(revs[i]/t[i]*mult(i) if n==0 else 0) or rate(i,False)-before
                s['l'][i]-=1
                nx=next((x for x in MS if x>n),None)
                if nx and n: # value toward milestone
                    k=nx-n; cb=costs[i]*g[i]**n*(g[i]**k-1)/(g[i]-1)
                    gb=before*(2*nx/n-1)
                    if gb/cb>gain/cost: gain=gb/cb*cost
                cand=[(cost/gain,cost,'l',i)]
                if n and not s['m'][i]: cand.append((10*costs[i]/(before*.43+before*3),10*costs[i],'m',i))
                if n and s['u'][i]<5:
                    uc=costs[i]*100*50**s['u'][i]; cand.append((uc/(before*2),uc,'u',i))
                for x in cand:
                    w=max(0,x[1]-s['cash'])/max(tot,1e-9)
                    x=(x[0]+w,)+x[1:]
                    if best is None or x<best: best=x
            if best[1]>s['cash']: return
            s['cash']-=best[1];k,i=best[2],best[3]
            if k=='l':
                s['l'][i]+=1
                if s['l'][i]==1: s['opened'][i]=act
            elif k=='m': s['m'][i]=True
            else: s['u'][i]+=1
    first={}
    gap=24*3600/sess
    for d in range(days):
        for q in range(sess):
            if d or q:
                h=cap+(2 if extras and pts>=perks['cap1'] else 0)+(2 if extras and pts>=perks['cap2'] else 0)
                off=min(gap-smin*60, h*3600)
                if q==0: off=min(h,10 if sess>1 else 24)*3600  # noite
                e=sum(rate(i,True) for i in range(N))*off*eff
                s['cash']+=e;s['runE']+=e
            sec=0;ns+=1
            if extras and quarto:  # encomendas: 2 comuns por sessao, 1 especial a cada 3
                e=sum(rate(i,False) for i in range(N))*(2*180+(600 if ns%3==0 else 0)); s['cash']+=e;s['runE']+=e
            while sec<smin*60:
                buy(); e=sum(rate(i,False) for i in range(N))*(2 if extras and quarto and sec<(90 if pts>=perks['imp90'] else 60) else 1); quarto=quarto or s['l'][3]>0; s['cash']+=e;s['runE']+=e;sec+=1;act+=1
                for i in s['opened']: first.setdefault(i,(act,d+1,q+1))
            newp=math.floor(math.sqrt((life+s['runE'])/PD))-pts
            if newp>=10 and newp>=thr*pts:
                life+=s['runE'];nres+=1
                log.append((nres,d+1,q+1,newp,pts+newp,'%.1e'%s['runE'],max(i for i in range(N) if s['l'][i])+1))
                pts+=newp; s=fresh()
    if verbose:
        print('unlock',[(i+1,)+first[i] for i in sorted(first)])
        for x in log: print(x)
    return first,log,s,pts
if __name__=='__main__':
    for lab,kw in {'5 sessoes/dia':{},'3 sessoes/dia':dict(sess=3),'1 sessao/dia':dict(sess=1)}.items():
        print('==',lab,'| unlock: (producao, segundos ativos, dia, sessao) | safra: (n, dia, sessao, ganho, total, receita, producoes)')
        run(REC,.05,1e9,**kw)
