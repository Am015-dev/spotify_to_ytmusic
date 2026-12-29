"""plan.py: where the 16 number signs stand. Tries every place round each slice and keeps the one that no runner, stack or slice covers; left and right are mirrored. Writes tags.h. Run after any change of Plan in bake.cpp (same numbers here)."""
import numpy as np, sys
from math import *
EX=2.55
sq=lambda v:copysign(abs(v)**(2/EX),v); sn=lambda v:copysign(abs(v)**(2-2/EX),v)
class Plan:
    def __init__(s,name,rx,rz,pitch,D,u,box,HALF=.72):
        s.__dict__.update(locals()); s.L=[0]
        for i in range(1,721):
            a,b=i*pi/360,(i-1)*pi/360; s.L.append(s.L[-1]+hypot(rx*(sq(sin(a))-sq(sin(b))),rz*(sq(cos(a))-sq(cos(b)))))
        t=radians(pitch); s.o=np.array([0,sin(t)*D+.3,cos(t)*D]); s.f=u*D; s.y=np.array([0,cos(t),-sin(t)]); s.z=np.array([0,sin(t),cos(t)])
    def at(s,q):
        d=(((q-8)/16)%1)*s.L[720]; i=0
        while i<719 and s.L[i+1]<d: i+=1
        a=(i+(d-s.L[i])/(s.L[i+1]-s.L[i]))*pi/360; return s.rx*sq(sin(a)),s.rz*sq(cos(a)),atan2(sn(sin(a))/s.rx,sn(cos(a))/s.rz)
    def pr(s,x,y,z): p=np.array([x,y,z])-s.o; d=-(p@s.z); return s.f*p[0]/d,-s.f*(p@s.y)/d,s.f/d
    def fit(s):
        X=[9e9,9e9,-9e9,-9e9]
        for i in range(1,17):
            x,z,_=s.at(i); H=s.HALF
            for q in ((x-H-.04,0,z+H),(x+H+.04,0,z+H),(x,1.6,z-.2)): a=s.pr(*q); X=[min(X[0],a[0]),min(X[1],a[1]),max(X[2],a[0]),max(X[3],a[1])]
        b=s.box; kx,ky=(b[2]-b[0])/(X[2]-X[0]),(b[3]-b[1])/(X[3]-X[1]); return kx,ky,X
def runner(P,x,z,n):   # box on the screen
    q=P.pr(x,.32,z-.06); h=(1.5 if n==1 else 1.05+.72*(n-1))*q[2]*1.0; w=.66*q[2]; return q[0]-w,q[1]-h,q[0]+w,q[1]+.06*q[2]
TW,TD=.27,.20
def tagbox(P,x,z): a=P.pr(x,.16,z); return a[0]-TW*a[2],a[1]-TD*a[2],a[0]+TW*a[2],a[1]+TD*a[2]
def cover(t,r): w=max(0,min(t[2],r[2])-max(t[0],r[0])); h=max(0,min(t[3],r[3])-max(t[1],r[1])); return w*h/((t[2]-t[0])*(t[3]-t[1]))
def tags(P,pan,X,want):
    C=[P.at(i) for i in range(1,17)]; out=[]; got={}
    def hit(x,z,c,m):   # does the sign touch slice c?
        dx,dz=x-c[0],z-c[1]; a,b=cos(c[2]),sin(c[2]); u,v=dx*a-dz*b,dx*b+dz*a; return max(abs(u),abs(v))<P.HALF+m
    for i in (15,0,1,2,3,4,5,6,7):
        c=C[i]; best=(9e9,)
        for k in range(120):
            a=k/120*2*pi
            for r in np.arange(.8,1.35,.05):
                x,z=c[0]+r*sin(a),c[1]+r*cos(a)
                if any(hit(x+ox*TW,z+oz*TD,q,-.10 if j==i else .02) for j,q in enumerate(C) for ox in(-1,0,1) for oz in(-1,0,1)): continue
                e=(abs(x/pan[0])**3.6+abs(z/pan[1])**3.6)
                t=tagbox(P,x,z); out_=max(0,X[0]-t[0],t[2]-X[2],t[3]-X[3]-10)
                cost=r*1.2+out_*.05+(3 if e<1.12 else 0)+.9*(1-cos(a-want(i,c)))+(9 if i in(7,15) and abs(x)>.03 else 0)
                if any(hypot(x-o[0],z-o[1])<.75 for o in out): continue
                for j,q in enumerate(C):
                    for n,w in ((1,6),(2,4),(3,2),(5,1)): cost+=w*cover(t,runner(P,q[0],q[1],n))
                if cost<best[0]: best=(cost,x,z,t)
        out.append((float(round(best[1],3)),float(round(best[2],3)))); got[i]=out[-1]
    for i in range(8,15): x,z=got[14-i]; got[i]=(-x,z)
    return [got[i] for i in range(16)]
PLANS=[Plan('tall',3.05,5.95,52,15.5,50.5,(4,64,398,690)),Plan('wide',5.2,4.2,52,13,74,(14,76,950,752))]
if __name__=='__main__':
    h=[]
    for P in PLANS:
        kx,ky,X=P.fit(); pan=(P.rx-1.42,P.rz-1.95) if P.name=='tall' else (P.rx-1.95,P.rz-1.45); want=lambda i,c:(atan2(c[0],c[1]) if i in(5,6,7) else atan2(-c[0],-c[1]*.4))
        T=tags(P,pan,X,want); h.append('{'+','.join('{%.3ff,%.3ff}'%t for t in T)+'}'); C=[P.at(i) for i in range(1,17)]
        for n in (1,2,3,5): print(P.name,'stacks of',n,'cover at most',max((round(float(cover(tagbox(P,*t),runner(P,q[0],q[1],n))),2),i+1,j+1) for i,t in enumerate(T) for j,q in enumerate(C)))
        print(P.name,'k',round(float(kx),3),round(float(ky),3),'gap',round(P.L[720]/16,2),[tuple(round(a-b,2) for a,b in zip(t,q)) for t,q in zip(T[:8],C)])
    open(sys.path[0]+'/tags.h','w').write('// made by plan.py: where the number signs 1 to 16 stand, tall and wide table\nconst float TAG[2][16][2] = {'+',\n'.join(h)+'};\n')
