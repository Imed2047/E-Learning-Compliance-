# Version jeu : allège les sculptures, leur donne un squelette et les range dans ../../perso/*.json
#   python jeu.py jeu        (numpy, scipy, scikit-image, fast-simplification)
import sys, json, base64, os; sys.argv=[sys.argv[0],'jeu']
from sc import *; from scipy.spatial import cKDTree; import fast_simplification
ICI=os.path.dirname(os.path.abspath(__file__)); b64=lambda a:base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
def allege(o,n):
    P,T=o['P'],o['T']
    if n and len(T)>n*1.1:
        p,t=fast_simplification.simplify(P.astype('f4'),T.astype('i4'),target_count=n); k=cKDTree(P).query(p,3)[1]; f=nor(p,t); N=o['N'][k].mean(1); N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9
        dos=(N*f).sum(1)<.1; N[dos]=f[dos]; q=dict(P=p.astype(float),T=t,N=N,c=o['c'][k].mean(1),mat=o['mat'],uv=None if o.get('uv') is None else o['uv'][k[:,0]]); return q
    return dict(o)
def ecrit(nom,pieces,os_,groupes,echelle):
    G={}
    for k,o in pieces.items():
        g,f=groupes[o['mat']]; o['c']=o['c']*A(f); G.setdefault(g,[]).append(o)
    out=[]; tot=0
    for g,L in G.items():
        b=np.cumsum([0]+[len(o['P']) for o in L]); P=np.vstack([o['P'] for o in L])*echelle; T=np.vstack([o['T']+x for o,x in zip(L,b)]); N=np.vstack([o['N'] for o in L]); c=np.vstack([o['c'] for o in L]); W=np.vstack([o['W'] for o in L]); uv=np.vstack([o['uv'] if o.get('uv') is not None else np.zeros((len(o['P']),2)) for o in L]); j=np.argsort(-W,1)[:,:4]; w=np.take_along_axis(W,j,1); w/=w.sum(1,keepdims=True); w8=np.round(w*255); w8[:,0]+=255-w8.sum(1)
        lo,hi=P.min(0),P.max(0); m=c.max(0); m=np.maximum(m,1e-4); d=dict(mat=g,n=len(P),lo=lo.tolist(),d=(hi-lo).tolist(),k=m.tolist(),p=b64(np.round((P-lo)/(hi-lo)*65535).astype('<u2')),N=b64(np.round(N*127).astype('i1')),c=b64(np.round(np.clip(c/m,0,1)*255).astype('u1')),uv=b64(uv.astype('<f4')) if any(o.get('uv') is not None for o in L) else None,j=b64(j.astype('u1')),w=b64(w8.astype('u1')),i=b64(T.astype('<u2' if len(P)<65536 else '<u4')))
        out.append(d); tot+=len(T); print('  ',g,len(T))
    f=f'{ICI}/../../perso/{nom}.json'; json.dump(dict(os=[[n,p,(A(x)*echelle).round(5).tolist()] for n,p,x in os_],pieces=out),open(f,'w')); print(nom,tot,'triangles',os.path.getsize(f)//1024,'Ko')
def poids(n,P,**kw): # w : {os: tableau}
    return None
lin=lambda h:[((int(h[i:i+2],16)/255+.055)/1.055)**2.4 for i in(1,3,5)]
qui=os.environ.get('QUI','')
if qui!='poucci':
    import lyn; R=lyn.tout()
    B=[('corps',-1,(0,0,0)),('tor',0,(0,4.0,0)),('tete',1,(0,7.35,-.05)),('brasL',1,(1.0,6.62,0)),('brasR',1,(-1.0,6.62,0)),('avantL',3,(1.5,5.5,-.05)),('avantR',4,(-1.5,5.5,-.05)),('hancheL',0,(.55,3.8,-.02)),('hancheR',0,(-.55,3.8,-.02)),('genouL',7,(.74,2.35,0)),('genouR',8,(-.74,2.35,0)),('piedL',9,(.92,1.12,-.08)),('piedR',10,(-.92,1.12,-.08)),('tresseL',1,(.95,7.1,.62)),('tresseR',1,(-.95,7.1,.62)),('boutL',13,(.76,6.1,1.0)),('boutR',14,(-.76,6.1,1.0))]
    ib={b[0]:i for i,b in enumerate(B)}; n={'calotte':900,'peau':6500,'torse':6500,'mL':3600,'mR':3600,'capuche':3000,'col':1200,'rabat':1000,'pL':700,'pR':700,'hL':2400,'hR':2400,'jambes':5600,'bas':900,'semelle':3000,'dessus':8000,'languette':400,'beret':3000,'queue':80,'manche':300,'cercle':900,'verre':200}
    out={}
    for k,o in R.items():
        cible=n.get(k,60 if k.startswith('zip') else 120 if k.startswith('lacet') else 220 if k.startswith('boucle') else 160 if k.startswith('elastique') else 0); o=allege(o,cible); P=o['P']; x,y,z=P.T; W=np.zeros((len(P),len(B))); put=lambda b,w:W.__setitem__((slice(None),ib[b]),W[:,ib[b]]+w); gd=ss(-.12,.12,x)
        if k in('beret','queue','calotte'): put('tete',1)
        elif k=='peau': h=ss(7.05,7.42,y); put('tete',h); put('tor',1-h)
        elif k=='cheveux':
            h=ss(7.35,7.85,y); tr=(1-h); dr=(x>0); b2=ss(6.5,5.9,y)
            for s,b in((dr,'L'),(~dr,'R')): put('tresse'+b,tr*(1-b2)*s); put('bout'+b,tr*b2*s)
            put('tete',h)
        elif k.startswith('elastique'): put('boutL' if x.mean()>0 else 'boutR',1)
        elif k in('capuche','col','rabat') or k.startswith(('zip','rab-','rab1','pression')):
            put('tor',1)
        elif k=='torse':
            h=ss(4.7,3.6,y)*.42; put('tor',1-h); put('hancheL',h*gd); put('hancheR',h*(1-gd))
        elif k in('mL','mR'):
            s=k[1]; a,b,c=lyn.bras(1 if s=='L' else -1); t=np.where(((P-b)@(c-b))>0,1+((P-b)@(c-b))/((c-b)@(c-b)),((P-a)@(b-a))/((b-a)@(b-a))); e=ss(.72,1.28,t); q=ss(-.25,.35,t); put('avant'+s,e); put('bras'+s,(1-e)*q); put('tor',(1-e)*(1-q))
        elif k in('pL','hL'): put('avantL',1)
        elif k in('pR','hR','manche','cercle','verre'): put('avantR',1)
        elif k=='jambes':
            h=ss(4.15,3.35,y); g=ss(2.75,1.95,y)
            for s,b in((gd,'L'),(1-gd,'R')): put('hanche'+b,h*(1-g)*s); put('genou'+b,h*g*s)
            put('corps',1-h)
        elif k=='bas': f=ss(1.35,1.05,y); [ (put('pied'+b,f*s),put('genou'+b,(1-f)*s)) for s,b in((gd,'L'),(1-gd,'R'))]
        elif k in('semelle','dessus','languette') or k.startswith(('lacet','boucle')): put('piedL',gd); put('piedR',1-gd)
        else: print('sans os :',k); put('tor',1)
        o['W']=W
        if k=='peau': o['uv']=np.clip(o['uv'],.012,.988)
        if o['mat'] not in('visage','cheveux','feutre'): o['uv']=None
        if o['mat']=='feutre': o['uv']=None
        out[k]=o
    un=[1,1,1]; ecrit('lyn',out,B,dict(visage=('visage',un),main=('main',un),tissu=('tissu',lin('#26252b')),pantalon=('tissu',lin('#222126')),cote=('tissu',lin('#1c1b1f')),feutre=('tissu',lin('#1d1c21')),cheveux=('cheveux',un),laiton=('laiton',un),basket=('divers',un),lacet=('divers',lin('#e9e3da')),bois=('divers',lin('#5a2f18')),ruban=('divers',lin('#c01d2c')),verre=('verre',un)),.1286)
if qui!='lyn':
    import poucci as Q; O=Q.O
    B=[('corps',-1,(0,1.7,-.1)),('tete',0,(0,2.62,.80)),('oreilleL',1,tuple(O+[.82,3.36,.05])),('oreilleR',1,tuple(O+[-.82,3.36,.05])),('oeilL',1,tuple(O+[.355,3.06,.75])),('oeilR',1,tuple(O+[-.355,3.06,.75])),('gueule',1,tuple(O+[0,2.67,1.0])),('avL',0,(.42,1.5,.62)),('avR',0,(-.42,1.5,.62)),('arL',0,(.46,1.45,-.86)),('arR',0,(-.46,1.45,-.86)),('queue',0,(0,2.1,-1.15)),('sourcils',1,tuple(O+[0,3.45,.75]))]
    ib={b[0]:i for i,b in enumerate(B)}; n=dict(tete=6500,corps=8500,or1=1500,nez=400,bouche=500,langue=250,gueule=300,casq=2600,bt=120,pan0=500,pan1=500,oe1=600,rf10=60,rf11=40,sc1=120); n.update({k.replace('1','-1',1):v for k,v in list(n.items()) if k[:2] in('or','oe','rf','sc')}); out={}
    for k,o in Q.out.items():
        o=allege(o,n.get(k,0)); P=o['P']; x,y,z=P.T; W=np.zeros((len(P),len(B))); put=lambda b,w:W.__setitem__((slice(None),ib[b]),W[:,ib[b]]+w); s='R' if '-1' in k else 'L'
        if k in('tete','nez','bouche','casq','bt'): put('tete',1)
        elif k[:2]=='or': h=ss(3.95,3.45,y); put('oreille'+s,h); put('tete',1-h)
        elif k[:2] in('oe','rf'): put('oeil'+s,1)
        elif k[:2]=='sc': put('sourcils',1)
        elif k in('langue','gueule'): put('gueule',1)
        elif k=='corps':
            q=ss(-1.12,-1.40,z)*(y>1.75); l=ss(1.75,1.10,y)*(1-q); h=ss(2.25,2.7,y)*.7*(z>-.2); g=ss(-.1,.1,x); a=ss(-.35,.15,z); put('queue',q); put('avL',l*g*a); put('avR',l*(1-g)*a); put('arL',l*g*(1-a)); put('arR',l*(1-g)*(1-a)); put('tete',h*(1-q)); put('corps',np.clip(1-q-l-h*(1-q),0,1))
        else: put('corps',.6); put('tete',.4)
        o['W']=W; out[k]=o
    un=[1,1,1]; ecrit('poucci',out,B,dict(poil=('poil',un),truffe=('brillant',lin('#121013')),oeilp=('brillant',un),reflet=('reflet',un),langue=('brillant',lin('#e0697a')),gueule=('brillant',lin('#5a1519')),echarpe=('echarpe',un),casquette=('casquette',un)),.19)
