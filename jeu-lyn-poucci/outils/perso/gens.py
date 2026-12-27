# Les autres personnages (Rokya, Aïcha et les adultes) : pièces sculptées dans le style de Lyn, rangées une par une dans ../../perso/p/*.json
#   python gens.py [pièces…]      js/gens.js les assemble et les colore
import sys; ARG=sys.argv[1:]; sys.argv=[sys.argv[0],'repos']
import lyn; from lyn import *; from scipy.spatial import cKDTree; import fast_simplification, base64, json, os
ICI=os.path.dirname(os.path.abspath(__file__)); b64=lambda a:base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
ax=lambda p:np.abs(p)*[1,0,0]+p*[0,1,1]
# ---------- vêtements
def tronc(p,ys,rx,rz,e=2.3,cz=-.04):
    y=p[...,1]; a=np.interp(-y,[-v for v in ys],rx); b=np.interp(-y,[-v for v in ys],rz); return (np.power(np.power(np.abs(p[...,0]/a),e)+np.power(np.abs((p[...,2]-cz)/b),e)+1e-9,1/e)-1)*np.minimum(a,b)*.9
def f_mtronc(p): d=tronc(p,[7.05,6.80,6.2,5.0,4.6,3.9,2.95],[.50,.90,.95,.83,.90,1.10,1.22],[.44,.58,.70,.68,.74,.88,.96]); return smax(smax(d,p[...,1]-7.12,.35),2.95-p[...,1],.10)
def f_mbras(p,s): a,b,c=bras(s); u=(c-b)/np.linalg.norm(c-b); return smax(smin(cap(p,a,b,.37,.34),cap(p,b,c,.34,.31),.12),(p-c)@u-.02,.08)
f_manteau=lambda p:smin(f_mtronc(p),smin(f_mbras(p,1),f_mbras(p,-1),.01),.12)
def f_robe(p): d=tronc(p,[5.2,4.6,3.9,3,.6],[.84,.96,1.14,1.24,1.46],[.70,.80,.92,1.0,1.24],2.1); return smax(smax(d,p[...,1]-5.15,.10),.62-p[...,1],.08)
def f_burnous(p):
    d=tronc(p,[7.3,7.05,6.6,5.5,4.4,1.7],[.55,1.32,1.86,2.14,2.28,2.30],[.52,.80,.98,1.08,1.14,1.24],2.2); y=p[...,1]; d=np.abs(d)-.06; d=smax(d,y-7.32,.05); d=smax(d,1.7-y,.05); ou=.42+.10*(7-y); d=smax(d,-np.maximum(np.abs(p[...,0])-ou,-(p[...,2]-.2)),.08)
    return smin(d,smax(ell(p,(0,6.85,-1.0),(.72,.62,.34)),-ell(p,(0,7.35,-.95),(.45,.42,.22)),.08),.18)
def f_echarpe(p):
    d=anneau(p,(0,7.22,-.03),.60,.56,lambda a:.21+.03*S(a*3+1),rot((1,0,0),9)); q=p-A([.30,6.55,.80]); return smin(d,box(q,(0,0,0),(.20,.62,.075),.07,rot((0,0,1),8)@rot((1,0,0),-6)),.10)
f_tablier=lambda p:smax(np.maximum(np.abs(np.minimum(f_mtronc(p),1e9)-.055)-.035,-p[...,2]-.0+.15),np.maximum(np.abs(p[...,0])-(.52+.10*(6.3-p[...,1])),np.maximum(p[...,1]-6.25,3.1-p[...,1])),.03)
def bande(f,y,h): return lambda p:smax(np.abs(f(p)-.03)-.035,np.abs(p[...,1]-y)-h,.03)
# ---------- coiffures et chapeaux
def points(): # points de la calotte, sans le visage
    r=np.random.default_rng(5); n=150; i=np.arange(n)+.5; el=np.arcsin(1-1.55*i/n); az=(i*2.399963)%(2*PI)-PI; o=[]
    for a,e in zip(az,el):
        a_,e_=np.degrees(a),np.degrees(e)
        if abs(a_)<74 and e_<24+.0012*a_*a_*0: continue
        if abs(a_)<100 and e_<-12: continue
        o.append((sp(a_,e_,1.10+r.uniform(-.02,.05)),r.uniform(.19,.27)))
    return o
PT=points()
def f_boucles(p):
    d=np.full(p.shape[:-1],9.)
    for c,r in PT: d=smin(d,np.linalg.norm(p-c,axis=-1)-r,.03)
    return np.minimum(d,f_calotte(p))
CO=[(A([s*1.02,9.22,-.28]),s) for s in(1,-1)]
def f_couettes(p):
    d=np.full(p.shape[:-1],9.)
    for c,s in CO:
        for i in range(34): e=np.arcsin(1-2*(i+.5)/34); a=i*2.4; d=smin(d,np.linalg.norm(p-(c+.40*A([C(a)*C(e),S(e),S(a)*C(e)])),axis=-1)-.20,.03)
    return d
def f_noeuds(p):
    d=np.full(p.shape[:-1],9.)
    for c,s in CO:
        o=c+A([-s*.36,-.14,.10]); q=p-o; d=smin(d,np.linalg.norm(q,axis=-1)-.13,.03)
        for k in(1,-1): d=smin(d,ell(q@rot((0,0,1),k*38*s),(0,k*.27,.10),(.13,.24,.10)),.04)
    return d
def f_voile(p):
    d=ell(p,(0,8.66,-.08),(.93,1.06,1.0)); d=smin(d,cap(p,(0,7.75,-.12),(0,6.95,-.08),.60,.84),.25); d=smax(d,-ell(p,(0,8.28,1.02),(.66,.80,.72)),.10); d=smax(d,-smin(f_peau(p)-.02,ell(p,(0,8.4,.3),(.7,.8,.6)),.05),.03); return smax(d,6.72-p[...,1],.12)
def f_cheche(p):
    d=ell(p,(0,9.15,-.08),(.90,.72,.92)); d=smax(d,8.95-p[...,1],.1)
    for i,(y,r,k,t) in enumerate([(8.98,.88,.19,9),(9.13,.93,.20,-10),(9.30,.86,.20,12),(9.48,.70,.19,-9),(9.62,.47,.18,7)]): d=smin(d,anneau(p,(0,y,-.08),r,r*1.03,lambda a,k=k,i=i:k+.02*S(a*2+i),rot((0,0,1),t)),.03)
    return smin(d,cap(p,(-.72,8.9,-.55),(-.86,7.5,-.62),.16,.20),.06)
def f_casq(p):
    d=smax(ell(p,(0,8.98,-.06),(.98,.80,1.02)),8.93-p[...,1],.05); q=p-A([0,8.98,.92]); v=smax(ell((q@rot((1,0,0),14)),(0,0,0),(.74,.10,.58)),-(q[...,2]+.22),.05); return smin(smin(d,v,.05),ell(p,(0,9.78,-.06),(.07,.05,.07)),.02)
def f_toque(p):
    r=np.hypot(p[...,0],p[...,2]+.08); d=smax(np.maximum(r-.93,p[...,1]-9.55),8.95-p[...,1],.05)
    for i in range(9): a=i/9*2*PI; d=smin(d,np.linalg.norm(p-A([.62*C(a),9.85,-.08+.62*S(a)]),axis=-1)-.46,.10)
    return smin(d,ell(p,(0,10.1,-.08),(.75,.42,.75)),.12)
def f_chapeau(p):
    q=(p-A([0,9.12,-.08]))@rot((1,0,0),-5); r=np.hypot(q[...,0],q[...,2]); d=smax(smax(r-(.90-.10*q[...,1]),q[...,1]-.62,.18),-q[...,1],.05); d=smax(d,-ell(q,(0,.80,0),(.2,.22,.6)),.12); b=np.abs(q[...,1]-.02-.10*np.clip(r-.9,0,1)**1.5)-.045; return smin(d,smax(b,r-1.62,.05),.08)
f_ruban=lambda p:(lambda q:np.maximum(np.abs(np.hypot(q[...,0],q[...,2])-.925)-.035,np.abs(q[...,1]-.17)-.10))((p-A([0,9.12,-.08]))@rot((1,0,0),-5))
def f_barbe(p):
    q=ax(p); x=q[...,0]; h=7.70+.50*ss(.34,.62,x); h=h-.9*ss(.60,.74,x); d=smax(smin(f_tete(p)-.075*(1-.72*ss(.34,.62,x)),ell(p,(0,7.42,.44),(.36,.34,.30)),.12),p[...,1]-h,.05); d=smax(d,.02-p[...,2]-.0,.06); d=smax(d,7.05-p[...,1],.08)
    return smin(d,smin(cap(q,(.02,7.925,.86),(.24,7.86,.79),.052,.05),cap(q,(.24,7.86,.79),(.35,7.70,.68),.05,.07),.03),.03)
def f_lunettes(p):
    q=ax(p)-A([.355,8.27,.90]); q=q@rot((0,1,0),16); d=np.hypot(np.hypot(q[...,0],q[...,1]*1.06)-.255,q[...,2])-.024; d=np.minimum(d,cap(ax(p),(.0,8.32,.95),(.13,8.32,.945),.022)); return np.minimum(d,cap(ax(p),(.60,8.32,.80),(.80,8.26,-.05),.022))
def colle(f,P,k=8): # pose les mèches juste au-dessus d'une surface
    for _ in range(k):
        d=f(P); e=1e-3; n=np.stack([f(P+A(v)*e)-d for v in np.eye(3)],-1); n/=np.linalg.norm(n,axis=-1,keepdims=True)+1e-9; P=P+n*np.clip(.05-d,0,.3)[:,None]
    return P
def cheveux(k):
    lyn.POSE='jeu'; H=[]; r=np.random.default_rng(3); long=k=='long'; corps_=lambda p:np.minimum(f_manteau(p),f_cou(p))
    if long:
        for s in(1,-1):
            for a in np.linspace(7,62,8): e=30-a*.62+r.uniform(-3,3); meche(H,[sp(s*4,84,1.06),sp(s*(a*.7+3),62,1.11),sp(s*(a+4),44,1.15),sp(s*(a+13),e,1.13),sp(s*(a+20),e-16,1.07)],.15,.055)
            for a in np.linspace(66,178,13):
                L=5.75+r.uniform(-.15,.2)+.25*(a<90); x=S(np.radians(a)); z=C(np.radians(a)); q=[sp(s*a*.9,66,1.08),sp(s*a,38,1.13),sp(s*a,8,1.16),[s*x*.90,7.75,z*.92-.12],[s*(x*.92+.03),7.1,z*.95-.18],[s*(x*.98),6.45,z*.98-.22],[s*(x*.90+.05*S(a)),L,z*.98-.16]]
                q=A(q,float); q[3:]=colle(corps_,q[3:]); meche(H,q,.20,.075,prof=lambda t:ss(-.25,.15,t)*(1-t**4)**.6,n=44,m=12)
    else:
        for i,a in enumerate(np.linspace(-66,66,15)): sw=16; e=27+r.uniform(-3,3)-abs(a)*.30; meche(H,[sp(a*.5-20,78,1.07),sp(a*.75-10,58,1.13),sp(a+2,40,1.16),sp(a+sw*.8,e,1.09)],.16,.07)
        for s in(1,-1):
            for a in np.linspace(68,178,13): e=-6-22*ss(80,120,a)+r.uniform(-3,3); meche(H,[sp(s*a*.8,70,1.08),sp(s*a,44,1.14),sp(s*(a+2),16,1.13),sp(s*(a+3),e,1.05)],.17,.07)
    lyn.POSE='repos'; P=np.vstack([x[0] for x in H]); T=np.vstack([x[1] for x in H]); o=fini('c',P,T,'cheveux',uv=np.vstack([x[2] for x in H]))[1]; o['c']=np.clip(o['c'],.3,1)*np.vstack([x[3] for x in H])*.8; return o
G={ # pièce : (fonction, boîte, pas, triangles, matière)
 'manteau':(f_manteau,(-2.2,2.8,-1.3),(2.2,7.3,1.3),.026,9500,'haut'),'robe':(f_robe,(-1.7,.4,-1.5),(1.7,5.3,1.5),.03,5000,'haut'),'burnous':(f_burnous,(-2.6,1.5,-1.6),(2.6,7.6,1.6),.036,8000,'cape'),
 'echarpe':(f_echarpe,(-1,5.7,-1),(1,7.7,1.2),.025,2600,'echarpe'),'tablier':(f_tablier,(-1,2.9,0),(1,6.4,1.2),.025,2200,'blanc'),
 'galon':(bande(f_mtronc,3.12,.13),(-1.4,2.8,-1.2),(1.4,3.5,1.2),.022,2600,'galon'),'galonrobe':(bande(f_robe,.98,.17),(-1.8,.6,-1.6),(1.8,1.4,1.6),.024,3000,'galon'),'ceinture':(bande(f_mtronc,4.92,.12),(-1.2,4.6,-1.1),(1.2,5.2,1.1),.022,2000,'ceinture'),
 'boucles':(f_boucles,(-1.45,7.3,-1.5),(1.45,10.2,1.3),.034,13000,'cheveux'),'voile':(f_voile,(-1.2,6.5,-1.3),(1.2,9.95,1.2),.027,6000,'coiffe'),'cheche':(f_cheche,(-1.3,7.1,-1.3),(1.3,10,1.3),.027,6000,'coiffe'),
 'couettes':(f_couettes,(-1.8,8.4,-1.1),(1.8,10,.6),.032,7000,'cheveux'),'noeuds':(f_noeuds,(-1.3,8.5,-.6),(1.3,9.7,.4),.02,1800,'noeuds'),
 'casquette':(f_casq,(-1.1,8.7,-1.2),(1.1,9.95,1.7),.025,3200,'coiffe'),'toque':(f_toque,(-1.3,8.8,-1.4),(1.3,10.7,1.3),.03,4000,'blanc'),'chapeau':(f_chapeau,(-1.8,8.8,-1.9),(1.8,10,1.7),.028,4500,'coiffe'),'col':(lambda p:smax(smax(np.abs(np.hypot(p[...,0]/1.06,p[...,2]+.03)-(.47+.10*(7.3-p[...,1])))-.06,p[...,1]-(7.36-.10*p[...,2]),.05),6.85-p[...,1],.05),(-.9,6.6,-.9),(.9,7.6,.9),.02,1500,'haut'),'ruban':(f_ruban,(-1.1,9,-1.2),(1.1,9.6,1.1),.022,1600,'ceinture'),
 'barbe':(f_barbe,(-1,6.9,-.2),(1,8.6,1.2),.02,5000,'cheveux'),'lunettes':(f_lunettes,(-1,7.9,-.2),(1,8.7,1.1),.012,2600,'lunettes')}
K2=['tete','calotte','mainL','mainR','jambes','bas','chaussures','boutons','long','court']
def ao2(P,N,hors=()):
    f=lambda p:np.min([g(p)*.85 for g in(f_peau,f_manteau,f_jambes,f_dessus,f_semelle)],0); o=np.zeros(len(P))
    for h,w in [(.06,.9),(.14,.7),(.28,.5),(.5,.32)]: o+=w*np.clip(1-f(P+N*h)/(h*.8),0,1.3)
    return np.clip(1-.36*o,.25,1)
def alleger(o,n):
    P,T=o['P'],o['T']
    if n and len(T)>n*1.1:
        p,t=fast_simplification.simplify(P.astype('f4'),T.astype('i4'),target_count=n); k=cKDTree(P).query(p,3)[1]; f=nor(p,t); N=o['N'][k].mean(1); N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9; d=(N*f).sum(1)<.1; N[d]=f[d]; return dict(o,P=p.astype(float),T=t,N=N,c=o['c'][k].mean(1),uv=None if o.get('uv') is None else o['uv'][k[:,0]])
    return o
def reunit(L,m): b=np.cumsum([0]+[len(o['P']) for o in L]); return dict(P=np.vstack([o['P'] for o in L]),N=np.vstack([o['N'] for o in L]),T=np.vstack([o['T']+x for o,x in zip(L,b)]),c=np.vstack([o['c'] for o in L]),uv=None,mat=m)
def faire(k):
    if k in G:
        f,lo,hi,h,n,m=G[k]; P,T=mc(f,lo,hi,h); T=oriente(P,T,f); N=nor(P,T); az=np.arctan2(P[:,2],P[:,0]); y=P[:,1]; g=0; c=None
        if k=='manteau':
            br=np.abs(P[:,0])>.95; g=.016*fbm(P*[1,.7,1],3)+(~br)*(-.03*np.exp(-((y-4.92)/.10)**2)+.030*S(az*11+S(y*2))*ss(4.7,3.2,y)); g=g-.035*np.exp(-(P[:,0]/.018)**2)*(P[:,2]>.2)*(y<7)
            for s in(1,-1): b=bras(s)[1]; g=g+.03*S(P@A([3,15,5]))*np.exp(-(np.linalg.norm(P-b,axis=1)/.45)**2)
        elif k=='robe': g=(.05*S(az*12+.6*S(y*1.3))+.02*S(az*23+1))*ss(5.0,2.2,y)
        elif k=='burnous': g=(.06*S(az*13+S(y*.9)))*ss(6.6,4,y)+.015*fbm(P,2.5)
        elif k=='echarpe': g=.022*S(P@A([9,14,5]))*(y>6.95)+.012*fbm(P,4); c=np.where((((y*4.2)%1<.22)&(y<6.95))[:,None],A([1.,1,1]),.72)
        elif k in('voile','cheche'): g=.018*S(P@A([6,17,4])+2*S(P[:,0]*3))+.01*fbm(P,3)
        elif k in('boucles','couettes'): g=.018*S(np.linalg.norm(P*[1,1.1,1],axis=1)*46+3*S(P@A([5,7,4])))
        elif k=='barbe': g=.020*S(P[:,0]*46+3*S(y*6))*(P[:,2]>.1)
        elif k in('galon','galonrobe'):
            y0,hh=(3.12,.13) if k=='galon' else (.98,.17); u=(az/(2*PI)*(26 if k=='galon' else 30))%1; v=(y-y0)/hh; los=np.abs(u-.5)*2+np.abs(v)*.95; i=((az/(2*PI)*(26 if k=='galon' else 30))//1%3).astype(int); c=np.where((los<.78)[:,None],A([[.93,.62,.10],[.95,.90,.80],[.10,.45,.32]])[i],A([.045,.035,.05])); c=np.where((los<.30)[:,None],A([.65,.05,.05]),c); n=0 if k=='x' else n*3
        P=P+N*np.asarray(g)[...,None] if np.ndim(g) else P; N=nor(P,T); a=ao2(P+N*.02,N); c=(np.ones((len(P),3)) if c is None else c)*a[:,None]
        if k in('boucles',): c=c*(.55+.45*ss(1.0,1.32,np.linalg.norm((P-HC)/HR,axis=1)))[:,None]*.9
        if m=='cheveux': uv=np.c_[az*2,y*.6]
        else: uv=None
        o=dict(P=P,N=N,T=T,c=c,uv=uv,mat=m)
    elif k in('long','court'): o=cheveux(k); n=0
    elif k=='boutons':
        L=[bille((0.16,y,surf(f_mtronc,.16,y)+.03),(.1,.05,1),.062,.04,'boutons','b')[1] for y in(6.45,5.85,5.35,4.35,3.75)]; o=reunit(L,'boutons'); n=0
    else:
        q=dict(tete='peau',calotte='calotte',mainL='hL',mainR='hR',jambes='jambes',bas='bas',col='col'); n=dict(tete=6500,calotte=900,mainL=2200,mainR=2200,jambes=4600,bas=900,col=1200,chaussures=7000)[k]
        if k=='chaussures':
            L=[alleger(piece(z)[1],m) for z,m in(('semelle',2400),('dessus',5200),('languette',300))]; g=[(o['c'].copy(),o)[1] for o in L]; o=reunit(L,'chaussures'); n=0; s=o['P'][:,1]<.24
            lu=o['c'].mean(1,keepdims=True); o['c']=np.where(s[:,None],lu*A([1,1,1]),np.clip(lu/.45,0,1)*.9); o['c']=np.c_[o['c']]; o['semelle']=s
        else: o=piece(q[k])[1]
        if k=='jambes': o['mat']='pantalon'; o['P'][:,0]*=1-.16*ss(2.6,3.5,o['P'][:,1])
        elif k=='bas': o['mat']='pantalon'; X=np.sign(o['P'][:,0])*.91; o['P'][:,0]=X+(o['P'][:,0]-X)*1.16; o['P'][:,2]=-.08+(o['P'][:,2]+.08)*1.16
        elif k=='col': o['mat']='haut'
        if k=='tete':
            y,z,x=o['P'][:,1],o['P'][:,2],np.abs(o['P'][:,0]); o['N']=o['N']; o['uv']=np.clip(o['uv'],.012,.988); d=o['c'].mean(1)<.25; o['c'][d]=o['c'][d]*3+.12
    if k!='boutons': o=alleger(o,n)
    P=o['P']; x,y,z=P.T; W=np.zeros((len(P),len(OS))); put=lambda b,w:W.__setitem__((slice(None),ib[b]),W[:,ib[b]]+w); gd=ss(-.12,.12,x); gl=ss(-.7,.7,x)
    def bras_(tor=None):
        for s,b in((1,'L'),(-1,'R')):
            a,m,c=bras(s); e1=(m-a)/np.linalg.norm(m-a); t=np.where(((P-m)@(c-m))>0,1+((P-m)@(c-m))/((c-m)@(c-m)),((P-a)@(m-a))/((m-a)@(m-a))); ds=np.minimum(cap(P,a,m,.37),cap(P,m,c,.34)); near=ss(.16,.02,ds)*ss(.68,.98,np.abs(x))*(x*s>0); e=ss(.72,1.28,t); q=ss(-.25,.35,t); put('avant'+b,near*e); put('bras'+b,near*(1-e)*q); W[:,ib['tor']]+=near*(1-e)*(1-q)
    if k in('calotte','boucles','couettes','noeuds','court','cheche','casquette','toque','chapeau','ruban','barbe','lunettes'): put('tete',1)
    elif k=='tete': h=ss(7.05,7.42,y); put('tete',h); put('tor',1-h)
    elif k=='long': h=ss(6.6,7.7,y); put('tete',.35+.65*h); put('tor',.65*(1-h))
    elif k=='voile': h=ss(7.1,7.6,y); put('tete',h); put('tor',1-h)
    elif k in('manteau','galon'):
        if k=='manteau': bras_()
        r=1-W.sum(1); h=ss(4.5,3.0,y)*.45; put('tor',r*(1-h)); put('hancheL',r*h*gl); put('hancheR',r*h*(1-gl))
    elif k in('robe','galonrobe','burnous'):
        h=ss(4.6,3.2,y)*(.55 if k!='burnous' else .8); g=ss(3.2,1.6,y)*(1 if k!='burnous' else 1); put('tor',1-h)
        for s,b in((gl,'L'),(1-gl,'R')): put('hanche'+b,h*(1-g)*s); put('genou'+b,h*g*s)
        if k!='burnous':
            W[:,ib['tor']]*=(1-g); d=1-W.sum(1); put('genouL',d*gl); put('genouR',d*(1-gl)); f=ss(2.0,1.0,y)*.85; W*=(1-f)[:,None]; put('piedL',f*gl); put('piedR',f*(1-gl))
        else: W[:,ib['tor']]*=(1-g); d=1-W.sum(1); put('genouL',d*gl); put('genouR',d*(1-gl))
    elif k=='mainL': put('avantL',1)
    elif k=='mainR': put('avantR',1)
    elif k=='jambes':
        h=ss(4.15,3.35,y); g=ss(2.75,1.95,y)
        for s,b in((gd,'L'),(1-gd,'R')): put('hanche'+b,h*(1-g)*s); put('genou'+b,h*g*s)
        put('corps',1-h)
    elif k=='bas': f=ss(1.35,1.05,y); [(put('pied'+b,f*s),put('genou'+b,(1-f)*s)) for s,b in((gd,'L'),(1-gd,'R'))]
    elif k=='chaussures': put('piedL',gd); put('piedR',1-gd)
    else: put('tor',1)
    P=P*.1286; lo,hi=P.min(0),P.max(0); c=o['c']; m=np.maximum(c.max(0),1e-4) if o['mat'] in('visage','main','cheveux') else A([1.,1,1]); j=np.argsort(-W,1)[:,:4]; w=np.take_along_axis(W,j,1); w/=w.sum(1,keepdims=True); w8=np.round(w*255); w8[:,0]+=255-w8.sum(1); T=o['T']
    d=dict(nom=k,mat=o['mat'],n=len(P),lo=lo.round(5).tolist(),d=(hi-lo).round(6).tolist(),k=m.tolist(),p=b64(np.round((P-lo)/(hi-lo)*65535).astype('<u2')),N=b64(np.round(o['N']*127).astype('i1')),c=b64(np.round(np.clip(c/m,0,1)*255).astype('u1')),uv=None if o.get('uv') is None else b64(o['uv'].astype('<f4')),j=b64(j.astype('u1')),w=b64(w8.astype('u1')),i=b64(T.astype('<u2' if len(P)<65536 else '<u4')))
    if 'semelle' in o: d['semelle']=True
    os.makedirs(f'{ICI}/../../perso/p',exist_ok=True); f=f'{ICI}/../../perso/p/{k}.json'; json.dump(d,open(f,'w')); return k,len(T),os.path.getsize(f)//1024
OS=[('corps',-1,(0,0,0)),('tor',0,(0,4.0,0)),('tete',1,(0,7.35,-.05)),('brasL',1,(1.0,6.62,0)),('brasR',1,(-1.0,6.62,0)),('avantL',3,(1.5,5.5,-.05)),('avantR',4,(-1.5,5.5,-.05)),('hancheL',0,(.55,3.8,-.02)),('hancheR',0,(-.55,3.8,-.02)),('genouL',7,(.74,2.35,0)),('genouR',8,(-.74,2.35,0)),('piedL',9,(.92,1.12,-.08)),('piedR',10,(-.92,1.12,-.08))]
ib={b[0]:i for i,b in enumerate(OS)}
if __name__=='__main__':
    json.dump([[n,p,(A(x)*.1286).round(5).tolist()] for n,p,x in OS],open(f'{ICI}/../../perso/p/os.json','w')) if os.path.isdir(f'{ICI}/../../perso/p') else os.makedirs(f'{ICI}/../../perso/p')
    json.dump([[n,p,(A(x)*.1286).round(5).tolist()] for n,p,x in OS],open(f'{ICI}/../../perso/p/os.json','w'))
    with ProcessPoolExecutor(4) as ex:
        for r in ex.map(faire,ARG or list(G)+K2): print(*r,flush=True)
