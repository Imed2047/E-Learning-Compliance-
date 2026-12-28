# Suite de betes.py : oiseaux, escargot, tortue, caméléon, souris, et les amis des sorties.
def ailes(b,c,pos,tip,w,e=.22,h=.05,n=900,av=(1,0,0),ex=.45): # deux ailes repliées, chacune sur son os
    for s,o in((1,'aileL'),(-1,'aileR')): m=A([s,1,1]); b.e(o,lambda p,m=m:pointe(p,A(pos)*m,A(tip)*m,w,e,A(av)*m,ex),c,'poil',n,h,.012)
def pattes(b,c,x,y,z,r=.13,pied=.62): # deux pattes d'oiseau, trois doigts
    for s,o in((1,'patL'),(-1,'patR')): b.e(o,lambda p,s=s:np.min([smin(cap(p,(s*x,y,z),(s*x,.16,z),r,r*.85),9.+0*p[...,0],.1)]+[cap(p,(s*x,.14,z),(s*x+S(a)*pied,.09,z+C(a)*pied),r*.95,r*.75) for a in(-.55,0,.55)]+[cap(p,(s*x,.14,z),(s*x,.09,z-.3),r*.9,r*.6)],0),c,'brillant',500,.05)
def bec(b,O,c,l,r,y=-.05,z=1.0,plat=1.,ouv=.0,crochet=0,deux=1,c2=None):
    f=lambda p:smax(ell(p,O+[0,y+.02,z],(r*1.25*plat,r*.95,l)) if plat>1.2 else cap(p*A([1,1,1]),O+[0,y+.04,z-.1],O+[0,y-.02-crochet,z+l],r,r*.18),-(p[...,1]-(O[1]+y)),.03)
    g=lambda p:smax(ell(p,O+[0,y-.02,z-.03],(r*1.1*plat,r*.6,l*.9)) if plat>1.2 else cap(p,O+[0,y-.02,z-.1],O+[0,y-.04,z+l*.9],r*.8,r*.14),p[...,1]-(O[1]+y-.012),.03)
    b.e('becH',f,c,'brillant',600,.035); b.e('becB',g,c2 if c2 is not None else A(c)*.85,'brillant',400,.035)
def oiseau(nom,O,R,corps,cc,tail,bosse=0,col=None,**k): # corps d'oisillon tout rond ; O tête, corps (centre, rayons, bascule)
    O=A(O,float); c0,r0,bas=corps; M=rot((1,0,0),bas); b=Bete(nom,[('corps',-1,tuple(c0)),('tete',0,tuple(O-[0,R[1]*.75,.2])),('aileL',0,(r0[0]*.9,c0[1]+r0[1]*.45,c0[2]+.25)),('aileR',0,(-r0[0]*.9,c0[1]+r0[1]*.45,c0[2]+.25)),('patL',-1,(.45,.9,0)),('patR',-1,(-.45,.9,0)),('queue',0,tuple(A(c0)+M@A([0,0,-r0[2]*.9]))),('becH',1,tuple(O+[0,-.05,R[2]*.8])),('becB',1,tuple(O+[0,-.08,R[2]*.8]))],**k); b.O=O
    b.p('corps',lambda p:ell((p-A(c0))@M,(0,0,0),r0)).p('tete',lambda p:ell(p,O,R),.3 if not col else .2)
    if col: b.p([*('corps',)][0],lambda p:cap(p,A(c0)+[0,r0[1]*.4,r0[2]*.35],O-[0,R[1]*.4,.1],col[0],col[1]),.35)
    b.M=M; b.c0=A(c0); return b
def plumes_queue(b,c,L0,w,n=5,ouv=.18,e=.09,r=0): # un éventail de plumes rectrices
    q=b.c0+b.M@A([0,.05,-1.0]); u=norme(b.M@A([0,r,-1]))
    for i in range(n):
        a=(i-(n-1)/2)*ouv; d=norme(u*C(a)+A([1,0,0])*S(a)); m=abs(i-(n-1)/2); f=lambda p,d=d,m=m:pointe(p,q+A([0,-.03*m,0]),q+d*(L0*(1-.06*m))+A([0,-.03*m,0]),w,e,(0,1,.2),.35); b.e('queue',f,c[int(m)%len(c)] if isinstance(c,list) else c,'poil',260,.05)
def chouette():
    b=oiseau('chouette',(0,4.35,.15),(1.80,1.52,1.45),((0,2.25,0),(1.55,1.85,1.40),0),None,1,n=10000); O=b.O; BR,CR,FO=L('#9b7148'),L('#f8ead0'),L('#6a4a2f')
    for s in(1,-1): b.p('tete',lambda p,s=s:ell(p,O+[s*.72,.02,.62],(.92,.95,.86)),.10,'disque').p('tete',lambda p,s=s:pointe(p,O+[s*.80,.85,.15],O+[s*1.62,1.95,.0],.72,.34,(0,0,1),.8),.25,'aigrette')
    def c(P,N):
        q=rel(b,P); o=plein(P,BR)*(1+.14*bruit(P,3))[:,None]; o=melange(o,FO,ss(.05,-.1,b.d('aigrette',P))*ss(1.3,1.9,q[:,1])); v=ss(.15,-.12,ell(P,(0,2.05,.55),(1.25,1.55,1.15)))*(P[:,2]>.3); o=melange(o,CR,v); u=(P[:,0]*1.9+np.where(np.floor(P[:,1]*2.2)%2==0,.5,0))%1-.5; w=(P[:,1]*2.2)%1-.5; o=melange(o,FO,v*ss(.30,.18,np.hypot(u,(w-.1)*1.1))*(P[:,1]<2.9)*(w<.25)*.85); r=np.min([np.hypot(q[:,0]-s*.72,q[:,1]-.02) for s in(1,-1)],0); o=melange(o,CR,ss(1.0,.86,r)*(q[:,2]>.5)); return melange(o,L('#c79a68'),ss(.10,.04,np.abs(r-.93))*(q[:,2]>.5))
    b.peau(c).yeux(O+[.0,0,.3],33,1,.60,.62); bec(b,O,L('#eda63a'),.62,.30,-.34,1.12,crochet=.34); ailes(b,lambda P,N:melange(plein(P,FO),BR,ss(.2,.7,S(P[:,1]*7+3*S(P[:,2]*3)))*.6),(1.35,3.25,.15),(1.62,.95,-.35),.95); pattes(b,L('#e8a53c'),.62,.55,.45,.17,.55); plumes_queue(b,FO,1.1,.35,3,.3,.12,-.6); return b
def pie():
    b=oiseau('pie',(0,4.25,.75),(1.28,1.18,1.20),((0,2.75,-.1),(1.18,1.22,1.65),-22),None,1); O=b.O; NN,BB,BU=L('#17181f'),L('#fdfbf6'),L('#2a55b4')
    c=lambda P,N:melange(plein(P,NN),BB,ss(.2,-.1,ell(P,(0,2.25,.55),(1.22,.95,1.3))))
    b.peau(c).yeux(O,30,5,.34,.39); bec(b,O,L('#26262b'),.95,.27,-.12,1.0); ailes(b,lambda P,N:melange(melange(plein(P,NN),BB,ss(3.05,3.2,P[:,1]+.25*P[:,2])*(P[:,2]>-.6)),BU,ss(-.9,-1.2,P[:,2])*.9),(1.08,3.25,.75),(1.22,2.15,-1.9),.62); pattes(b,L('#2d2b2e'),.48,1.6,.05); plumes_queue(b,[BU,NN],3.3,.30,5,.09,.09,.25); b.e('tete',lambda p:tore(p,(0,3.42,.62),.90,.14,rot((1,0,0),12)),L('#d23a44'),'tissu',700,.045); return b
def pigeon():
    b=oiseau('pigeon',(0,4.0,.75),(1.12,1.08,1.10),((0,2.45,-.1),(1.22,1.22,1.7),-20),None,1); O=b.O; G0,G1=L('#8d96a3'),L('#b9c0c9')
    def c(P,N): o=melange(plein(P,G0),G1,ss(2.4,1.7,P[:,1])); i=ss(.5,.15,np.abs(P[:,1]-3.15))*(b.d('tete',P)>-.2); return melange(o,melange(plein(P,L('#4f9a78')),L('#8a5a9c'),.5+.5*S(P[:,1]*7+P[:,0]*2)),i*.85)
    b.peau(c).yeux(O,32,6,.30,.34); bec(b,O,L('#5a5658'),.60,.20,-.12,.95); b.e('becH',lambda p:ell(p,O+[0,.10,1.05],(.17,.12,.17)),BL,'poil',200,.03); ailes(b,lambda P,N:melange(plein(P,L('#a9b1bc')),L('#43474f'),np.maximum(ss(.22,.12,np.abs(P[:,2]+.45)),ss(.22,.12,np.abs(P[:,2]+1.05)))),(1.10,2.95,.75),(1.18,1.85,-2.0),.62); pattes(b,L('#dc6a5e'),.45,1.4,.05); plumes_queue(b,[G0,L('#5a606a')],1.7,.34,5,.13,.09,.1); return b
def perroquet():
    b=oiseau('perroquet',(0,4.35,.5),(1.28,1.25,1.22),((0,2.6,0),(1.15,1.45,1.30),-12),None,1); O=b.O; R,J,B=L('#dc2f2b'),L('#f5b92a'),L('#2464cf')
    c=lambda P,N:melange(melange(plein(P,R),BL,ss(.62,.5,np.hypot(np.abs(rel(b,P)[:,0])-.80,rel(b,P)[:,1]-.02))*(rel(b,P)[:,2]>.35)),J,ss(.1,-.15,ell(P,(0,2.0,.5),(1.0,1.0,1.1)))*.9)
    b.peau(c).yeux(O,33,5,.34,.38); bec(b,O,L('#2e2b2c'),.62,.36,-.18,1.0,crochet=.42); ailes(b,lambda P,N:melange(melange(plein(P,R),J,ss(2.9,2.5,P[:,1])),B,ss(2.2,1.8,P[:,1])),(1.10,3.3,.35),(1.25,.95,-1.1),.68); pattes(b,L('#4a4544'),.42,1.4,.1); plumes_queue(b,[R,B,J],2.7,.28,5,.09,.09,-.9); return b
def canard():
    b=oiseau('canard',(0,4.35,.9),(1.22,1.18,1.18),((0,2.15,-.25),(1.45,1.20,1.95),-8),None,1,col=(.72,.66)); O=b.O; V,W,G0,BR=L('#1f7d4e'),L('#fbf6ea'),L('#d8cdbb'),L('#7a4a30')
    def c(P,N): y=P[:,1]-.22*(P[:,2]-.6); o=plein(P,G0)*(1+.10*bruit(P,3))[:,None]; o=melange(o,BR,ss(2.0,2.35,y)*(P[:,2]>.35)); o=melange(o,W,ss(3.02,3.10,y)); return melange(o,V*(1+.2*bruit(P,2))[:,None],ss(3.24,3.32,y))
    b.peau(c).yeux(O,33,8,.33,.38); bec(b,O,L('#f2a32c'),.88,.40,-.26,1.20,plat=1.35); ailes(b,lambda P,N:melange(plein(P,L('#a99a88')),L('#3d5fb0'),ss(.35,.2,np.abs(P[:,2]+.9))),(1.32,2.65,.75),(1.35,2.05,-2.0),.70); plumes_queue(b,[W,G0],1.25,.36,3,.22,.10,.75)
    for s,o in((1,'patL'),(-1,'patR')): b.e(o,lambda p,s=s:smin(cap(p,(s*.55,1.2,0),(s*.55,.2,0),.15,.13),smax(ell(p,(s*.58,.05,.35),(.45,.16,.62)),-p[...,1],.03),.1),L('#f08a2c'),'brillant',500,.045)
    return b
def paon():
    b=oiseau('paon',(0,5.1,.9),(.98,.98,.98),((0,2.55,-.1),(1.25,1.20,1.65),-20),None,1,col=(.66,.50)); O=b.O; B0,B1=L('#1a4fc0'),L('#19879a')
    c=lambda P,N:melange(melange(plein(P,B0)*(1+.18*bruit(P,5))[:,None],B1,ss(2.9,1.9,P[:,1])),BL,ss(.13,.05,np.abs(np.hypot(np.abs(rel(b,P)[:,0])-.52,rel(b,P)[:,1]-.10)-.52))*(rel(b,P)[:,2]>.2)*.0)
    b.peau(c).yeux(O,33,5,.30,.35); bec(b,O,L('#cdb88c'),.55,.20,-.12,.85); ailes(b,lambda P,N:plein(P,L('#b98a5a'))*(.75+.35*ss(0,.6,S(P[:,1]*9+P[:,2]*4)))[:,None],(1.12,3.0,.55),(1.22,1.9,-1.7),.60); pattes(b,L('#8f7c5c'),.48,1.5,.05)
    for i in range(5): a=(i-2)*.32; t=O+A([S(a)*1.0,.75+C(a)*.75,-.15]); b.e('tete',lambda p,t=t:cap(p,O+[0,.75,-.1],t,.03,.025),B0,'poil',50,.03).e('tete',lambda p,t=t:np.linalg.norm(p-t,axis=-1)-.14,L('#2fb0b8'),'brillant',120,.04)
    b.meta['eventail']=[0,.30,-.13]; return b
def cigogne():
    b=oiseau('cigogne',(0,10.4,1.7),(1.10,1.02,1.05),((0,6.6,-.1),(1.40,1.35,2.05),-12),None,1,col=(.70,.48),n=10000); O=b.O; W,K,R=L('#fffdf6'),L('#20222a'),L('#e04a30'); b.os[4]=('patL',-1,(.55,6.0,0)); b.os[5]=('patR',-1,(-.55,6.0,0)); b.os+=[('genL',4,(.55,3.0,0)),('genR',5,(-.55,3.0,0))]; b.i={x[0]:j for j,x in enumerate(b.os)}
    b.peau(lambda P,N:melange(plein(P,W),K,ss(.62,.48,np.hypot(np.abs(rel(b,P)[:,0])-.62,(rel(b,P)[:,1]-.08)*1.1))*(rel(b,P)[:,2]>.35)*.0)).yeux(O,34,7,.33,.38); bec(b,O,R,3.0,.27,-.16,.9)
    for s in(1,-1):
        o,g='pat'+'LR'[s<0],'gen'+'LR'[s<0]; b.e(o,lambda p,s=s:smin(ell(p,(s*.55,5.8,0),(.42,.75,.5)),cap(p,(s*.55,5.6,0),(s*.55,3.0,0),.15,.13),.2),lambda P,N:melange(plein(P,R),W,ss(5.0,5.3,P[:,1])),'poil',500,.055).e(g,lambda p,s=s:np.min([np.linalg.norm(p-A([s*.55,3.0,0]),axis=-1)-.22,cap(p,(s*.55,3,0),(s*.55,.15,0),.13,.12)]+[cap(p,(s*.55,.14,0),(s*.55+S(a)*.8,.09,C(a)*.8),.12,.09) for a in(-.55,0,.55)],0),R,'poil',600,.055)
    ailes(b,lambda P,N:melange(plein(P,W),K,ss(-.1,-.35,P[:,2]-.9*(P[:,1]-6.7))),(1.28,7.25,.95),(1.35,6.0,-2.9),.95,.22,.06,1100); plumes_queue(b,[W,K],1.5,.36,5,.14,.10,-.1)
    M=rot((1,0,0),12); b.e([('corps',.5),('tete',.5)],lambda p:tore(p,(0,8.85,1.35),.62,.24,M),lambda P,N:melange(plein(P,L('#c8322e')),L('#ecb73c'),ss(.3,.6,S(np.arctan2(P[:,0],P[:,2]-1.35)*10))),'tissu',900,.05).e([('corps',.6),('tete',.4)],lambda p:smax(np.abs(p[...,2]-2.05-.12*(8.7-p[...,1]))-.07,np.maximum(np.abs(p[...,0])-.62*(p[...,1]-7.55),p[...,1]-8.75),.05),lambda P,N:melange(plein(P,L('#c8322e')),L('#fff3dc'),ss(.10,.04,np.abs(np.abs(P[:,0])*1.6+7.85-P[:,1]+.25))),'tissu',500,.045); return b
def tortue():
    O=A([0,4.0,3.2]); b=Bete('tortue',[('corps',-1,(0,2.4,0)),('tete',0,(0,2.7,2.3)),('avL',0,(1.5,2.0,1.5)),('avR',0,(-1.5,2.0,1.5)),('arL',0,(1.5,2.0,-1.6)),('arR',0,(-1.5,2.0,-1.6)),('queue',0,(0,1.8,-2.6))],n=8000); b.O=O; VV,VC=L('#8cbb56'),L('#d9e39a')
    b.p('corps',lambda p:ell(p,(0,2.05,-.1),(2.2,.85,2.6))).p('tete',lambda p:smin(cap(p,(0,2.3,2.0),tuple(O-[0,.8,.4]),.68,.66),ell(p,O,(1.30,1.18,1.22)),.3),.3,'tete')
    for o,x,z in(('avL',1.62,1.55),('avR',-1.62,1.55),('arL',1.62,-1.65),('arR',-1.62,-1.65)): b.p(o,lambda p,x=x,z=z:smax(smin(cap(p,(x*.9,1.8,z),(x*1.05,.5,z*1.04),.62,.56),ell(p,(x*1.07,.4,z*1.04+.15),(.68,.45,.78)),.15),-p[...,1],.06),.2)
    b.p('queue',lambda p:cap(p,(0,1.8,-2.3),(0,1.3,-3.4),.42,.10),.2)
    b.peau(lambda P,N:melange(plein(P,VV)*(1+.18*bruit(P,3.5))[:,None],VC,np.maximum(ss(.1,-.6,N[:,1])*(P[:,1]>1.0),ss(-.25,-.6,rel(b,P)[:,1])*(P[:,2]>3)*.8))).yeux(O,28,7,.36,.42).bouche(O+[0,-.45,0],-2,.44)
    f=lambda p:smax(ell(p,(0,2.25,-.15),(2.45,2.35,2.75)),2.15-p[...,1],.12); g=np.random.default_rng(2); n=26; i=np.arange(n)+.5; y=1-i/n; a=i*2.399963; K=np.c_[C(a)*np.sqrt(1-y*y),y,S(a)*np.sqrt(1-y*y)]
    def ec(P,N): d=norme((P-A([0,2.15,-.15]))/A([2.45,2.35,2.75])); e,j=cKDTree(K).query(d,2); u=e[:,1]-e[:,0]; o=melange(plein(P,L('#5e3d1e')),L('#b9782f')*(1+.18*S(j[:,0]*2.3))[:,None],ss(.03,.09,u)); return melange(o,L('#edbd62'),ss(.20,.05,e[:,0]))
    b.e('corps',f,ec,'brillant',5000,.06).e('corps',lambda p:tore(p,(0,2.2,-.15),2.36,.27,None,1.12),L('#8a5a26'),'brillant',1600,.07); RG=L('#d8343c')
    for s in(1,-1): b.e('tete',lambda p,s=s:smax(ell((p-A([s*.45,2.75,3.45]))@rot((0,0,1),s*8),(0,0,0),(.48,.32,.20)),-0*p[...,0]-9,.1),RG,'tissu',300,.04)
    return b.e('tete',lambda p:np.linalg.norm(p-A([0,2.75,3.55]),axis=-1)-.20,RG*.8,'tissu',200,.04)
def souris():
    O=A([0,5.0,.35]); b=Bete('souris',[('corps',-1,(0,1.6,0)),('tete',0,(0,3.7,.1)),('avL',0,(.75,3.0,.4)),('avR',0,(-.75,3.0,.4)),('arL',-1,(.6,.7,.2)),('arR',-1,(-.6,.7,.2)),('queue',0,(0,.9,-1.0)),('oreL',1,tuple(O+[1.0,.9,-.1])),('oreR',1,tuple(O+[-1.0,.9,-.1]))],n=9500); b.O=O; G0,CL=L('#b3a6aa'),L('#faf1ee')
    b.p('corps',lambda p:smin(ell(p,(0,1.75,0),(1.28,1.45,1.15)),ell(p,(0,2.9,.1),(.92,.95,.85)),.4)).p('tete',lambda p:ell(p,O,(1.62,1.45,1.40)),.25).p('tete',lambda p:cap(p,O+[0,-.42,.7],O+[0,-.46,1.55],.80,.24),.35,'museau')
    for s,o,q in((1,'avL','oreL'),(-1,'avR','oreR')): b.p(o,lambda p,s=s:smin(cap(p,(s*.85,3.0,.35),(s*.62,2.25,1.15),.30,.24),np.linalg.norm(p-A([s*.55,2.2,1.28]),axis=-1)-.27,.1),.15).p(q,lambda p,s=s:ell((p-O-A([s*1.45,1.35,-.15]))@rot((0,1,0),s*18),(0,0,0),(1.05,1.05,.24)),.15,'oreille').creuse(lambda p,s=s:ell((p-O-A([s*1.50,1.38,.10]))@rot((0,1,0),s*18),(0,0,0),(.78,.78,.17)),.1); 
    for s,o in((1,'arL'),(-1,'arR')): b.p(o,lambda p,s=s:smax(ell(p,(s*.68,.28,.55),(.44,.34,.75)),-p[...,1],.05),.15,'pied')
    queue(b,[(0,.7,-.9),(.3,.5,-2.0),(1.0,.9,-2.6),(1.3,1.8,-2.5),(1.0,2.5,-2.3)],[.22,.18,.14,.11,.07]); b.nz=O+[0,-.40,1.80]; b.e('tete',lambda p:ell(p,b.nz,(.22,.19,.18)),L('#e07f8c'),'brillant',350,.03); RS=L('#eaa9ac')
    def c(P,N): o=plein(P,G0)*(1+.08*bruit(P,3))[:,None]; o=melange(o,CL,np.maximum(ss(.15,-.15,ell(P,(0,1.9,.6),(.95,1.35,.95)))*(P[:,2]>.3)*(P[:,1]<3.6),ss(-.35,-.65,rel(b,P)[:,1])*(P[:,2]>1)*(P[:,1]>3.6))); o=melange(o,RS,np.max([ss(.0,-.05,b.d('queue',P)-.02)*(P[:,2]<-1.1),ss(.03,-.05,b.d('pied',P)),ss(.60,.45,np.linalg.norm(P-A([0,2.2,1.28])-A([.55,0,0])*np.sign(P[:,:1]),axis=1)*1.7)],0)); return melange(o,RS,ss(.84,.72,np.min([np.linalg.norm((P-O-A([s*1.50,1.38,.10]))*A([1,1,.8]),axis=1) for s in(1,-1)],0))*(P[:,2]>.1))
    b.peau(c).yeux(O,27,8,.38,.43).bouche(O+[0,-.80,.7],-4,.34); moustaches(b,L('#6a5a5e'),-.48,.5,1.2,.9)
    for s in(1,-1):
        w=O+A([s*.60,.17,1.42]); M=rot((0,1,0),s*20); b.e('tete',lambda p,w=w,M=M:tore(p,w,.50,.055,M@rot((1,0,0),90)),L('#8a2433'),'brillant',900,.03).e('tete',lambda p,s=s:cap(p,O+[s*1.05,.2,1.22],O+[s*1.5,.35,.1],.045,.045),L('#8a2433'),'brillant',120,.03)
    b.e('tete',lambda p:cap(p,O+[-.14,.22,1.55],O+[.14,.22,1.55],.05,.05),L('#8a2433'),'brillant',80,.03); return b.e([('corps',.7),('tete',.3)],lambda p:tore(p,(0,3.62,.25),.86,.27+.03*S(np.arctan2(p[...,0],p[...,2])*6),rot((1,0,0),10)),L('#6d4aa2'),'tissu',1200,.05).e('corps',lambda p:box(p,(.45,2.75,1.02),(.27,.72,.10),.08,rot((0,0,1),6)@rot((1,0,0),4)),L('#6d4aa2'),'tissu',300,.045)
def escargot():
    O=A([0,10.2,7.0]); b=Bete('escargot',[('corps',-1,(0,0,0)),('tete',0,(0,8.6,6.5)),('tigL',1,tuple(O+[1.0,1.3,.3])),('tigR',1,tuple(O+[-1.0,1.3,.3])),('coq',0,(0,1.5,-1.5))],h=.13,n=9000,k=.5); b.O=O; b.fin=.95; SK,SC=L('#e2b67c'),L('#f7dcae'); Q=courbe([(0,1.0,-9.5),(0,1.35,-5),(0,1.6,0),(0,2.2,4.0),(0,5.0,6.2),(0,8.5,6.6)],22); R=np.interp(np.linspace(0,1,22),[0,.15,.5,.75,1],[.5,1.7,2.3,2.1,1.7])
    b.p('corps',lambda p:smax(np.min([cap(p,Q[i],Q[i+1],R[i],R[i+1]) for i in range(21)],0),-p[...,1],.3)).p('corps',lambda p:smax(ell(p,(0,.5,-1.5),(3.1,1.0,7.6)),-p[...,1],.2),.8).p('tete',lambda p:ell(p,O,(2.75,2.45,2.45)),.7)
    for s,o in((1,'tigL'),(-1,'tigR')): b.p(o,lambda p,s=s:smin(cap(p,O+[s*1.0,1.5,.3],O+[s*1.75,4.0,.7],.48,.40),np.linalg.norm(p-O-A([s*1.85,4.7,.75]),axis=-1)-1.12,.25),.35)
    b.peau(lambda P,N:melange(plein(P,SK)*(1+.10*bruit(P,1.6))[:,None],SC,np.maximum(ss(.2,-.5,N[:,1]),ss(.3,-.3,ell(P,(0,5.5,8.0),(1.3,4,1.8)))))).bouche(O+[0,-.55,0],0,.95)
    for s,o in((1,'tigL'),(-1,'tigR')): b.oeil(O+[s*1.85,4.7,.75],o,s*4,-2,.80,.88,mir=s<0)
    for s in(1,-1): t=[O+[s*.05,-.42,2.36],O+[s*.5,-.28,2.42],O+[s*1.05,-.22,2.25],O+[s*1.55,.20,1.98]]; t=courbe(t,8); r=[.20,.25,.25,.22,.19,.16,.12,.08]; b.e('tete',lambda p,t=t:np.min([cap(p,t[i],t[i+1],r[i],r[i+1]) for i in range(7)],0),L('#4b2c1a'),'poil',300,.06)
    n=150; t=np.linspace(0,1,n); a=t*2*PI*2.6; e=np.exp((a-a[-1])*.165); X=3.7*e; K=np.c_[(1-e)*0,S(a)*X,-C(a)*X]; Mx=rot((1,0,0),35); K=K@Mx.T+A([0,7.0,-2.0]); r=3.0*e; r[-8:]*=np.linspace(1,.92,8); tr=cKDTree(K)
    def coq(p):
        s=p.shape[:-1]; q=p.reshape(-1,3); d,j=tr.query(q*A([1,1,1]),8); v=d-r[j]; o=v[:,0]
        return np.min(v,1).reshape(s)
    def cc(P,N): d,j=tr.query(P,8); k=j[np.arange(len(P)),np.argmin(d-r[j],1)]; rr=r[k]; x=P[:,0]/rr; b0=.5+.5*S(x*7.5); o=melange(plein(P,L('#b4622a')),L('#f6dba4'),ss(.25,.75,b0)); return melange(o,L('#7a3a18'),.45*ss(.55,.95,S(a[k]*13)))
    b.e('coq',coq,cc,'brillant',7000,.12); P0=O+A([0,2.3,-.3]); ST=L('#ecd08c'); BU=L('#1d3f8f'); b.e('tete',lambda p:smax(np.hypot(p[...,0],p[...,2]-P0[2])-.98,np.abs(p[...,1]-P0[1]-.65)-.62,.12),lambda P,N:plein(P,ST)*(1+.10*S(P[:,1]*22))[:,None],'tissu',900,.09).e('tete',lambda p:smax(np.abs(np.hypot(p[...,0],p[...,2]-P0[2])-1.02)-.07,np.abs(p[...,1]-P0[1]-.36)-.24,.04),BU,'tissu',700,.07).e('tete',lambda p:smax(np.hypot(p[...,0],p[...,2]-P0[2])-1.8,np.abs(p[...,1]-P0[1]-.05)-.08,.05),lambda P,N:plein(P,ST)*(1+.10*S(np.hypot(P[:,0],P[:,2]-P0[2])*22))[:,None],'tissu',900,.08)
    for s in(1,-1): b.e('tete',lambda p,s=s:ell((p-A([s*.85,7.35,8.55]))@rot((0,0,1),s*14),(0,0,0),(.85,.58,.34)),L('#cf2430'),'tissu',350,.08)
    return b.e('tete',lambda p:np.linalg.norm(p-A([0,7.35,8.7]),axis=-1)-.32,L('#97141f'),'tissu',200,.07)
def cameleon():
    O=A([0,4.2,2.9]); b=Bete('cameleon',[('corps',-1,(0,3,0)),('tete',0,(0,3.7,1.9)),('avL',0,(.7,2.6,1.4)),('avR',0,(-.7,2.6,1.4)),('arL',0,(.7,2.5,-1.3)),('arR',0,(-.7,2.5,-1.3)),('oeL',1,tuple(O+[.95,.35,.3])),('oeR',1,tuple(O+[-.95,.35,.3]))],n=11000,mat='teinte'); b.O=O
    b.p('corps',lambda p:ell(p,(0,3.05,0),(1.02,1.35,2.5))).p('corps',lambda p:cap(p,(0,3.4,1.5),tuple(O-[0,.4,.8]),.85,.85),.3).p('tete',lambda p:ell(p,O,(1.18,1.02,1.45)),.2).p('tete',lambda p:smax(pointe(p,O+[0,.3,-.4],O+[0,1.75,-1.55],.95,.34,(1,0,0),.5),-9+0*p[...,0],.1),.3)
    for o,x,z in(('avL',1,1.35),('avR',-1,1.35),('arL',1,-1.35),('arR',-1,-1.35)): b.p(o,lambda p,x=x,z=z:np.minimum(smin(cap(p,(x*.7,2.6,z),(x*1.35,1.65,z-.15),.42,.33),cap(p,(x*1.35,1.65,z-.15),(x*1.05,.45,z+.1),.32,.26),.12),smin(ell(p,(x*.88,.22,z+.35),(.22,.22,.5)),ell(p,(x*1.28,.22,z+.30),(.22,.22,.5)),.05)),.15)
    t=np.linspace(0,1,40); a=t*12.2; r=1.45*np.exp(-a*.14); Q=np.vstack([[(0,3.0,-2.0),(0,2.95,-2.9)],np.c_[0*a,3.0+1.0-C(a)*r-.0+.45,-3.7-S(a)*r]]); R=np.r_[.62,.50,np.linspace(.42,.14,40)]; b.p('corps',lambda p:np.min([cap(p,Q[i],Q[i+1],R[i],R[i+1]) for i in range(41)],0),.12)
    for i in range(13): z=2.0-i*.34; b.p('corps',lambda p,z=z,i=i:cap(p,(0,4.25-.10*(abs(i-5)/2.4)**2,z),(0,4.62-.10*(abs(i-5)/2.4)**2,z-.12),.17,.05),.08)
    def c(P,N): o=np.ones((len(P),3))*.86; o*=(1-.30*ss(.1,.5,bruit(P,4.2)))[:,None]; ray=ss(.2,.6,S(P[:,2]*3.4+.5*S(P[:,1]*2)))*(P[:,2]<1.6)*(P[:,2]>-2.4); o*=(1-.38*ray)[:,None]; o=melange(o,A([1.,1,.92]),ss(.0,-.7,N[:,1])*(P[:,1]>1.4)*(P[:,2]>-2.4)); return melange(o,A([.45,.45,.45]),ss(.10,.04,np.abs(rel(b,P)[:,1]-.05+.14*rel(b,P)[:,2]-.02))*(np.abs(rel(b,P)[:,0])>.5)*(rel(b,P)[:,2]>-.7)*0)
    b.peau(c).bouche(O+[0,-.25,.0],-6,.52)
    for s,o in((1,'oeL'),(-1,'oeR')): f=lambda p,s=s:ell(p,O+[s*.98,.32,.42],(.62,.62,.62)); b.e(o,f,lambda P,N:np.ones((len(P),3))*(.80+.18*S(np.linalg.norm(P-O,axis=1)*20))[:,None],'teinte',700,.05); b.oeil(O+[s*.98,.32,.42],o,s*42,4,.40,.42,f=f,mir=s<0)
    return b.e('avL',lambda p:cap(p,(1.35,.5,1.9),(1.80,2.6,2.44),.11,.10),L('#b8803f'),'poil',120,.05).e('avL',lambda p:cap(p,(1.79,2.55,2.42),(1.86,2.85,2.51),.17,.20),L('#c9ced6'),'metal',150,.04).e('avL',lambda p:pointe(p,(1.86,2.85,2.51),(2.12,3.85,2.80),.34,.30,(0,0,1),.45),A([1.,1,1]),'teinte',350,.05)
def fourmi():
    O=A([0,6.35,2.0]); os_=[('corps',-1,(0,4.2,0)),('tete',0,(0,5.2,1.3))]+[(f'p{i}{c}',0,(s*.6,4.1,1.0-i*.8)) for i in range(3) for s,c in((1,'L'),(-1,'R'))]+[('antL',1,tuple(O+[.6,1.3,.2])),('antR',1,tuple(O+[-.6,1.3,.2]))]; b=Bete('fourmi',os_,n=8500,h=.08,k=.15,mat='brillant'); b.O=O; A0,B0=L('#c04526'),L('#7a2616')
    b.p('corps',lambda p:ell((p-A([0,4.5,-2.7]))@rot((1,0,0),18),(0,0,0),(1.65,1.55,2.05))).p('corps',lambda p:ell(p,(0,4.2,-.75),(.48,.5,.5))).p('corps',lambda p:ell(p,(0,4.35,.35),(.98,.95,1.15))).p('corps',lambda p:cap(p,(0,4.6,.8),tuple(O-[0,1.0,.4]),.5,.55)).p('tete',lambda p:ell(p,O,(1.75,1.58,1.45)),.12)
    for i in range(3):
        for s,c in((1,'L'),(-1,'R')): z=1.0-i*.8; w=(1-i)*.75; K0=A([s*2.0,5.1,z+w*.7]); F0=A([s*2.75,.2,z+w*1.7]); b.p(f'p{i}{c}',lambda p,s=s,z=z,K0=K0,F0=F0:np.min([cap(p,(s*.6,4.15,z),K0,.22,.17),cap(p,K0,F0,.18,.13),ell(p,F0+[0,.02,.12],(.27,.2,.38))],0),.06)
    for s,o in((1,'antL'),(-1,'antR')): Q=courbe([O+[s*.6,1.3,.2],O+[s*.9,2.4,.4],O+[s*1.6,3.0,.9],O+[s*2.2,2.9,1.5]],10); b.p(o,lambda p,Q=Q:np.minimum(np.min([cap(p,Q[i],Q[i+1],.14,.14) for i in range(9)],0),np.linalg.norm(p-Q[-1],axis=-1)-.30),.08)
    def c(P,N): t=np.minimum(b.d('tete',P),np.minimum(ell(P,(0,4.35,.35),(.98,.95,1.15)),cap(P,(0,4.6,.8),tuple(O-[0,1.0,.4]),.5,.55))); o=melange(plein(P,B0),A0,ss(.1,-.02,t)); return melange(o,L('#d9683c'),ss(.13,.05,np.min([np.abs(P[:,2]+x) for x in(2.2,2.95,3.7)],0))*(P[:,2]<-1.6)*.8)
    b.peau(c).yeux(O,25,7,.46,.52).bouche(O+[0,-.55,0],-3,.48).e('tete',lambda p:smin(smax(ell(p,O+[0,1.45,-.25],(1.35,.60,1.30)),O[1]+1.12-p[...,1],.06),ell(p,O+[0,2.1,-.25],(.12,.2,.12)),.05),L('#f4c632'),'tissu',900,.06)
    for x,y,z,a in((-.55,6.5,-2.5,8),(.62,6.45,-2.7,-14),(.05,7.55,-2.55,20)): b.e('corps',lambda p,x=x,y=y,z=z,a=a:box(p,(x,y,z),(.55,.52,.55),.12,rot((0,1,0),a)),BL,'poil',300,.07)
    return b
def dino():
    O=A([0,6.7,1.1]); b=Bete('dino',[('corps',-1,(0,3,0)),('tete',0,(0,5.3,.6)),('avL',0,(1.2,4.2,.9)),('avR',0,(-1.2,4.2,.9)),('arL',-1,(.95,1.9,0)),('arR',-1,(-.95,1.9,0)),('queue',0,(0,2.4,-1.4))],n=11000,h=.075); b.O=O; V,CR,OR=L('#6cc04a'),L('#fbf0c0'),L('#f2892f')
    b.p('corps',lambda p:smin(ell(p,(0,2.9,0),(1.55,1.75,1.55)),ell(p,(0,4.2,.35),(1.15,1.2,1.05)),.4)).p('tete',lambda p:smin(ell(p,O,(1.72,1.50,1.60)),ell(p,O+[0,-.50,1.30],(1.15,.80,1.05)),.35),.25)
    for s,o,q in((1,'avL','arL'),(-1,'avR','arR')): b.p(o,lambda p,s=s:cap(p,(s*1.1,4.2,.9),(s*1.25,3.6,1.85),.30,.24),.15).p(q,lambda p,s=s:smax(smin(ell(p,(s*1.05,1.7,0),(.80,1.05,.95)),ell(p,(s*1.1,.35,.45),(.68,.45,1.05)),.25),-p[...,1],.06),.2)
    queue(b,[(0,2.4,-1.0),(0,1.7,-2.4),(0,1.6,-3.7),(0,2.3,-4.9)],[1.05,.82,.50,.16])
    T=[(O+[0,1.35,.2],(0,1,.05),.55),(O+[0,1.1,-.75],(0,.8,-.6),.60),(O+[0,.2,-1.45],(0,.35,-1),.60),(A([0,4.6,-.75]),(0,.45,-1),.62),(A([0,3.4,-1.5]),(0,.7,-.8),.62),(A([0,2.6,-2.3]),(0,1,-.4),.55),(A([0,2.2,-3.2]),(0,1,-.2),.45),(A([0,2.1,-4.0]),(0,1,0),.36)]
    for i,(q,d,h) in enumerate(T): d=norme(A(d,float)); b.e('tete' if i<3 else 'corps' if i<5 else 'queue',lambda p,q=q,d=d,h=h:pointe(p,q-d*.15,q+d*h*1.5,h*.75,.20,(1,0,0),.7),OR,'poil',160,.05)
    def c(P,N): o=plein(P,V)*(1+.12*bruit(P,2))[:,None]; o=melange(o,L('#3f8a34'),ss(.55,.75,bruit(P,1.9,3))*(N[:,1]>-.2)*.8); return melange(o,CR,np.maximum(ss(.15,-.2,ell(P,(0,3.1,1.0),(1.15,1.95,1.0)))*(P[:,1]<5.2),ss(-.55,-.85,rel(b,P)[:,1])*(P[:,2]>1.2)*(P[:,1]>5.2)))
    b.peau(c).yeux(O,28,13,.46,.52).bouche(O+[0,-.72,.8],-2,.60)
    for s in(1,-1):
        b.e('tete',lambda p,s=s:ell(p,O+[s*.32,-.10,2.18],(.10,.08,.08)),L('#2f6a2a'),'poil',80,.03)
        for k in(-1,0,1): b.e('arL' if s>0 else 'arR',lambda p,s=s,k=k:cap(p,(s*1.1+k*.34,.24,1.30),(s*1.1+k*.36,.16,1.58),.13,.05),BL,'brillant',60,.04)
    return b.e('tete',lambda p:smax(np.abs(ell((p-O-A([.05,.35,-.15])),(0,0,0),(1.86,1.62,1.74)))-.055,O[1]+1.02+.18*S(np.arctan2(p[...,0],p[...,2]-1.1)*7)+.12*S(np.arctan2(p[...,0],p[...,2]-1.1)*17)-p[...,1],.03),lambda P,N:melange(plein(P,L('#fbf4e0')),L('#c9b489'),ss(.6,.8,bruit(P,5))),'poil',1500,.05)
def girolle():
    O=A([0,2.85,0]); b=Bete('girolle',[('corps',-1,(0,0,0)),('tete',0,(0,1.6,0)),('chap',1,(0,4.7,0)),('avL',0,(1.2,2.3,.2)),('avR',0,(-1.2,2.3,.2))],n=6000); b.O=O; CR,OR=L('#ffeccc'),L('#ee8d25')
    b.p('corps',lambda p:smax(smin(ell(p,(0,.9,0),(1.55,1.15,1.45)),cap(p,(0,1.2,0),(0,2.4,0),1.25,1.2),.4),-p[...,1],.1)).p('tete',lambda p:smin(ell(p,O,(1.45,1.35,1.35)),cap(p,(0,3.4,0),(0,5.0,0),1.1,1.7),.4),.3)
    for s,o in((1,'avL'),(-1,'avR')): b.p(o,lambda p,s=s:smin(cap(p,(s*1.15,2.35,.2),(s*1.95,1.45,.7),.28,.24),np.linalg.norm(p-A([s*2.0,1.35,.75]),axis=-1)-.33,.1),.15)
    b.peau(lambda P,N:plein(P,CR)*(1+.05*bruit(P,2))[:,None]).yeux(O,25,8,.43,.49).bouche(O+[0,-.40,0],-3,.46); a=lambda p:np.arctan2(p[...,0],p[...,2]); r=lambda p:np.hypot(p[...,0],p[...,2])
    f=lambda p:smax(np.abs(p[...,1]-(6.55-.115*r(p)**2+.22*ss(2.5,4,r(p))*S(a(p)*5)+.0-.5*np.exp(-r(p)**2/.5)))-.26*(1-.6*ss(2,4.1,r(p))),r(p)-3.95-.18*S(a(p)*5+1),.2)
    sp=A([(C(t)*q,0,S(t)*q) for t,q in((.4,1.9),(1.6,2.7),(2.9,1.6),(4.1,2.7),(5.2,2.1),(5.9,3.2),(2.2,3.1))])
    b.e('chap',f,lambda P,N:melange(melange(plein(P,OR)*(1+.10*bruit(P,1.5))[:,None],L('#ffe6b8'),np.max([ss(.05,-.05,np.hypot(P[:,0]-q[0],P[:,2]-q[2])-(.32+.14*S(i*2.))) for i,q in enumerate(sp)],0)*(N[:,1]>.2)),L('#fbc878')*1.,(N[:,1]<0)*(.55+.45*S(np.arctan2(P[:,0],P[:,2])*34))),'poil',5000,.075)
    b.e('chap',lambda p:cap(p,(1.0,6.3,0),(1.35,7.3,0),.10,.08),L('#5f8f3a'),'poil',80,.05).e('chap',lambda p:ell((p-A([1.95,7.55,0]))@rot((0,0,1),25),(0,0,0),(.75,.16,.42)),L('#7fbf46'),'poil',250,.05); V=L('#3f8a56')
    return b.e('corps',lambda p:tore(p,(0,1.75,0),1.32,.28+.03*S(a(p)*7)),V,'tissu',1100,.06).e('corps',lambda p:box(p,(.55,1.0,1.50),(.30,.72,.11),.09,rot((1,0,0),-6)@rot((0,0,1),8)),lambda P,N:melange(plein(P,V),BL*.85,(np.abs(P[:,1]-.62)<.10)*1.),'tissu',300,.05)
def pieuvre():
    O=A([0,6.0,.1]); os_=[('corps',-1,(0,5,0)),('tete',0,(0,5.0,0))]; TA=[]
    for i in range(8):
        a=PI/8+i*PI/4; d=A([S(a),0,C(a)]); par=0; T0=[]
        for k in range(4): x=d*(1.05+[0,.95,1.75,2.4][k])+A([0,4.45-[0,1.15,2.35,3.4][k],0]); os_.append((f'b{i}{k}',par,tuple(x))); par=len(os_)-1; T0.append(x)
        T0.append(d*3.75+A([0,.55,0])); TA.append((A(T0),d))
    b=Bete('pieuvre',os_,n=16000,h=.085,k=.12,mat='teinte',poil=.008); b.O=O; b.fin=.5
    b.p('tete',lambda p:smin(ell((p-O-A([0,1.25,-.45]))@rot((1,0,0),-14),(0,0,0),(2.35,2.5,2.35)),ell(p,O+[0,-.35,.25],(2.0,1.5,1.85)),.5)).p('corps',lambda p:ell(p,(0,4.7,0),(1.55,.9,1.55)),.4)
    R=[.70,.56,.44,.32,.17]
    for i,(q,d) in enumerate(TA):
        for k in range(4): b.p(f'b{i}{k}',lambda p,q=q,k=k:cap(p,q[k],q[k+1],R[k],R[k+1]),.16)
    def c(P,N):
        o=np.ones((len(P),3))*.88; o*=(1-.24*ss(.45,.65,bruit(P,1.7)))[:,None]; v=np.zeros(len(P)); w=v.copy()
        for q,d in TA:
            Q=courbe(q,14); dd,j=cKDTree(Q[1:]).query(P); des=norme(-d*.75+A([0,-.65,0])); v=np.maximum(v,ss(.25,.55,N@des)*(dd<.9)); 
        return melange(o,A([1.,.93,.95]),v*.9)
    b.peau(c).yeux(O+[0,-.1,0],27,9,.60,.66).bouche(O+[0,-.80,.3],-2,.55); PE=L('#fff6ee')
    for i in(1,3,5,7):
        q,d=TA[i]; u=norme(q[2]-q[1]); x=norme(np.cross(u,(0,1,0))); z=np.cross(u,x); m=(q[1]+q[2])/2
        b.e(f'b{i}1',lambda p,m=m,x=x,z=z:np.min([np.linalg.norm(p-m-(x*C(t)+z*S(t))*.56,axis=-1)-.17 for t in np.arange(10)/10*2*PI],0),PE,'brillant',700,.05)
    return b
def zig():
    O=A([0,7.2,0]); os_=[('corps',-1,(0,3,0)),('tete',0,(0,5.3,0)),('avL',0,(1.2,4.6,0)),('avR',0,(-1.2,4.6,0)),('arL',0,(.75,2.1,0)),('arR',0,(-.75,2.1,0)),('antL',1,tuple(O+[.8,1.4,0])),('antR',1,tuple(O+[-.8,1.4,0]))]; b=Bete('zig',os_,n=9500,h=.075); b.O=O; V,U,OR=L('#8bdc5c'),L('#5646c8'),L('#ffd34d')
    b.p('corps',lambda p:cap(p,(0,2.9,0),(0,4.5,0),1.45,1.05),nom='comb').p('tete',lambda p:ell(p,O,(2.25,1.85,1.80)),.15)
    for s,o,q,n in((1,'avL','arL','antL'),(-1,'avR','arR','antR')):
        H=A([s*2.35,3.0,.35]); b.p(o,lambda p,s=s,H=H:cap(p,(s*1.0,4.5,0),H,.36,.28),.15,'comb').p(o,lambda p,s=s,H=H:np.min([np.linalg.norm(p-H-[s*.12,-.25,0],axis=-1)-.40]+[cap(p,H+[s*.12,-.25,0],H+A([s*.12+S(t)*.62,-.25-C(t)*.62,.05]),.13,.13) for t in(np.arange(6)-2.5)*.40],0),.08,'main').p(q,lambda p,s=s:smax(smin(cap(p,(s*.75,2.2,0),(s*.8,.6,0),.46,.40),ell(p,(s*.82,.35,.25),(.62,.42,.85)),.12),-p[...,1],.06),.15,'comb')
        Q=courbe([O+[s*.8,1.4,0],O+[s*1.0,2.3,0],O+[s*1.5,3.0,.1]],7); b.p(n,lambda p,Q=Q:np.min([cap(p,Q[i],Q[i+1],.18,.13) for i in range(6)],0),.12).e(n,lambda p,Q=Q:np.linalg.norm(p-Q[-1]-[0,.15,0],axis=-1)-.36,L('#ff7ad0'),'lueur',300,.05).p('tete',lambda p,s=s:ell((p-O-A([s*2.2,.1,0]))@rot((0,0,1),s*20),(0,0,0),(.55,.30,.34)),.2)
    b.peau(lambda P,N:melange(plein(P,V)*(1+.08*bruit(P,2.5))[:,None],U,ss(.16,.05,b.d('comb',P))*(b.d('main',P)>.05)*(b.d('tete',P)>.06))).bouche(O+[0,-.80,0],-3,.55); b.oeil(O+[0,.35,0],'tete',0,4,.62,.68).yeux(O+[0,.05,0],40,2,.48,.54)
    return b.e('corps',lambda p:tore(p,(0,3.0,0),1.45,.17),OR,'brillant',900,.06).e('corps',lambda p:ell(p,(0,4.0,1.08),(.38,.38,.18)),OR,'brillant',250,.05)
def nimbus():
    O=A([0,11.5,0]); BA=[(0,.4,0,3.7),(-3.1,-.5,.2,2.6),(3.1,-.6,0,2.7),(-1.6,2.3,-.3,2.6),(1.8,2.6,-.2,2.3),(-5.0,-1.3,-.2,1.7),(5.0,-1.4,0,1.7),(0,-1.4,.6,2.9),(.2,.5,-2.0,2.8)]; b=Bete('nimbus',[('corps',-1,tuple(O)),('tete',0,tuple(O)),('avL',0,tuple(O+[4.6,-1.6,1.4])),('avR',0,tuple(O+[-4.6,-1.6,1.4]))],h=.16,n=9000,k=.55,mat='nuage',poil=.02); b.O=O; b.fin=1.1
    b.p('tete',lambda p:(lambda d:d)(__import__('functools').reduce(lambda a,q:smin(a,np.linalg.norm(p-O-A(q[:3]),axis=-1)-q[3],.55),BA[1:],np.linalg.norm(p-O-A(BA[0][:3]),axis=-1)-BA[0][3]))+.10*bruit(p,1.5))
    for s,o in((1,'avL'),(-1,'avR')): b.p(o,lambda p,s=s:ell(p,O+[s*5.2,-2.4,1.9],(1.0,.75,.85)),.5)
    b.peau(lambda P,N:melange(plein(P,A([1.,1,1])),L('#b9d8f4'),ss(-.2,-1.0,N[:,1])*.8)).yeux(O,21,4,.72,.80).bouche(O+[0,-1.35,0],-3,.75)
    for s in(1,-1): b.oeil(O+[0,-.7,0],'tete',s*36,-3,.75,.42,mat='joue')
    return b
def grenouille():
    O=A([0,2.9,.9]); b=quad('grenouille',O=(0,2.9,.9),R=(1.75,1.10,1.40),corps=(1.5,1.05,1.6),y=1.5,patte=.30,tasse=0,mat='brillant',q=(0,1,-1.5)); V,CR=L('#62a93c'),L('#eef0b8')
    for s in(1,-1): b.p('tete',lambda p,s=s:np.linalg.norm(p-O-A([s*.92,.92,.35]),axis=-1)-.62,.15).p('corps',lambda p,s=s:ell(p,(s*1.45,.85,-.9),(.62,.72,1.1)),.15)
    b.peau(lambda P,N:melange(plein(P,V)*(1+.14*bruit(P,2.6))[:,None],CR,np.maximum(ventre(b,P,N),ss(-.1,-.4,rel(b,P)[:,1])*(P[:,2]>.9))))
    for s in(1,-1): b.oeil(O+[s*.92,.92,.35],'tete',s*14,8,.46,.50,mir=s<0)
    return b.bouche(O+[0,-.15,0],0,.75)
TOUT.update({f.__name__:f for f in(chouette,pie,pigeon,perroquet,canard,paon,cigogne,tortue,souris,escargot,cameleon,fourmi,dino,girolle,pieuvre,zig,nimbus,grenouille)})
