# Les animaux du jeu, sculptés dans le style de Poucci : une peau avec squelette par animal, rangée dans ../../perso/b/<nom>.json
#   python betes.py [noms…]      js/betes.js les colore, leur peint les yeux et la bouche, et les anime
# Unité : le décimètre. Repère : y vers le haut, z vers l'avant.
import sys, os, json, base64
from sc import *; from scipy.spatial import cKDTree; import fast_simplification
from concurrent.futures import ProcessPoolExecutor
ICI=os.path.dirname(os.path.abspath(__file__)); b64=lambda a:base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
L=lambda h:A([((int(h[i:i+2],16)/255+.055)/1.055)**2.4 for i in(1,3,5)])
sy=lambda p:np.abs(p)*[1,0,0]+p*[0,1,1]; BL,NO,RO=L('#fffaf0'),L('#1b1716'),L('#eda39c')
norme=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12)
def grad(f,P,e=.01): return norme(np.stack([f(P+A(v)*e)-f(P-A(v)*e) for v in np.eye(3)],-1))
def tore(p,c,R,r,M=None,a=1.):
    q=p-A(c); q=q if M is None else q@M; return np.hypot(np.hypot(q[...,0],q[...,2]/a)-R,q[...,1])-r
def pointe(p,a,b,w,e,av=(0,0,1),ex=.75): # oreille ou aile : une lame qui s'affine de a vers b
    a,b=A(a,float),A(b,float); y=b-a; l=np.linalg.norm(y); y=y/l; x=norme(np.cross(y,A(av,float))); z=np.cross(x,y); q=(p-a)@np.stack([x,y,z],1); t=np.clip(q[...,1]/l,0,1); W=w*(1-t)**ex*(1-.35*(1-t)**6)+.05; E=e*(1-.55*t); d=(np.hypot(q[...,0]/W,q[...,2]/E)-1)*np.minimum(W,E); return smax(d,np.maximum(q[...,1]-l,-q[...,1]-.15),.12)
def fil(p,pts,r0,r1): # un fil de capsules : queue, bras, corne
    n=len(pts)-1; r=np.linspace(r0,r1,n+1); d=cap(p,pts[0],pts[1],r[0],r[1])
    for i in range(1,n): d=smin(d,cap(p,pts[i],pts[i+1],r[i],r[i+1]),.05)
    return d
def courbe(pts,n):
    P=A(pts,float); t=np.linspace(0,len(P)-1,n); i=np.clip(t.astype(int),0,len(P)-2); u=(t-i)[:,None]; g=lambda k:P[np.clip(k,0,len(P)-1)]; a,b,c,d=g(i-1),g(i),g(i+1),g(i+2); return .5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u**3)
bruit=lambda P,k,g=0:(S(P@A([1.,2.3,-1.4])*k+g)+S(P@A([-1.9,.7,1.6])*k*1.3+1+g)+S(P@A([.6,-1.5,2.2])*k*.8+2))/3
def melange(c,d,m): m=np.clip(m,0,1)[:,None]; return c*(1-m)+d*m
def plein(P,c): return np.tile(A(c),(len(P),1))
def affine(P,T,l): # coupe en deux les arêtes trop longues : les couleurs y gagnent en netteté
    for _ in range(5):
        E=np.sort(np.vstack([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]),1); U,inv=np.unique(E,axis=0,return_inverse=True); g=np.linalg.norm(P[U[:,0]]-P[U[:,1]],axis=1)>l
        if not g.any(): break
        ix=np.full(len(U),-1); ix[g]=len(P)+np.arange(g.sum()); P=np.vstack([P,(P[U[g,0]]+P[U[g,1]])/2]); n=len(T); m=ix[inv.reshape(3,n).T]; k=(m>=0).sum(1); o=[T[k==0]]
        t,q=T[k==3],m[k==3]; o+=[np.c_[t[:,0],q[:,0],q[:,2]],np.c_[q[:,0],t[:,1],q[:,1]],np.c_[q[:,2],q[:,1],t[:,2]],q]
        for j in range(3):
            a,b,c=j,(j+1)%3,(j+2)%3; h=(k==1)&(m[:,a]>=0); t,q=T[h],m[h,a]; o+=[np.c_[t[:,a],q,t[:,c]],np.c_[q,t[:,b],t[:,c]]]
            h=(k==2)&(m[:,c]<0); t,q,w=T[h],m[h,a],m[h,b]; o+=[np.c_[q,t[:,b],w],np.c_[t[:,a],q,w],np.c_[t[:,a],w,t[:,c]]]
        T=np.vstack(o)
    return P,T
class Bete:
    def __init__(s,nom,os_,h=.065,n=9000,k=.22,poil=.018,mat='poil'): s.nom=nom; s.os=os_; s.i={b[0]:j for j,b in enumerate(os_)}; s.parts=[]; s.ext=[]; s.brut=[]; s.dec=[]; s.h=h; s.n=n; s.k=k; s.poil=poil; s.mat=mat; s.creux=[]; s.meta={}; s.tasse=0; s.fin=.42
    def p(s,os_,f,k=None,nom=None): s.parts.append((os_,f,k or s.k,nom)); return s
    def creuse(s,f,k=.1): s.creux.append((f,k)); return s
    def e(s,os_,f,c,mat='poil',n=700,h=.05,poil=0): s.ext.append((os_,f,c,mat,n,h,poil)); return s
    def f(s,p):
        d=None
        for _,g,k,_ in s.parts: x=g(p); d=x if d is None else smin(d,x,k)
        for g,k in s.creux: d=smax(d,-g(p),k)
        return d
    def d(s,nom,P): return np.min([g(P) for o,g,_,n in s.parts if n==nom or o==nom],0)
    def boite(s,f,c0=(-8,-1,-12),c1=(8,19,12)): # boîte serrée, trouvée sur une grille large
        g=[np.arange(a,b,.3) for a,b in zip(c0,c1)]; X=np.stack(np.meshgrid(*g,indexing='ij'),-1).reshape(-1,3); Q=X[f(X)<.32]; return Q.min(0)-.36,Q.max(0)+.36
    def scene(s,P): return np.min([s.f(P)]+[e[1](P) for e in s.ext if e[3]!='verre'],0)*.85
    def ao(s,P,N):
        o=0
        for h,w in [(.15,.9),(.35,.7),(.75,.5),(1.4,.32)]: o=o+w*np.clip(1-s.scene(P+N*(h+.02))/(h*.8),0,1.3)
        return np.clip(1-.34*o,.25,1)
    def poids(s,P):
        D={}
        for o,g,_,_ in s.parts: x=g(P); D[o]=np.minimum(D[o],x) if o in D else x
        W=np.zeros((len(P),len(s.os))); m=np.min(list(D.values()),0)
        for o,x in D.items(): W[:,s.i[o]]=np.exp(-np.clip(x-m,0,9)/.16)
        return W
    def rigide(s,P,o):
        W=np.zeros((len(P),len(s.os)))
        for b,w in ([(o,1)] if isinstance(o,str) else o): W[:,s.i[b]]=w
        return W
    def maille(s,f,h,n):
        lo,hi=s.boite(f) if h>.03 else s.boite(f); P,T=mc(f,lo,hi,h)
        if n and len(T)>n*1.1: P,T=fast_simplification.simplify(P.astype('f4'),T.astype('i4'),target_count=n); P=P.astype(float)
        P,T=affine(P,T,s.fin if f==s.f else min(s.fin*.8,max(.22,h*5))); P=P-grad(f,P)*np.clip(f(P),-.05,.05)[:,None]; N=grad(f,P); t=norme(np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]])); T=T if (t*N[T[:,0]]).sum(1).mean()>0 else T[:,::-1]; return P,T,N
    def peau(s,couleur): s.couleur=couleur; return s
    def oeil(s,o,os_,az,el,w,h=None,mat='yeux',f=None,roulis=0,mir=False): s.dec.append((o,os_,az,el,w,h or w,mat,f,roulis,mir)); return s
    def yeux(s,o,az,el,w,h=None,**k): s.oeil(o,'tete',az,el,w,h,**k); return s.oeil(o,'tete',-az,el,w,h,mir=True,**k)
    def bouche(s,o,el,w,h=None,**k): return s.oeil(o,k.pop('os','tete'),0,el,w,h or w*.75,mat='bouche',**k)
    def ajoute(s,os_,P,T,N,c,mat='poil'): s.brut.append((os_,P,T,N,c,mat)); return s
    def decal(s,o,os_,az,el,w,h,mat,f,roulis,mir):
        f=f or s.f; a,e=np.radians(az),np.radians(el); d=A([S(a)*C(e),S(e),C(a)*C(e)]); t=np.linspace(7,0,1800); c=A(o,float)+d*t[np.argmax(f(A(o,float)+d*t[:,None])<0)][...,None]; n=norme(grad(f,c[None])[0]+d*.8); u=norme(np.cross((0,1,0),n)); v=np.cross(n,u); r=np.radians(roulis if not mir else -roulis); u,v=u*C(r)+v*S(r),v*C(r)-u*S(r); m=15
        X,Y=np.meshgrid(np.linspace(-1,1,m),np.linspace(-1,1,m)); Q=c+u*(X.ravel()*w)[:,None]+v*(Y.ravel()*h)[:,None]+n*.45; t=np.zeros(len(Q))
        for _ in range(40): t=np.clip(t+f(Q-n*t[:,None])*.8,0,1.5)
        P=Q-n*t[:,None]; N=norme(grad(f,P)*.6+n*.4); P=P+n*.028; T=grille(m,m,False); g=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]); T=T if (g@n).sum()>0 else T[:,::-1]; U=X.ravel()*(-1 if mir else 1); return P,T,N,np.c_[(U+1)/2,(Y.ravel()+1)/2]
    def ecrit(s):
        out={}; add=lambda m,P,T,N,c,W,uv=None:out.setdefault(m,[]).append((P,T,N,c,W,uv)); fin=lambda P,N,g:norme(N+g*np.stack([bruit(P,19),bruit(P,23,1),bruit(P,21,2)],1)*6)
        if s.parts: P,T,N=s.maille(s.f,s.h,s.n); a=s.ao(P,N)[:,None]; add(s.mat,P,T,fin(P,N,s.poil),s.couleur(P,N)*a**A([.8,1,1.05]),s.poids(P))
        for o,f,c,m,n,h,g in s.ext:
            P,T,N=s.maille(f,h,n); c=c(P,N) if callable(c) else plein(P,c); a=s.ao(P,N)[:,None] if m!='verre' else 1; add(m,P,T,fin(P,N,g),c*a**A([.8,1,1.05]),s.rigide(P,o))
        for o,P,T,N,c,m in s.brut: a=np.clip(s.ao(P,N)*1.15,.3,1)[:,None]; add(m,P,T,N,c*a,s.rigide(P,o))
        for q in s.dec: P,T,N,uv=s.decal(*q); add(q[6],P,T,N,np.ones((len(P),3)),s.rigide(P,q[1]),uv)
        pcs=[]; tot=0; ta=s.tasse; bas=lambda P:P if not ta else np.c_[P[:,0],np.where(P[:,1]<.6,P[:,1],np.where(P[:,1]<1.9,.6+(P[:,1]-.6)*(1-ta/1.3),P[:,1]-ta)),P[:,2]]
        for m,Q in out.items():
            b=np.cumsum([0]+[len(q[0]) for q in Q]); P=bas(np.vstack([q[0] for q in Q]))*.1; T=np.vstack([q[1]+x for q,x in zip(Q,b)]); N=np.vstack([q[2] for q in Q]); c=np.vstack([q[3] for q in Q]); W=np.vstack([q[4] for q in Q]); uv=np.vstack([q[5] for q in Q]) if Q[0][5] is not None else None
            if W.shape[1]<4: W=np.c_[W,np.zeros((len(W),4-W.shape[1]))]
            j=np.argsort(-W,1)[:,:4]; w=np.take_along_axis(W,j,1); w/=w.sum(1,keepdims=True); w8=np.round(w*255); w8[:,0]+=255-w8.sum(1); j=np.where(w8>0,j,0); lo,hi=P.min(0),P.max(0); g=np.clip(c,0,1)**(1/2.2) # couleurs rangées en gamma, plus fines dans les ombres
            pcs.append(dict(mat=m,n=len(P),lo=lo.round(5).tolist(),d=np.maximum(hi-lo,1e-6).round(6).tolist(),k=[1,1,1],p=b64(np.round((P-lo)/np.maximum(hi-lo,1e-6)*65535).astype('<u2')),N=b64(np.round(N*127).astype('i1')),c=b64(np.round(g*255).astype('u1')),uv=None if uv is None else b64(uv.astype('<f4')),j=b64(j.astype('u1')),w=b64(w8.astype('u1')),i=b64(T.astype('<u2')))); tot+=len(T)
        os.makedirs(f'{ICI}/../../perso/b',exist_ok=True); f=f'{ICI}/../../perso/b/{s.nom}.json'; json.dump(dict(os=[[n,p,(bas(A([x],float))[0]*.1).round(5).tolist()] for n,p,x in s.os],pieces=pcs,**s.meta),open(f,'w')); return s.nom,tot,os.path.getsize(f)//1024
# ---------- Le quadrupède commun : grosse tête, petit corps, comme un doudou
def quad(nom,O=(0,5.15,1.45),R=(1.72,1.52,1.45),corps=(1.28,1.22,1.85),y=2.75,patte=.40,q=(0,3.2,-1.9),oy=1.0,tasse=.80,**k):
    O=A(O,float); b=Bete(nom,[('corps',-1,(0,y,-.2)),('tete',0,(0,O[1]-1.2,O[2]-.5)),('avL',0,(.72,y-.5,.95)),('avR',0,(-.72,y-.5,.95)),('arL',0,(.75,y-.5,-1.25)),('arR',0,(-.75,y-.5,-1.25)),('queue',0,q),('oreL',1,tuple(O+[.9,oy,0])),('oreR',1,tuple(O+[-.9,oy,0]))],**k); b.O=O; b.tasse=tasse; patte+=.07; rx,ry,rz=corps
    b.p('corps',lambda p:smin(ell(p,(0,y,-.45),(rx,ry,rz)),ell(p,(0,y+.25,.55),(rx*.92,ry*.98,1.0)),.3)).p('corps',lambda p:cap(p,(0,y+.6,.6),tuple(O-[0,.9,.5]),.78,.8),.3).p('tete',lambda p:ell(p,O,R),.18,'crane')
    for o,x,z in(('avL',.72,.95),('avR',-.72,.95),('arL',.76,-1.3),('arR',-.76,-1.3)):
        ar=z<0; b.p(o,lambda p,x=x,z=z,ar=ar:smax(smin(smin(cap(p,(x,y-.3,z),(x*1.02,.45,z+.05),patte*(1.35 if ar else 1.1),patte),ell(p,(x*1.03,.34,z+.2),(patte*1.18,.36,patte*1.45)),.15),ell(p,(x,y-.35,z),(.62,.75,.75)) if ar else 9.,.2),-p[...,1],.06),.2,'patte')
    return b
def museau(b,z0,z1,r0,r1,y0=-.42,y1=-.5,nez=.24,cn=NO,ny=None):
    O=b.O; b.p('tete',lambda p:cap(p,O+[0,y0,z0],O+[0,y1,z1],r0,r1),.35,'museau'); zz=np.linspace(6,0,1500); ny=y1+r1*.55 if ny is None else ny; z=zz[np.argmax(b.f(np.c_[0*zz,0*zz+O[1]+ny,O[2]+zz])<0)]; b.nz=O+[0,ny,z]; c=b.nz
    return b.e('tete',lambda p:smin(ell(p,c,(nez,nez*.72,nez*.62)),ell(p,c-[0,nez*.5,.02],(nez*.5,nez*.6,nez*.5)),.08),cn,'brillant',500,.03)
def oreilles(b,a,t,w,e,ci=RO,av=(.25,0,1),creux=.6,k=.14,ex=.75):
    O=b.O
    for s,o in((1,'oreL'),(-1,'oreR')):
        m=A([s,1,1]); f=lambda p,m=m:pointe(p,O+A(a)*m,O+A(t)*m,w,e,A(av)*m,ex); b.p(o,f,k,'oreille'); n=norme(A(av,float)*m); u=norme((A(t,float)-A(a))*m); n=norme(n-u*(n@u)); b.creuse(lambda p,m=m,n=n:pointe(p,O+(A(a)*.92+A(t)*.08)*m+n*e*.95,O+(A(a)*.12+A(t)*.88)*m+n*e*.8,w*creux,e*.62,A(av)*m,ex),.08)
    b.ci=ci; b.dans=lambda P,N:ss(.02,-.06,np.min([pointe(P,O+(A(a)*.95+A(t)*.05)*A([s,1,1])+norme(A(av)*A([s,1,1]))*e*.95,O+(A(a)*.1+A(t)*.9)*A([s,1,1])+norme(A(av)*A([s,1,1]))*e*.8,w*(creux+.06),e*.75,A(av)*A([s,1,1]),ex) for s in(1,-1)],0)-.03)*(b.d('oreille',P)<.12)
    return b
def queue(b,pts,r,n=16):
    Q=courbe(pts,n); rr=np.interp(np.linspace(0,1,n),np.linspace(0,1,len(r)),r); f=lambda p:np.min([cap(p,Q[i],Q[i+1],rr[i],rr[i+1]) for i in range(n-1)],0); return b.p('queue',f,.15,'queue')
def echarpe(b,c,y=None,r=.95,g=.30,pan=1): # autour du cou, avec un pan devant
    O=b.O; Y=O[1]-1.45 if y is None else y; M=rot((1,0,0),24); z=O[2]-.45; f=lambda p:tore(p,(0,Y,z),r,g+.03*S(np.arctan2(p[...,0],p[...,2]-z)*7),M,1.0); b.e([('corps',.6),('tete',.4)],f,c,'tissu',1500,.05)
    if pan: b.e([('corps',.8),('tete',.2)],lambda p:box(p,(.42,Y-.95,z+r+.02),(.30,.75,.11),.09,rot((0,0,1),7)@rot((1,0,0),4)),lambda P,N:melange(c(P,N) if callable(c) else plein(P,c),BL*.85,(np.abs(P[:,1]-(Y-1.45))<.09)|(np.abs(P[:,1]-(Y-1.2))<.05)),'tissu',500,.045)
    return b
def moustaches(b,c=BL*.9,y=-.62,x=.55,z=1.2,l=1.2):
    O=b.O
    for s in(1,-1):
        for k in(-1,0,1): b.e('tete',lambda p,s=s,k=k:cap(p,O+[s*x,y+k*.10,z],O+[s*(x+l),y+k*.30+.05,z-.35],.022,.010),c,'poil',40,.022)
    return b
haut=lambda v,a,b:ss(a,b,v)
def rel(b,P): return P-b.O
def ventre(b,P,N): return ss(.15,-.65,N[:,1])*(P[:,1]>.9)*(P[:,1]<b.O[1]-1)
# ---------- Les bêtes
def fennec():
    b=quad('fennec',O=(0,5.0,1.4),R=(1.72,1.46,1.40),corps=(1.15,1.12,1.7),q=(0,3.1,-1.9),oy=.8); O=b.O; museau(b,.7,1.62,.80,.30,nez=.22); oreilles(b,(.95,.65,-.1),(2.45,3.55,-.35),.82,.30,L('#eda996'),(.10,0,1),.72)
    queue(b,[(0,3.0,-1.7),(0,2.9,-2.7),(0,3.4,-3.6),(0,4.5,-3.9),(0,5.3,-3.7)],[.3,.62,.82,.62,.12]); S0,CR=L('#e3b36c'),L('#fff1da')
    def c(P,N): q=rel(b,P); o=plein(P,S0)*(1+.10*bruit(P,2.5))[:,None]; o=melange(o,CR,np.maximum(ss(-.12,-.42,q[:,1]-.25*np.abs(q[:,0]))*(q[:,2]>-.1)*(q[:,1]>-1.6),ventre(b,P,N))); o=melange(o,CR,ss(.35,.18,np.hypot(np.abs(q[:,0])-.42,(q[:,1]-.66)*1.3))*(q[:,2]>.6)); o=melange(o,b.ci,b.dans(P,N)); o=melange(o,L('#4a2c1a'),ss(4.55,4.95,P[:,1])*(P[:,2]<-2.6)); return melange(o,CR,ss(.95,.6,P[:,1])*.7)
    b.peau(c).yeux(O,25,2,.43,.50).bouche(O+[0,-.85,.4],-2,.50); R=L('#c8322e'); echarpe(b,R,g=.32)
    b.e('tete',lambda p:smax(ell(p,O+[0,1.08,-.1],(.78,.95,.78)),O[1]+1.12-p[...,1],.05),lambda P,N:plein(P,R)*(1+.12*S(np.arctan2(P[:,0],P[:,2]-1.3)*16))[:,None],'tissu',900,.05).e('tete',lambda p:tore(p,O+[0,1.22,-.1],.76,.17),L('#fff3d6'),'tissu',900,.05).e('tete',lambda p:np.linalg.norm(p-O-[0,2.12,-.1],axis=-1)-.30-.03*bruit(p,14),BL,'tissu',500,.05); return b
def renard():
    b=quad('renard',q=(0,3.1,-1.9)); O=b.O; museau(b,.7,1.95,.86,.27); oreilles(b,(.92,.85,-.1),(1.42,2.62,-.15),.66,.30,L('#3a221b'),(.2,0,1),.62); queue(b,[(0,3.0,-1.7),(0,2.7,-2.9),(.1,3.1,-4.0),(.1,4.2,-4.6),(0,5.2,-4.5)],[.3,.75,.98,.80,.10]); OR,CR,BR=L('#d8601f'),L('#fff1de'),L('#35201a')
    def c(P,N): q=rel(b,P); o=plein(P,OR)*(1+.12*bruit(P,2.2))[:,None]; o=melange(o,CR,np.maximum(ss(-.02,-.35,q[:,1]-.42*np.abs(q[:,0])+.12)*(q[:,2]>.0)*(q[:,1]>-1.7),ventre(b,P,N))); o=melange(o,BR,ss(1.6,1.15,P[:,1])*(P[:,2]>-2.6)); o=melange(o,b.ci,np.maximum(b.dans(P,N),ss(1.75,2.05,q[:,1])*(b.d('oreille',P)<.05))); return melange(o,CR,ss(4.1,4.5,P[:,1]+.25*bruit(P,3))*(P[:,2]<-2.9))
    return echarpe(b.peau(c).yeux(O,25,3,.40,.47).bouche(O+[0,-.95,.7],-2,.46),L('#2f7a5a'))
def chat(nom='chat',robe=0):
    b=quad(nom,O=(0,5.0,1.45),R=(1.74,1.45,1.38),corps=(1.10,1.10,1.75),patte=.36,q=(0,3.2,-1.9)); O=b.O; f=lambda p:ell(sy(p),O+[.30,-.52,1.18],(.44,.34,.36)); b.p('tete',f,.16,'museau').p('tete',lambda p:ell(p,O+[0,-.85,1.0],(.38,.28,.36)),.16,'museau'); b.nz=O+[0,-.27,1.42]; b.e('tete',lambda p:smin(ell(sy(p),b.nz+[.07,.02,0],(.13,.10,.12)),ell(p,b.nz-[0,.08,0],(.07,.09,.10)),.05),L('#e58a90'),'brillant',300,.03)
    oreilles(b,(.95,.85,0),(1.42,2.12,.0),.80,.30,RO,(.2,0,1),.64,ex=.62); queue(b,[(0,3.1,-1.7),(0,3.0,-2.8),(.05,3.9,-3.5),(.1,5.2,-3.3),(.35,6.2,-2.9)],[.30,.27,.25,.25,.20])
    N0,GR,RX,CR=L('#1e1c20'),L('#8f8a86'),L('#dd8a3c'),L('#fff6ea')
    def c(P,N):
        q=rel(b,P); mus=ss(.12,-.10,b.d('museau',P)); plast=ss(.95,.55,np.abs(P[:,0])+.12*bruit(P,3))*(P[:,2]>.6)*(P[:,1]<4.3); ch=ss(1.05,.85,P[:,1]+.08*bruit(P,4))
        if not robe: o=plein(P,N0); fl=ss(.34,.12,np.abs(q[:,0])-.30*ss(.9,-.5,q[:,1]))*(q[:,2]>.6)*(q[:,1]<.95); o=melange(o,CR,np.max([mus,plast,ch,fl],0))
        else: # Caycha : roux tigré, ventre blanc, le M sur le front
            o=plein(P,RX)*(1+.10*bruit(P,2.4))[:,None]; D=L('#a4521c'); y,z,x=P[:,1],P[:,2],np.abs(P[:,0]); tete=b.d('tete',P)<np.minimum(b.d('corps',P),b.d('patte',P)); ray=ss(.25,.75,S(z*5.4+.7*bruit(P,1.6)))*ss(2.2,3.2,y)*(~tete); ray=np.maximum(ray,ss(.3,.8,S(y*6.2))*(b.d('patte',P)<.05)*(y<2.4)); an=ss(.2,.7,S(np.where(z<-3.0,y*4.6,z*5)))*(b.d('queue',P)<.05)*(z<-1.8); m=np.max([ss(.13,.05,np.abs(np.abs(q[:,0])-.02-.0*y))*(q[:,1]>.62),ss(.13,.05,np.abs(np.abs(q[:,0])-.42-.18*(q[:,1]-.6)))*(q[:,1]>.55)*(q[:,2]>-.6),ss(.12,.04,np.abs(q[:,1]+.02-.22*(np.abs(q[:,0])-1)))*(np.abs(q[:,0])>1.18),ss(.12,.04,np.abs(q[:,1]+.42-.22*(np.abs(q[:,0])-1)))*(np.abs(q[:,0])>1.12)],0)*tete*(b.d('oreille',P)>.05); o=melange(o,D,np.max([ray,an,m],0)*.85); o=melange(o,CR,np.max([mus,plast,ch,ventre(b,P,N),ss(.45,.2,np.hypot(np.abs(q[:,0])*.8,q[:,1]+.95))*(q[:,2]>.5)],0)); o=melange(o,CR,ss(5.75,6.0,y)*(z<-2))
        return melange(o,b.ci,b.dans(P,N))
    b.peau(c).yeux(O,25,5,.44,.48).bouche(O+[0,-.72,.5],0,.40); moustaches(b,y=-.52)
    if robe: R=L('#1f6f8e'); b.e([('corps',.6),('tete',.4)],lambda p:tore(p,(0,3.62,1.08),.95,.15,rot((1,0,0),26)),lambda P,N:melange(plein(P,R),L('#e9b23a'),ss(.2,.5,S(np.arctan2(P[:,0],P[:,2]-1.08)*14))),'tissu',1100,.05).e([('corps',.7),('tete',.3)],lambda p:np.linalg.norm(p-A([0,3.02,2.12]),axis=-1)-.24,L('#f0b32c'),'metal',300,.04) # collier berbère, et un grelot
    return b
def caycha(): return chat('caycha',1)
def lapin():
    b=quad('lapin',O=(0,4.55,1.25),R=(1.52,1.42,1.32),corps=(1.12,1.15,1.5),y=2.4,patte=.38,oy=1.1); O=b.O; f=lambda p:ell(sy(p),O+[.27,-.48,1.08],(.42,.36,.36)); b.p('tete',f,.16,'museau'); b.nz=O+[0,-.20,1.40]; b.e('tete',lambda p:ell(p,b.nz,(.17,.12,.13)),L('#e58a94'),'brillant',250,.03).e('tete',lambda p:box(sy(p),O+[.085,-.92,1.22],(.075,.17,.05),.03),BL,'brillant',160,.03)
    oreilles(b,(.55,1.05,-.15),(1.0,3.75,-.45),.62,.27,L('#f0aaa4'),(.12,0,1),.64,ex=.42); b.p('queue',lambda p:np.linalg.norm(p-A([0,2.9,-2.05]),axis=-1)-.55-.05*bruit(p,8),.1,'queue'); T0,CR=L('#a98667'),L('#fff4e8')
    def c(P,N): q=rel(b,P); o=plein(P,T0)*(1+.12*bruit(P,2.6))[:,None]; o=melange(o,CR,np.max([ss(.15,-.15,b.d('museau',P)),ventre(b,P,N),ss(.95,.5,np.abs(P[:,0]))*(P[:,2]>.8)*(P[:,1]<3.7),ss(.05,-.05,b.d('queue',P)),ss(.9,.6,P[:,1])],0)); return melange(o,b.ci,b.dans(P,N))
    return moustaches(b.peau(c).yeux(O,29,7,.40,.46).bouche(O+[0,-.78,.4],2,.34),y=-.46,l=.9)
def castor():
    b=quad('castor',O=(0,4.75,1.4),R=(1.72,1.46,1.40),corps=(1.42,1.38,1.75),y=2.6,patte=.40,q=(0,2.0,-2.0)); O=b.O; f=lambda p:ell(sy(p),O+[.32,-.46,1.15],(.55,.44,.44)); b.p('tete',f,.2,'museau'); b.nz=O+[0,-.10,1.52]; b.e('tete',lambda p:ell(p,b.nz,(.27,.19,.17)),NO,'brillant',350,.03).e('tete',lambda p:box(sy(p),O+[.115,-1.02,1.36],(.10,.24,.06),.03),L('#fff0c8'),'brillant',200,.03)
    for s,o in((1,'oreL'),(-1,'oreR')): b.p(o,lambda p,s=s:ell(p,O+[s*1.18,1.15,-.1],(.42,.42,.20)),.12,'oreille')
    b.e('queue',lambda p:smin(ell((p-A([0,1.55,-3.4]))@rot((1,0,0),-14),(0,0,0),(1.0,.18,1.7)),cap(p,(0,2.0,-1.9),(0,1.75,-2.5),.40,.35),.3),lambda P,N:plein(P,L('#3d2c25'))*(.72+.4*ss(.0,.35,np.abs(S((P[:,0]+P[:,2])*5.5))*np.abs(S((P[:,0]-P[:,2])*5.5))))[:,None],'poil',1800,.05); M0,CL=L('#7d4a28'),L('#b98352')
    def c(P,N): o=plein(P,M0)*(1+.16*bruit(P,3))[:,None]; o=melange(o,CL,np.maximum(ss(.12,-.15,b.d('museau',P)),ventre(b,P,N)*.8)); return melange(o,L('#3d2c25'),ss(.75,.5,P[:,1]))
    return b.peau(c).yeux(O,27,9,.36,.42).bouche(O+[0,-.78,.6],0,.34)
def piquants(b,o,n,centre,ray,dire,l,r,col,cond,graine=5,seg=5): # des aiguilles plantées dans la peau
    g=np.random.default_rng(graine); i=np.arange(n)+.5; y=1-2*i/n; a=i*2.399963; D=np.c_[C(a)*np.sqrt(1-y*y),y,S(a)*np.sqrt(1-y*y)]; V=[];T=[];N=[];K=[]; m=0; t=np.linspace(5,0,400)
    for d in D:
        if not cond(d): continue
        c=A(centre)+d*A(ray)*0; q=c+d*t[:,None]; h=b.f(q)<0
        if not h.any(): continue
        p=q[np.argmax(h)]; u=norme(dire(d)+g.normal(0,.10,3)); lg=l*g.uniform(.72,1.12); x=norme(np.cross(u,(.3,.5,.8))); z=np.cross(u,x)
        for k in range(seg+1): e=k/seg; R=r*(1-e)**.7*(1 if k else .8); an=np.arange(4)/4*2*PI; ring=x*C(an)[:,None]+z*S(an)[:,None]; V.append(p-u*.12+u*lg*e+ring*R); N.append(ring); K.append(np.tile(col(e,g),(4,1)))
        for k in range(seg):
            for j in range(4): A0=m+k*4+j; B0=m+k*4+(j+1)%4; T+= [[A0,B0,A0+4],[B0,B0+4,A0+4]]
        m+=(seg+1)*4
    V=np.vstack(V);N=np.vstack(N);T=A(T); t=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]); T=T if (t*N[T[:,0]]).sum()>0 else T[:,::-1]; b.ajoute(o,V,T,N,np.vstack(K)); return b
def herisson():
    b=quad('herisson',O=(0,3.35,1.6),R=(1.32,1.18,1.15),corps=(1.62,1.50,1.85),y=2.1,patte=.34,q=(0,1.6,-2.0),n=7000,tasse=.45); O=b.O; museau(b,.5,1.55,.70,.24,-.30,-.32,.24)
    for s,o in((1,'oreL'),(-1,'oreR')): b.p(o,lambda p,s=s:ell(p,O+[s*1.02,.72,.05],(.36,.38,.18)),.12,'oreille')
    CR=L('#edcfa4'); b.peau(lambda P,N:melange(plein(P,CR)*(1+.08*bruit(P,3))[:,None],L('#6b4a34'),ss(-.1,.25,N[:,1]-.4*(P[:,2]-.6))*(P[:,2]<1.4))); M1,M2=L('#54392a'),L('#e6d2ae')
    col=lambda e,g:M2 if e>.75 else M1*(1.1+.5*e)
    piquants(b,'corps',620,(0,2.1,-.3),(1,1,1),lambda d:d*A([1,1,.7])+A([0,.15,-.55]),.95,.085,col,lambda d:d[1]>-.12-.25*(d[2]<-.3) and d[2]<.62); piquants(b,'tete',150,O,(1,1,1),lambda d:d*A([1,1,.5])+A([0,.35,-.5]),.75,.075,col,lambda d:d[1]>.50+.35*d[2] and d[2]<.55,7)
    return b.yeux(O,27,6,.30,.35).bouche(O+[0,-.62,.5],-2,.30)
def porcepic():
    b=quad('porcepic',O=(0,4.3,1.7),R=(1.50,1.35,1.32),corps=(1.45,1.36,1.95),y=2.5,patte=.38,q=(0,2.4,-2.2)); O=b.O; f=lambda p:ell(sy(p),O+[.30,-.44,1.02],(.52,.44,.46)); b.p('tete',f,.2,'museau'); b.nz=O+[0,-.12,1.42]; b.e('tete',lambda p:ell(p,b.nz,(.25,.18,.17)),NO,'brillant',350,.03).e('tete',lambda p:box(sy(p),O+[.105,-.98,1.24],(.09,.22,.06),.03),L('#fff0c8'),'brillant',200,.03)
    for s,o in((1,'oreL'),(-1,'oreR')): b.p(o,lambda p,s=s:ell(p,O+[s*1.12,.92,.1],(.40,.42,.18)),.12,'oreille')
    b.p('queue',lambda p:ell(p,(0,2.4,-2.5),(.4,.36,.6)),.2); D0,GL=L('#56423a'),L('#a08674'); b.peau(lambda P,N:melange(plein(P,D0)*(1+.14*bruit(P,3))[:,None],GL,np.max([ss(.12,-.15,b.d('museau',P)),ventre(b,P,N)*.7,ss(.05,-.1,b.d('oreille',P))*.6],0))); W,K=L('#fbf3e2'),L('#231c1b')
    bande=lambda e,g:W if e<.12 or .42<e<.58 or e>.9 else K
    piquants(b,'corps',400,(0,2.6,-.5),(1,1,1),lambda d:d*A([.85,.8,.35])+A([0,.35,-1.0]),2.9,.095,bande,lambda d:d[1]>.0 and d[2]<.45,8,9); piquants(b,'tete',130,O,(1,1,1),lambda d:d*A([.7,.8,.2])+A([0,.7,-.75]),1.7,.07,bande,lambda d:d[1]>.62 and d[2]<.35,9,10); piquants(b,'queue',60,(0,2.4,-2.6),(1,1,1),lambda d:d*.4+A([0,.1,-1]),.8,.09,lambda e,g:W,lambda d:d[2]<.1,3,3)
    return moustaches(echarpe(b.yeux(O,27,8,.36,.42).bouche(O+[0,-.78,.5],0,.32),L('#1f8296')),y=-.46,l=.9)
def laine(n,c,R,r,g0=3): # une boule de laine : des petites boucles serrées
    i=np.arange(n)+.5; y=1-2*i/n; a=i*2.399963; g=np.random.default_rng(g0); D=np.c_[C(a)*np.sqrt(1-y*y),y,S(a)*np.sqrt(1-y*y)]*A(R)*g.uniform(.95,1.05,(n,1))+A(c); rr=r*g.uniform(.85,1.15,n)
    def f(p):
        t=cKDTree(D); s=p.shape[:-1]; q=p.reshape(-1,3); d,j=t.query(q,3); e=d-rr[j]; o=smin(smin(e[:,0],e[:,1],.10),e[:,2],.10).reshape(s); return smin(o,ell(p,c,A(R)*.98),.05)
    return f
def mouton(nom='brebis',w='#fbf4e6',belier=0):
    b=quad(nom,O=(0,5.35,1.95),R=(1.18,1.28,1.25),corps=(1.2,1.2,1.7),y=3.3,patte=.36,q=(0,3.5,-2.2),oy=.35,n=12000,tasse=.95); O=b.O; b.p('tete',lambda p:ell(p,O+[0,-.55,.75],(.80,.68,.75)),.4,'museau').p('corps',laine(120,(0,3.55,-.45),(1.72,1.55,2.15),.42),.06,'laine').p('tete',laine(26,tuple(O+[0,.98,-.35]),(.92,.58,.80),.34,5),.06,'laine').p('queue',laine(12,(0,3.5,-2.75),(.32,.32,.35),.25,6),.06,'laine')
    for s,o in((1,'oreL'),(-1,'oreR')): b.p(o,lambda p,s=s:ell((p-O-A([s*1.45,.25,-.05]))@rot((0,0,1),-s*16),(0,0,0),(.68,.28,.20)),.12,'oreille')
    b.nz=O+[0,-.42,1.47]; b.e('tete',lambda p:ell(p,b.nz,(.24,.15,.12)),L('#8a5a58') if not belier else NO,'brillant',300,.03); F=L('#5a463c') if belier else L('#6b5548'); LA=L(w)
    def c(P,N): q=rel(b,P); la=ss(.10,-.02,b.d('laine',P)); o=plein(P,F)*(1+.10*bruit(P,3))[:,None]; o=melange(o,L('#d9a59b'),ss(.45,.2,np.hypot(np.abs(q[:,0])-1.5,(q[:,1]-.25)*1.7))*(N[:,2]>.2)*.7); o=melange(o,F*.45,ss(.6,.4,P[:,1])); return melange(o,LA*(.94),la)
    b.peau(c).yeux(O,31,10,.34,.40).bouche(O+[0,-.72,.7],-4,.32)
    if belier:
        for s in(1,-1):
            t=np.linspace(0,1,26); a=t*5.0+.4; r=.95*(1-.45*t); Q=np.c_[s*(.95+.75*t),O[1]+.25+S(a)*r+.25,O[2]-.55-C(a)*r+.35]; R=np.linspace(.36,.09,26); K=L('#d3b887'); b.e('tete',lambda p,Q=Q:np.min([cap(p,Q[i],Q[i+1],R[i],R[i+1]) for i in range(25)],0),lambda P,N,Q=Q:plein(P,K)*(.72+.35*ss(-.2,.6,S(cKDTree(Q).query(P)[1]*1.9)))[:,None],'poil',1800,.05)
        b.e([('corps',.8),('tete',.2)],lambda p:np.linalg.norm(p-A([0,3.35,2.45]),axis=-1)-.30,L('#e8a92c'),'metal',300,.04)
    elif nom=='brebis':
        Q=courbe([O+[0,1.15,-.3],O+[.3,2.3,-.5],O+[1.2,2.75,-.7],O+[2.0,1.9,-.55]],14); R=np.interp(np.linspace(0,1,14),[0,.12,1],[1.02,.95,.16]); BU=L('#3f6cc4'); b.e('tete',lambda p:smax(np.min([cap(p,Q[i],Q[i+1],R[i],R[i+1]) for i in range(13)],0),O[1]+1.05-p[...,1],.1),lambda P,N:melange(plein(P,BU),L('#ffe28a'),ss(.03,-.03,np.min([np.linalg.norm(P-c-A([0,0,0]),axis=1) for c in(O+[.35,1.75,.55],O+[-.55,1.55,.35],O+[1.05,2.35,.05],O+[.1,2.35,.05],O+[-.2,1.7,-1.3],O+[1.75,2.1,-.35])],0)-.21)),'tissu',1800,.06).e('tete',lambda p:tore(p,O+[0,1.12,-.3],1.0,.19),BL,'tissu',900,.06).e('tete',lambda p:np.linalg.norm(p-O-[2.05,1.75,-.5],axis=-1)-.32,BL,'tissu',400,.05)
    return b
def brebis(): return mouton()
def belier(): return mouton('belier','#a39a8e',1)
def lionceau():
    b=quad('lionceau',O=(0,5.05,1.45),R=(1.62,1.45,1.38),corps=(1.22,1.18,1.8),patte=.44,q=(0,3.3,-1.9),n=12000,poil=.05); O=b.O; f=lambda p:ell(sy(p),O+[.32,-.50,1.12],(.50,.38,.42)); b.p('tete',f,.16,'museau').p('tete',lambda p:ell(p,O+[0,-.9,1.0],(.42,.30,.36)),.16,'museau'); b.nz=O+[0,-.17,1.46]; b.e('tete',lambda p:smin(ell(p,b.nz,(.30,.17,.16)),ell(p,b.nz-[0,.13,0],(.12,.13,.13)),.06),L('#6b4024'),'poil',350,.03)
    g=np.random.default_rng(4); M=[]
    for n,d,z,r in((13,1.72,-.15,.52),(14,1.98,-.75,.55),(10,1.45,-1.25,.55)):
        for i in range(n): a=i/n*2*PI+d*3; M.append((A([C(a)*d,S(a)*d*.95+.05,z+g.uniform(-.08,.08)]),r*g.uniform(.9,1.12),rot(g.normal(0,1,3),g.uniform(0,90))))
    b.p('tete',lambda p:np.min([box(p,O+c,(r*.82,)*3,.16,m) for c,r,m in M],0),.05,'criniere')
    for s,o in((1,'oreL'),(-1,'oreR')): b.p(o,lambda p,s=s:ell(p,O+[s*1.18,1.22,.12],(.46,.46,.24)),.08,'oreille')
    queue(b,[(0,3.2,-1.7),(0,2.9,-2.8),(0,3.7,-3.7),(0,5.0,-3.7)],[.26,.2,.18,.18]); b.p('queue',lambda p:box(p,(0,5.25,-3.7),(.40,.46,.40),.14,rot((1,1,0),35)),.06,'criniere'); G0,CR,GR=L('#d9ab6c'),L('#b87f42'),L('#f0d3a0')
    def c(P,N): o=plein(P,G0); o=melange(o,CR,ss(.06,-.03,b.d('criniere',P))); o=melange(o,GR,np.maximum(ss(.1,-.15,b.d('museau',P)),ventre(b,P,N)*.5)); o=o*(1+.16*bruit(P,1.4)+.10*bruit(P,7))[:,None]; fi=np.abs(bruit(P,1.15,4)); return melange(o,L('#7a5028'),ss(.028,.008,fi)*.75*(b.d('museau',P)>.2)) # la pierre, et ses fines fissures
    b.peau(c).yeux(O,24,6,.40,.45).bouche(O+[0,-.82,.5],0,.40); OR=L('#f2b233'); return b.e([('corps',.6),('tete',.4)],lambda p:tore(p,(0,3.55,1.1),1.12,.14,rot((1,0,0),24)),OR,'metal',900,.05).e([('corps',.8),('tete',.2)],lambda p:np.maximum(np.hypot(p[...,0],p[...,1]-2.75)-.40-.07*S(np.arctan2(p[...,0],p[...,1]-2.75)*10),np.abs(p[...,2]-2.2)-.09),OR,'metal',600,.035)
TOUT={}
exec(open(f'{ICI}/betes2.py').read()) if os.path.exists(f'{ICI}/betes2.py') else None
exec(open(f'{ICI}/betes3.py').read())
TOUT.update({f.__name__:f for f in(fennec,renard,chat,caycha,lapin,castor,herisson,porcepic,brebis,belier,lionceau)})
def faire(n): return TOUT[n]().ecrit()
if __name__=='__main__':
    with ProcessPoolExecutor(4) as ex:
        for r in ex.map(faire,sys.argv[1:] or list(TOUT)): print(*r,flush=True)
