# Lyn : sculpture par formules (béret noir, tresses brunes, doudoune). Voir jeu.py pour la version animée.
import sys; from sc import *
from concurrent.futures import ProcessPoolExecutor
POSE=sys.argv[1] if len(sys.argv)>1 else 'repos'
# ---------- pose : épaule, coude, poignet, puis repère de la main (doigts, paume)
SH=A([1.02,6.62,-.02])
def bras(s):
    if POSE=='coucou' and s<0: return A([[-1.0,6.66,0],[-1.95,6.35,.25],[-2.05,7.45,.45]])
    if POSE=='loupe' and s<0: return A([[-1.0,6.62,0],[-1.62,5.55,.25],[-1.35,6.05,1.15]])
    return A([[s*1.0,6.62,0],[s*1.50,5.50,-.05],[s*1.68,4.52,.10]])
def main(s):
    if POSE=='coucou' and s<0: return 'ouverte'
    if POSE in('loupe','jeu') and s<0: return 'tient'
    return 'poing'
# ---------- tête
def f_tete(p):
    q=np.abs(p)*[1,0,0]+p*[0,1,1]
    d=ell(p,(0,8.62,-.05),(.80,.95,.86)); d=smin(d,ell(p,(0,8.08,.10),(.67,.60,.66)),.22); d=smin(d,ell(q,(.30,7.98,.40),(.30,.27,.30)),.16); d=smin(d,ell(p,(0,7.63,.44),(.23,.17,.22)),.20)
    d=smax(d,-ell(q,(.36,8.33,1.02),(.26,.17,.24)),.14)
    d=smin(d,cap(p,(0,8.34,.70),(0,8.06,.80),.035,.055),.13); d=smin(d,ell(p,(0,8.035,.845),(.085,.072,.085)),.05); d=smin(d,ell(q,(.066,8.01,.80),(.045,.042,.055)),.04)
    d=smin(d,ell(p,(0,7.825,.735),(.16,.03,.030)),.06); d=smin(d,ell(p,(0,7.735,.712),(.10,.035,.035)),.06)
    return d
def f_oreille(p):
    q=np.abs(p)*[1,0,0]+p*[0,1,1]; M=rot((0,1,0),-22); d=ell(q,(.76,8.13,-.04),(.085,.215,.15)); d=smin(d,ell(q,(.74,7.97,.0),(.06,.09,.08)),.05); return smax(d,-ell(q,(.845,8.15,.02),(.05,.13,.075)),.05)
f_cou=lambda p:cap(p,(0,6.9,-.05),(0,7.9,.0),.33)
f_peau=lambda p:smin(smin(f_tete(p),f_oreille(p),.04),f_cou(p),.10)
f_bonnet=lambda p:ell(p,(0,8.78,-.05),(.95,.93,.98))
# ---------- blouson
SEAM=[6.62,5.95,5.12]
def f_torse(p):
    y=p[...,1]; t=np.clip((7.0-y)/3.4,0,1); rx=np.interp(t,[0,.10,.30,.65,1],[.62,.92,1.03,1.14,1.26]); rz=np.interp(t,[0,.10,.30,.65,1],[.50,.66,.78,.86,.92]); k=np.sqrt((p[...,0]/rx)**2+((p[...,2]+.04)/rz)**2)
    d=(np.power(np.power(np.abs(p[...,0]/rx),2.4)+np.power(np.abs((p[...,2]+.04)/rz),2.4)+1e-9,1/2.4)-1)*np.minimum(rx,rz)*.9
    d=smax(d,y-7.12,.35); d=smax(d,3.62-y,.16); return smax(d,-ell(p,(0,3.45,-.02),(1.12,.45,.80)),.05)
def f_manche(p,s):
    a,b,c=bras(s); d=smin(cap(p,a,b,.47,.45),cap(p,b,c-(c-b)/np.linalg.norm(c-b)*.18,.45,.40),.12); u=(c-b)/np.linalg.norm(c-b); return smax(d,(p-c)@u-.0,.12)
def f_poignet(p,s): a,b,c=bras(s); u=(c-b)/np.linalg.norm(c-b); return cap(p,c-u*.15,c+u*.07,.275)-.0
def repere(s):
    a,b,c=bras(s); u=(c-b)/np.linalg.norm(c-b)
    droit=main(s)=='poing' or POSE=='jeu'
    if droit: w=A([0,0,1.]); 
    else: w=A([.98,0,.2])
    w=w-u*(u@w); w/=np.linalg.norm(w); n=np.cross(u,w)*(-1 if droit and s<0 else 1)
    if droit: n=-n if n[0]*s<0 else n
    else: n=-n if n[2]>0 else n
    return c,u,w,n  # u: doigts, w: vers le pouce, n: dos de la main
def f_main(p,s):
    c,u,w,n=repere(s); q=np.stack([(p-c)@u,(p-c)@w,(p-c)@n],-1)/1.16; d=cap(q,(-.12,0,0),(.12,0,0),.150,.17); k=main(s)
    d=smin(d,box(q,(.30,.0,.0),(.20,.24,.125),.12),.10)
    for i in range(4):
        y=.18-.125*i; L=[.98,1.06,1.0,.84][i]
        if k=='ouverte': e=(y*1.0)*.55; P=[(.44,y,0),(.44+.20*L,y+e*.45,.0),(.44+.38*L,y+e*.95,-.03)]
        elif k=='poing': P=[(.42,y,.03),(.62*L**.5,y,.0),(.62*L**.5,y,-.17),(.46,y,-.20)]
        else: P=[(.42,y,.03),(.56,y,-.02),(.56,y,-.22),(.38,y,-.26)]
        for a,b in zip(P[:-1],P[1:]): d=smin(d,cap(q,a,b,.078,.072),.028)
    if k=='ouverte': T=[(.12,.17,-.03),(.30,.38,-.05),(.44,.47,-.05)]
    elif k=='poing': T=[(.12,.16,-.06),(.34,.27,-.14),(.52,.22,-.20)]
    else: T=[(.12,.16,-.06),(.32,.27,-.16),(.46,.16,-.27)]
    for a,b in zip(T[:-1],T[1:]): d=smin(d,cap(q,a,b,.092,.078),.05)
    return d*1.16
# capuche posée sur le dos, col montant, rabats
def anneau(p,c,rx,rz,r,M):
    q=(p-A(c))@M; an=np.arctan2(q[...,2]/rz,q[...,0]/rx); e=np.stack([rx*C(an),0*an,rz*S(an)],-1); return np.linalg.norm((q-e)*[1,.72,1],axis=-1)-r(an)
Mh=rot((1,0,0),17)
def f_capuche(p):
    d=anneau(p,(0,7.30,-.16),.86,.74,lambda a:.21+.10*np.clip(-S(a),0,1),Mh); d=smin(d,ell(p,(0,6.95,-.88),(.98,.62,.42)),.22); d=smax(d,-ell(p,(0,7.92,-.16),(.80,.72,.66)),.10); d=smax(d,p[...,2]*.75-np.abs(p[...,0])*.75+.10,.14); q=np.abs(p)*[1,0,0]+p*[0,1,1]; return smin(d,cap(q,(.72,7.03,.46),(.92,7.16,.10),.13,.19),.18)
def f_col(p):
    r=np.hypot(p[...,0]/1.04,(p[...,2]+.03)); y=p[...,1]; d=np.abs(r-(.50+.05*(y-7)))-.065; d=smax(d,y-(7.50+.02*p[...,2]),.06); d=smax(d,6.7-y,.05); return smax(d,-(cap(p,(0,7.44,.55),(0,7.9,.55),.05,.30)),.05)
def f_rabat(p):
    q=np.abs(p)*[1,0,0]+p*[0,1,1]; M=rot((0,0,1),-24)@rot((0,1,0),32)@rot((1,0,0),-24); return box(q,(.68,7.0,.60),(.35,.21,.075),.07,M)
f_blouson=lambda p:smin(f_torse(p),smin(f_manche(p,1),f_manche(p,-1),.01),.10)
# ---------- pantalon et chaussures
AN=A([.93,1.06,-.10])
def f_jambes(p):
    q=np.abs(p)*[1,0,0]+p*[0,1,1]; d=smin(cap(q,(.50,3.9,-.04),(.70,2.5,.0),.60,.50),cap(q,(.70,2.5,.0),(.90,1.32,-.07),.50,.40),.15); d=smin(d,ell(p,(0,3.95,-.04),(1.0,.55,.72)),.15); return d
f_bas=lambda p:cap(np.abs(p)*[1,0,0]+p*[0,1,1],(.90,1.30,-.08),(.92,1.12,-.09),.325)
Rs=rot((0,1,0),33)
def loc(p): q=np.abs(p)*[1,0,0]+p*[0,1,1]; return (q-A([.93,0,-.08]))@Rs
wS=lambda z:np.interp(z,[-.62,-.5,-.25,.1,.5,.85,1.10,1.24],[.06,.27,.335,.335,.385,.375,.27,.05]); 
def contour(q,g): 
    z=q[...,2]; cx=.03*ss(0,1.2,z); return (np.abs(q[...,0]-cx)-wS(np.clip(z,-.62,1.24))-g)*.8
def f_semelle(p,l=True):
    q=loc(p) if l else p; y,z=q[...,1],q[...,2]; top=np.interp(z,[-.7,-.2,.3,.9,1.3],[.36,.29,.24,.23,.28]); bot=np.interp(z,[-.7,-.4,.8,1.25],[.05,0,0,.10])+.05*np.exp(-((z-.12)/.13)**2); d=contour(q,.055+.03*np.clip(1-np.abs(y-.14)/.14,0,1)); d=smax(d,y-top,.05); d=smax(d,bot-y,.05); d=smax(d,z-1.29,.12); return smax(d,-.70-z,.12)
def f_dessus(p,l=True):
    q=loc(p) if l else p; y,z=q[...,1],q[...,2]; h=np.interp(z,[-.66,-.5,-.25,.05,.3,.6,.9,1.12,1.25],[.62,.86,.84,.90,.80,.60,.50,.42,.28]); w=wS(np.clip(z,-.62,1.24)); u=np.clip((y-.18)/np.maximum(h-.18,.05),0,2); d=(np.sqrt(((q[...,0]-.03*ss(0,1.2,z))/(w*1.0+.01))**2*1.0+np.maximum(u,0)**2.6)-1)*np.minimum(w,.3); d=smax(d,z-1.25,.14); d=smax(d,-.66-z,.12); return smax(d,.12-y,.03)
def f_languette(p,l=True): q=loc(p) if l else p; return box(q,(0,.93,.20),(.17,.22,.055),.05,rot((1,0,0),-28))
F=dict(peau=f_peau,bonnet=f_bonnet,torse=f_torse,mL=lambda p:f_manche(p,1),mR=lambda p:f_manche(p,-1),capuche=f_capuche,col=f_col,rabat=f_rabat,jambes=f_jambes,semelle=f_semelle,dessus=f_dessus,hL=lambda p:f_main(p,1),hR=lambda p:f_main(p,-1))
HC=A([0,8.62,-.05]); HR=A([.80,.95,.86])
def sp(az,el,k=1.): az,el=np.radians(az),np.radians(el); return HC+k*HR*A([S(az)*C(el),S(el),C(az)*C(el)])
def f_calotte(p):
    d=ell(p,(0,8.63,-.08),(.875,1.02,.95)); y,z=p[...,1],p[...,2]; d=smax(d,-smax(-(z-.02-.35*np.clip(y-8.6,0,1)),y-9.02,.08),.05); return smax(d,7.86-y+.25*np.clip(z+.2,0,1),.08)
Bt=rot((0,0,1),-10)@rot((1,0,0),-9); BO=HC+A([.03,.47,-.06])
def f_beret(p): q=(p-BO)@Bt; return smin(ell(q,(.02,.34,-.02),(1.20,.30,1.22)),ell(q,(0,.05,0),(.88,.20,.93)),.08)
F['bonnet']=f_beret; F['calotte']=f_calotte
def scene(p): return np.min([f(p)*(.85) for f in F.values()],0)
def ao(P,N):
    o=np.zeros(len(P))
    for h,w in [(.06,.9),(.14,.7),(.28,.5),(.5,.32)]: o+=w*np.clip(1-scene(P+N*(h+.0))/(h*.8),0,1.3)
    return np.clip(1-.42*o,.12,1)**1.15
def fbm(P,s,k=4,seed=1):
    r=np.random.default_rng(seed); o=0
    for i in range(k):
        for _ in range(5): d=r.normal(size=3); d/=np.linalg.norm(d); o=o+S(P@d*s*1.9**i+r.uniform(0,6.28))/5/1.7**i
    return o
FIN=float(sys.argv[2]) if len(sys.argv)>2 else 1
def piece(k):
    h=.03*FIN; c=None; uv=None; m='tissu'
    if k=='peau': P,T=mc(f_peau,(-1,6.9,-1),(1,9.7,1.05),.024*FIN); T=oriente(P,T,f_peau); keep=(P[T][:,:,1].min(1)<9.0); T=T[keep]; uv=np.c_[(P[:,0]+1)/2,(9.2-P[:,1])/2]; ar=P[:,2]<.12; uv[ar]=[.5,.06]; m='visage'; z=P[:,2]; x=np.abs(P[:,0]); y=P[:,1]; ch=np.maximum(ss(-.12,-.20,z+.10*S(P[:,0]*24)*.3)*ss(7.92,8.0,y+.02*S(P[:,0]*38)),ss(.56,.60,x)*ss(.24,.18,z)*ss(.02,.06,z)*ss(8.16,8.24,y)); ch=ch*(~((x>.70)&(z>-.22)&(y<8.4))); c=1-ch[:,None]*(1-A([.030,.020,.018]))
    elif k=='calotte': P,T=mc(f_calotte,(-1.1,7.5,-1.3),(1.1,9.9,1.1),h*.8); T=oriente(P,T,f_calotte); az=np.arctan2(P[:,0],P[:,2]+.05); P=P+nor(P,T)*(.016*S(az*34+3*S(P[:,1]*3)))[:,None]; m='cheveux'; c=np.full((len(P),3),.7); uv=np.c_[az*2,P[:,1]*.6]
    elif k=='torse':
        P,T=mc(f_torse,(-1.5,3.4,-1.1),(1.5,7.3,1.1),h*.9); T=oriente(P,T,f_torse); N=nor(P,T); y=P[:,1]+.03*S(P[:,0]*3)*0; g=0; az=np.arctan2(P[:,2],P[:,0]); pl=(np.abs(P[:,0])<.165)&(N[:,2]>.3); o=1-ss(.14,.19,np.abs(P[:,0]))*1; front=ss(.2,.5,N[:,2]); side=1-o*front
        for q in SEAM: e=np.abs(y-q); g=g-.075*np.exp(-(e/.045)**2)*side+.022*S(az*15+q*5+2*S(az*4))*np.exp(-(e/.16)**2)*side
        edges=[3.62]+SEAM[::-1]+[7.05]; yy=y; pf=np.zeros(len(P))
        for a,b in zip(edges[:-1],edges[1:]): t=np.clip((yy-a)/(b-a),0,1); pf+=.042*S(t*PI)**.6*((yy>=a)&(yy<b))
        g=g+pf*side+.014*fbm(P*[1,1.6,1],3.2)*side+.045*o*front
        dv=np.abs(np.abs(P[:,0])-.175); g=g-.03*np.exp(-(dv/.02)**2)*front
        ax=np.abs(P[:,0]); a_,b_=A([.62,4.45]),A([.88,5.12]); q=np.c_[ax,P[:,1]]-a_; d=b_-a_; L=np.linalg.norm(d); d/=L; al=q@d; pe=q@A([d[1],-d[0]]); ed=np.maximum(np.abs(pe)-.075,np.maximum(-al,al-L)); g=g+(.035*ss(.02,-.02,ed)-.028*np.exp(-(ed/.018)**2))*front
        P=P+N*np.asarray(g)[:,None]
    elif k in('mL','mR'):
        s=1 if k=='mL' else -1; f=F[k]; a,b,cc=bras(s); lo=np.min([a,b,cc],0)-.6; hi=np.max([a,b,cc],0)+.6; P,T=mc(f,lo,hi,h*.9); T=oriente(P,T,f); N=nor(P,T); L1=np.linalg.norm(b-a); L2=np.linalg.norm(cc-b); u1=(b-a)/L1; u2=(cc-b)/L2; t1=(P-a)@u1; t2=(P-b)@u2; tt=np.where(t2>0,L1+t2,np.minimum(t1,L1)); g=0; X=tt/(L1+L2); az=np.arctan2(P[:,2],P[:,0]-(a[0]+b[0])/2)
        se=[.24,.50,.75]; ed=[-.2]+se+[1.0]
        for q in se: e=np.abs(X-q)*(L1+L2); g=g-.07*np.exp(-(e/.045)**2)+.022*S(az*9+q*9)*np.exp(-(e/.16)**2)
        for a0,b0 in zip(ed[:-1],ed[1:]): t=np.clip((X-a0)/(b0-a0),0,1); g=g+.045*S(t*PI)**.6*((X>=a0)&(X<b0))
        el=np.linalg.norm(P-b,axis=1); g=g+.02*S(P@A([4,16,6]))*np.exp(-(el/.45)**2)+.014*fbm(P,3.4,seed=4); P=P+N*g[:,None]
    elif k=='capuche': P,T=mc(f_capuche,(-1.6,6.1,-1.6),(1.6,8.2,1),h); T=oriente(P,T,f_capuche); N=nor(P,T); g=.022*fbm(P,3,seed=7)-.03*np.exp(-(P[:,0]/.03)**2)*(P[:,2]<-.5)-.03*np.exp(-((np.abs(P[:,0])-.62)/.03)**2)*(P[:,2]<-.5); P=P+N*g[:,None]
    elif k=='col': P,T=mc(f_col,(-.8,6.6,-.8),(.8,7.7,.8),h*.8); T=oriente(P,T,f_col); m='tissu'
    elif k=='rabat': P,T=mc(f_rabat,(-1.3,6.4,.0),(1.3,7.6,1.2),h*.8); T=oriente(P,T,f_rabat)
    elif k in('pL','pR'):
        s=1 if k=='pL' else -1; f=lambda p:f_poignet(p,s); c0=bras(s)[2]; P,T=mc(f,c0-.5,c0+.5,h*.7); T=oriente(P,T,f); m='cote'; u=bras(s)[2]-bras(s)[1]; u/=np.linalg.norm(u); e=np.cross(u,[0,.3,1.]); e/=np.linalg.norm(e); g_=np.cross(u,e); an=np.arctan2((P-c0)@e,(P-c0)@g_); P=P+nor(P,T)*(.008*S(an*26))[:,None]
    elif k in('hL','hR'): s=1 if k=='hL' else -1; f=F[k]; c0,u,_,_=repere(s); P,T=mc(f,c0+u*.35-.75,c0+u*.35+.75,.017*FIN); T=oriente(P,T,f); m='main'
    elif k=='jambes':
        P,T=mc(f_jambes,(-1.6,.8,-1),(1.6,4.6,1),h); T=T[P[T][:,:,1].max(1)<4.4]; T=oriente(P,T,f_jambes); N=nor(P,T); sx=np.sign(P[:,0]); y=P[:,1]; az=np.arctan2(P[:,2],np.abs(P[:,0])-np.interp(y,[1.3,2.5,3.9],[.9,.7,.5])); lo=ss(2.9,1.5,y)
        g=lo*(.055*S(y*11+1.1*S(az*2+sx)+sx)+.03*S(y*19+2*S(az*1.5+1)))+(1-lo)*.02*S(y*7+az*2)+.016*fbm(P,3,seed=9)+.05*np.exp(-((y-2.35)/.25)**2)*S(az*2+y*6)*.5; P=P+N*g[:,None]; m='pantalon'
    elif k=='bas': P,T=mc(f_bas,(-1.5,.6,-.7),(1.5,1.8,.6),h*.7); T=oriente(P,T,f_bas); an=np.arctan2(P[:,2]+.08,np.abs(P[:,0])-.91); P=P+nor(P,T)*(.009*S(an*28))[:,None]; m='cote'
    elif k in('semelle','dessus','languette'):
        g=dict(semelle=f_semelle,dessus=f_dessus,languette=f_languette)[k]; f=lambda p:g(p,False); P,T=mc(f,(-.62,-.08,-.85),(.62,1.3,1.42),.017*FIN if k!='languette' else .02*FIN); T=oriente(P,T,f); N=nor(P,T); x,y,z=P.T; ax=np.abs(x); m='basket'; W=A([.90,.875,.84]); G=A([.55,.50,.47]); BL=A([.72,.66,.61]); K=A([.23,.235,.26]); lin=lambda c:c**2.2
        mix=lambda c,d,a:c*(1-a[:,None])+d*a[:,None]
        if k=='semelle': c=np.tile(W,(len(P),1)); c=mix(c,K,ss(.075,.05,y)); c=mix(c,K,ss(.78,.86,z-.35*(y-.1))*ss(.23,.2,y)); c=mix(c,BL,ss(-.15,-.22,z)*ss(.10,.13,y)*ss(.23,.21,y)); d=-.02*np.exp(-((y-.17)/.012)**2)-.02*np.exp(-((((z+5)*8)%1-.5)/.07)**2)*(y<.1); P=P+N*d[:,None]
        elif k=='dessus':
            tot=lambda a,b,w:ss(w,w*.6,np.abs((np.c_[z,y]-A(a))@A([-(A(b)-A(a))[1],(A(b)-A(a))[0]])/np.linalg.norm(A(b)-A(a))))*ss(-.03,.03,((np.c_[z,y]-A(a))@(A(b)-A(a)))/np.sum((A(b)-A(a))**2))*ss(1.03,.97,((np.c_[z,y]-A(a))@(A(b)-A(a)))/np.sum((A(b)-A(a))**2))
            c=np.tile(BL,(len(P),1)); lat=ss(.10,.16,ax); toe=ss(.70,.76,z+.35*(y-.3)-.25*ax*0); c=mix(c,W,toe*ss(.16,.24,.42-np.abs(y-.62)*0-.0)*ss(.36,.42,y)); c=mix(c,G,ss(.36,.32,y-.10*ss(.3,-.5,z))); e1=tot((.02,.86),(.42,.30),.085)*lat; e2=tot((.30,.78),(.72,.36),.06)*lat; e3=tot((-.60,.70),(-.10,.36),.09); hb=ss(-.40,-.46,z)*ss(.5,.56,y); ey=ss(.10,.13,ax)*ss(.23,.20,ax)*ss(.10,.16,z)*ss(.62,.55,z)*ss(.5,.56,y); un=np.clip(np.maximum.reduce([e1,e2,e3,hb,ey]),0,1); c=mix(c,W,un); lac=ss(.70,.76,y)*0; g=.020*un+.02*toe+.016*ss(.36,.32,y); r=(ax<.105)*ss(.56,.5,z)*ss(.05,.1,z); c=mix(c,BL*.93,r); P=P+N*(g-.02*r)[:,None]
            pass
        else: c=np.tile(W,(len(P),1))
        c=lin(c); P0=P; T0=T; Q=[];
        for s in (1,-1): q=P0@Rs.T+A([.93,0,-.08]); q=q*[s,1,1]; Q.append(q)
        P=np.vstack(Q); T=np.vstack([T0,T0[:,::-1]+len(P0)]); c=np.vstack([c,c])
    N=nor(P,T); o=ao(P,N); c=(np.ones((len(P),3)) if c is None else c); 
    if m=='visage': c=c*(.35+.65*o)[:,None]**A([.7,1,1.1])
    elif m=='main': c=c*(.40+.60*o)[:,None]**A([.7,1,1.1])
    else: c=c*o[:,None]
    u=np.unique(T); r=np.zeros(len(P),int); r[u]=np.arange(len(u)); return k,dict(P=P[u],N=N[u],T=r[T],c=c[u],uv=None if uv is None else uv[u],mat=m)
def fini(k,P,T,m,uv=None,f=None,sw=False):
    P=A(P,float); N=nor(P,T); 
    if sw: T=T[:,::-1]; N=-N
    return k,dict(P=P,N=N,T=T,c=np.ones((len(P),3))*ao(P,N)[:,None],uv=uv,mat=m)
rng=np.random.default_rng(7)
def meche(H,pts,w,th,prof=lambda t:ss(-.25,.2,t)*(1-t**2.6)**.7,n=30,m=14,cen=None,tone=None):
    if POSE=='jeu': n,m=max(9,n*2//5),8 if m>10 else 6
    from scipy.interpolate import CubicSpline
    pts=A(pts,float); q=CubicSpline(np.arange(len(pts)),pts)(np.linspace(0,len(pts)-1,n)); d=np.gradient(q,axis=0); d/=np.linalg.norm(d,axis=1)[:,None]; tone=rng.uniform(.82,1.2) if tone is None else tone; P=[];uv=[];c=[]; m1=m+1
    for a in range(n):
        t=a/(n-1); r=q[a]-(HC if cen is None else A([cen[0],q[a][1],cen[2]])); r=r-d[a]*(r@d[a]); r/=np.linalg.norm(r)+1e-9; e=np.cross(d[a],r); k=max(prof(t),.015); h=np.arange(m1)/m*2*PI; P.append(q[a]+np.outer(C(h),e)*w*k+np.outer(S(h),r)*th*k*(1+.14*C(5*h))[:,None]); uv.append(np.c_[h/PI*1.2,np.full(m1,t*1.5)]); c.append(np.full((m1,3),tone*(.72+.45*ss(0,.8,t))))
    P=np.vstack(P); T=grille(m1,n,False); N=nor(P,T); T=T if ((P-np.repeat(q,m1,0))*N).sum()>0 else T[:,::-1]; o=sum(len(x[0]) for x in H); H.append((P,T+o,np.vstack(uv),np.vstack(c)))
def bonnet():
    H=[]; out=[]
    for a in np.linspace(-60,60,13): # frange
        j=rng.uniform(-3,3); sw=a*.10+6; k=1.10+rng.uniform(0,.03); e=6+rng.uniform(-3,3)-abs(a)*.16; meche(H,[sp(a*.72,72,1.09),sp(a*.88,52,k+.03),sp(a+j,34,k+.045),sp(a+sw*.6,18,k+.025),sp(a+sw,e,k-.005)],.135,.05)
    for s in(1,-1):
        for a0,e,k,w in [(62,-14,1.08,.10),(70,-34,1.07,.10),(79,-46,1.09,.10)]: meche(H,[sp(s*a0*.85,62,1.09),sp(s*a0,40,1.13),sp(s*(a0+4),14,k+.03),sp(s*(a0+7),-10,k+.02),sp(s*(a0+4),e,k-.02)],w,.05)
        root=A([s*.86,8.02,-.24])
        for a0 in np.linspace(92,178,11): meche(H,[sp(s*a0,60,1.08),sp(s*a0,34,1.12),sp(s*(a0*.75+30),8,1.13),sp(s*(a0*.4+70),-16,1.12),root],.135,.055,prof=lambda t:ss(-.3,.2,t)*(1-.5*t))
        G=lambda x,y:max(surf(f,s*x,y) for f in(f_torse,f_capuche,f_rabat,lambda p:f_manche(p,s)))
        ch=A([root,[s*1.02,7.78,-.02],[s*1.0,7.42,.38],[s*.90,7.05,max(G(.9,7.05),.6)+.14],[s*.80,6.55,G(.80,6.55)+.17],[s*.74,6.0,G(.74,6.0)+.17],[s*.72,5.45,G(.72,5.45)+.17]])
        from scipy.interpolate import CubicSpline
        cs=CubicSpline(np.arange(7),ch); nT=4.6
        for b in range(3):
            pts=[]
            for t in np.linspace(0,6,110):
                p=cs(t);d=cs(t,1);d/=np.linalg.norm(d);fw=A([s*.45,.1,1.]);fw-=d*(fw@d);fw/=np.linalg.norm(fw);sd=np.cross(d,fw);u=t/6*nT*2*PI+b*2*PI/3;am=1-.32*t/6; pts.append(p+sd*S(u)*.092*am+fw*S(2*u)*.045*am)
            meche(H,pts,.088,.082,prof=lambda t:1-.35*t,n=130,m=10,cen=A([s*2.5,0,-3]),tone=1+.09*(b-1))
        e=ch[-1]
        for j in range(8): a=j*PI/4; meche(H,[e+[0,.03,0],e+[C(a)*.05,-.12,S(a)*.05],e+[C(a)*.075,-.28,S(a)*.07],e+[C(a)*.02+s*.02,-.48,S(a)*.02]],.055,.05,cen=A([e[0],0,e[2]]))
        f=lambda p:np.hypot(np.hypot(p[...,0]-e[0],p[...,2]-e[2])-.085,(p[...,1]-e[1])*.75)-.042; P,T=mc(f,e-.25,e+.25,.013); out.append(fini(f'elastique{s}',P,oriente(P,T,f),'ruban'))
    P=np.vstack([x[0] for x in H]); T=np.vstack([x[1] for x in H]); k,o=fini('cheveux',P,T,'cheveux',uv=np.vstack([x[2] for x in H])); o['c']=np.clip(o['c'],.3,1)*np.vstack([x[3] for x in H])*.8; out.append((k,o))
    pr=[(.90,-.13),(.955,-.12),(.965,-.02),(.935,.03),(.97,.045),(1.10,.09),(1.22,.20),(1.225,.33),(1.10,.47),(.84,.57),(.5,.635),(.2,.655),(.004,.66)]
    from scipy.interpolate import PchipInterpolator
    tt=np.linspace(0,12,72); r=PchipInterpolator(range(13),[x[0] for x in pr])(tt); y=PchipInterpolator(range(13),[x[1] for x in pr])(tt); n=160; h=np.arange(n)/n*2*PI; P=[];uv=[]
    for a in range(72): g=ss(5,7,tt[a])*ss(11.8,9,tt[a]); w=1+(.016*S(5*h+1)+.010*S(9*h))*g; P.append(BO+np.c_[C(h)*r[a]*w*.99,y[a]+.055*C(h-2.4)*g*r[a],S(h)*r[a]*w*1.03]@Bt.T); uv.append(np.c_[C(h)*r[a],S(h)*r[a]+y[a]])
    P=np.vstack(P); T=grille(n,72); N=nor(P,T); T=T if ((P-BO-A([0,.2,0]))*N).sum()>0 else T[:,::-1]; out.append(fini('beret',P,T,'feutre',uv=np.vstack(uv)))
    f=lambda p:cap(p,BO+Bt@A([0,.64,0]),BO+Bt@A([.03,.80,0]),.035,.028); t=BO+Bt@A([0,.7,0]); P,T=mc(f,t-.25,t+.25,.013); out.append(fini('queue',P,oriente(P,T,f),'feutre',uv=P[:,:2])); return out
def surf(f,x,y,zd=1): # touche la surface depuis l'avant
    z=np.linspace(2,-1,900); d=f(np.c_[np.full(900,x),np.full(900,y),z]); return z[np.argmax(d<0)] if (d<0).any() else -1
def bille(c,n,r,e,m,k):
    n=A(n,float)/np.linalg.norm(n); u=np.cross(n,[0,1,.1]); u/=np.linalg.norm(u); v=np.cross(n,u); a=np.arange(24)/24*2*PI; P=[]
    for q,z in [(1,-.6),(1,.3),(.86,.75),(.62,.8),(.5,.55),(.02,.6)]: P.append(A(c)+(np.outer(C(a),u)+np.outer(S(a),v))*r*q+n*e*z)
    P=np.vstack(P); T=grille(24,6); N=nor(P,T); return fini(k,P,T,m,sw=(N[60]@n)<0)
def details():
    out=bonnet()
    for i,y in enumerate([6.88,5.72,4.75,3.84]): out.append(bille((0,y,surf(f_torse,0,y)+.050+.02*(i>0)),(0,.05,1),.052,.035,'laiton',f'pression{i}'))
    for s in(1,-1):
        for j,(x,y) in enumerate([(.88,7.06),(.55,6.88)]): out.append(bille((s*x,y,surf(f_rabat,s*x,y)+.005),(s*.45,.35,1),.042,.03,'laiton',f'rab{s}{j}'))
    n=9
    for i in range(n): y=7.42-i*.052; z=surf(f_col,.0,min(y,7.40))+.012; f=lambda p:box(p,(0,y,z),(.028,.017,.025),.008); P,T=mc(f,(-.06,y-.05,z-.06),(.06,y+.05,z+.06),.008); out.append(fini(f'zip{i}',P,oriente(P,T,f),'laiton'))
    # lacets
    for s in(1,-1):
        for i in range(5):
            z=.14+i*.10; y=np.interp(z,[.05,.3,.6],[.93,.82,.625])+.035; tw=.03*(-1)**i
            f=lambda p:smin(cap(p,(-.19,y-.05,z-tw),(0,y+.02,z),.033),cap(p,(0,y+.02,z),(.19,y-.05,z+tw),.033),.03); P,T=mc(f,(-.3,y-.2,z-.15),(.3,y+.2,z+.15),.013); T=oriente(P,T,f); q=(P@Rs.T+A([.93,0,-.08]))*[s,1,1]; T=T if s>0 else T[:,::-1]; k,o=fini(f'lacet{s}{i}',q,T,'lacet'); out.append((k,o))
        f=lambda p:np.min([np.abs(np.linalg.norm((p-A([e*.13,1.0,.20]))*[1,1.7,1.2],axis=-1)-.105)-.0+np.abs(p[...,2]-.20-.3*(p[...,1]-1))*0+0*e for e in(1,-1)],0)-.028
        f=lambda p:np.min([np.hypot(np.hypot((p[...,0]-e*.12)*.8,(p[...,1]-.985)*1.7)-.085,p[...,2]-.20)-.027 for e in(1,-1)],0); P,T=mc(f,(-.35,.8,.05),(.35,1.15,.35),.013); T=oriente(P,T,f); q=(P@Rs.T+A([.93,0,-.08]))*[s,1,1]; out.append(fini(f'boucle{s}',q,T if s>0 else T[:,::-1],'lacet'))
    if POSE in('loupe','jeu'):
        c,u,w,n=repere(-1); o=c+u*.42-n*.17; ax=A([-.12,1,.10]) if POSE=='loupe' else w+n*.12; ax/=np.linalg.norm(ax); fz=A([0,0,1.])-ax*ax[2] if POSE=='loupe' else u-ax*(u@ax); fz/=np.linalg.norm(fz); fx=np.cross(ax,fz); M=np.stack([fx,ax,fz],1)
        def L(k,f,lo,hi,m,h=.02): P,T=mc(f,lo,hi,h); T=oriente(P,T,f); out.append(fini(k,P@M.T+o,T,m))
        L('manche',lambda p:cap(p,(0,-.45,0),(0,.42,0),.095,.075),(-.2,-.7,-.2),(.2,.6,.2),'bois'); L('cercle',lambda p:smin(np.hypot(np.hypot(p[...,0],p[...,1]-1.14)-.56,p[...,2])-.05,cap(p,(0,.36,0),(0,.58,0),.09,.06),.03),(-.75,.2,-.2),(.75,1.85,.2),'laiton'); L('verre',lambda p:ell(p,(0,1.14,0),(.55,.55,.07)),(-.7,.5,-.12),(.7,1.8,.12),'verre',.03)
    return out
K=['calotte','peau','torse','mL','mR','capuche','col','rabat','pL','pR','hL','hR','jambes','bas','semelle','dessus','languette']
def tout():
    with ProcessPoolExecutor(4) as ex: d=ex.submit(details); R=dict(ex.map(piece,K)); R.update(dict(d.result()))
    return R
if __name__=='__main__':
    R=tout()
    for o in R.values(): o['P']=o['P']*.1286
    glb(f'lyn3_{POSE}.glb',R); print(sum(len(o['T']) for o in R.values()),'triangles',max(o['P'][:,1].max() for o in R.values()))
