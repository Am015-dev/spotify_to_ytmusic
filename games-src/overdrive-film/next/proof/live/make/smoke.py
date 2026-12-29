import numpy as np, time
from PIL import Image
rng=np.random.default_rng(5); t0=time.time(); Z=112
def noise(n,seed):
    r=np.random.default_rng(seed).random((n+3,)*3); c=np.linspace(0,n,Z,endpoint=False); i=c.astype(int); f=c-i; f=f*f*(3-2*f)
    a=r[i]*(1-f)[:,None,None]+r[i+1]*f[:,None,None]; a=a[:,i]*(1-f)[None,:,None]+a[:,i+1]*f[None,:,None]; return a[:,:,i]*(1-f)+a[:,:,i+1]*f
g=np.linspace(-1,1,Z); X,Y,Q=np.meshgrid(g,g,g,indexing='ij')   # X right, Y up, Q to the eye
def warp(a,dx,dy,dz):
    I=[np.clip(((v+d+1)/2*(Z-1)),0,Z-1.001) for v,d in((X,dx),(Y,dy),(Q,dz))]; i=[v.astype(int) for v in I]; return a[i[0],i[1],i[2]]
atlas=np.zeros((2*128,4*128,4))
for col in range(4):
    s=col*50; w=[sum(noise(n,s+k*7+n)*a for n,a in((3,.6),(6,.4)))-.5 for k in range(3)]; base=sum(noise(n,s+90+n)*a for n,a in((3,.40),(6,.27),(12,.18),(24,.10),(44,.05)))
    f=warp(base,*(v*.55 for v in w)); fine=warp(base[::-1,:,::-1],*(v*.9 for v in w))
    for row,(lo,dens) in enumerate(((.38,17.),(.45,9.))):
        r=np.sqrt(X**2+(Y*1.05)**2+(Q*1.1)**2); d=np.clip((f*.8+fine*.2-lo)*4.6+(1-r/.86)*1.5-.45,0,1); d*=np.clip((.97-np.sqrt(X**2+Y**2+Q**2)+.25*(base-.5))/.34,0,1); d=d**1.25*dens; h=2/Z
        T=lambda ax,rev:(np.exp(-.62*(np.flip(np.cumsum(np.flip(d,ax),ax),ax) if rev else np.cumsum(d,ax))*h))
        light=[T(0,False),T(0,True),T(1,True)]   # lit from the left, from the right, from above
        trans=np.exp(-np.flip(np.cumsum(np.flip(d,2),2),2)*h); wgt=trans*(1-np.exp(-d*h)); A=wgt.sum(2)
        out=np.dstack([(L*wgt).sum(2)/np.maximum(A,1e-4) for L in light]+[A]); fill=np.clip(A/.06,0,1)[...,None]; out[...,:3]=out[...,:3]*fill+.55*(1-fill); im=np.stack([np.asarray(Image.fromarray((np.clip(out[...,k],0,1).T[::-1]*255).astype('uint8')).resize((128,128),Image.BICUBIC)) for k in range(4)],-1)
        atlas[row*128:(row+1)*128,col*128:(col+1)*128]=im
A=atlas.astype('uint8'); Image.fromarray(A,'RGBA').save('/tmp/claude-0/s/670609979145/scratchpad/smoke.webp',quality=82,alpha_quality=85,exact=True)
v=np.zeros((256,512,3)); a=atlas[...,3:]/255; v=(atlas[...,:1]*.6+atlas[...,2:3]*.4)*a+np.array([60,58,56])*(1-a); Image.fromarray(v.astype('uint8')).resize((1024,512)).save('/tmp/claude-0/s/670609979145/scratchpad/smoke.jpg'); print(time.time()-t0)
import os; print(os.path.getsize('/tmp/claude-0/s/670609979145/scratchpad/smoke.webp'), atlas[...,:3].mean((0,1)))
