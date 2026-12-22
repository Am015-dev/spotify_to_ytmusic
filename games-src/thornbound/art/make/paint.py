# foreground drawing + owner's painted faction scene -> one painted card picture in the colours of the road cards
import sys,glob,os,zlib
import numpy as np
from PIL import Image,ImageFilter
A='/home/user/spotify_to_ytmusic/games-src/thornbound/art/'
W,H=330,228
def box(a,r):
    k=2*r+1;p=np.pad(a,((r+1,r),(r+1,r))+((0,0),)*(a.ndim-2),mode='edge').cumsum(0).cumsum(1)
    return (p[k:,k:]-p[:-k,k:]-p[k:,:-k]+p[:-k,:-k])/(k*k)
def kuwahara(a,r=2):  # flat brush strokes, crisp edges
    g=a.mean(2);h=r//2 or 1
    m=box(a,h);v=box(g*g,h)-box(g,h)**2
    best=None
    for dy in(-h-0,h):
        for dx in(-h,h):
            mm=np.roll(m,(dy,dx),(0,1));vv=np.roll(v,(dy,dx),(0,1))
            if best is None:best,bv=mm.copy(),vv.copy()
            else:
                k=vv<bv;best[k]=mm[k];bv=np.minimum(bv,vv)
    return best
kc=np.concatenate([np.asarray(Image.open(f).convert('RGB').resize((64,64)),float).reshape(-1,3) for f in glob.glob(A+'kc*.webp')])
km,ks=kc.mean(0),kc.std(0);print('road cards mean/std',km,ks)
os.makedirs('painted',exist_ok=True)
for f in sorted(glob.glob('art/c_*.png')):
    k=os.path.basename(f)[:-4];_,fac,n=k.split('_');n=int(n);rnd=np.random.RandomState(zlib.crc32(k.encode())&0x7fffffff)
    bg=Image.open(A+'basic-%s.webp'%fac).convert('RGB')
    s=bg.width;w=int(s*(.62+.3*rnd.rand()));h=int(w*H/W);x=rnd.randint(0,s-w+1);y=rnd.randint(0,max(1,s-h+1))
    bg=bg.crop((x,y,x+w,y+h)).resize((W,H),Image.LANCZOS)
    if rnd.rand()<.5:bg=bg.transpose(Image.FLIP_LEFT_RIGHT)
    B=np.asarray(bg.filter(ImageFilter.GaussianBlur(1.2)),float)/255
    fg=Image.open(f).resize((W,H),Image.LANCZOS);F=np.asarray(fg,float)/255;a=F[...,3:];C=F[...,:3]
    al=Image.fromarray((a[...,0]*255).astype('uint8'))
    halo=np.asarray(al.filter(ImageFilter.GaussianBlur(20)),float)[...,None]/255
    sh=np.asarray(al.filter(ImageFilter.GaussianBlur(4)),float)[...,None]/255
    yy,xx=np.mgrid[0:H,0:W];
    B=B*(.62+.25*halo)+halo*np.array([.34,.21,.09])*.8       # candle light behind the figure
    B=B*(1-.55*np.roll(sh,(4,3),(0,1)))                         # contact shadow
    g=C.mean(2,keepdims=True);C=g+(C-g)*.78;C=C*np.array([1.0,.9,.74])   # muted, warm
    C=C*(1.12-.5*(yy/H)[...,None])
    edge=np.clip(sh*2-1,0,1);C=C*(.45+.55*edge)                # dark rim like the paintings
    I=B*(1-a)+C*a
    I=kuwahara(np.clip(I,0,1),2)
    n1=rnd.rand(H//3+1,W//3+1);n1=np.asarray(Image.fromarray((n1*255).astype('uint8')).resize((W,H),Image.BICUBIC),float)[...,None]/255
    I=I*(.93+.14*n1)
    r=np.hypot((xx-W/2)/(W/2),(yy-H*.52)/(H/2));I=I*np.clip(1.18-.42*r**2,.3,1.1)[...,None]
    X=I*255;m,sd=X.reshape(-1,3).mean(0),X.reshape(-1,3).std(0)
    T=(X-m)/sd.mean()*ks.mean()*1.15+(m*.35+km*.65)
    X=.45*X+.55*T
    Image.fromarray(np.clip(X,0,255).astype('uint8')).filter(ImageFilter.UnsharpMask(1.4,60,2)).save('painted/%s.webp'%k,quality=72,method=6)
