# Suite de betes2.py : les amis de Rouen. Un goéland qui a le vertige, une vache qui rêve d'un portrait, un petit dragon enrhumé.
def goeland():
    b=oiseau('goeland',(0,4.45,.75),(1.18,1.12,1.14),((0,2.7,-.1),(1.24,1.25,1.80),-16),None,1); O=b.O; G0,JA,K=L('#8f9cab'),L('#f2b52c'),L('#23262e')
    b.peau(lambda P,N:plein(P,L('#fffdf7'))*(1+.05*bruit(P,3))[:,None]).yeux(O,31,7,.33,.38); bec(b,O,JA,1.02,.29,-.14,1.0,crochet=.16); b.e('becB',lambda p:ell(p,O+[0,-.30,1.72],(.10,.09,.13)),L('#d8432e'),'brillant',120,.03)
    ailes(b,lambda P,N:melange(melange(plein(P,G0),BL,ss(.12,.04,np.abs(P[:,2]+1.35))),K,ss(-1.45,-1.6,P[:,2])),(1.14,3.15,.75),(1.24,2.15,-2.35),.70); pattes(b,L('#f0a08a'),.48,1.6,.05,.16,.70); plumes_queue(b,[BL,G0],1.45,.36,5,.15,.10,.1)
    for s,o in((1,'patL'),(-1,'patR')): b.e(o,lambda p,s=s:smax(ell(p,(s*.48,.08,.42),(.40,.07,.42)),-p[...,1],.02),L('#f0a08a'),'brillant',260,.04) # pattes palmées
    M=rot((1,0,0),12); BU=L('#1f4f94'); return b.e([('corps',.5),('tete',.5)],lambda p:tore(p,(0,3.55,.55),.98,.20,M),lambda P,N:melange(plein(P,BU),BL,ss(.3,.6,S(np.arctan2(P[:,0],P[:,2]-.55)*9))),'tissu',1000,.045).e([('corps',.8),('tete',.2)],lambda p:pointe(p,(0,3.35,1.62),(0,2.35,1.98),.42,.12,(0,0,1),.8),BU,'tissu',350,.04)
def vache():
    b=quad('vache',O=(0,5.35,1.85),R=(1.55,1.42,1.32),corps=(1.42,1.35,2.05),y=3.0,patte=.44,q=(0,3.6,-2.2),oy=.55,n=11000,tasse=.70); O=b.O; f=lambda p:ell(p,O+[0,-.62,1.02],(1.10,.76,.80)); b.p('tete',f,.28,'museau'); W,BR,RS,K=L('#fff8ec'),L('#7a4226'),L('#f0b0a4'),L('#3a2620')
    for s in(1,-1): b.e('tete',lambda p,s=s:ell(p,O+[s*.40,-.44,1.76],(.15,.11,.08)),L('#9a5a52'),'brillant',120,.03)
    for s,o in((1,'oreL'),(-1,'oreR')): b.p(o,lambda p,s=s:ell((p-O-A([s*1.78,.62,-.15]))@rot((0,0,1),-s*14),(0,0,0),(.78,.40,.20)),.14,'oreille')
    for s in(1,-1): Q=courbe([O+[s*.70,1.05,-.05],O+[s*1.10,1.62,-.05],O+[s*1.02,2.20,.12]],8); R=np.linspace(.27,.10,8); b.e('tete',lambda p,Q=Q,R=R:np.min([cap(p,Q[i],Q[i+1],R[i],R[i+1]) for i in range(7)],0),lambda P,N:melange(plein(P,L('#f2e2bd')),L('#6b5236'),ss(1.85,2.15,P[:,1]-O[1])),'brillant',420,.045)
    b.p('tete',lambda p:np.min([ell(p,O+[x,1.30+.10*C(x*4),.42-.12*abs(x)],(.32,.34,.36)) for x in(-.42,0,.42)],0),.08,'toupet'); queue(b,[(0,3.6,-2.0),(0,3.3,-2.9),(0,2.3,-3.2),(.1,1.5,-3.3)],[.22,.15,.13,.13]); b.p('queue',lambda p:ell(p,(.1,1.25,-3.32),(.30,.52,.30)),.1,'pompon')
    # de grosses taches brunes, et des lunettes : la vraie vache normande
    def c(P,N):
        q=rel(b,P); o=plein(P,W)*(1+.05*bruit(P,3))[:,None]; tete=b.d('tete',P)<np.minimum(b.d('corps',P),b.d('patte',P)); o=melange(o,BR,ss(.12,.22,bruit(P,1.05,2.2))*(~tete)*(P[:,1]>1.5)); o=melange(o,BR,ss(.74,.62,np.hypot((np.abs(q[:,0])-.72)*1.05,(q[:,1]-.16)*1.0))*(q[:,2]>.1)); o=melange(o,BR,np.maximum(ss(.05,-.05,b.d('oreille',P)),ss(.05,-.05,b.d('toupet',P))*.9)); o=melange(o,RS,ss(.05,-.18,b.d('museau',P)-.03)*(q[:,2]>.7)*ss(.05,-.15,q[:,1]+.12)); o=melange(o,BR*.8,ss(.05,-.05,b.d('pompon',P))); return melange(o,K,ss(.78,.62,P[:,1]))
    b.peau(c).yeux(O,28,9,.38,.45).bouche(O+[0,-.95,.8],0,.50); R=L('#c8322e'); M=rot((1,0,0),20); b.e([('corps',.6),('tete',.4)],lambda p:tore(p,(0,3.95,1.25),1.08,.17,M),R,'tissu',1100,.05)
    return b.e([('corps',.8),('tete',.2)],lambda p:smax(np.hypot(p[...,0],p[...,2]-2.52)-(.30+.22*np.clip((3.35-p[...,1])/.75,0,1)**1.4),np.abs(p[...,1]-3.02)-.36,.10),L('#e8b02e'),'metal',700,.04).e([('corps',.8),('tete',.2)],lambda p:np.linalg.norm(p-A([0,2.62,2.52]),axis=-1)-.15,L('#b8801c'),'metal',160,.04)
def gargouille():
    O=A([0,6.1,.75]); b=Bete('gargouille',[('corps',-1,(0,2.8,0)),('tete',0,(0,4.8,.4)),('avL',0,(1.05,3.9,.7)),('avR',0,(-1.05,3.9,.7)),('arL',-1,(.9,1.7,0)),('arR',-1,(-.9,1.7,0)),('queue',0,(0,2.1,-1.3))],n=11000,h=.07); b.O=O; V,VF,CR,OR=L('#5fae62'),L('#2f7a48'),L('#f6efb8'),L('#f0c469')
    b.p('corps',lambda p:smin(ell(p,(0,2.6,0),(1.45,1.60,1.45)),ell(p,(0,3.8,.25),(1.05,1.10,.95)),.4)).p('tete',lambda p:smin(ell(p,O,(1.66,1.45,1.50)),ell(p,O+[0,-.46,1.15],(1.02,.72,.95)),.35),.25)
    for s,o,q in((1,'avL','arL'),(-1,'avR','arR')): b.p(o,lambda p,s=s:cap(p,(s*1.0,3.85,.7),(s*1.15,3.2,1.65),.29,.25),.15).p(q,lambda p,s=s:smax(smin(ell(p,(s*.98,1.5,0),(.75,.98,.88)),ell(p,(s*1.02,.34,.42),(.62,.43,.98)),.25),-p[...,1],.06),.2)
    queue(b,[(0,2.1,-.9),(0,1.35,-2.2),(.2,1.2,-3.4),(.5,1.9,-4.4)],[.95,.70,.42,.16]); b.e('queue',lambda p:pointe(p,(.45,1.75,-4.2),(.85,2.95,-4.9),.55,.20,(1,0,.2),.8),VF,'poil',260,.05)
    for i,(q,d,h) in enumerate([(O+[0,1.28,-.1],(0,1,-.1),.48),(O+[0,.85,-1.0],(0,.7,-.7),.52),(A([0,4.6,-.55]),(0,.5,-1),.52),(A([0,3.3,-1.25]),(0,.6,-.9),.55),(A([0,2.2,-2.0]),(0,1,-.4),.48),(A([0,1.75,-3.0]),(0,1,-.1),.38)]): d=norme(A(d,float)); b.e('tete' if i<2 else 'corps' if i<4 else 'queue',lambda p,q=q,d=d,h=h:pointe(p,q-d*.15,q+d*h*1.4,h*.70,.18,(1,0,0),.7),VF,'poil',150,.05)
    for s in(1,-1):
        Q=courbe([O+[s*.72,1.05,-.15],O+[s*1.05,1.75,-.45],O+[s*1.0,2.35,-.95]],8); R=np.linspace(.29,.09,8); b.e('tete',lambda p,Q=Q,R=R:np.min([cap(p,Q[i],Q[i+1],R[i],R[i+1]) for i in range(7)],0),lambda P,N:plein(P,OR)*(.82+.25*S((P[:,1]-O[1])*13))[:,None],'brillant',420,.045)
        b.e('tete',lambda p,s=s:pointe(p,O+[s*1.35,.25,-.1],O+[s*2.45,1.00,-.45],.46,.16,(0,0,1),.8),VF,'poil',260,.045).e('tete',lambda p,s=s:smin(ell(p,O+[s*.34,-.12,1.98],(.20,.17,.15)),9.+0*p[...,0],.1),V*.9,'poil',160,.035).e('tete',lambda p,s=s:ell(p,O+[s*.35,-.10,2.12],(.085,.075,.06)),L('#1f4a2c'),'poil',80,.03)
        # deux toutes petites ailes de chauve-souris
        w=lambda p,s=s:np.min([pointe(p,(s*.75,3.75,-.80),(s*2.55,5.35,-1.45),.50,.13,(0,0,1),.5),pointe(p,(s*.75,3.70,-.80),(s*2.75,4.35,-1.45),.46,.12,(0,0,1),.5),pointe(p,(s*.72,3.60,-.80),(s*2.25,3.40,-1.35),.42,.12,(0,0,1),.5)],0); b.e('corps',w,lambda P,N:melange(plein(P,L('#b7dc7a')),VF,ss(.35,.1,np.abs(S(np.arctan2(P[:,1]-3.7,np.abs(P[:,0])-.7)*4.6)))*.6),'poil',900,.05)
    g=np.random.default_rng(6); i=np.arange(260)+.5; y=1-2*i/260; a=i*2.399963; EC=np.c_[C(a)*np.sqrt(1-y*y),y,S(a)*np.sqrt(1-y*y)]
    def c(P,N): # écailles sur le dos, ventre clair
        o=plein(P,V)*(1+.08*bruit(P,2))[:,None]; e,_=cKDTree(EC).query(norme(P-np.where((P[:,1]>4.7)[:,None],O,A([0,2.6,-.4]))),2); o=melange(o,VF,ss(.035,.012,e[:,1]-e[:,0])*.55*(N[:,2]<.75)); return melange(o,CR,np.maximum(ss(.15,-.2,ell(P,(0,2.75,.95),(1.02,1.70,.95)))*(P[:,1]<4.7),ss(-.5,-.8,rel(b,P)[:,1])*(P[:,2]>1.1)*(P[:,1]>4.7)))
    b.peau(c).yeux(O,28,13,.45,.51).bouche(O+[0,-.68,.7],-2,.56)
    for s in(1,-1):
        for k in(-1,0,1): b.e('arL' if s>0 else 'arR',lambda p,s=s,k=k:cap(p,(s*1.02+k*.31,.23,1.20),(s*1.02+k*.33,.15,1.46),.12,.05),BL,'brillant',60,.04)
    R=L('#e08a2c'); M=rot((1,0,0),10); return b.e([('corps',.6),('tete',.4)],lambda p:tore(p,(0,4.70,.45),1.02,.26+.03*S(np.arctan2(p[...,0],p[...,2]-.45)*7),M),lambda P,N:melange(plein(P,R),BL,ss(.4,.7,S(np.arctan2(P[:,0],P[:,2]-.45)*10))*.8),'tissu',1200,.05).e([('corps',.85),('tete',.15)],lambda p:box(p,(.50,3.75,1.45),(.28,.80,.11),.08,rot((0,0,1),7)@rot((1,0,0),-10)),lambda P,N:melange(plein(P,R),BL*.9,(np.abs(P[:,1]-3.25)<.10)*1.),'tissu',350,.045)
TOUT.update({f.__name__:f for f in(goeland,vache,gargouille)})
