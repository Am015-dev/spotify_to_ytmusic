"""Tools to sculpt a man as smooth solid parts (distance fields -> net -> few triangles), one flat colour a part. No drawing is projected.
x forward, y up, z his right hand, metres; rest pose = rigOf() of avenue-street-cast.js. Needs numpy, scikit-image, fast-simplification (pip, only to make the bodies)."""
import numpy as np
from skimage.measure import marching_cubes
import fast_simplification as fs
HIP,CH,HD,UR,FR,HR,UL,FL,HL,TR,SR,OR,TL,SL,OL,TAIL,OFF=range(17);MIR=np.array([0,1,2,6,7,8,3,4,5,12,13,14,9,10,11,15,16])
A=lambda *v:np.array(v if len(v)>1 else v[0],float)
nrm=lambda v:np.asarray(v,float)/(np.linalg.norm(v)+1e-12)
def ss(a,b,x):x=np.clip((x-a)/(b-a),0,1);return x*x*(3-2*x)
# ---------- fields: every one takes points (n x 3) and gives metres, below 0 = inside
def U(a,b,k=0.):
    if k<=0:return np.minimum(a,b)
    h=np.clip(k-np.abs(a-b),0,None)/k;return np.minimum(a,b)-h*h*k*.25
def cut(a,b,k=0.):return -U(-a,b,k)          # a without b
def both(a,b,k=0.):return -U(-a,-b,k)
def ball(p,c,r):return np.linalg.norm(p-A(c),axis=1)-r
def rot(rz=0,ry=0,rx=0):   # degrees; columns = the axes of the thing
    a,b,c=np.radians([rz,ry,rx]);Z=A([[np.cos(a),-np.sin(a),0],[np.sin(a),np.cos(a),0],[0,0,1]]);Y=A([[np.cos(b),0,np.sin(b)],[0,1,0],[-np.sin(b),0,np.cos(b)]]);X=A([[1,0,0],[0,np.cos(c),-np.sin(c)],[0,np.sin(c),np.cos(c)]]);return Y@Z@X
def egg(p,c,r,R=None):
    q=p-A(c);q=q@R if R is not None else q;r=A(r);k0=np.linalg.norm(q/r,axis=1);k1=np.linalg.norm(q/(r*r),axis=1);return k0*(k0-1)/(k1+1e-9)
def box(p,c,h,R=None,r=.01):
    q=p-A(c);q=q@R if R is not None else q;q=np.abs(q)-(A(h)-r);return np.linalg.norm(np.maximum(q,0),axis=1)+np.minimum(q.max(1),0)-r
def cone(p,a,b,ra,rb):   # a stick with round ends, two radii
    a,b=A(a),A(b);d=b-a;t=np.clip((p-a)@d/(d@d),0,1);return np.linalg.norm(p-a-t[:,None]*d,axis=1)-(ra+(rb-ra)*t)
def path(p,pts,rs,k=.0):
    d=None
    for i in range(len(pts)-1):q=cone(p,pts[i],pts[i+1],rs[i],rs[i+1]);d=q if d is None else U(d,q,k)
    return d
def loft(p,rows,e=2.3):
    """rows: y, x of the middle, front, back, half width (from low to high)"""
    T=A(rows);y=np.clip(p[:,1],T[0,0],T[-1,0]);c=[pch(T[:,0],T[:,i],y) for i in range(1,5)];x=p[:,0]-c[0];f=np.where(x>0,c[1],c[2]);z=p[:,2]
    k=((np.abs(x)/f)**e+(np.abs(z)/c[3])**e)**(1/e);d=(k-1)*np.minimum(f,c[3]);return np.maximum(d,np.maximum(T[0,0]-p[:,1],p[:,1]-T[-1,0]))
def pch(X,Y,x):   # smooth, never beyond the numbers
    h=np.diff(X);s=np.diff(Y)/h;m=np.zeros(len(X));m[1:-1]=np.where(s[:-1]*s[1:]>0,2*s[:-1]*s[1:]/(s[:-1]+s[1:]+1e-12),0);m[0],m[-1]=s[0],s[-1];i=np.clip(np.searchsorted(X,x)-1,0,len(X)-2);t=(x-X[i])/h[i]
    return Y[i]*(1+2*t)*(1-t)**2+m[i]*h[i]*t*(1-t)**2+Y[i+1]*t*t*(3-2*t)+m[i+1]*h[i]*t*t*(t-1)
def tube(p,o,a,X,rows,e=2.1,r0=0):
    """a sleeve or a leg along a from o. rows: metres along, front, back, side"""
    a=nrm(a);X=nrm(A(X)-a*(A(X)@a));Z=np.cross(a,X);q=p-A(o);t=q@a;T=A(rows);tt=np.clip(t,T[0,0],T[-1,0]);f,b,z=[pch(T[:,0],T[:,i],tt) for i in(1,2,3)];x=q@X;f=np.where(x>0,f,b);w=q@Z
    k=((np.abs(x)/f)**e+(np.abs(w)/z)**e)**(1/e);d=(k-1)*np.minimum(f,z);return np.maximum(d,np.maximum(T[0,0]-t,t-T[-1,0]))
def fold(p,pts,r,h):   # a crease (h > 0) or a ridge (h < 0) along a line: add it to a field
    d=path(p,[A(q) for q in pts],[0]*len(pts));return h*np.exp(-(d/r)**2)
def tuck(p,pts,off,r,h):   # cloth laid over itself: a deep line with a raised edge beside it, so light breaks there like on a plane
    o=A(off);return fold(p,pts,r*1.2,h*.85)-fold(p,[A(q)+o for q in pts],r*1.6,h*.8)
def side(p):return p*A(1,1,0)+np.abs(p[:,2:3])*A(0,0,1)   # both sides at once
# ---------- a man: parts put together
PAL=[]
class Man:
    def __init__(s,sw=.19,hw=.10,ua=.28,fa=.26):
        a=A(0,-.766,.643);s.a=a;s.S=A(0,1.42,sw);s.E=s.S+a*ua;s.W=s.E+a*fa;s.K=A(.012,.50,hw+.02);s.N=A(0,.09,hw+.025);s.J=A(0,.93,hw);s.ua,s.fa=ua,fa;s.V=[];s.NN=[];s.B=[];s.T=[];s.M=[];s.C=[];s.O=[];s.F=[];s.n=0;s.pal=[];s.names=[];s.parts=[];s.q=.79
        s.Z=np.cross(a,A(1,0,0));s.Z=s.Z if s.Z[2]>0 else -s.Z   # outer side of the right arm
    def col(s,c,m):
        k=(tuple(c),m)
        if k not in s.pal:s.pal.append(k)
        return s.pal.index(k)
    def net(s,f,lo,hi,h,tris):
        tris=tris*s.q
        lo,hi=A(lo),A(hi);n=np.ceil((hi-lo)/h).astype(int)+1;g=[lo[i]+h*np.arange(n[i]) for i in range(3)];P=np.stack(np.meshgrid(*g,indexing='ij'),-1).reshape(-1,3);D=np.concatenate([f(P[i:i+400000]) for i in range(0,len(P),400000)]).reshape(n)
        v,t,_,_=marching_cubes(D,0.);v=v*h+lo
        if len(t)>tris:v,t=fs.simplify(v.astype(np.float32),t.astype(np.int64),target_count=int(tris),agg=3);v=v.astype(float)
        e=h*.35;G=lambda v:np.stack([(f(v+np.eye(3)[i]*e)-f(v-np.eye(3)[i]*e))/(2*e) for i in range(3)],1)
        for _ in range(2):g=G(v);v=v-np.clip(f(v)/(np.maximum((g*g).sum(1),.2)),-h,h)[:,None]*g
        q=v[t];ar=np.linalg.norm(np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0]),axis=1);t=t[ar>1e-9]
        q=v[t];c=q.mean(1);N=np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0]);
        if (N*G(c)).sum()<0:t=t[:,::-1]
        g=G(v);return v,t,g/(np.linalg.norm(g,axis=1)[:,None]+1e-9)
    def put(s,name,v,t,n,w,c,m,paint=None,f=None):
        """w(v) -> bone a, bone b, share of a. c = colour 0..255, m = stuff; paint(v,n) -> shade 0..1.4"""
        a,b,k=w(v);z=np.zeros(len(v));s.V.append(v);s.NN.append(n);s.B.append(np.stack([z+a,z+b,z+k],1));s.C.append(np.full(len(v),s.col(c,m)));s.O.append(np.ones(len(v)) if paint is None else paint(v,n)*np.ones(len(v)));s.T.append(t+s.n);s.n+=len(v);s.names.append((name,len(t)));s.parts.append((s.n-len(v),s.n,f,m))
        if f is not None:s.F.append((f,v.min(0)-.06,v.max(0)+.06))
    def add(s,name,f,lo,hi,h,tris,w,c,m,paint=None,shade=True):s.put(name,*s.net(f,lo,hi,h,tris),w,c,m,paint,f if shade else None);s.parts[-1]=(*s.parts[-1][:2],f,m)
    def line(s,f,pts,r,w,c,m=7,step=.035,flat=.6,closed=False):
        """a thin cord that lies on the surface of f along pts"""
        P=[];pts=[A(q) for q in pts]+([A(pts[0])] if closed else [])
        for a,b in zip(pts[:-1],pts[1:]):k=max(1,int(np.linalg.norm(b-a)/step));P+=[a+(b-a)*i/k for i in range(k)]
        if not closed:P.append(pts[-1])
        P=A(P);e=.002;G=lambda v:np.stack([(f(v+np.eye(3)[i]*e)-f(v-np.eye(3)[i]*e))/(2*e) for i in range(3)],1)
        for _ in range(6):g=G(P);P=P-(f(P)/np.maximum((g*g).sum(1),.25))[:,None]*g
        g=G(P);N=g/np.linalg.norm(g,axis=1)[:,None];n=len(P);D=np.roll(P,-1,0)-np.roll(P,1,0) if closed else np.gradient(P,axis=0);D/=np.linalg.norm(D,axis=1)[:,None]+1e-9;X=np.cross(N,D);V=[];Q=[];T=[]
        for x,y in((-1,-.3),(-.6,flat),(.6,flat),(1,-.3)):V.append(P+(X*x+N*y)*r);d=X*x+N*max(y,.2);Q.append(d/np.linalg.norm(d,axis=1)[:,None])
        V=np.concatenate(V);Q=np.concatenate(Q)
        for i in range(n if closed else n-1):
            j=(i+1)%n
            for q in range(3):T+=[[q*n+i,(q+1)*n+i,q*n+j],[q*n+j,(q+1)*n+i,(q+1)*n+j]]
        T=np.array(T);e1,e2=V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]
        if (np.cross(e1,e2)*Q[T[:,0]]).sum()<0:T=T[:,::-1]
        s.put('line',V,T,Q,w,c,m)
    def plate(s,name,pts,o,ax,ay,th,w,c,m,edge=0.,taper=None):
        """a flat shape: outline pts (x, y) on the axes ax, ay from o; th = half thickness; edge = how far the outline is pulled in on the faces; taper(x, y) -> thickness 0..1"""
        Q=A(pts);n=len(Q);ax,ay=nrm(ax),nrm(ay);az=np.cross(ax,ay);mid=Q.mean(0);I=mid+(Q-mid)*(1-edge);tp=np.ones(n) if taper is None else A([taper(x,y) for x,y in I]);V=[];N=[];T=[]
        at=lambda q,z:A(o)+ax*q[0]+ay*q[1]+az*z
        def face(P):
            P=A(P);g=np.cross(P[1]-P[0],P[2]-P[0]);g/=np.linalg.norm(g)+1e-12;k=len(V);V.extend(P);N.extend([g]*len(P));T.extend([[k,k+i,k+i+1] for i in range(1,len(P)-1)])
        ar=sum(Q[i][0]*Q[(i+1)%n][1]-Q[(i+1)%n][0]*Q[i][1] for i in range(n));q=list(range(n)) if ar>0 else list(range(n))[::-1]
        def cap(sg):
            c=at(mid,sg*th*(1 if taper is None else taper(*mid)))
            for i in range(n):a,b=q[i],q[(i+1)%n];P=[c,at(I[a],sg*th*tp[a]),at(I[b],sg*th*tp[b])];face(P if sg>0 else P[::-1])
        cap(1);cap(-1)
        for i in range(n):a,b=q[i],q[(i+1)%n];face([at(I[a],-th*tp[a]),at(Q[a],0),at(Q[b],0),at(I[b],-th*tp[b])][::1]);face([at(Q[a],0),at(I[a],th*tp[a]),at(I[b],th*tp[b]),at(Q[b],0)][::-1])
        s.put(name,A(V),np.array(T),A(N),w,c,m)
    # ---- who follows which bone
    def one(s,b):return lambda v:(b,b,1.)
    def legw(s,v):
        r=v[:,2]>0;y=v[:,1];K=s.K[1];up=y>.74;a=np.where(up,HIP,TR);b=np.where(up,TR,SR);k=np.where(up,ss(.80,1.0,y+np.maximum(0,.05-np.abs(v[:,2]))*1.6),ss(K-.075,K+.075,y));lo=y<.40;a=np.where(lo,SR,a);b=np.where(lo,OR,b);k=np.where(lo,ss(.09,.17,y),k);return np.where(r,a,MIR[a]),np.where(r,b,MIR[b]),k
    def coatw(s,fT,fA):
        def w(v):
            q=side(v);t=(q-s.S)@s.a;arm=ss(-.035,.055,fT(v)-fA(v))*ss(-.09,.0,t);el=ss(s.ua-.055,s.ua+.055,t);on=(t>.12)&(arm>.5);a=np.where(on,FR,UR);b=np.where(on,UR,CH);k=np.where(on,el,arm);hip=arm<.02;a=np.where(hip,CH,a);b=np.where(hip,HIP,b);k=np.where(hip,ss(.95,1.12,v[:,1]),k);r=v[:,2]>0;return np.where(r,a,MIR[a]),np.where(r,b,MIR[b]),k
        return w
    def done(s,ao=1.,nod=0.):
        """nod: degrees the head is bent down; he looks at the one he fights, not over him"""
        s.V,s.NN,s.B,s.C,s.O,s.T=[np.concatenate(x) for x in(s.V,s.NN,s.B,s.C,s.O,s.T)];k=np.ones(len(s.V))   # the painted shade in the hollows: what else of him stands close before the skin
        for h,g in((.012,.35),(.035,.35),(.075,.30)):
            P=s.V+s.NN*h;d=np.full(len(P),h)
            for f,lo,hi in s.F:
                I=np.where(((P>lo-h)&(P<hi+h)).all(1))[0]
                if len(I):d[I]=np.minimum(d[I],f(P[I]))
            k-=g*np.clip(1-d/h,0,1)*ao
        s.paint=s.O;s.O0=np.clip(k,0,1);s.V0,s.N0=s.V.copy(),s.NN.copy();s.O=s.O*np.clip(k,.18,1)
        k=np.where(s.B[:,0]==HD,s.B[:,2],0.)[:,None];R=rot(-nod);o=A(0,1.53,0);s.V=s.V+k*((s.V-o)@R.T+o-s.V);n=s.NN+k*(s.NN@R.T-s.NN);s.NN=n/(np.linalg.norm(n,axis=1)[:,None]+1e-9);return s
# ---------- a hand that holds something thick along the arm line, thumb up; open = how far the fingers are stretched
def hand(m,left=False,open_=0.,g=1.,cover=None):
    a,X,Z=m.a,A(1,0,0),m.Z;W=m.W
    def at(l,u,o):return W+(a*l+X*u+Z*o)*g   # along the arm, towards the thumb, outwards
    R=np.stack([a,X,Z],1)
    def F(p):
        if left:p=p*A(1,1,-1)
        d=U(cone(p,at(-.05,0,0),at(.015,0,0),.027*g,.028*g),box(p,at(.052,.0,.010),A(.046,.043,.0165)*g,R,.015*g),.022*g);d=U(d,egg(p,at(.030,.022,-.012),A(.032,.020,.018)*g,R),.018*g)   # ball of the thumb
        for i,(u,L) in enumerate(((.032,.96),(.011,1.05),(-.010,1.0),(-.030,.84))):
            c=1-open_;k=at(.092-.004*abs(i-1),u,.012);A1=at(.092+.020*c+.038*(1-c),u*1.02,.012-.034*c*L-.012*(1-c));A2=at(.092-.008*c+.064*(1-c)*L,u*.98,.012-.052*c*L-.034*(1-c));A3=at(.092-.032*c+.078*(1-c)*L,u*.95,.012-.040*c-.050*(1-c));d=U(d,path(p,[k,A1,A2,A3],[.0112*g,.0105*g,.0096*g,.0082*g],.003),.006*g)
        d=U(d,path(p,[at(.020,.034,-.006),at(.050,.052,-.022),at(.080,.048+.006*open_,-.034)],[.0145*g,.0118*g,.0095*g],.004),.010*g);return d
    return F
# ---------- a head: strong simple planes. centimetres round (0,0,0) = between the ears; o = what makes this face
def face(o):
    jaw=o.get('jaw',1.);ch=o.get('chin',1.);wi=o.get('wide',1.);nose=o.get('nose',1.);gaunt=o.get('gaunt',0.)
    def F(p):
        q=side(p)
        d=egg(p,(-1.2,3.4,0),(9.5,8.4,7.5))
        rows=[(-11.3,3.6,2.6,3.0,1.9*jaw),(-10.2,3.4,4.6,3.6,3.1*jaw),(-8.4,3.0,5.3,4.2,4.5*jaw),(-6.,2.6,5.7,4.6,5.5*(jaw*.5+.5)),(-3.6,2.2,6.1,4.8,6.0),(-1.4,1.8,6.5,5.,6.45),(.8,1.4,6.9,5.,6.55),(3.,1.,7.6,5.,6.7),(5.6,.6,7.3,5.,6.5),(8.,0,6.0,5.,5.6)]
        d=U(d,loft(p,[(r[0],r[1],r[2],r[3],r[4]*wi) for r in rows],2.35),2.)
        d=U(d,path(q,[A(-1.2,-3.4,5.5*wi),A(.4,-6.9,5.2*jaw),A(7.3,-10.2,1.5*jaw)],[1.0,1.15,1.1],.8),1.6)                 # jaw line
        d=U(d,egg(p,(7.3,-9.9,0),(1.7*ch,1.5,2.2*jaw)),1.2)                                                                      # chin
        d=U(d,path(q,[A(6.6,-1.3,4.1),A(3.2,-.9,5.7*wi),A(-.8,.1,6.6*wi)],[1.15,1.15,.7],.8),1.4)                               # cheekbone
        d=cut(d,egg(q,(5.4,-5.0,6.2*wi),(3.4,2.6,1.35+gaunt)),2.6)                                                               # hollow cheek
        d=U(d,path(q,[A(8.0,2.5,.6),A(8.0,3.0,2.8),A(5.6,2.7,5.2)],[.75,1.0,.75],.5),.9)                                          # brow
        d=cut(d,egg(q,(9.1,.75,3.15),(2.3,1.55,2.2)),.7)                                                                         # eye hollow
        d=U(d,egg(q,(6.35,.55,3.15),(1.55,1.35,1.75)),.35)                                                                       # lids
        d=cut(d,egg(q,(8.0,.42,3.2),(1.0,.46,1.32),rot(0,-14,-6)),.12)                                                         # open between them
        n=U(cone(p,(8.0,2.1,0),(8.9+1.5*nose,-2.3,0),.62,.88),egg(q,(8.9,-2.75,.95),(1.15,.72,.72)),.55);d=U(d,n,.75)
        d=cut(d,egg(q,(9.4,-3.75,.62),(.7,.42,.36)),.25)
        d=U(d,egg(p,(7.9,-5.3,0),(1.15,.62,2.3)),.55);d=U(d,egg(p,(7.75,-6.55,0),(1.15,.66,1.9)),.55);d=d+.34*np.exp(-((p[:,1]+5.92+.05*p[:,2]**2)/.34)**2-(p[:,2]/2.35)**4)*(p[:,0]>5.5);d=cut(d,egg(p,(9.3,-7.95,0),(1.3,.55,1.8)),.6)
        d=U(d,egg(q,(-1.5,.1,7.0*wi),(1.75,3.0,.75),rot(-10,-16,0)),.45);d=cut(d,egg(q,(-1.1,.3,7.75*wi),(1.05,2.0,.55),rot(-10,-16,0)),.3)   # ear
        d=U(d,path(p,[A(-2.4,-5.,0),A(-3.4,-14.5,0)],[5.2*(.7+.3*jaw),5.8],0),1.6);d=U(d,path(q,[A(-2.6,-3.6,5.),A(1.2,-13.,1.5)],[.9,1.0]),1.4);return d   # neck and its strong cord
    return F
def head_at(hs,c=(.012,1.655,0)):return lambda f:(lambda p:f((p-A(c))/(.01*hs))*.01*hs)
# ---------- a quick look
def pose_of(m,P):
    """P: bone -> (turn matrix, about joint, parent). gives points and normals"""
    G={}
    def g(b):
        if b in G:return G[b]
        R,o,pa=P.get(b,(np.eye(3),A(0,0,0),None));o=A(o);T=(R,o-R@o)
        if pa is not None:Rp,tp=g(pa);T=(Rp@T[0],Rp@T[1]+tp)
        G[b]=T;return T
    o=np.zeros_like(m.V);n=np.zeros_like(m.V)
    for c,k in((0,m.B[:,2]),(1,1-m.B[:,2])):
        for b in range(17):
            I=np.where((m.B[:,c]==b)&(k>0))[0]
            if len(I):R,t=g(b);o[I]+=(m.V[I]@R.T+t)*k[I,None];n[I]+=(m.NN[I]@R.T)*k[I,None]
    return o,n/(np.linalg.norm(n,axis=1)[:,None]+1e-9)
def stance(m,k='stand'):
    ax=lambda x=0,y=0,z=0:rot(z,y,x);mi=lambda o:A(o)*A(1,1,-1);h=A(0,.95,0)
    if k=='rest':return{}
    if k=='stand':d=dict(ur=ax(30,0,6),fr=ax(6,0,28),ul=ax(-30,0,2),fl=ax(-6,0,20),tr=ax(-3,-6,6),sr=ax(0,0,-8),tl=ax(4,8,-3),sl=ax(0,0,-6),hip=ax(0,0,0),ch=ax(0,0,-3),hd=ax(0,8,3))
    if k=='guard':d=dict(ur=ax(18,-10,42),fr=ax(-20,30,70),ul=ax(-18,10,62),fl=ax(20,-30,52),tr=ax(-8,-14,-16),sr=ax(0,0,-26),tl=ax(8,12,30),sl=ax(0,0,-34),hip=ax(0,0,0),ch=ax(0,14,-8),hd=ax(0,-6,6))
    I=np.eye(3);return{CH:(d['ch'],h,None),HD:(d['hd'],(0,1.52,0),CH),UR:(d['ur'],m.S,CH),FR:(d['fr'],m.E,UR),HR:(I,m.W,FR),UL:(d['ul'],mi(m.S),CH),FL:(d['fl'],mi(m.E),UL),HL:(I,mi(m.W),FL),TR:(d['tr'],m.J,None),SR:(d['sr'],m.K,TR),OR:(I,m.N,SR),TL:(d['tl'],mi(m.J),None),SL:(d['sl'],mi(m.K),TL),OL:(I,mi(m.N),SL)}
def view(m,yaw,k='stand',w=420,h=760,S=390,cy=None,cx=0,bg=(70,84,110),key=(.55,.55,.62),warm=(1.,.90,.74),pitch=4):
    """yaw 0 = he looks to the right, 90 = at us. painted light side, shade side and rim, like the card does it"""
    from lib import raster
    P,N=pose_of(m,stance(m,k));P=P-A(0,P[:,1].min(),0);R=rot(0,0,pitch)@rot(0,-yaw,0);P=P@R.T;N=N@R.T;s=2;W,H=w*s,h*s;y0=H-24*s if cy is None else H/2+cy*S*s
    q=np.stack([W/2+(P[:,0]-cx)*S*s,y0-P[:,1]*S*s,P[:,2]],1)[m.T];z,i,b=raster(q,W,H);o=np.zeros((H,W,3))+(A(bg)/255)**2.2*(1.25-.6*np.linspace(0,1,H))[:,None,None];M=i>=0;t=i[M];u=np.stack([b[M][:,0],b[M][:,1],1-b[M].sum(1)],1);n=(N[m.T[t]]*u[:,:,None]).sum(1);n/=np.linalg.norm(n,axis=1)[:,None]+1e-9;ao=(m.O[m.T[t]]*u).sum(1)
    pc=A([c for c,_ in m.pal]);pm=np.array([k for _,k in m.pal]);ci=m.C[m.T[t][:,0]];c=(pc[ci]/255)**2.2;mt=pm[ci];L=nrm(key);nl=n@L;lit=ss(-.10,.22,nl)*(.75+.25*np.clip(nl,0,1));rim=ss(.55,.95,1-np.abs(n[:,2]))*np.clip(n@nrm((-.75,.35,-.55)),0,1);up=n[:,1]*.5+.5
    col=c*(lit*ao**.5)[:,None]*A(warm)*1.75+c*(ao*(.30+.35*up))[:,None]*A(.62,.80,1.25);col+=rim[:,None]*A(.16,.42,.62)*.55*ao[:,None];H_=nrm(A(L)+A(0,0,1));sp=np.clip(n@H_,0,1);g=np.select([mt==1,mt==2,mt==3,mt==4,mt==6,mt==8],[.10,.16,.05,.10,.7,.5],0);e=np.select([mt==6,mt==8],[40,90],18);col+=(sp**e*g*lit)[:,None];li=mt==7;col[li]=c[li]*1.7
    o[M]=col;o=np.clip(o,0,None);o=o/(1+o*.25);o=np.clip(o,0,1)**(1/2.2);o=o.reshape(h,s,w,s,3).mean((1,3))
    from PIL import Image;return Image.fromarray((o*255).astype(np.uint8))
