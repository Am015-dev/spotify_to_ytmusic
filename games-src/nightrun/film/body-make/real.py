"""What a camera two metres away sees on a man: folds that begin and end, seams, hems, straps that press into the cloth, buckles, laces, and the marks for wear and dirt.
On top of sculpt.py. A mark is a number 0..1 at every point: edge = a convex edge where paint and cloth wear off, gap = a hollow, seam or fold where dirt and dark lie."""
from sculpt import *
CLOTH,LEATHER,HARD,SKIN,HAIR,RUBBER,METAL,LIGHT,EYE=range(9);X=A(1,0,0);Y=A(0,1,0)
def lump(p,f,seed,n=7):   # quiet unevenness, about -1..1; f = waves in a metre
    r=np.random.RandomState(seed);d=0
    for _ in range(n):k=nrm(r.randn(3))*f*(.6+.8*r.rand());d=d+np.sin(p@k*2*np.pi+r.rand()*6.28)
    return d/n**.5*.7
class Folds:
    """creases of a cloth: each has two thin ends, a deep line and a soft roll beside it"""
    def __init__(s):s.c=[]
    def add(s,P,r,h,off,e=.7):P=A([A(q) for q in P]);s.c.append((P,r,h,nrm(off),e,P.min(0)-3.2*r,P.max(0)+3.2*r))
    def __call__(s,p):
        d=np.zeros(len(p))
        for P,r,h,o,e,lo,hi in s.c:
            I=np.where(((p>lo)&(p<hi)).all(1))[0]
            if not len(I):continue
            q=p[I];D=P[1:]-P[:-1];L=np.linalg.norm(D,axis=1);C=np.r_[0,np.cumsum(L)];b=np.full(len(I),9.);S=np.zeros(len(I));U_=np.zeros(len(I))
            for i in range(len(D)):
                t=np.clip((q-P[i])@D[i]/(L[i]**2+1e-12),0,1);v=q-P[i]-t[:,None]*D[i];l=np.linalg.norm(v,axis=1);m=l<b;b[m]=l[m];S[m]=(C[i]+t[m]*L[i])/C[-1];U_[m]=(v@o)[m]
            w=np.sin(np.pi*np.clip(S,0,1))**e;d[I]+=h*w*(.95*np.exp(-(b/r)**2)-.95*np.exp(-((U_-1.7*r)**2+np.maximum(b*b-U_*U_,0))/(1.5*r)**2))
        return d
def round_tube(C,o,a,Xd,R,rows,seed,sg=1):
    """rows: (where along, spread, how many, middle angle, spread of it, length in degrees, slope m per rad, width r, depth h). angle 0 = Xd, 90 = the outer side"""
    r=np.random.RandomState(seed);a=nrm(a);Xd=nrm(A(Xd)-a*(A(Xd)@a));Z=np.cross(a,Xd);Z=Z if Z[2]*sg>0 else -Z
    for t,dt,n,g,dg,le,sl,w,h in rows:
        for i in range(n):
            tt=t+dt*((i+.5)/n*2-1)+dt/n*.5*r.randn();c=np.radians(g+dg*(r.rand()*2-1));L=np.radians(le*(.65+.7*r.rand()));k=sl*(1 if i%2 else -1)*(.5+r.rand());u=np.linspace(-.5,.5,7);wb=r.randn()*.006;P=[]
            for x in u:f=c+x*L;tx=tt+k*x*L+wb*np.cos(x*7);P.append(A(o)+a*tx+(Xd*np.cos(f)+Z*np.sin(f))*R(tx))
            C.add(P,w*(.8+.4*r.rand()),h*(.7+.6*r.rand()),a*(1 if r.rand()<.8 else -1))
def on_skin(F,P,out=0.):   # points pulled on to a field
    P=A([A(q) for q in P]);e=.002;G=lambda v:np.stack([(F(v+np.eye(3)[i]*e)-F(v-np.eye(3)[i]*e))/(2*e) for i in range(3)],1)
    for _ in range(7):g=G(P);P=P-((F(P)-out)/np.maximum((g*g).sum(1),.25))[:,None]*g
    return P
def over(m,F,name,mask,out,lo,hi,h,n,w,c,stuff,under=.004,paint=None):
    """a second layer on a body: strap, flap, hem, patch. mask(p) below 0 = there"""
    def f(p):
        k=mask(p);d=np.full(len(p),.05);I=np.where(k<.05)[0]
        if len(I):q=F(p[I]);d[I]=np.maximum(np.maximum(q-out,-q-under),k[I])
        return d
    m.add(name,f,lo,hi,h,n,w,c,stuff,paint);return f
def ribbon(P,r):P=[A(q) for q in P];return lambda p:path(p,P,[r]*len(P))
def seam(m,F,P,c,w,r=.0024,stuff=CLOTH,step=.022,closed=False):m.line(F,P,r,w,c,stuff,step,.55,closed)
def stitch(m,F,P,c,w,gap=.011,le=.0055,r=.0011,stuff=CLOTH):   # single threads one can count
    P=[A(q) for q in P];pos=[];L=0
    for a,b in zip(P[:-1],P[1:]):
        l=np.linalg.norm(b-a);t=0
        while t+le<l:pos.append((a+(b-a)*t/l,a+(b-a)*(t+le)/l));t+=gap
    for a,b in pos:m.line(F,[a,b],r,w,c,stuff,1.,.9)
def buckle(m,o,ax,ay,w,h,c,bone,t=.004,stuff=METAL):   # a frame with a bar
    ax,ay=nrm(ax),nrm(ay);R=np.stack([ax,ay,np.cross(ax,ay)],1);e=max(w,h)+.02
    def f(p):d=cut(box(p,o,(w,h,t),R,.0025),box(p,o,(w-.0055,h-.0050,.05),R,.002));return np.minimum(d,box(p,A(o)+ay*h*.05,(w,.0022,t*.8),R,.0015))
    m.add('buckle',f,A(o)-e,A(o)+e,.0032,150,bone,c,stuff)
def marks(m):
    """edge and gap at every point, out of the shapes themselves"""
    n=len(m.V);ed=np.zeros(n);gp=np.zeros(n);at=0;i=0
    parts=m.parts
    for v0,v1,f,st in parts:
        if f is None:continue
        V,N=m.V0[v0:v1],m.N0[v0:v1];hard=st in(HARD,METAL,RUBBER,LEATHER) and v1-v0<2500   # the bend is felt along the skin: a probe into the depth would come out behind a thin strap
        t=np.cross(N,np.where(np.abs(N[:,1:2])<.8,A(0,1,0),A(1,0,0)));t/=np.linalg.norm(t,axis=1)[:,None]+1e-9;u=np.cross(N,t)
        for h,g in(((.003,.9),(.007,.5)) if hard else ((.007,.7),(.014,.6))):
            b=sum(np.clip(f(V+d*h)/h,-1,1) for d in(t,-t,u,-u))/4-f(V)/h;ed[v0:v1]+=g*np.clip(b*3.-.15,0,1);gp[v0:v1]+=g*np.clip(-b*3.-.10,0,1)
    for v0,v1,e_ in getattr(m,'given',[]):ed[v0:v1]=e_
    for v0,v1,f,st in parts:
        if st==HAIR:ed[v0:v1]=0;gp[v0:v1]=np.maximum(gp[v0:v1],.62)   # loose hair scatters the light, it does not mirror it
    m.edge=np.clip(ed,0,1);m.gap=np.clip(np.maximum(gp,(1-m.O0)*1.05),0,1);return m
def tufts(seed,n,L0,L1,dirf,w=1.25,skip=None,jit=.8):
    """hair as locks that lie the same way, each a little different. dirf(d) -> which way a lock at d on the skull goes"""
    rs=np.random.RandomState(seed);sp=[];g=np.pi*(3-5**.5)
    for i in range(n):
        u=1-(i+.4)/n*1.45;rr=np.sqrt(max(0,1-u*u));t=i*g+rs.rand()*.5;d=A(np.cos(t)*rr,u,np.sin(t)*rr)
        if skip and skip(d):continue
        b=A(-1.0,3.9,0)+d*A(8.3,7.7,7.0);v=nrm(A(dirf(d))+(rs.rand(3)-.5)*jit);L=L0+(L1-L0)*rs.rand()*(.5+.5*max(u,0));e=b+v*L;sp.append((b-d*.6,(b+e)/2+d*.55,e,w*(.75+.5*rs.rand())))
    return sp
SCALP=lambda p:np.maximum(egg(p,(-1.3,3.5,0),(9.8,8.7,7.8)),np.maximum(6.4-p[:,1],-9.)*ss(-3.,-1.,p[:,0])+(1-ss(-3.,-1.,p[:,0]))*(-4.2-p[:,1]))   # down to the nape
def slackhood(m,c,n,k=1.,seed=60,stuff=CLOTH):   # the hood lies on his back: a thick roll round the neck, a flat bag that sags to one side
    def f(p):
        q=p-A(-.03,1.475,0);t=np.arctan2(p[:,2],-(p[:,0]+.01));r=np.hypot(q[:,0]*.95,q[:,2]);y=q[:,1]-.02*np.cos(t);d=np.hypot(r-.092*k,(y-.012)*.72)-(.027+.013*ss(1.6,.0,np.abs(t)));d=U(d,egg(p,(-.120,1.405,.006),(.046,.088,.106*k),rot(-12)),.045);d=cut(d,egg(p,(-.035,1.545,0),(.062,.058,.066)),.014);s=lump(p,11,seed)*.0026
        return d+s+tuck(p,[(-.150,1.480,-.10),(-.168,1.452,-.02),(-.155,1.462,.09)],(0,-.018,0),.010,.0085)+tuck(p,[(-.13,1.44,.115),(-.165,1.405,.05),(-.168,1.385,-.03)],(0,-.018,0),.010,.0070)+tuck(p,[(-.12,1.41,-.112),(-.160,1.365,-.06),(-.158,1.345,.01)],(0,-.016,0),.009,.0065)+tuck(p,[(.03,1.49,.09),(-.04,1.47,.12),(-.10,1.44,.10)],(0,-.014,0),.007,.007)+tuck(p,[(.02,1.50,-.09),(-.05,1.485,-.12),(-.11,1.46,-.095)],(0,-.014,0),.007,.007)
    m.add('hoodback',f,(-.22,1.29,-.18),(.13,1.58,.18),.0078,n,one(CH),c,stuff);return f
def lids(m,F,n=1):   # a fold over each eye and the shadow line under it
    for s in(1,-1):pass;m.line(F,[hc(8.0,1.55,1.6*s),hc(8.1,1.75,3.*s),hc(6.9,1.35,4.7*s)],.0011,one(HD),(120,78,66),SKIN,.008,.6)
# ---------- a true little picture: a camera in metres, one hard warm lamp with shadow, cold sky, cloth with weave and wet. NOT the game's picture: only to judge the shape
def nz3(p,f,seed):
    q=p*f+seed*17.3;i=np.floor(q).astype(np.int64);u=q-i;u=u*u*(3-2*u);o=0
    for c in range(8):
        k=[(c>>j)&1 for j in range(3)];H=(i[:,0]+k[0])*374761393+(i[:,1]+k[1])*668265263+(i[:,2]+k[2])*2147483647;H=(H^(H>>13))*1274126177;v=((H^(H>>16))&0xffff)/65535.;o=o+v*np.prod([u[:,j] if k[j] else 1-u[:,j] for j in range(3)],0)
    return o
ROUGH={0:.70,1:.46,2:.40,3:.50,4:.42,5:.75,6:.25,7:.5,8:.10}
def photo(m,yaw,k='stand',dist=2.,at=(0,.93,0),fov=52,w=480,h=760,pitch=6,key=(.55,.62,.35),clay=False,real=True,s=2,warm=(1.,.62,.30),cold=(.30,.44,.85),power=1.):
    from lib import raster
    P,N=pose_of(m,stance(m,k));P=P-A(0,P[:,1].min(),0);R=rot(0,0,pitch)@rot(0,-yaw,0);ce=A(at);P=(P-ce)@R.T;N=N@R.T;W,H=w*s,h*s;fo=H/2/np.tan(np.radians(fov/2));z=dist-P[:,2];S=np.stack([W/2+P[:,0]/z*fo,H/2-P[:,1]/z*fo,1/z],1)
    zb,i,b=raster(S[m.T],W,H);M=i>=0;t=i[M];u=np.stack([b[M][:,0],b[M][:,1],1-b[M].sum(1)],1);zz=z[m.T[t]];u=u/zz;u/=u.sum(1)[:,None];g=lambda a:(a[m.T[t]]*(u[:,:,None] if a.ndim==2 else u)).sum(1)
    n=g(N);n/=np.linalg.norm(n,axis=1)[:,None]+1e-9;pp=g(P);Q=g(m.V);V=nrm3(A(0,0,dist)-pp);L=nrm(key);ci=m.C[m.T[t][:,0]];pc=(A([c for c,_ in m.pal])/255)**2.2;mt=np.array([q for _,q in m.pal])[ci];c=g(pc[m.C])*g(m.paint)[:,None]
    E,G=(g(m.edge),g(m.gap)) if hasattr(m,'edge') else (np.zeros(len(t)),np.clip(1-g(m.O),0,1))
    if clay:c=np.full_like(c,.26);mt=np.zeros_like(mt)
    ro=np.vectorize(ROUGH.get)(mt).astype(float)
    if real and not clay:
        l1=nz3(Q,9,1)*.6+nz3(Q,23,2)*.4;l2=nz3(Q,90,3);cl=(mt==0);c=c*(.72+.42*l1+.22*(l2-.5))[:,None];ro=ro+(l1-.5)*.24
        e=.0006;fr=np.where(cl,420,np.where(mt==3,300,220));am=np.where(cl,.00042,np.where(mt==3,.00016,.00020));hh=lambda q:nz3(q*fr[:,None],1,5)*am+nz3(q,70,6)*.0007*np.isin(mt,(0,1));h0=hh(Q);gr=np.stack([(hh(Q+np.eye(3)[j]*e)-h0)/e for j in range(3)],1)*.55
        n=n-(gr-n*(gr*n).sum(1)[:,None]);n/=np.linalg.norm(n,axis=1)[:,None]
        wr=np.clip(E*1.5-.35+.7*(l2-.5),0,1);bare=np.isin(mt,(2,6));c=c+(np.where(bare[:,None],A(.33,.32,.30),c*2.1+.012)-c)*(wr*np.where(bare,.8,.55))[:,None];dr=np.clip(G*1.1-.1+.5*(l1-.5),0,1);c=c*(1-.62*dr)[:,None]+A(.030,.022,.015)*(dr*.35)[:,None];ro=np.clip(ro-.10*wr+.16*dr,.08,1)
    # shadow: the same body seen from the lamp
    LX=nrm(np.cross(Y,L));LY=np.cross(L,LX);B=np.stack([LX,LY,L],1);q=P@B;sz=1100;k_=sz/2.3;SM,_,_=raster(np.stack([sz/2+q[:,0]*k_,sz/2-q[:,1]*k_,q[:,2]],1)[m.T],sz,sz);pl=(pp+n*.004)@B;sh=0
    for dx,dy in((0,0),(1,0),(-1,0),(0,1),(0,-1),(1,1),(-1,-1)):xi=np.clip(sz/2+pl[:,0]*k_+dx*1.3,0,sz-1).astype(int);yi=np.clip(sz/2-pl[:,1]*k_+dy*1.3,0,sz-1).astype(int);sh=sh+(SM[yi,xi]<pl[:,2]+.006)
    sh=sh/7.;nl=np.clip(n@L,0,1)*sh;nv=np.clip((n*V).sum(1),1e-3,1);ao=np.clip(1-G,.12,1);up=n@rot(0,0,pitch)[:,1]*.5+.5
    def spec(L,ro):
        Hh=nrm3(V+L);nh=np.clip((n*Hh).sum(1),0,1);a=ro**2;D=a*a/(np.pi*(nh*nh*(a*a-1)+1)**2);F=.045+.955*(1-np.clip((V*Hh).sum(1),0,1))**5;F=np.where(mt==6,.55,F);kk=(ro+1)**2/8;return D*F/(4*(nv*(1-kk)+kk)*(np.clip(n@L,0,1)*(1-kk)+kk)+1e-3)
    K=A(warm)*7.5*power;Rl=nrm((-.65,.35,-.68));col=c*nl[:,None]*K/np.pi+np.minimum(spec(L,ro),12)[:,None]*nl[:,None]*K+c*(ao*(.25+.75*up))[:,None]*A(cold)*.85;rl=np.clip(n@Rl,0,1)*ao;col+=(c/np.pi+np.minimum(spec(Rl,ro),6)[:,None])*rl[:,None]*A(cold)*3.;li=mt==7;col[li]=c[li]*2.2+.02
    o=np.zeros((H,W,3))+A(.018,.022,.034)*(1.3-.5*np.linspace(0,1,H))[:,None,None];o[M]=col;o=np.clip(o*1.25,0,None);o=(o*(2.51*o+.03))/(o*(2.43*o+.59)+.14);o=np.clip(o,0,1)**(1/2.2);o=o.reshape(h,s,w,s,3).mean((1,3))
    from PIL import Image;return Image.fromarray((o*255).astype(np.uint8))
def nrm3(v):return v/(np.linalg.norm(v,axis=1)[:,None]+1e-12)
# ---------- clothes made of the above; every man can wear them
def snap(C,F):   # all creases laid on to the smooth body at once
    n=[len(c[0]) for c in C.c]
    if not n:return C
    P=on_skin(F,np.concatenate([c[0] for c in C.c]));k=0
    for i,c in enumerate(C.c):q=P[k:k+n[i]];k+=n[i];C.c[i]=(q,c[1],c[2],c[3],c[4],q.min(0)-3.2*c[1],q.max(0)+3.2*c[1])
    return C
def press(p,pts,r=.024,h=.007):   # a strap sinks in, the cloth swells beside it
    d=path(p,[A(q) for q in pts],[0]*len(pts));return h*np.exp(-(d/r)**4)-h*.75*np.exp(-((d-1.9*r)/(.62*r))**2)
def ring_folds(C,ell,rows,seed):
    """creases on a trunk. ell(y) -> x of the middle, front, back, half width. rows: (y, dy, how many, middle angle, spread, length in degrees, slope, r, h); angle 0 = front, 90 = his right, 180 = back"""
    r=np.random.RandomState(seed)
    for y,dy,n,g,dg,le,sl,w,h in rows:
        for i in range(n):
            yy=y+dy*((i+.5)/n*2-1)+dy/n*.6*r.randn();c=np.radians(g+dg*(r.rand()*2-1));L=np.radians(le*(.6+.8*r.rand()));k=sl*(.6+.8*r.rand());P=[]
            for x in np.linspace(-.5,.5,7):f=c+x*L;q=yy+k*x*L+.006*np.sin(x*6+i);x0,a,b,z=ell(q);P.append((x0+(a if np.cos(f)>0 else b)*np.cos(f),q,z*np.sin(f)))
            C.add(P,w*(.8+.4*r.rand()),h*(.7+.6*r.rand()),Y*(1 if r.rand()<.7 else -1))
def gather(C,ell,y0,y1,n,r_,h,seed,skip=None):   # the short upright creases where an elastic hem pulls the cloth together
    r=np.random.RandomState(seed)
    for i in range(n):
        f=(i+.5*r.rand())/n*2*np.pi;a=.10*r.randn();y2=y0+(y1-y0)*(.5+.6*r.rand());P=[]
        for t in np.linspace(0,1,5):y=y0+(y2-y0)*t;x0,u,b,z=ell(y);g=f+a*t;P.append((x0+(u if np.cos(g)>0 else b)*np.cos(g),y,z*np.sin(g)))
        C.add(P,r_*(.7+.6*r.rand()),h*(.6+.7*r.rand()),(-np.sin(f),0,np.cos(f)),.45)
def ell_of(rows):T=A(rows);return lambda y:tuple(float(pch(T[:,0],T[:,i],A([float(np.clip(y,T[0,0],T[-1,0]))]))[0]) for i in(1,2,3,4))
def jacket(m,c,trunk,sleeve,n,seed=1,stuff=CLOTH,strap=None,k=.045,cutaway=None,heavy=1.,h=.0085,name='coat',extra=None):
    a,Zl=m.a,m.Z;ell=ell_of(trunk);R=lambda t:.07;hem=trunk[0][0]
    fT=lambda p:U(loft(p,trunk,2.35),cone(side(p),(-.012,1.470,.045),m.S+A(-.004,.002,-.012),.050,.052),.05)
    fA=lambda p:U(tube(side(p),m.S,a,X,sleeve,2.05),ball(side(p),m.S+A(-.002,-.006,-.004),sleeve[0][1]*.985),.02)
    F0=lambda p:U(fT(p),fA(p),k);C=Folds();H=heavy
    for s in(1,-1):   # each arm its own creases: nothing is mirrored
        M=A(1,1,s);ar=a*M;o=m.S*M;e=m.ua;w=m.ua+m.fa
        round_tube(C,o,ar,X,R,[(.085,.050,5,-70,60,120,.030,.0100,.0080*H),(.17,.045,4,20,110,110,.035,.0100,.0062*H),(e-.005,.050,7,0,35,140,.022,.0088,.0105*H),(e-.01,.045,4,180,50,90,.028,.0095,.0060*H),(e+.085,.035,4,60,150,120,.030,.0090,.0070*H),(w-.075,.045,6,40,180,150,.016,.0088,.0088*H),(w-.052,.020,4,200,150,140,.010,.0080,.0080*H)],seed*10+s,s)
        S=m.S*M;Zs=Zl*M   # pulled from the armpit across breast and back
        for i,(x,y,z,x1,y1,z1) in enumerate(((.075,1.335,.165,.125,1.21,.085),(.080,1.300,.168,.130,1.13,.055),(.060,1.270,.172,.115,1.08,.120),(-.085,1.340,.160,-.120,1.24,.060),(-.080,1.300,.166,-.120,1.15,.075),(-.055,1.265,.170,-.105,1.08,.125))):C.add([A(x,y,z*s),A((x+x1)/2,(y+y1)/2+.012,(z+z1)/2*s),A(x1,y1,z1*s)],.0115,.0068*H,(0,1,.4*s),.6)
    ring_folds(C,ell,[(hem+.075,.035,7,0,180,75,.05,.0105,.0088*H),(hem+.070,.035,5,180,60,80,.05,.0105,.0088*H),(1.09,.04,5,90,40,70,-.07,.011,.0075*H),(1.09,.04,5,-90,40,70,.07,.011,.0075*H),(1.20,.05,3,20,60,50,.10,.012,.0052*H),(1.17,.09,5,165,35,50,.16,.013,.0085*H),(1.19,.09,5,200,35,50,-.17,.013,.0080*H),(1.33,.03,3,180,30,60,.03,.013,.0060*H)],seed+3)
    gather(C,ell,hem+.012,hem+.065,34,.0062,.0066*H,seed+5);snap(C,F0)
    def F(p):
        d=F0(p);I=np.where(np.abs(d)<.05)[0];q=p[I];e=C(q)+lump(q,9,seed)*.0022+lump(q,22,seed+1)*.0012
        if strap is not None:
            for s in(1,-1):e=e+press(q,[A(v)*A(1,1,s) for v in strap])
        if extra:e=e+extra(q)
        d[I]+=e*ss(hem+.002,hem+.02,q[:,1]);return cutaway(p,d) if cutaway else d
    m.wC=m.coatw(fT,fA);m.fT,m.fA,m.fC,m.fS,m.ell=fT,fA,F,F0,ell;m.add(name,F,(-.20,hem-.02,-.64),(.21,1.56,.64),h,n,m.wC,c,stuff);return F
def breeches(m,c,n,seed=2,wide=1.,baggy=.006,heavy=1.,h=.0085,boot=.335,extra=None,name='pants'):
    a1=nrm(m.K-m.J);a2=nrm(m.N-m.K);L=np.linalg.norm(m.K-m.J);g=baggy
    th=[(-.03,.082,.100,.060),(.05,.090,.104,.074),(.14,.088,.095,.081),(.26,.077,.081,.074),(.36,.069,.071,.066),(L,.067,.068,.064),(L+.03,.055,.056,.055)]
    sh=[(-.03,.055,.055,.055),(0,.066,.067,.064),(.05,.063,.070,.064),(.10,.064,.076+g,.066+g*.5),(.14,.070+g,.084+g,.071+g),(.175,.071+g,.085+g,.072+g),(.195,.064+g*.5,.076+g*.5,.065+g*.5),(.215,.052,.062,.052)]
    sc=lambda T:[(t,f*wide,b*wide,z*wide) for t,f,b,z in T];hip=[(.80,0,.05,.05,.07),(.85,0,.099,.108,.139),(.90,-.002,.100,.114,.144),(.95,0,.088,.094,.130),(1.02,0,.088,.088,.130)]
    def F0(p):q=side(p);d=U(tube(q,m.J,a1,X,sc(th)),tube(q,m.K,a2,X,sc(sh)),.045);d=U(d,U(loft(p,hip,2.3),egg(q,(-.052,.885,.070),(.064,.080,.078)),.06),.05);return d
    C=Folds();H=heavy;R=lambda t:.07
    for s in(1,-1):
        M=A(1,1,s);J,K=m.J*M,m.K*M;b1,b2=a1*M,a2*M
        round_tube(C,J,b1,X,R,[(.075,.035,3,10,50,75,.085,.0110,.0085*H),(.090,.050,4,185,45,85,.080,.0115,.0100*H),(.20,.07,4,60,170,65,.110,.0120,.0066*H),(.31,.050,4,180,70,75,.075,.0105,.0080*H),(L-.045,.030,3,0,60,80,.060,.0100,.0080*H)],seed*10+s,s)
        round_tube(C,K,b2,X,R,[(-.005,.035,4,180,45,95,.050,.0090,.0105*H),(.050,.030,2,0,70,80,.070,.0100,.0080*H),(.110,.045,6,90,180,85,.065,.0105,.0110*H),(.160,.024,5,200,180,95,.035,.0090,.0100*H)],seed*10+4+s,s)
        rr=np.random.RandomState(seed*10+7+s)   # long pulls down the leg
        for o_,b_,t0,t1,g in((J,b1,.10,.32,150),(J,b1,.14,.38,215),(J,b1,.08,.30,70),(J,b1,.16,.36,-35),(K,b2,.03,.15,120),(K,b2,.02,.14,235),(K,b2,.05,.16,20)):
            f=np.radians(g+30*rr.randn()*.5);Zb=np.cross(b_,X);Zb=Zb if Zb[2]*s>0 else -Zb;tw=.5*rr.randn();C.add([o_+b_*(t0+(t1-t0)*u)+(X*np.cos(f+tw*u)+Zb*np.sin(f+tw*u))*.07 for u in np.linspace(0,1,6)],.0125,.0080*H,-X*np.sin(f)+Zb*np.cos(f),.8)
        for P in(((.112,.915,.020),(.100,.872,.060),(.060,.835,.115)),((.106,.880,.012),(.092,.830,.052),(.070,.780,.095)),((-.125,.845,.030),(-.115,.806,.080),(-.060,.800,.140)),((-.118,.815,.020),(-.105,.772,.070),(-.050,.765,.130)),((-.060,.900,.130),(-.02,.860,.150),(.05,.850,.140))):C.add([A(q)*M for q in P],.0110,.0090*H,(0,1,0),.55)
        C.add([J+A(.02,-.04,.09*s),J+A(0,-.2,.085*s),K+A(0,.09,.066*s)],.0038,.0036,(1,0,0),.12)   # side seam
    C.add([(-.13,.96,.0),(-.13,.88,.0),(-.09,.80,.0),(-.03,.785,.0)],.0065,.0085,(0,0,1),.3);snap(C,F0)
    def F(p):
        d=F0(p);I=np.where(np.abs(d)<.05)[0];q=p[I];e=C(q)+lump(q,8,seed)*.0026+lump(q,21,seed+1)*.0013
        if extra:e=e+extra(q)
        d[I]+=e*(1-.85*ss(.865,.905,q[:,1]));return d
    m.add(name,F,(-.17,.25,-.27),(.18,1.03,.27),h,n,m.legw,c,CLOTH);m.fP=F;m.fP0=F0;return F
def laced(m,c,sole,n,top=.35,g=1.,lace=(70,74,80),trim=None,seed=3,straps_=0):
    """a real boot: tongue, laces over eyelets, stitched toe cap and heel, a padded collar, a sole with cleats"""
    N=m.N;bw=lambda v:(np.where(v[:,2]>0,OR,OL),np.where(v[:,2]>0,SR,SL),1-ss(.09,.17,v[:,1]));t=trim or tuple(int(min(255,q*1.4+8)) for q in c)
    loc=lambda p:(lambda q:np.stack([(q[:,0]-N[0])/g,q[:,1],(q[:,2]-N[2])/g],1))(side(p));W=lambda x,y,z:A(N[0]+x*g,y,N[2]+z*g)
    def F0(p):
        e=loc(p);y=e[:,1];s=loft(e,[(.05,-.014,.052,.060,.041),(.10,-.012,.046,.053,.040),(.15,-.012,.046,.054,.043),(.21,-.012,.052,.062,.049),(top-.03,-.012,.057,.068,.054),(top,-.012,.060,.071,.057)],2.3)
        f=U(cone(e,(-.050,.052,0),(.070,.050,.002),.045,.044),cone(e,(.070,.046,.002),(.150,.040,.006),.045,.037),.025);return np.maximum(U(s,f,.05),.022-y)*min(g,1)
    C=Folds();r=np.random.RandomState(seed)
    for s in(1,-1):
        for y,x0,w,q in((.098,.052,.046,.0068),(.114,.046,.045,.0062),(.132,.040,.045,.0050),(.105,-.066,.040,.0055),(.128,-.062,.042,.0050),(.155,-.062,.046,.0085),(.176,.040,.046,.0060),(.200,-.064,.048,.0080),(.236,-.068,.050,.0060)):C.add([W(x0-.03*np.sign(x0),y+.010*r.rand(),-w)*A(1,1,s),W(x0,y-.004,0)*A(1,1,s),W(x0-.03*np.sign(x0),y+.012*r.rand(),w)*A(1,1,s)],.0075,q,(0,1,0),.6)
        C.add([W(.096,.030,-.050)*A(1,1,s),W(.100,.075,-.02)*A(1,1,s),W(.102,.084,.004)*A(1,1,s),W(.100,.073,.026)*A(1,1,s),W(.096,.030,.055)*A(1,1,s)],.0045,.0040,(1,0,0),.1)   # toe cap
        C.add([W(-.02,.03,-.047)*A(1,1,s),W(-.035,.10,-.046)*A(1,1,s),W(-.066,.150,0)*A(1,1,s),W(-.035,.10,.046)*A(1,1,s),W(-.02,.03,.047)*A(1,1,s)],.0045,.0040,(1,0,0),.1)   # heel piece
        for z in(-.024,.024):C.add([W(.085,.085,z)*A(1,1,s),W(.040,.128,z)*A(1,1,s),W(.036,.20,z)*A(1,1,s),W(.043,top-.02,z)*A(1,1,s)],.0060,.0055,(0,0,np.sign(z)*s),.2)
    snap(C,F0)
    def F(p):
        d=F0(p);I=np.where(np.abs(d)<.04)[0];q=p[I];d[I]+=C(q)+lump(q,17,seed)*.0011;return d
    m.add('boot',F,(-.15,.0,-.25),(.25,top+.02,.25),.0068,n,bw,c,LEATHER)
    def S(p):
        e=loc(p);x,y,z=e.T;d=U(U(np.hypot(x+.045,z)-.050,np.hypot(x-.143,z-.005)-.048),box(np.stack([x,y*0,z],1),(.05,0,.002),(.095,.1,.052),None,.02),.03);cl=.0045*(np.cos(x*2*np.pi/.0235)>.25)*(y<.020);w=np.maximum(d+cl,np.maximum(y-.034,np.maximum(.001-y,.013*np.exp(-((x-.030)/.022)**4)-y)));return w
    m.add('sole',S,(-.15,-.01,-.25),(.25,.05,.25),.0062,int(n*.40),bw,sole,RUBBER)
    pad=lambda p:np.abs(p[:,1]-top+.014)-.013;over(m,F0,'trim',pad,.0085,(-.11,top-.05,-.22),(.10,top+.01,.22),.0066,260,bw,t,LEATHER)
    for s in(1,-1):   # laces: two crossing cords and a row of eyelets
        q=lambda x,y,z,s=s:W(x,y,z)*A(1,1,s);Yl=[(.075,.093),(.058,.108),(.043,.128),(.036,.152),(.036,.178),(.038,.205),(.041,.232),(.044,.259),(.046,.286)];Yl=[v for v in Yl if v[1]<top-.045]
        for i in range(len(Yl)-1):
            for k in(-1,1):m.line(F0,[q(Yl[i][0],Yl[i][1],-.021*k),q((Yl[i][0]+Yl[i+1][0])/2+.004,(Yl[i][1]+Yl[i+1][1])/2,0),q(Yl[i+1][0],Yl[i+1][1],.021*k)],.0024,bw,lace,CLOTH,.03,1.5)
        x,y=Yl[-1]
        for k in(-1,1):m.line(F0,[q(x,y,0),q(x,y-.012,.020*k),q(x-.002,y-.034,.026*k)],.0022,bw,lace,CLOTH,.02,1.6)
    m.fB=F0;return F
def knee(m,c,n=420,stuff=HARD,rim=None,h=.0058):
    """a hard shell with a rim, a raised middle and two straps behind"""
    K=m.K;w=lambda v:(np.where(v[:,2]>0,SR,SL),)*2+(1.,)
    def sh(q,a,b,t):
        e=q-K-A(.048,-.004,0);o=np.maximum(np.maximum(np.abs(e[:,1])/b,np.abs(e[:,2])/a),(np.abs(e[:,1])/b+np.abs(e[:,2])/a)/1.45)-1;r=np.hypot(e[:,0]+.062,e[:,2]);r=r-.082-t+.20*e[:,1]**2/.05;return np.maximum(np.maximum(r,-r-.016),o*min(a,b))
    f=lambda p:(lambda q:U(sh(q,.048,.070,.0),sh(q,.030,.046,.0065),.004))(side(p));m.add('pad',f,(-.02,.40,-.21),(.14,.60,.21),h,n,w,c,stuff)
    for dy in(.038,-.040):over(m,m.fP0,'kneestrap',lambda p,dy=dy:np.maximum(np.abs(p[:,1]-K[1]-dy)-.0105,p[:,0]-.050),.0065,(-.12,K[1]+dy-.02,-.23),(.09,K[1]+dy+.02,.23),.0068,230,w,(26,27,30),LEATHER)

# ---------- what all of them wear
HEM=lambda v:(CH,HIP,.0)
arm=lambda v:(np.where(v[:,2]>0,FR,FL),)*2+(1.,)
def ribhem(m,c,r,y=.900,h=.021,n=820,stuff=CLOTH,ribs=44):   # r: front, back, side
    H=lambda p:loft(p,[(.80,0,*r),(1.05,0,*r)],2.35);m.add('hem',lambda p:np.maximum(H(p)+.0021*np.cos(np.arctan2(p[:,2]*.72,p[:,0])*ribs),np.abs(p[:,1]-y)-h),(-.22,y-h-.01,-.24),(.22,y+h+.01,.24),.0072,n,HEM,c,stuff);return H
def ribcuff(m,c,t=.512,r=.0425,h=.019,n=560,stuff=CLOTH,ribs=30):
    def f(p):q=side(p);v=q-m.S;s=v@m.a;v=v-s[:,None]*m.a;return np.maximum(np.linalg.norm(v,axis=1)-r+.0013*np.cos(np.arctan2(v@m.Z,v@X)*ribs),np.abs(s-t)-h)
    o=m.S+m.a*t;m.add('cuff',f,(-r-.02,o[1]-.07,-o[2]-.07),(r+.02,o[1]+.07,o[2]+.07),.0062,n,arm,c,stuff);return f
def laid(F,pts,step=.028):   # a path on the cloth, close enough that it never leaves it
    P=[A(q) for q in pts];o=[]
    for a,b in zip(P[:-1],P[1:]):k=max(1,int(np.linalg.norm(b-a)/step));o+=[a+(b-a)*i/k for i in range(k)]
    return list(on_skin(F,o+[P[-1]],.003))
def strap_on(m,F,pts,r,out,c,w,n,stuff=LEATHER,h=.0060,name='strap'):Q=laid(F,pts);over(m,F,name,ribbon(Q,r),out,np.min(Q,0)-r-.015,np.max(Q,0)+r+.015,h,n,w,c,stuff)
def loop_pts(o,a,Xd,r,n=13,a0=0,a1=2*np.pi):a=nrm(a);Xd=nrm(A(Xd)-a*(A(Xd)@a));Z=np.cross(a,Xd);return [A(o)+(Xd*np.cos(t)+Z*np.sin(t))*r for t in np.linspace(a0,a1,n)]
def cargo(m,c,c2,n=360,sides=(1,-1)):   # a bellows pocket on the thigh with a flap and two studs
    for s in sides:
        M=A(1,1,s);o=(m.J+A(.0,-.245,.088))*M;b=TR if s>0 else TL;f0=lambda p,o=o:box(p,o,(.052,.066,.020),None,.012);m.add('cargo',lambda p,f0=f0,s=s:f0(p)+lump(p,17,50+s)*.0028,o-.095,o+.095,.0072,n,one(b),c,CLOTH)
        over(m,f0,'flap',lambda p,o=o:np.maximum(np.abs(p[:,1]-o[1]-.052)-.019,(p[:,2]-o[2])*-s-.012),.0055,o-.095,o+.095,.0060,int(n*.6),one(b),c2,CLOTH)
        for x in(-.030,.030):g=o+A(x,.040,.0265*s);m.add('stud',lambda p,g=g:egg(p,g,(.0062,.0062,.0045)),g-.012,g+.012,.0045,26,one(b),(120,118,110),METAL)
def one(b):return lambda v:(b,b,1.)
def scar(m,F,P,c=(150,84,74),r=.0013,b=HD):m.line(F,P,r,one(b),c,SKIN,.008,1.1)
def hc(x,y,z,hs=1.04):return A(.012,1.655,0)+A(x,y,z)*.01*hs   # centimetres of the head -> metres

# ---------- a head: soft anatomy instead of planes; centimetres round the middle between the ears, x ahead
def skull(o):
    jaw=o.get('jaw',1.);ch=o.get('chin',1.);wi=o.get('wide',1.);no=o.get('nose',1.);age=o.get('age',0.);ga=o.get('gaunt',0.);lp=o.get('lips',1.);sq=o.get('squint',0.);mo=o.get('mouth',0.);bn=o.get('broken',0.);hb=o.get('heavybrow',0.)
    def F(p):
        if bn:p=p+np.stack([0*p[:,0],0*p[:,0],bn*np.exp(-((p[:,1]+.2)/1.3)**2)*(p[:,0]>7.4)],1)
        q=side(p);S=egg
        d=S(p,(-1.2,3.4,0),(9.4,8.4,7.4));d=U(d,loft(p,[(-10.6,3.4,3.6,3.2,2.2*jaw),(-9.2,3.0,4.7,3.8,3.6*jaw),(-7.,2.6,5.0,4.4,4.8*jaw),(-4.5,2.2,5.35,4.8,5.7*wi),(-2.,1.8,5.7,5.,6.25*wi),(1.,1.4,6.3,5.,6.45*wi),(4.,.9,7.3,5.,6.5),(7.,.2,6.4,5.,5.9)],2.05),2.2)
        d=U(d,path(q,[A(-1.0,-3.2,5.5*wi),A(.6,-6.6,5.0*jaw),A(6.2,-9.6,1.6*jaw)],[1.0,1.2,1.3],1.),2.0);d=U(d,S(p,(7.0,-9.4,0),(1.65*ch,1.45,1.9*jaw)),1.6)
        d=U(d,S(q,(5.1,-1.9,4.15*wi),(2.0,1.75,1.7),rot(0,-32,0)),2.0);d=U(d,path(q,[A(5.4,-.9,4.9*wi),A(2.4,-.5,6.0*wi),A(-.6,.1,6.5*wi)],[.75,.75,.5],.8),1.3)                # cheek and its bone
        d=cut(d,S(q,(4.2,-4.9,6.5*wi),(2.8,2.2,1.1+.5*ga)),2.4);d=U(d,S(q,(6.1,-4.6,2.8),(1.5,1.7,1.5)),1.8)                                                       # under it, and round the mouth
        d=U(d,path(q,[A(7.75,2.35,.9),A(7.75,2.95,2.9),A(5.7,2.7,5.2)],[.55+hb,.80+hb,.60+.5*hb],.5),1.3);d=cut(d,S(q,(8.5,.70,3.05),(1.9,1.25,1.9)),1.1)                     # brow, eye hollow
        d=U(d,cone(p,(7.7,2.2,0),(8.95+.7*no,-1.9,0),.52,.80*no),1.05);d=U(d,S(p,(9.1+.75*no,-2.45,0),(1.05*no,.85*no,.95*no)),.5);d=U(d,S(q,(8.55+.3*no,-2.85,1.15*no),(1.05,.72,.62)),.40);d=cut(d,S(q,(9.0+.35*no,-3.55,.62),(.62,.42,.34)),.22)   # nose, wings, nostrils
        d=d+.16*np.exp(-(p[:,2]/.32)**2-((p[:,1]+4.35)/.6)**2)*(p[:,0]>6)                                                                                          # groove over the lip
        d=U(d,S(q,(7.75,-5.35,.62),(.95,.48*lp,1.35),rot(0,-16,7)),.45);d=U(d,S(p,(7.6,-6.45,0),(1.0,.58*lp,1.65)),.5);d=d+.40*np.exp(-((p[:,1]+5.86+mo*(np.abs(p[:,2])/2.2)**2-.10*np.exp(-(p[:,2]/.55)**2)+.035*p[:,2]**2)/.26)**2-(p[:,2]/2.45)**6)*(p[:,0]>5.);d=cut(d,S(p,(9.0,-7.75,0),(1.2,.5,1.7)),.7)
        d=d+(.10+.22*age)*np.exp(-(path(q,[A(8.0,-3.0,1.9),A(7.4,-4.7,2.75),A(6.6,-6.2,3.0)],[0,0,0])/.30)**2)+(.06+.18*age)*np.exp(-(path(q,[A(7.4,-.95,1.7),A(7.3,-1.5,2.9),A(6.4,-1.3,4.2)],[0,0,0])/.28)**2)+.20*age*np.exp(-(path(q,[A(8.6,2.0,.45),A(8.6,3.5,.55)],[0,0])/.22)**2)
        E=q-A(6.05,.42,3.12);R=np.linalg.norm(E,axis=1);up=.33-sq-.075*(E[:,2]+.1)**2-.02*E[:,2]-E[:,1];lo=E[:,1]+.42-.6*sq-.075*E[:,2]**2;L1=np.maximum(np.maximum(R-1.50,1.28-R),np.maximum(up,-E[:,0]-.2));L2=np.maximum(np.maximum(R-1.43,1.28-R),np.maximum(lo,-E[:,0]-.2));d=U(d,L1,.22);d=U(d,L2,.30)                                       # two lids that lie round the ball
        d=cut(d,np.maximum(np.maximum(R-1.62,-up),np.maximum(-lo,-E[:,0]+.35)),.06)
        d=d+.14*np.exp(-(path(q,[A(7.7,1.55,1.75),A(7.75,1.85,3.0),A(6.7,1.45,4.6)],[0,0,0])/.22)**2)                                                               # fold over the lid
        e=(q-A(-1.6,-.1,6.9*wi))@rot(-10,-24,0);ea=S(e,(0,0,0),(1.75,3.1,.62));ea=cut(ea,S(e,(.15,.25,.75),(1.15,2.2,.62)),.2);ea=U(ea,path(e,[A(.9,-.9,.35),A(-.5,-1.1,.4),A(-.7,.6,.4),A(.3,1.3,.35)],[.22,.26,.26,.18],.1),.15);d=U(d,ea,.35)                                 # ear with its inner ridge
        d=U(d,path(p,[A(-2.4,-5.,0),A(-3.4,-14.5,0)],[4.9*(.75+.25*jaw),5.7],0),1.8);d=U(d,path(q,[A(-2.4,-3.8,5.1),A(1.4,-13.,1.5)],[.75,.95]),1.8);d=U(d,S(p,(2.2,-10.6,0),(1.0,1.2,.9)),1.2);return d
    return F
def visage(m,o,skin,n,hs=.96,brow=(40,30,26),iris=(40,46,50),stub=0.,lash=(26,18,16),c=(.012,1.655,0)):
    F0=skull(o);c=A(c);H=head_at(hs,c);F=H(F0);L=lambda v:(v-c)/(.01*hs);g=lambda q,a,r:np.exp(-(((q-A(a))/A(r))**2).sum(1))
    def paint(v,n_):
        q=side(L(v));k=1-.22*g(q,(7,.4,3.1),(3,1.5,2.0))-.30*g(q,(8,-5.9,0),(3,.8,2.0))-stub*(.75+.5*(lump(L(v),1.1,5)*.5))*ss(-3.4,-5.6,q[:,1])*ss(-1.5,2,q[:,0])*ss(-12.5,-9.8,q[:,1])*(1-.6*g(q,(8,-5.9,0),(3,1.,2.2)));return np.clip(k+.05*lump(L(v),.35,6),.2,1.2)
    m.add('head',F,c+A(-.12,-.20,-.10)*hs,c+A(.13,.135,.10)*hs,.0036,n,lambda v:(HD,CH,ss(1.475,1.535,v[:,1])),skin,SKIN,paint)
    q=side(L(m.V[-1]));r_=np.random.RandomState(o.get('seed',1));C=m.C[-1];mix=lambda b,k:tuple(int(a+(d-a)*k) for a,d in zip(skin,b));ran=lambda k:r_.rand(len(q))*0+lump(L(m.V[-1]),.55,o.get('seed',1)+3)>k
    C[(g(q,(7.4,-2.2,3.6),(2.6,1.7,2.2))>.42)|(g(q,(9.2,-2.4,0),(1.6,1.6,1.6))>.4)|(g(q,(-1.5,0,7.2),(2.2,3.2,1.2))>.45)]=m.col(mix((176,84,66),.38),SKIN)   # blood under cheeks, nose, ears
    C[g(q,(6.6,.35,3.1),(2.2,1.35,2.1))>.45]=m.col(mix((92,60,66),.42),SKIN)                                                                   # tired eyes
    C[(g(q,(8.2,-5.9,0),(2.,1.05,2.1))>.42)]=m.col(mix((146,70,66),.55),SKIN)                                                                    # lips
    if stub>.05:C[(q[:,1]<-3.6)&(q[:,1]>-11.5)&(q[:,0]>-.5)&(g(q,(8.2,-5.9,0),(2.,1.0,2.1))<.42)&(q[:,1]<-2.6-.35*np.abs(q[:,2]-1.5))]=m.col(mix((58,52,54),min(.62,stub*1.3)),SKIN)
    if o.get('dirt',0):C[ran(.62)&(q[:,1]>-9)]=m.col(mix((70,54,42),o['dirt']),SKIN)
    for s in(-1,1):
        w=lambda x,y,z,s=s:c+A(x,y,z*s)*.01*hs;at=w(6.05,.42,3.12);z0=(3.02-3.12)*s/1.3
        def dome(name,R,r0,ang,rings,col,x0=A(1,.015,z0)):   # a round cap that lies on the eyeball
            d=nrm(x0);u=nrm(np.cross(Y,d));v=np.cross(d,u);k=12;D=[d]+[d*np.cos(ang*(i+1)/rings)+(u*np.cos(t)+v*np.sin(t))*np.sin(ang*(i+1)/rings) for i in range(rings) for t in np.arange(k)*2*np.pi/k];T=[[0,1+t,1+(t+1)%k] for t in range(k)]
            for i in range(rings-1):
                for t in range(k):a,b=1+i*k+t,1+i*k+(t+1)%k;T+=[[a,a+k,b],[b,a+k,b+k]]
            D=A(D);m.put(name,at+D*R*.01*hs,np.array(T),D,one(HD),col,EYE)
        dome('eye',1.30,0,1.05,2,(132,122,114),A(1,0,0));dome('iris',1.325,0,.46,1,iris);dome('pupil',1.345,0,.21,1,(5,5,7));dome('glint',1.365,0,.07,1,(230,230,235),A(1,.24,z0-.16))
        m.line(F,[w(7.35,.74,1.95),w(7.6,.84,2.9),w(7.1,.74,3.9),w(6.5,.50,4.6)],.0013,one(HD),lash,HAIR,.005,1.3)
        up=o.get('browup',0.);r=np.random.RandomState(9);B_=lambda t:(8.5-1.9*t*t,2.45+up*(1-t)+.62*np.sin(t*2.3),1.0+4.1*t)
        for i in range(13):   # brows: hairs that lie along the bow, one over the other
            t=i/12*.86;x,y,z=B_(t);x1,y1,z1=B_(min(1,t+.17));o1=.16*(1-.7*t)*r.randn();m.line(F,[w(x,y-.22*(1-t)+o1,z),w(x1,y1+.12*(1-t)+o1*.5,z1)],.0021*(1-.5*t)*o.get('browt',1.),one(HD),brow,HAIR,.02,.6)
    return F,H,F0
def pistol(m,k,c,n,lamp=None):
    """slide with grooves on a frame, vents, sights, trigger and its guard, a slanting grip with a rough side"""
    a=m.a;Z=np.cross(a,X);R=np.stack([a,X,Z],1);h=m.W+a*.06;at=lambda x,y,z=0:h+(a*x+X*y+Z*z)*k;lo,hi=h+A(-.12,-.30,-.07),h+A(.15,.10,.30)
    def sl(p):
        e=(p-h)@R/k;d=box(p,at(.085,.064),A(.118,.017,.0150)*k,R,.0035);d=U(d,box(p,at(.196,.088),A(.004,.007,.0025)*k,R,.001));d=U(d,box(p,at(-.022,.087),A(.006,.007,.008)*k,R,.001))
        d=cut(d,np.maximum(np.maximum(np.abs((e[:,0]+.005)%.0085-.00425)-.0017,np.abs(e[:,0]+.004)-.022),.0135-np.abs(e[:,2]))*k,.0005);d=cut(d,np.maximum(np.maximum(np.abs(e[:,0]-.085)-.026,np.abs(e[:,1]-.072)-.0065),.0125-e[:,2])*k,.0005);return cut(d,np.maximum(np.hypot(e[:,1]-.064,e[:,2])-.0062,.170-e[:,0])*k,.0005)
    m.add('weapon',sl,lo,hi,.0036,int(n*.45),one(HR),c,METAL)
    def fr(p):
        e=(p-h)@R/k;d=box(p,at(.078,.037),A(.098,.0095,.0125)*k,R,.003);d=U(d,box(p,at(-.013,-.012),A(.021,.053,.0135)*k,R@rot(-14),.007),.007);d=np.minimum(d,np.maximum(np.abs(np.hypot((e[:,0]-.044)/1.25,e[:,1]-.010)-.019)-.0028,np.abs(e[:,2])-.0048)*k);d=np.minimum(d,cone(p,at(.040,.026),at(.046,.004),.0032*k,.0026*k));d=cut(d,np.maximum(np.abs((e[:,0])%.012-.006)-.0022,np.maximum(np.abs(e[:,0]-.140)-.028,e[:,1]-.0305))*k,.0005);return U(d,box(p,at(-.028,-.066),A(.024,.005,.0150)*k,R@rot(-14),.002),.002)
    m.add('weapon',fr,lo,hi,.0040,int(n*.45),one(HR),tuple(int(q*.62) for q in c),HARD)
    if lamp is not None:
        for s in(-1,1):m.add('lamp',lambda p,s=s:box(p,at(.085,.040,.0130*s),A(.045,.0028,.0016)*k,R,.001),lo,hi,.0040,30,one(HR),lamp,LIGHT)

# ---------- armour the way the ships are dressed: on every calm place of a plate something small, by chance but always the same
def dress(m,seed,cols,plates=14,vents=5,bolts=26,gap=.085,only=(HARD,),joints=18):
    """cols: louvre, joint, bolt. Layers in the paint of the plate they lie on, dark joints that run over the surface and turn once, louvres, bolts; hidden or strongly bent places stay empty"""
    r=np.random.RandomState(seed);P=[];VV,BB,CC=(np.concatenate(x) for x in(m.V,m.B,m.C));F_=list(m.F)
    def open_(p):return min([9.]+[float(g(p[None])[0]) for g,lo,hi in F_ if ((p>lo)&(p<hi)).all()])
    for v0,v1,f,st in list(m.parts):
        if f is None or st not in only or v1-v0<90:continue
        V=VV[v0:v1];e=.002;N=np.stack([f(V+np.eye(3)[i]*e)-f(V-np.eye(3)[i]*e) for i in range(3)],1);N/=np.linalg.norm(N,axis=1)[:,None]+1e-9;t=np.cross(N,np.where(np.abs(N[:,1:2])<.9,A(0,1,0),A(1,0,0)));t/=np.linalg.norm(t,axis=1)[:,None]+1e-9;u=np.cross(N,t)
        bend=lambda R:np.max([np.abs(f(V+(t*np.cos(a)+u*np.sin(a))*R)) for a in np.arange(8)*np.pi/4],0);b1,b2=bend(.014),bend(.042);out=V+N*.024;free=np.full(len(V),9.)
        for g,lo,hi in F_:
            I=np.where(((out>lo)&(out<hi)).all(1))[0]
            if len(I):free[I]=np.minimum(free[I],g(out[I]))
        for i in np.where((free>.015)&(b1<.0042))[0]:P.append((r.rand(),V[i],N[i],t[i],u[i],b2[i]<.0135,f,BB[v0+i],st,m.pal[CC[v0+i]][0]))
    P.sort(key=lambda x:x[0]);got=[];n=dict(plate=0,vent=0,bolt=0,joint=0);lim=dict(plate=plates,vent=vents,bolt=bolts)
    def bolt(o,w,rr=.0055):m.add('bolt',lambda p:egg(p,o,(rr,rr,rr)),o-rr*1.6,o+rr*1.6,rr*.75,18,w,cols[2],METAL)
    norm=lambda f,p:nrm([float((f((p+d*.002)[None])-f((p-d*.002)[None]))[0]) for d in np.eye(3)])
    for _,o,N_,t,u,calm,f,B,st,hc_ in P:
        kind='plate' if calm and n['plate']<plates and (n['plate']<=2*n['vent'] or n['vent']>=vents) else 'vent' if calm and n['vent']<vents else 'bolt'
        d=min([np.linalg.norm(o-q) for q,_ in got] or [9]);need=dict(plate=gap*1.35,vent=gap*1.1,bolt=gap*.6)[kind]
        if n[kind]>=lim[kind] or d<need:continue
        got.append((o,kind));n[kind]+=1;w=lambda v,B=B:(int(B[0]),int(B[1]),float(B[2]));R=np.stack([t,u,N_],1)
        if kind=='bolt':bolt(o,w);continue
        a,b=(.044+.016*r.rand(),.030+.012*r.rand()) if kind=='plate' else (.034,.021)
        if r.rand()<.5:a,b=b,a
        if kind=='vent':a,b=.034,.021
        c1,c2=r.rand(2)<.6;mk=lambda p,o=o,R=R,a=a,b=b:(lambda q:np.maximum(np.maximum(np.maximum(np.abs(q[:,0])-a,np.abs(q[:,1])-b),np.maximum((q[:,0]+q[:,1]-a-b+(.026 if c1 else .008))*.7,(-q[:,0]-q[:,1]-a-b+(.026 if c2 else .008))*.7)),np.abs(q[:,2])-.026))((p-o)@R)
        if kind=='plate':
            k=.78+.40*r.rand();over(m,f,'subplate',mk,.0062,o-.075,o+.075,.0056,130,w,tuple(int(min(255,q*k)) for q in hc_),st,.003)
            for x,y in((1,-1),(-1,1)):bolt(on_skin(f,[o+t*(a-.010)*x+u*(b-.010)*y],.0062)[0],w,.0040)
        else:
            sf=lambda p,o=o,R=R,mk=mk,f=f:np.maximum(np.maximum(f(p)-.0062+.0075*(np.abs((((p-o)@R)[:,0]+.1)%.0125-.00625)<.0030),-f(p)-.003),mk(p));m.add('vent',sf,o-.055,o+.055,.0040,190,w,cols[0],METAL)
    used=[]
    for _,o,N_,t,u,calm,f,B,st,hc_ in P[::-1]:   # joints: walk over the surface from here, turn once, stop where another part begins
        if n['joint']>=joints:break
        if min([np.linalg.norm(o-q) for q in used] or [9])<.055:continue
        L=[o];D=t if r.rand()<.5 else u;turn=r.randint(4,8)
        for k in range(12):
            q=on_skin(f,[L[-1]+D*.020])[0];nn=norm(f,q)
            if open_(q+nn*.012)<.007 or np.linalg.norm(q-L[-1])<.010:break
            L.append(q);D=nrm(D-nn*(D@nn))
            if k==turn:D=np.cross(nn,D)*(1 if r.rand()<.5 else -1)
        if len(L)<5:continue
        n['joint']+=1;used+=L;m.line(f,L,.0032,lambda v,B=B:(int(B[0]),int(B[1]),float(B[2])),cols[1],RUBBER,.03,.25)
    return n

# ---------- machine parts turned on a lathe and drawn as tubes: hubs, pistons, hoses. No field needed, sharp steps
def _frame(a):a=nrm(a);u=nrm(np.cross(a,Y if abs(a[1])<.9 else X));return a,u,np.cross(a,u)
def lathe(m,name,o,a,prof,w,c,stuff=METAL,k=14,worn=.42):
    """prof: (along, radius) from one end to the other; every step gets its own sharp ring"""
    a,u,v=_frame(a);o=A(o);V=[];N=[];T=[];E=[];t=np.arange(k)*2*np.pi/k;D=u*np.cos(t)[:,None]+v*np.sin(t)[:,None]
    for (x0,r0),(x1,r1) in zip(prof[:-1],prof[1:]):
        n2=nrm((r0-r1,x1-x0));b=len(V)*0+sum(len(q) for q in V)
        for x,r in((x0,r0),(x1,r1)):V.append(o+a*x+D*r);N.append(D*n2[1]+a*n2[0]);E.append(np.full(k,worn if r>1e-4 else 0))
        for i in range(k):j=(i+1)%k;T+=[[b+i,b+j,b+k+i],[b+j,b+k+j,b+k+i]]
    V,N,T=np.concatenate(V),np.concatenate(N),np.array(T);q=V[T];ar=np.linalg.norm(np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0]),axis=1);T=T[ar>1e-10];q=V[T]
    if (np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0])*N[T[:,0]]).sum()<0:T=T[:,::-1]
    m.put(name,V,T,N,w,c,stuff);m.given=getattr(m,'given',[])+[(m.n-len(V),m.n,np.concatenate(E))]
def hub(m,o,a,r,h,w,c,dark,k=16):   # a joint: housing, a cut ring, a raised middle with a slot
    lathe(m,'hub',o,a,[(-h*.4,r*.96),(h*.55,r),(h*.80,r*.93),(h*.80,r*.78),(h*.35,r*.74),(h*.35,r*.60),(h,r*.56),(h*1.12,r*.48),(h*1.12,r*.24),(h*.7,r*.20),(h*.7,0)],w,c,METAL,k)
    a_,u,v=_frame(a)
    for i in range(6 if r>.05 else 0):t=i*np.pi/3+.3;p=A(o)+a_*h*.80+(u*np.cos(t)+v*np.sin(t))*r*.855;lathe(m,'bolt',p,a_,[(0,r*.075),(h*.12,r*.065),(h*.12,0)],w,dark,METAL,6)
def piston(m,p,q,r,w,c,rod,k=10):
    p,q=A(p),A(q);L=np.linalg.norm(q-p);lathe(m,'piston',p,q-p,[(0,0),(0,r*1.15),(.10*L,r*1.15),(.10*L,r),(.55*L,r),(.55*L,r*1.18),(.62*L,r*1.18),(.62*L,r*.55)],w,c,METAL,k);lathe(m,'piston',p+(q-p)*.60,q-p,[(0,r*.55),(.32*L,r*.55),(.32*L,r*.95),(.40*L,r*.95),(.40*L,0)],w,rod,METAL,k)
def hose(m,pts,r,w,c,stuff=RUBBER,k=6,n=None,rib=0.):
    """a cable through the points, evenly round; rib = corrugated"""
    P=A([A(q) for q in pts]);P=np.r_[[2*P[0]-P[1]],P,[2*P[-1]-P[-2]]];O=[];n=n or max(3,int(np.linalg.norm(np.diff(P[1:-1],axis=0),axis=1).sum()/.030/(len(P)-3))+1)
    for i in range(1,len(P)-2):
        for t in np.arange(n)/n:O.append(.5*(2*P[i]+(P[i+1]-P[i-1])*t+(2*P[i-1]-5*P[i]+4*P[i+1]-P[i+2])*t*t+(3*P[i]-P[i-1]-3*P[i+1]+P[i+2])*t**3))
    O=A(O+[P[-2]]);D=np.gradient(O,axis=0);D/=np.linalg.norm(D,axis=1)[:,None]+1e-9;u=_frame(D[0])[1];V=[];N=[];T=[];th=np.arange(k)*2*np.pi/k
    for i,(p,d) in enumerate(zip(O,D)):
        u=nrm(u-d*(u@d));v=np.cross(d,u);R=u*np.cos(th)[:,None]+v*np.sin(th)[:,None];V.append(p+R*r*(1+rib*(i%2)));N.append(R)
        if i:
            for j in range(k):l=(j+1)%k;b=(i-1)*k;T+=[[b+j,b+l,b+k+j],[b+l,b+k+l,b+k+j]]
    V,N,T=np.concatenate(V),np.concatenate(N),np.array(T);q=V[T]
    if (np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0])*N[T[:,0]]).sum()<0:T=T[:,::-1]
    m.put('hose',V,T,N,w,c,stuff);m.given=getattr(m,'given',[])+[(m.n-len(V),m.n,np.tile([.25*(1+rib*0)],len(V)))]

def strands(m,seed,n,cols,dirf,L,hs,wd=.62,skip=None,c=(.012,1.655,0),seg=3,jit=.55,lift=.9):
    """hair out of many thin flat locks that bend, taper and lie over one another; each takes one of the colours"""
    rs=np.random.RandomState(seed);g=np.pi*(3-5**.5);c=A(c);sk=lambda d:A(-1.2,3.7,0)+d*A(9.5,8.5,7.7)
    for i in range(n):
        u_=1-(i+.4)/n*1.42;rr=np.sqrt(max(0,1-u_*u_));t=i*g+rs.rand()*.7;d=A(np.cos(t)*rr,u_,np.sin(t)*rr)
        if skip and skip(d):continue
        v=nrm(A(dirf(d))+(rs.rand(3)-.5)*jit);l=(L[0]+(L[1]-L[0])*rs.rand())*(1.1-.35*(1-max(u_,0)));P=[sk(d)*1.0]
        v=nrm(v-d*(v@d)*.75+d*.30*lift)
        for k in range(seg):P.append(P[-1]+v*l/seg);v=nrm(v+A(.10,-.20,0)*(k+.6)*.55+(rs.rand(3)-.5)*.18)
        P=A(P);V=[];N=[];T=[];w0=wd*(.65+.7*rs.rand())
        for k in range(seg):
            f=nrm(P[k+1]-P[k]);s_=nrm(np.cross(f,d)+(rs.rand(3)-.5)*.05);up=np.cross(s_,f);up=up if up@d>0 else -up;w=w0*(1-.55*(k/seg)**1.4)
            for q,nn in((s_*w,s_*.8+up*.5),(up*w*.42,up),(-s_*w,-s_*.8+up*.5)):V.append(P[k]+q);N.append(nrm(nn+d*.35))
            if k:
                for j in(0,1):b=(k-1)*3+j;T+=[[b,b+1,b+3],[b+1,b+4,b+3]]
        V.append(P[-1]);N.append(d);b=(seg-1)*3;T+=[[b,b+1,b+3],[b+1,b+2,b+3]];V=c+A(V)*.01*hs;N=A(N);T=np.array(T);e=V[T]
        flip=(np.cross(e[:,1]-e[:,0],e[:,2]-e[:,0])*N[T[:,0]]).sum(1)<0;T[flip]=T[flip][:,::-1];m.put('hair',V,T,N,one(HD),cols[rs.randint(len(cols))],HAIR,lambda v,n_:np.linspace(.50,.86,len(v)))
def under(m,H,col,n=420):m.add('hair',H(lambda p:SCALP(p)-.42+lump(p,.45,77)*.16),(-.14,1.58,-.11),(.10,1.80,.11),.0062,n,one(HD),col,HAIR,lambda v,n_:.55)
