import numpy as np, json, struct
from skimage.measure import marching_cubes
from scipy.ndimage import map_coordinates
A=np.array; S,C,PI=np.sin,np.cos,np.pi
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def smax(a,b,k): return -smin(-a,-b,k)
def ell(p,c,r): r=A(r,float); q=(p-A(c))/r; k=np.linalg.norm(q,axis=-1); g=np.linalg.norm(q/r,axis=-1)+1e-9; return k*(k-1)/g
def cap(p,a,b,ra,rb=None):
    a,b=A(a,float),A(b,float); rb=ra if rb is None else rb; d=b-a; t=np.clip(((p-a)@d)/(d@d),0,1); return np.linalg.norm(p-a-t[...,None]*d,axis=-1)-(ra+(rb-ra)*t)
def box(p,c,h,r=0,M=None):
    q=p-A(c); q=q if M is None else q@M; q=np.abs(q)-(A(h)-r); return np.linalg.norm(np.maximum(q,0),axis=-1)+np.minimum(q.max(-1),0)-r
def rot(ax,a):
    ax=A(ax,float);ax=ax/np.linalg.norm(ax);a=np.radians(a);K=A([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]);return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
def mc(f,lo,hi,h):
    lo,hi=A(lo,float),A(hi,float); n=np.ceil((hi-lo)/h).astype(int)+1; g=[lo[i]+np.arange(n[i])*h for i in range(3)]
    D=np.stack([f(np.stack(np.meshgrid([x],g[1],g[2],indexing='ij'),-1).reshape(-1,3)).reshape(n[1],n[2]) for x in g[0]]).astype(np.float32)
    v,t,_,_=marching_cubes(D,0,spacing=(h,)*3); return v+lo,t[:,::-1] if 0 else t
def nor(P,T):
    n=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]); N=np.zeros_like(P)
    for k in range(3): np.add.at(N,T[:,k],n)
    return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12)
def oriente(P,T,f):
    N=nor(P,T); return T if (f(P+N*.02)>f(P-N*.02)).mean()>.5 else T[:,::-1]
def grille(nu,nv,ferme=True):
    m=nu if ferme else nu-1; a,b=np.meshgrid(np.arange(nv-1),np.arange(m),indexing='ij'); a,b=a.ravel(),b.ravel(); c=(b+1)%nu; return np.r_[np.c_[a*nu+b,a*nu+c,(a+1)*nu+c],np.c_[a*nu+b,(a+1)*nu+c,(a+1)*nu+b]]
def glb(path,parts):
    B=b'';acc=[];bv=[];me=[];mats=[];nodes=[]
    def add(a,ct,ty,tg):
        nonlocal B; bv.append(dict(buffer=0,byteOffset=len(B),byteLength=a.nbytes,target=tg)); d=dict(bufferView=len(bv)-1,componentType=ct,count=len(a),type=ty)
        if ty=='VEC3' : d.update(min=a.min(0).tolist(),max=a.max(0).tolist())
        B+=a.tobytes(); B+=b'\0'*(-len(B)%4); acc.append(d); return len(acc)-1
    for k,o in parts.items():
        if o['mat'] not in mats: mats.append(o['mat'])
        at=dict(POSITION=add(o['P'].astype('<f4'),5126,'VEC3',34962),NORMAL=add(o['N'].astype('<f4'),5126,'VEC3',34962))
        if o.get('uv') is not None: at['TEXCOORD_0']=add(np.ascontiguousarray(o['uv'],'<f4'),5126,'VEC2',34962)
        if o.get('c') is not None: at['COLOR_0']=add(np.ascontiguousarray(np.clip(o['c'],0,1),'<f4'),5126,'VEC3',34962)
        me.append(dict(name=k,primitives=[dict(attributes=at,indices=add(np.ascontiguousarray(o['T'],'<u4').ravel(),5125,'SCALAR',34963),material=mats.index(o['mat']))])); nodes.append(dict(name=k,mesh=len(me)-1))
    J=json.dumps(dict(asset=dict(version='2.0'),scene=0,scenes=[dict(nodes=list(range(len(nodes))))],nodes=nodes,meshes=me,materials=[dict(name=m) for m in mats],accessors=acc,bufferViews=bv,buffers=[dict(byteLength=len(B))])).encode(); J+=b' '*(-len(J)%4)
    open(path,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(J)+len(B))+struct.pack('<I4s',len(J),b'JSON')+J+struct.pack('<I4s',len(B),b'BIN\0')+B)
