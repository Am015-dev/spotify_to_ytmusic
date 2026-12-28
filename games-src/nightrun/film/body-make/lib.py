"""Bodies of the 3D street made from the owner's own drawings: a body is lofted ring by ring to the widths measured in his frame, stood in the pose of that frame,
and his drawing is projected on to it. x forward, y up, z right hand, metres; rest pose = rigOf() of avenue-street-cast.js.   python3 men.py <who>|all"""
import numpy as np, ctypes, os, subprocess, tempfile, json, base64, io
from PIL import Image, ImageFilter
ROOT=os.path.abspath(os.path.dirname(__file__)+'/../../../..')+'/';SH=ROOT+'games-src/anims/mainhattan-nightrun/sheets/'
HIP,CH,HD,UR,FR,HR,UL,FL,HL,TR,SR,OR,TL,SL,OL,TAIL,OFF=range(17);MIR=[0,1,2,6,7,8,3,4,5,12,13,14,9,10,11,15,16]
A=np.array;nrm=lambda v:A(v,float)/(np.linalg.norm(v)+1e-12)
C_='''#include <math.h>
void raster(const float*p,int n,int w,int h,float*zb,int*id,float*bc){for(int t=0;t<n;t++){const float*a=p+t*9,*b=a+3,*c=a+6;float A=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);if(fabsf(A)<1e-9)continue;
int x0=fmaxf(0,floorf(fminf(a[0],fminf(b[0],c[0])))),x1=fminf(w-1,ceilf(fmaxf(a[0],fmaxf(b[0],c[0])))),y0=fmaxf(0,floorf(fminf(a[1],fminf(b[1],c[1])))),y1=fminf(h-1,ceilf(fmaxf(a[1],fmaxf(b[1],c[1]))));
for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){float X=x+.5f,Y=y+.5f,u=((b[0]-X)*(c[1]-Y)-(b[1]-Y)*(c[0]-X))/A,v=((c[0]-X)*(a[1]-Y)-(c[1]-Y)*(a[0]-X))/A,s=1-u-v;if(u<0||v<0||s<0)continue;float z=u*a[2]+v*b[2]+s*c[2];int i=y*w+x;if(z>zb[i]){zb[i]=z;id[i]=t;bc[i*2]=u;bc[i*2+1]=v;}}}}'''
_d=tempfile.mkdtemp();open(_d+'/r.c','w').write(C_);subprocess.run(['gcc','-O2','-shared','-fPIC',_d+'/r.c','-o',_d+'/r.so','-lm'],check=True);_L=ctypes.CDLL(_d+'/r.so')
def raster(P,w,h):   # P: n x 3 x (px, py, nearness)
    P=np.ascontiguousarray(P,np.float32);z=np.full(w*h,-1e9,np.float32);i=np.full(w*h,-1,np.int32);b=np.zeros(w*h*2,np.float32);q=lambda a:a.ctypes.data_as(ctypes.c_void_p)
    _L.raster(q(P),len(P),w,h,q(z),q(i),q(b));return z.reshape(h,w),i.reshape(h,w),b.reshape(h,w,2)
def rig(sw=.19,hw=.10,ua=.28,fa=.26):
    a=A([0,-.766,.643]);S=A([0,1.42,sw]);E=S+a*ua;W=E+a*fa;K=A([.012,.50,hw+.02]);N=A([0,.09,hw+.025]);J=A([0,.93,hw]);m=lambda v:v*A([1,1,-1])
    return dict(a=a,S=S,E=E,W=W,K=K,A=N,J=J,org=np.array([[0,.95,0],[0,1.06,0],[0,1.52,0],S,E,W,m(S),m(E),m(W),J,K,N,m(J),m(K),m(N),[-.1,1.02,0],m(W)]))
# ---------- the mesh: vertices [pos, bone a, bone b, share of a], triangles, part name, material
class Body:
    def __init__(s,R):s.R=R;s.v=[];s.t=[];s.part=[];s.names=[];s.mat=[]
    def add(s,P,T,w,name,mat='cloth',mirror=False):
        """w(p) -> (bone a, bone b, share)"""
        for m in ([0,1] if mirror else [0]):
            o=len(s.v);nm=name+('L' if m else 'R' if mirror else '')
            if nm not in s.names:s.names.append(nm)
            for p in P:
                a,b,k=w(p);p=A(p,float)
                if m:p=p*A([1,1,-1]);a,b=MIR[a],MIR[b]
                s.v.append((*p,a,b,k))
            for t in T:s.t.append([o+i for i in (t[::-1] if m else t)]);s.part.append(s.names.index(nm));s.mat.append(mat)
    def loft(s,rings,w,name,mat='cloth',mirror=False,cap=(1,1),closed=True):
        n=len(rings[0]);P=[p for r in rings for p in r];T=[];m=n if closed else n-1
        for j in range(len(rings)-1):
            for i in range(m):a=j*n+i;b=j*n+(i+1)%n;c=a+n;d=b+n;T+=[[a,c,b],[b,c,d]] if 1 else 0
        for e,j in((0,0),(1,len(rings)-1)):
            if cap[e]:
                k=len(P);P.append(np.mean(rings[j],0))
                for i in range(m):a=j*n+i;b=j*n+(i+1)%n;T.append([a,b,k] if e==0 else [b,a,k])
        s.add(P,T,w,name,mat,mirror)
    def done(s):
        s.v=np.array(s.v);s.t=np.array(s.t);s.part=np.array(s.part);s.mat=np.array(s.mat);P=s.v[:,:3];s.fix()
        q=P[s.t];f=np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0]);N=np.zeros_like(P)
        for i in range(3):np.add.at(N,s.t[:,i],f)
        s.n=N/(np.linalg.norm(N,axis=1)[:,None]+1e-12);return s
    def fix(s):   # every part looks outwards
        for k in range(len(s.names)):
            I=np.where(s.part==k)[0];q=s.v[:,:3][s.t[I]];c=q.reshape(-1,3).mean(0);q=q-c
            if np.einsum('ij,ij->i',q[:,0],np.cross(q[:,1],q[:,2])).sum()<0:s.t[I]=s.t[I][:,::-1]
def ring(c,X,Z,f,b,z,n=14,e=2.0,z2=None):
    """a ring round c: X = front, Z = side; f front depth, b back depth, z side width; e 2 = round, 4 = boxy"""
    o=[]
    for i in range(n):
        t=i/n*2*np.pi;C,S=np.cos(t),np.sin(t);k=(abs(C)**e+abs(S)**e)**(-1/e);o.append(A(c)+A(X)*(f if C>0 else b)*C*k+A(Z)*(z if S>0 or z2 is None else z2)*S*k)
    return o
def ss(a,b,x):x=np.clip((x-a)/(b-a),0,1);return x*x*(3-2*x)
# ---------- the pose of his frame
def base(d,p):X=nrm(d);Z=nrm(np.cross(X,p));return np.stack([X,np.cross(Z,X),Z],1)
def yaw(deg,pit=0,roll=0):   # deg: 0 = he looks to the right, 90 = at us; pit: bends forward
    t=np.radians(deg);c,s=np.cos(t),np.sin(t);Y=np.stack([[c,0,s],[0,1,0],[-s,0,c]],1);t=np.radians(-pit);c,s=np.cos(t),np.sin(t);Z=A([[c,-s,0],[s,c,0],[0,0,1.]]);t=np.radians(roll);c,s=np.cos(t),np.sin(t);return Y@Z@A([[1.,0,0],[0,c,-s],[0,s,c]])
def erased(im,E):
    """a weapon he drew over the clothes is painted out: (polygon, body from x, to x, take from: dx, dy | None, mirror row, squeeze)"""
    from PIL import ImageDraw
    a=np.asarray(im).copy()
    for poly,x0,x1,(dx,dy,row,sq) in E:
        m=Image.new('L',im.size,0);ImageDraw.Draw(m).polygon([tuple(p) for p in poly],fill=255,outline=255);src=a.copy()
        for y,x in zip(*np.where(np.asarray(m)>0)):
            if x<x0 or x>x1:a[y,x]=0;continue
            Y=int(round(row-(y-row)*sq)) if row else y+dy;a[y,x]=src[min(max(Y,0),im.height-1),min(max(x+dx,0),im.width-1)];a[y,x,3]=255
    return Image.fromarray(a)
class View:
    """his frame as a camera: joints given in its pixels with their nearness d (m). Bones keep their true girth and take his length."""
    def __init__(s,who,act,fr,x0,pitch,jt,ang,R,erase=()):
        j=json.load(open(f'{SH}{who}/{act}-strip.json'));s.j=j;im=Image.open(f'{SH}{who}/{act}-strip.webp').convert('RGBA');s.im=im.crop((fr*j['w'],0,(fr+1)*j['w'],j['h']));s.S=j['px_per_m'];s.x0=x0;s.im=erased(s.im,erase);s.p=np.radians(pitch);s.w,s.h=s.im.size;s.gy=s.h-1
        W=lambda q:s.world(*q);J={k:W(q) for k,q in jt.items()};O=R['org'];s.M={}
        def rigid(b,Rm,frm,to):s.M[b]=(Rm,A(frm,float),A(to,float))
        def limb(b,r0,r1,p0,p1,pr,pp):
            d0,d1=r1-r0,p1-p0;k=np.linalg.norm(d1)/np.linalg.norm(d0);B0,B1=base(d0,pr),base(d1,pp);rigid(b,B1@np.diag([k,1,1])@B0.T,r0,p0)
        Rh,Rc,Rd=yaw(*ang['hip']),yaw(*ang['ch']),yaw(*ang['hd']);rigid(HIP,Rh,O[HIP],J['hip']);rigid(TAIL,Rh,O[HIP],J['hip']);tp=J.get('top',J['neck']);rigid(CH,Rc@np.diag([1,(np.linalg.norm(tp-J['hip']))/.57,1]),[0,1.52,0],tp);rigid(HD,Rd,[0,1.52,0],J['neck'])
        for i,(u,f,h,t,k,o) in enumerate(((UR,FR,HR,TR,SR,OR),(UL,FL,HL,TL,SL,OL))):
            q='RL'[i];m=A([1,1,-1 if i else 1]);pr=A([-1.,0,0]);pp=Rc@pr
            if 'el'+q in ang:pp=yaw(ang['el'+q])@pr
            limb(u,O[u],O[f],J['S'+q],J['E'+q],pr,pp);limb(f,O[f],O[h],J['E'+q],J['W'+q],pr,pp);a=R['a']*m;limb(h,O[h],O[h]+a*.12,J['W'+q],J['H'+q],pr,yaw(ang['ha'+q])@pr if 'ha'+q in ang else pp)
            F=yaw(*np.atleast_1d(ang['f'+q]));pf=F@A([1.,0,0]);limb(t,O[t],O[k],J['J'+q],J['K'+q],A([1.,0,0]),yaw(ang.get('k'+q,ang['f'+q] if np.isscalar(ang['f'+q]) else ang['f'+q][0]))@A([1.,0,0]));limb(k,O[k],O[o],J['K'+q],J['A'+q],A([1.,0,0]),yaw(ang.get('k'+q,ang['f'+q] if np.isscalar(ang['f'+q]) else ang['f'+q][0]))@A([1.,0,0]));rigid(o,F,O[o],J['A'+q])
        s.M[OFF]=s.M[HL]
    def world(s,x,y,d=0):c,q=np.cos(s.p),np.sin(s.p);return A([(x-s.x0)/s.S,((s.gy-y)/s.S+d*q)/c,d])
    def px(s,P):c,q=np.cos(s.p),np.sin(s.p);return np.stack([s.x0+P[:,0]*s.S,s.gy-(P[:,1]*c-P[:,2]*q)*s.S,P[:,1]*q+P[:,2]*c],1)
    def skin(s,v,mirror=False,shrink=1.):
        P=v[:,:3]*A([1,1,-1 if mirror else 1]);o=np.zeros_like(P)
        for c,k in((3,v[:,5]),(4,1-v[:,5])):
            for b in range(17):
                I=np.where((v[:,c]==b)&(k>0))[0]
                if len(I):Rm,f,t=s.M[MIR[b] if mirror else b];o[I]+=((P[I]-f)@Rm.T+t)*k[I,None]
        return o
def mirror_rows(v):return v
def show(B,V,tex,uv,Rv,w=420,h=640,S=330,light=(.5,.6,.65),posed=None,flat=None):
    """a quick look without the game: Rv turns the rest/posed body"""
    P=(B.v[:,:3] if posed is None else posed)@Rv.T;q=np.stack([w/2+P[:,0]*S,h-20-P[:,1]*S,P[:,2]],1)[B.t];z,i,b=raster(q,w,h);o=np.full((h,w,3),(96,100,112),np.uint8);m=i>=0;t=i[m];bu=np.stack([b[m][:,0],b[m][:,1],1-b[m].sum(1)],1)
    c=(uv[t]*bu[:,:,None]).sum(1);T=np.asarray(tex)[:,:,:3];x=np.clip(c[:,0]*T.shape[1],0,T.shape[1]-1).astype(int);y=np.clip(c[:,1]*T.shape[0],0,T.shape[0]-1).astype(int);n=(B.n if posed is None else B.n)@Rv.T;L=nrm(light);nn=(n[B.t[t]]*bu[:,:,None]).sum(1);l=.75+.45*np.clip(nn@L,-1,1);col=T[y,x]*l[:,None]*1.25;o[m]=np.clip(col,0,255);return Image.fromarray(o)
