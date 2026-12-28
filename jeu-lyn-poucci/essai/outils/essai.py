# Pièces de l'essai : main détendue et pull d'Aïcha.  python essai.py
import gens, lyn; from gens import *
def f_mainD(p,s):
    c,u,w,n=lyn.repere(s); q=np.stack([(p-c)@u,(p-c)@w,(p-c)@n],-1)/1.13; d=cap(q,(-.12,0,0),(.12,0,0),.145,.165); d=smin(d,box(q,(.30,.0,.0),(.19,.23,.115),.11),.10)
    for i in range(4): # doigts : un peu plus repliés vers l'auriculaire
        y=.175-.120*i; L=[.94,1.04,.98,.80][i]; k=.75+.20*i; P=[(.42,y,.02),(.42+.21*L,y*1.04,-.035*k),(.42+.36*L,y*1.02,-.13*k),(.42+.44*L,y*.98,-.235*k)]
        for a,b,r0,r1 in zip(P[:-1],P[1:],(.078,.073,.068),(.073,.068,.060)): d=smin(d,cap(q,a,b,r0,r1),.024)
    for a,b in zip([(.10,.16,-.05),(.29,.29,-.12)],[(.29,.29,-.12),(.47,.30,-.19)]): d=smin(d,cap(q,a,b,.092,.072),.05)
    return d*1.13
lyn.F['hL']=lambda p:f_mainD(p,1); lyn.F['hR']=lambda p:f_mainD(p,-1); lyn.POSE='repos'
def f_buste(p): return smax(smax(tronc(p,[7.05,6.80,6.2,5.0,4.3,3.75,3.45],[.50,.88,.95,.93,1.0,1.03,.98],[.44,.58,.72,.76,.82,.84,.80],2.3),p[...,1]-7.12,.35),3.50-p[...,1],.10)
def f_br(p,s):
    a,b,c=bras(s); u=(c-b)/np.linalg.norm(c-b); m=(a+b)/2+A([s*.03,0,0]); d=smin(cap(p,a-A([s*.05,.03,0]),m,.375,.335),cap(p,m,b,.335,.285),.06); d=smin(d,cap(p,b,b+(c-b)*.35,.29,.30),.08); d=smin(d,cap(p,b+(c-b)*.35,c,.30,.245),.06); d=smax(d,(p-c)@u-.0,.05)
    t=(p-c)@u; ra=np.linalg.norm((p-c)-t[...,None]*u,axis=-1); return smin(d,np.maximum(np.abs(ra-.262)-.035,np.abs(t+.10)-.085)-.012,.02)
f_tun=lambda p:smin(f_buste(p),smin(f_br(p,1),f_br(p,-1),.01),.14)
def sort(k,o,W):
    P=o['P']*.1286; lo,hi=P.min(0),P.max(0); j=np.argsort(-W,1)[:,:4]; w=np.take_along_axis(W,j,1); w/=w.sum(1,keepdims=True); w8=np.round(w*255); w8[:,0]+=255-w8.sum(1); d=dict(nom=k,mat=o['mat'],n=len(P),lo=lo.round(5).tolist(),d=(hi-lo).round(6).tolist(),k=(m_:=np.maximum(o['c'].max(0),1e-4) if o['mat']=='main' else A([1.,1,1])).tolist(),p=b64(np.round((P-lo)/(hi-lo)*65535).astype('<u2')),N=b64(np.round(o['N']*127).astype('i1')),c=b64(np.round(np.clip(o['c']/m_,0,1)*255).astype('u1')),uv=None,j=b64(j.astype('u1')),w=b64(w8.astype('u1')),i=b64(o['T'].astype('<u2')))
    json.dump(d,open(f'{ICI}/../../perso/p/{k}.json','w')); print(k,len(o['T']),flush=True)
def pull(): # un pull en maille : côtes en bas, aux poignets
    P,T=mc(f_tun,(-2.2,3.2,-1.4),(2.2,7.3,1.4),.024); T=oriente(P,T,f_tun); N=nor(P,T); x,y,z=P.T; az=np.arctan2(z,x); br=np.abs(x)>1.02; tr=~br; bas=ss(4.08,3.88,y)*tr
    g=.012*fbm(P*[1,.7,1],3)+tr*(1-bas)*(.016*S(y*6.5+1.6*S(az*2))*ss(5.6,4.4,y)+.030*np.exp(-((y-4.05)/.10)**2))+bas*(.013*S(az*52)-.02)
    for s in(1,-1):
        a,b,c=bras(s); u=(c-b)/np.linalg.norm(c-b); t=(P-b)@u; cote=x*s>.9; g=g+cote*(.022*S(t*15+1.6*S(az*2)+z*5)*np.exp(-(t/.42)**2)+.010*S(t*12+z*6)*np.exp(-((t-.70)/.28)**2)); e1=np.cross(u,[0,.3,1.]); e1/=np.linalg.norm(e1); e2=np.cross(u,e1); an=np.arctan2((P-c)@e1,(P-c)@e2); g=g+cote*(np.abs((P-c)@u+.10)<.10)*.010*S(an*22)
    P=P+N*g[:,None]; N=nor(P,T); a=ao2(P+N*.02,N); c=np.ones((len(P),3)); c=c*A([.50,.045,.085]); o=alleger(dict(P=P,N=N,T=T,c=c*a[:,None],uv=None,mat='maille'),12500)
    P=o['P']; x=P[:,0]; W=np.zeros((len(P),len(OS))); put=lambda b,w:W.__setitem__((slice(None),ib[b]),W[:,ib[b]]+w)
    for s,b in((1,'L'),(-1,'R')):
        a,m,c=bras(s); e1=(m-a)/np.linalg.norm(m-a); t=np.where(((P-m)@(c-m))>0,1+((P-m)@(c-m))/((c-m)@(c-m)),((P-a)@(m-a))/((m-a)@(m-a))); ds=np.minimum(cap(P,a,m,.37),cap(P,m,c,.32)); near=ss(.18,.02,ds)*ss(.66,1.0,np.abs(x))*(x*s>0)*ss(4.0,4.3,P[:,1]); e=ss(.66,1.34,t); q=ss(-.30,.42,t); put('avant'+b,near*e); put('bras'+b,near*(1-e)*q); W[:,ib['tor']]+=near*(1-e)*(1-q)
    r=1-W.sum(1); h=ss(4.7,3.6,P[:,1])*.40*(np.abs(x)<1.3); gl=ss(-.45,.45,x); put('tor',r*(1-h)); put('hancheL',r*h*gl); put('hancheR',r*h*(1-gl)); sort('pull',o,W)
def autre(k):
    if k in('mainL','mainR'): # sculpte, puis range sous un nouveau nom
        o=alleger(lyn.piece('hL' if k=='mainL' else 'hR')[1],2600); W=np.zeros((len(o['P']),len(OS))); W[:,ib['avant'+k[-1]]]=1; sort(k+'d',o,W)
if __name__=='__main__':
    with ProcessPoolExecutor(4) as ex: L=[ex.submit(pull),ex.submit(autre,'mainL'),ex.submit(autre,'mainR')]; [l.result() for l in L]
