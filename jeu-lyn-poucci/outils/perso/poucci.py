# Poucci debout : le doudou dalmatien, sculpté par formules.
from sc import *; import sys
O=A([0,.35,.95]) # place de la tête
JEU=len(sys.argv)>1 and sys.argv[1]=='jeu'; H=.026 if JEU else .022
sy=lambda p:np.abs(p)*[1,0,0]+p*[0,1,1]
Mt=rot((0,0,1),-7)
def tete(p):
    p=p-O; q=sy(p); d=ell(p,(0,3.02,.10),(.95,.80,.80)); d=smin(d,ell(q,(.36,2.76,.50),(.36,.30,.34)),.2); d=smin(d,ell(q,(.15,2.70,.92),(.24,.21,.25)),.10); d=smin(d,ell(p,(0,2.84,.90),(.25,.17,.28)),.12); d=smin(d,ell(p,(0,2.50,.82),(.20,.10,.20)),.07); return smax(d,-ell(q,(.37,3.10,.99),(.19,.22,.17)),.10)
def corps(p):
    q=sy(p); d=smin(ell(p,(0,1.80,-.15),(.74,.72,1.15)),ell(p,(0,1.90,.45),(.68,.74,.62)),.2); d=smin(d,ell(p,(0,2.45,.80),(.46,.55,.45)),.25)
    d=smin(d,cap(q,(.42,1.55,.62),(.44,.28,.66),.27,.235),.12); d=smin(d,ell(q,(.46,1.40,-.82),(.34,.52,.45)),.14); d=smin(d,cap(q,(.46,1.2,-.88),(.46,.28,-.92),.26,.23),.10)
    for z in(.80,-.78): d=smin(d,ell(q,(.45,.19,z),(.28,.20,.35)),.07)
    for z in(1.10,-.48):
        for e in(-1,1): d=smax(d,-cap(q,(.45+e*.09,.10,z+.06),(.45+e*.09,.34,z-.06),.018),.03)
    P=[(0,2.05,-1.10),(0,2.35,-1.50),(0,2.85,-1.66),(0,3.35,-1.52)]
    for a,b,r in zip(P[:-1],P[1:],(.19,.16,.13)): d=smin(d,cap(p,a,b,r,r-.02),.08)
    return d
def oreille(p,s):
    p=p-O; q=p*[s,1,1]; M=rot((0,0,1),14)@rot((0,1,0),20); d=box(q,(1.02,2.80,.10),(.085,.56,.30),.08,M); d=smin(d,ell(q,(1.11,2.50,.12),(.12,.36,.34)),.12); return smin(d,ell(q,(.80,3.36,.05),(.26,.15,.22)),.12)
nez=lambda p:smin(ell(p-O,(0,2.955,1.165),(.165,.10,.11)),ell(p-O,(0,2.88,1.17),(.07,.08,.08)),.06)
scene=lambda p:np.min([tete(p),corps(p),oreille(p,1),oreille(p,-1),casq(p)],0)*.85
oc=A([0,3.70,.02])+O
def casq(p): q=(p-oc)@Mt; d=ell(q,(0,.10,-.05),(.86,.27,.80)); d=smin(d,ell(q,(0,-.02,-.02),(.74,.20,.70)),.05); v=smax(ell(q,(0,-.05,.62),(.56,.085,.40)),-(q[...,2]-.50),.03); return smin(d,v,.03)
def ao(P,N):
    o=0
    for h,w in [(.06,.9),(.14,.7),(.28,.5),(.5,.32)]: o=o+w*np.clip(1-scene(P+N*h)/(h*.8),0,1.3)
    return np.clip(1-.36*o,.2,1)
out={}
def add(k,P,T,m,col=None,uv=None,f=None):
    if f is not None: T=oriente(P,T,f)
    N=nor(P,T); a=ao(P,N)[:,None]; out[k]=dict(P=P,N=N,T=T,c=(np.ones((len(P),3)) if col is None else col)*a**A([.8,1,1.05]),uv=uv,mat=m)
rng=np.random.default_rng(12)
def poils(P,N): return P+N*(.005*S(P@A([71,23,40]))*S(P@A([-30,64,51]))+.004*S(P@A([90,-70,33])))[:,None]
def taches(P,L):
    c=np.tile(A([.90,.885,.86]),(len(P),1)); w=.05*S(P@A([9,4,7]))+.035*S(P@A([-6,13,8])+1); a=np.zeros(len(P))
    for x,y,z,r in L: a=np.maximum(a,ss(r+.03,r-.03,np.linalg.norm(P-A([x,y,z]),axis=1)+w*min(1,r*4)))
    return c*(1-a[:,None])+A([.022,.02,.024])*a[:,None]
P,T=mc(tete,O+[-1.1,2.1,-.9],O+[1.1,4,1.4],H); T=oriente(P,T,tete); N=nor(P,T); c=taches(P-O,[(.52,3.22,.78,.36),(-.70,2.62,.62,.13),(-.42,3.62,.6,.10),(.62,2.55,.62,.09),(-.75,3.1,.5,.10),(.30,3.05,-.66,.27),(-.70,2.75,-.35,.10)])
r=ss(.15,0,np.abs(np.linalg.norm((P-A([0,2.62,1.05]))*[1,1.6,1],axis=1)-.0))*0; ro=np.exp(-((np.abs(P[:,0])-.56)**2+(P[:,1]-O[1]-2.72)**2)/.018)*(P[:,2]>O[2]+.4); c=c*(1-.45*ro[:,None]*A([0,1,.8])); add('tete',poils(P,N),T,'poil',c,f=tete)
P,T=mc(corps,(-1.2,-.05,-2),(1.2,3.6,1.6),H*1.1); T=oriente(P,T,corps); N=nor(P,T)
g=[(.55,2.15,.2,.20),(-.60,1.75,.35,.17),(.68,1.65,-.35,.15),(-.50,2.25,-.35,.24),(.25,2.45,-.65,.22),(-.72,1.6,-.45,.10),(.62,1.55,-.95,.19),(-.70,1.35,-.95,.14),(.55,1.0,.75,.11),(-.55,.75,.72,.09),(-.55,.7,-1.0,.11),(.62,.5,-.85,.09),(.2,1.95,1.05,.13),(-.28,1.6,1.02,.11),(0,2.0,-1.3,.16),(0,3.3,-1.5,.27),(-.05,2.5,-.1,.13),(.45,1.25,.95,.07)]
P=np.maximum(P,A([-9,.0,-9])); add('corps',poils(P,N),T,'poil',taches(P,g),f=corps)
for s in(1,-1):
    f=lambda p:oreille(p,s); P,T=mc(f,O+[.3*s if s>0 else -1.5,1.9,-.5],O+[1.5 if s>0 else -.3,3.7,.7],H); T=oriente(P,T,f); N=nor(P,T); add(f'or{s}',poils(P,N),T,'poil',np.tile(A([.022,.02,.024]),(len(P),1)) if s<0 else taches(P-O,[(1.1,2.5,.1,.42),(.85,3.35,.2,.16)]))
    e=A([s*.355,3.09,.755])+O; f=lambda p:ell(p,e,(.165,.205,.11)); P,T=mc(f,e-.25,e+.25,.012); d=np.hypot((P[:,0]-e[0]),(P[:,1]-e[1]+.015)*.88); c=A([.012,.008,.008])+(A([.16,.065,.022])*(ss(.155,.12,d)*ss(.075,.10,d)*(.35+1.3*ss(.05,-.15,P[:,1]-e[1])))[:,None]); T=oriente(P,T,f); out[f'oe{s}']=dict(P=P,N=nor(P,T),T=T,c=c,mat='oeilp')
    for j,(dx,dy,r) in enumerate([(.052,.075,.042),(-.05,-.07,.020)]): q=e+[dx,dy,0]; f2=lambda p:ell(p,(q[0],q[1],e[2]+.095 if j==0 else e[2]+.098),(r,r*1.1,.014)); P,T=mc(f2,A([q[0],q[1],e[2]+.095])-.07,A([q[0],q[1],e[2]+.095])+.07,.006); add(f'rf{s}{j}',P,T,'reflet',f=f2)
    b=lambda p:np.minimum(cap(p-O,(s*.24,3.42,.80),(s*.36,3.475,.76),.028),cap(p-O,(s*.36,3.475,.76),(s*.48,3.44,.70),.028,.018)); P,T=mc(b,O+[min(s*.15,s*.55),3.3,.55],O+[max(s*.15,s*.55),3.6,1.0],.012); add(f'sc{s}',P,T,'truffe',f=b)
P,T=mc(nez,O+[-.3,2.7,1],O+[.3,3.1,1.35],.012); add('nez',P,T,'truffe',f=nez)
zt=lambda x,y:(lambda z:z[np.argmax(tete(np.c_[np.full(900,x),np.full(900,y)+O[1],z+O[2]])<0)])(np.linspace(1.5,-.5,900))
L=[(0,2.82),(0,2.70),(.07,2.625),(.17,2.60),(.27,2.635),(.33,2.70)]; Q=[A([x,y,zt(x,y)+.002]) for x,y in L]
bouche=lambda p:np.min([cap(sy(p-O),a,b,.017) for a,b in zip(Q[:-1],Q[1:])],0); P,T=mc(bouche,O+[-.45,2.5,.5],O+[.45,2.95,1.35],.011); add('bouche',P,T,'truffe',f=bouche)
lg=lambda p:ell(p-O,(0,2.545,1.06),(.095,.115,.07)); P,T=mc(lg,O+[-.2,2.3,.9],O+[.2,2.7,1.25],.012); add('langue',P,T,'langue',f=lg)
gu=lambda p:ell(p-O,(0,2.555,zt(0,2.57)-.035),(.17,.13,.055)); P,T=mc(gu,O+[-.3,2.3,.7],O+[.3,2.8,1.3],.012); add('gueule',P,T,'gueule',f=gu)
P,T=mc(casq,O+[-1.1,3.2,-1.1],O+[1.1,4.3,1.3],.025); N=nor(P,oriente(P,T,casq)); q=(P-oc)@Mt; add('casq',P-N*(.02*np.exp(-(np.abs(S(np.arctan2(q[:,0],q[:,2]+.05)*3))/.09)**2)*(q[:,1]>.0))[:,None],T,'casquette',uv=np.c_[q[:,0]*1.1,q[:,2]*1.1],f=casq)
bt=lambda p:ell((p-oc)@Mt,(0,.39,-.05),(.09,.06,.09)); P,T=mc(bt,oc+[-.3,.2,-.3],oc+[.3,.6,.3],.012); q=(P-oc); add('bt',P,T,'casquette',uv=q[:,[0,2]]*.2,f=bt)
nu,nv=(48,14) if JEU else (96,28) # écharpe autour du cou
EC=A([0,2.42,.72]); ME=rot((1,0,0),38)
for k,(y0,r0,rr,ti) in enumerate([(-.10,.55,.17,.06),(.07,.50,.14,-.05)]):
    a=np.arange(nu+1)/nu*2*PI; P=[];uv=[]
    for j in range(nv+1):
        b=j/nv*2*PI; w=1+.08*S(4*b+3*a+k); P.append(np.c_[C(a)*(r0+rr*C(b)*w),y0+ti*S(a)+rr*S(b)*w,S(a)*(r0+rr*C(b)*w)]); uv.append(np.c_[a/2/PI*5,np.full(nu+1,j/nv*1.5)])
    P=np.vstack(P)@ME.T+EC; uv=np.vstack(uv); T=grille(nu+1,nv+1,False); N=nor(P,T); q=(P-EC)@ME; cc=np.c_[C(np.tile(a,nv+1))*r0,np.full(len(P),y0),S(np.tile(a,nv+1))*r0]@ME.T+EC; T=T if ((P-cc)*N).sum()>0 else T[:,::-1]; add(f'ech{k}',P,T,'echarpe',uv=uv)
ZC=lambda y:np.interp(y,[1.0,1.4,1.7,2.0,2.3],[1.07,1.09,1.13,1.19,1.24])
for k,(x0,x1,y1) in enumerate([(-.10,-.26,1.35),(.12,.20,1.55)]):
    f=lambda p:(lambda t:smax(smax(np.abs(p[...,0]-(x0+(x1-x0)*t))-.19,np.abs(p[...,2]-ZC(p[...,1])-.03*S(p[...,0]*14))-.035,.03),np.maximum(y1-p[...,1],p[...,1]-2.25),.03))((2.2-p[...,1])/(2.2-y1)); P,T=mc(f,(-.7,1.2,.8),(.7,2.4,1.5),.022); add(f'pan{k}',P,T,'echarpe',uv=P[:,:2]*1.5,f=f)
if __name__=='__main__': glb('poucci2.glb',out); print(sum(len(o['T']) for o in out.values()),'triangles')
