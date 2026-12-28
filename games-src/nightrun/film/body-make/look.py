import sys,importlib
from men import *
from patch import atlas
who=sys.argv[1];out=sys.argv[2];B,V,o=getattr(importlib.import_module(who),who)();print(len(B.t),'triangles',{n:int((B.part==i).sum()) for i,n in enumerate(B.names)})
uv,use,iou,cov,m2=paint(B,V,o);print('overlap %.3f'%iou);T,sz=atlas(V,o,who);U=uv/sz
own=V.skin(B.v);n=np.cross(own[B.t[:,1]]-own[B.t[:,0]],own[B.t[:,2]]-own[B.t[:,0]]);N=np.zeros_like(own)
for i in range(3):np.add.at(N,B.t[:,i],n)
keep=B.n;B.n=N/(np.linalg.norm(N,axis=1)[:,None]+1e-9);p0=own-A([0,0,0]);ims=[]
c=Image.new('RGB',(V.w*2,V.h*2));d=np.zeros((V.h*2,V.w*2,3),np.uint8);d[m2&cov]=(90,160,90);d[m2&~cov]=(230,60,60);d[cov&~m2]=(70,90,240);h=V.im.resize((V.w*2,V.h*2),3);bg=Image.new('RGBA',h.size,(96,100,112,255));bg.alpha_composite(h)
row=[bg.convert('RGB').resize((int(640*V.w/V.h),640)),Image.fromarray(d).resize((int(640*V.w/V.h),640))]
for a in(0,45,90,140,180,235,-50):
    t=np.radians(a);c,s=np.cos(t),np.sin(t);Rv=A([[c,0,s],[0,1,0],[-s,0,c]]).T;Rv=A([[1,0,0],[0,np.cos(V.p),-np.sin(V.p)],[0,np.sin(V.p),np.cos(V.p)]])@Rv;row.append(show(B,V,T,U,Rv,360,640,310,posed=p0-A([0.0,0,0])))
W=sum(r.width for r in row);o_=Image.new('RGB',(W,640));x=0
for r in row:o_.paste(r,(x,0));x+=r.width
o_.save(out)
