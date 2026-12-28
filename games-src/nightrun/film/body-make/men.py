import sys
from lib import *
X_=A([1.,0,0]);Y_=A([0,1.,0]);Z_=A([0,0,1.])
def curve(tab,xs):
    tab=np.array(tab,float);return [np.interp(xs,tab[:,0],tab[:,i]) for i in range(1,tab.shape[1])]
def build(o):
    R=rig(**o.get('rig',{}));B=Body(R);S,E,W,K,N,J,a=[R[k] for k in('S','E','W','K','A','J','a')];rs=np.random.RandomState(o.get('seed',3));one=lambda b:(lambda p:(b,b,1.))
    # ---- arm: one sleeve, folds at the elbow. table: metres from the shoulder, front, back, outer, inner
    X=X_;Zl=nrm(np.cross(a,X_)*-1);Zl=Zl if Zl[2]>0 else -Zl;U=np.linalg.norm(E-S);tb=np.array(o['arm'],float)
    def rings(tb,at,X,Z,n,fold,e=2.):
        r=[]
        for j,q in enumerate(tb):k=1+fold*(rs.rand()-.5);r.append(ring(at(q[0]),X,Z,q[1]*k,q[2]*k,q[3]*k,n,e,z2=q[4]*k if len(q)>4 else None))
        return r
    def warm(p):
        t=(p-S)@a
        if t<.10:k=ss(-.09,.05,t);return(UR,CH,.35+.65*k) if t<.05 else (UR,UR,1.)
        return(FR,UR,ss(U-.06,U+.06,t))
    B.loft(rings(tb,lambda t:S+a*t,X,Zl,14,.07),warm,'arm','cloth',True)
    h=o['hand'];wm=lambda p:(HR,FR,ss(-.03,.02,(p-W)@a))
    B.loft([ring(W+a*t,X,Zl,f*h,b*h,z*h,10,e) for t,f,b,z,e in((-.035,.034,.034,.036,2),(.0,.036,.036,.038,2.2),(.028,.044,.044,.038,2.6),(.06,.050,.050,.038,3),(.092,.048,.048,.037,3),(.118,.040,.040,.030,2.6),(.128,.026,.026,.018,2))],wm,'hand','skin',True)
    B.loft([ring(W+a*(.025+.062*k)*1+X*(.030+.028*np.sin(k*2.2))*h-Zl*.018*h,X,Zl,r*h,r*h,r*h,7) for k,r in((0,.014),(.35,.018),(.75,.016),(1.,.009))],wm,'thumb','skin',True)
    # ---- leg: trousers from the hip to over the boot
    lt=np.array(o['leg'],float)
    def cl(y):
        if y>K[1]:k=(y-K[1])/(J[1]-K[1]);return K+(J-K)*k
        k=(y-N[1])/(K[1]-N[1]);return N+(K-N)*k
    def wleg(p):
        y=p[1]
        if y>.80:return(TR,HIP,1-.55*ss(.82,.98,y))
        return(SR,TR,ss(K[1]+.075,K[1]-.075,y))
    r=[]
    for q in lt:k=1+.07*(rs.rand()-.5);r.append(ring(cl(q[0]),X_,Z_,q[1]*k,q[2]*k,q[3]*k,14,2.1,z2=(q[4] if len(q)>4 else q[3])*k))
    B.loft(r,wleg,'leg','cloth',True)
    kp=o.get('pad',1)
    if kp:
        c=K+A([o['padx'],-.005,0]);B.loft([ring(c+X_*x,Y_,Z_,.078*k*kp,.082*k*kp,.058*k*kp,10,2.6) for x,k in((-.045,1.06),(.0,1.),(.016,.82),(.024,.45))],one(SR),'pad','hard',True,cap=(0,1))
    # ---- boot: shaft, foot, sole
    bt=o.get('boot',1.);sh=o['shaft'];rb=[ring(A([N[0]+x-.012,y,N[2]]),X_,Z_,f,b,z,14,2.2) for y,x,f,b,z in sh]
    wb=lambda p:(OR,SR,ss(.17,.10,p[1]));B.loft(rb,wb,'shaft','leather',True,cap=(1,1))
    ft=[(-.088,.030,.055,.040),(-.080,.045,.075,.046),(-.03,.052,.100,.052),(.03,.054,.118,.052),(.08,.056,.098,.054),(.13,.060,.078,.058),(.18,.058,.070,.056),(.212,.048,.060,.046),(.226,.026,.044,.026)]
    B.loft([ring(A([N[0]+x*bt,.022+t/2,N[2]]),Y_,Z_,t/2*1.05,t/2,z*bt,12,2.7) for x,_,t,z in ft],one(OR),'foot','leather',True)
    B.loft([ring(A([N[0]+.066*bt,y,N[2]]),X_,Z_,.170*bt*k,.162*bt*k,.063*bt*k,16,3.2) for y,k in((0,.96),(.006,1),(.030,1),(.036,.95))],one(OR),'sole','rubber',True)
    # ---- trunk
    B.loft([ring(A([0,y,0]),X_,Z_,f,b,z,16,2.2) for y,f,b,z in o['pelvis']],one(HIP),'pelvis','cloth')
    wt=lambda p:(CH,HIP,ss(.96,1.12,p[1]));r=[]
    for y,x,f,b,z in o['trunk']:r.append(ring(A([x,y,0]),X_,Z_,f,b,z,22,2.35))
    B.loft(r,wt,'trunk','cloth')
    B.loft([ring(A([x,y,0]),X_,Z_,.056,.060,.058,10) for y,x in((1.42,-.02),(1.50,-.005),(1.58,.005))],lambda p:(HD,CH,ss(1.46,1.54,p[1])),'neck','skin',cap=(0,0))
    if 'collar' in o:   # a stiff collar, open in front: outside up, over the edge, inside down
        c=o['collar'];n=22;r=[]
        for lv,ins in((0,0),(.5,0),(1,0),(1.02,.4),(.9,1),(.3,1)):
            g=[]
            for i in range(n):
                t=(.055+.89*i/(n-1))*2*np.pi;C_,S_=np.cos(t),np.sin(t);fr=ss(.2,1,C_);y0=c['y']-.035*fr;H=c['h']*(1-c.get('dip',.15)*fr);fl=1+c.get('flare',.12)*lv-.12*ins;g.append(A([c.get('x',-.005)+C_*c['r'][0]*fl,y0+H*lv,S_*c['r'][1]*fl]))
            r.append(g)
        B.loft(r,one(CH),'collar','cloth',cap=(0,0),closed=False)
    # ---- head
    hs=o.get('hs',1.);hc=A([.012,1.655,0]);H=lambda q:hc+(A(q)-hc)*hs;wh=one(HD);r=[]
    prof=[(1.530,.020,.045,.040,.040),(1.545,.030,.052,.052,.049),(1.565,.026,.066,.072,.058),(1.590,.022,.072,.088,.064),(1.612,.018,.076,.100,.069),(1.640,.014,.079,.106,.073),(1.665,.012,.083,.108,.075),(1.690,.010,.088,.108,.076),(1.715,.006,.086,.104,.075),(1.740,.0,.078,.094,.069),(1.762,-.004,.060,.074,.054),(1.776,-.006,.034,.044,.030)]
    jw=o.get('jaw',0)
    for y,x,f,b,z in prof:
        k=1-ss(1.53,1.625,y);y=y+jw*k;z=z*(1-.9*jw/.02*.10*k)
        g=ring(H([x,y,0]),X_,Z_,f*hs,b*hs,z*hs,18,2.25);r.append(g)
    P=[p for g in r for p in g]
    B.loft(r,wh,'head','skin')
    nose=[(1.690,.090,.007,.008),(1.668,.100,.012,.010),(1.645,.111,.017,.014),(1.634,.106,.013,.015),(1.627,.094,.006,.009)]
    B.loft([ring(H([x-.016,y,0]),X_,Z_,f*(1.0 if jw else 1.4)*hs,.02*hs,z*(.8 if jw else 1)*hs,8) for y,x,f,z in nose],wh,'nose','skin')
    for z,w,yy in((.031,.021,1.692),):B.loft([ring(H([.082-.010*abs(t),yy+.004*t*(1),z+w*t]),X_,Y_,.012*hs,.010*hs,.007*hs,6) for t in(-1,-.3,.4,1)],wh,'brow','skin',True)
    B.loft([ring(H([-.006,y,.074]),X_,Z_,.018*k*hs,.020*k*hs,.012*hs,7) for y,k in((1.632,.6),(1.65,1),(1.67,1.1),(1.682,.6))],wh,'ear','skin',True)
    for f in o['extra']:f(B,o,H,hs,one)
    return B.done()
def tufts(sp,mat='hair'):   # hair: many pointed locks. sp = list of (from, to, width)
    def f(B,o,H,hs,one):
        for i,(p,q,w) in enumerate(sp):
            p,q=H(p),H(q);d=nrm(q-p);u=nrm(np.cross(d,[.3,.2,1.]));v=np.cross(d,u);m=(p+q)/2+A([0,.006,0]);B.loft([ring(p,u,v,w,w,w*.7,5),ring(m,u,v,w*.75,w*.75,w*.5,5),ring(q,u,v,w*.08,w*.08,w*.08,5)],one(HD),'hair',mat,cap=(0,0))
    return f
def crown(n=54,seed=1,L=.05,fwd=.03,lo=1.68,w=.022,front=0):
    r=np.random.RandomState(seed);o=[];g=np.pi*(3-5**.5)
    for i in range(n):
        u=1-(i+.5)/n*1.02;rr=np.sqrt(max(0,1-u*u));t=i*g;d=A([np.cos(t)*rr,u,np.sin(t)*rr]);p=A([-.004,1.690,0])+d*A([.088,.080,.070])
        if p[1]<lo+(.052 if d[0]>.3 else 0) :continue
        q=p+d*A([L,L*.9,L*.8])*(.7+.6*r.rand())+A([fwd*(1 if d[0]>-.2 else -.4),-.008*(1-u),0]);o.append((p-d*.012,q,w*(.8+.4*r.rand())))
    return o
def hood(B,o,H,hs,one):   # cloth, not a ball: a slack point behind, a seam on top, folds to the neck
    c=H([-.004,1.655,0]);n=20;rr=[];ax=nrm([1,-.02,0]);up=np.cross(Z_,ax)
    for t,k,x in((178,1.0,-.012),(166,1.03,-.006),(148,1.06,0),(124,1.05,0),(98,1.05,0),(76,1.08,0),(60,1.09,.012),(48,1.03,.014),(45,.88,-.002),(56,.70,-.022),(80,.56,-.03)):
        th=np.radians(t);C,S=np.cos(th),np.sin(th);g=[]
        for i in range(n):
            f=i/n*2*np.pi;yy=np.cos(f);zz=np.sin(f);bk=max(0,-C);fr=max(0,C);fold=1+.045*bk*np.sin(f*4+t*.04)+.030*np.sin(f*7+t*.09)*(1-fr)*(yy<.3);top=.020*max(0,yy)**6   # a seam on top, slack folds, the point hangs behind
            g.append(c+ax*(C*(.150+.022*bk)*k+x+.018*fr*max(0,yy)**2)*hs+up*((S*yy*(.124 if yy>0 else .172)*k)*fold+top*S-.045*bk**3)*hs+Z_*S*zz*(.112+.020*max(0,-yy))*k*fold*hs)
        rr.append(g)
    B.loft(rr,one(HD),'hood','cloth',cap=(1,0))
    cw(B,o,1.485,.118,.112)
def cw(B,o,y,rx,rz):   # the slack cloth of a hood round the nape
    B.loft([ring(A([-.022+dx,y+dy,0]),X_,Z_,rx*k*.86,rx*k*1.12,rz*k,20,2.1) for dx,dy,k in((-.012,-.045,1.0),(-.016,-.012,1.13),(-.012,.022,1.10),(-.004,.050,.97),(0,.066,.84))],lambda p:(CH,CH,1.),'cowl','cloth',cap=(0,0))
def boxy(name,bone,parts,mat='cloth',n=14,mirror=False):   # rounded bags: centre, half sizes
    def f(B,o,H,hs,one):
        for c,h,e in parts:
            c=A(c,float);B.loft([ring(c+Y_*h[1]*t,X_,Z_,h[0]*k,h[0]*k,h[2]*k,n,e) for t,k in((-1,.80),(-.90,.96),(-.6,1),(.6,1),(.88,.95),(1,.74))],one(bone),name,mat,mirror)
    return f
def strap(name,bone,pts,w,t,mat='leather',mirror=False,side=None):
    def f(B,o,H,hs,one):
        P=np.array(pts,float);r=[]
        for i in range(len(P)):d=nrm(P[min(i+1,len(P)-1)]-P[max(i-1,0)]);c=A([.0,P[i][1],0]);u=nrm(P[i]-c);u=nrm(u-d*(u@d));r.append(ring(P[i],u,np.cross(d,u),t,t,w,6,3))
        B.loft(r,one(bone),name,mat,mirror)
    return f
def ringband(name,y,h,k,mat='leather',x=0):   # a band round the head
    def f(B,o,H,hs,one):B.loft([ring(H([.010+x,y+dy,0]),X_,Z_,.090*q*hs,.111*q*hs,.079*q*hs,18,2.2) for dy,q in((-h,k*.985),(-h*.8,k),(h*.8,k),(h,k*.985))],one(HD),name,mat,cap=(0,0))
    return f
def cowl(y,rx,rz):return lambda B,o,H,hs,one:cw(B,o,y,rx,rz)
def cap_(B,o,H,hs,one):   # a peaked cap
    B.loft([ring(H([x,y,0]),X_,Z_,f*hs,b*hs,z*hs,20,2.25) for y,x,f,b,z in((1.700,.0,.096,.114,.084),(1.712,.0,.100,.117,.087),(1.745,-.002,.100,.116,.088),(1.775,-.006,.092,.106,.082),(1.797,-.010,.070,.082,.066),(1.806,-.012,.034,.042,.034))],one(HD),'cap','cloth',cap=(0,1))
    n=11;top=[];bot=[]
    for r in(0,.45,.8,1.):
        g=[];b=[]
        for i in range(n):t=(i/(n-1)-.5)*2.1;x=np.cos(t);z=np.sin(t);p=H([.080*x+.012+r*.088*max(.12,x**.8),1.712-.016*r-.020*z*z-.012*r*z*z,z*(.084+.004*r)]);g.append(p+A([0,.006,0]));b.append(p-A([0,.006,0]))
        top.append(g);bot.append(b)
    B.loft([bot[0],*bot[1:],*top[::-1]],one(HD),'brim','cloth',cap=(0,0),closed=False)
def blob(name,bone,c,r,mat='hard',mirror=False,n=10,e=2.2):
    def f(B,o,H,hs,one):
        q=A(c,float);B.loft([ring(q+Y_*r[1]*np.sin(t),X_,Z_,r[0]*np.cos(t)+.002,r[0]*np.cos(t)+.002,r[2]*np.cos(t)+.002,n,e) for t in(-1.35,-.9,-.35,.35,.9,1.35)],one(bone),name,mat,mirror)
    return f
def limbband(name,bone,t0,t1,r,mat='leather',mirror=True):   # a band or guard round the sleeve, metres from the shoulder
    def f(B,o,H,hs,one):
        R=B.R;a=R['a'];Zl=nrm(np.cross(a,X_));B.loft([ring(R['S']+a*t,X_,Zl,r*k,r*k,r*k,12,2.6) for t,k in((t0,.94),(t0+.006,1),(t1-.006,1),(t1,.94))],one(bone),name,mat,mirror,cap=(0,0))
    return f
def kpx(V,T):return V
# ---------- paint: every triangle takes the piece of his drawing it covers
LIMB={'leg','shaft','arm'}
FR_BACK={'trunk','hood','pelvis','collar','cowl'}
def paint(B,V,o):
    v=B.v;t=B.t;own=V.skin(v);cand=[V.px(own),V.px(V.skin(v,True))];Q=cand[0][t];z,idn,_=raster(Q*A([2,2,1]),V.w*2,V.h*2);Np=np.cross(own[t[:,1]]-own[t[:,0]],own[t[:,2]]-own[t[:,0]]);face=[None,None];vis=[]
    al=np.asarray(V.im.getchannel('A')).astype(float)/255;cover=idn>=0;m2=np.asarray(V.im.getchannel('A').resize((V.w*2,V.h*2),2))>110;skip=o.get('skip');hid=np.isin(np.array(B.names)[B.part],o.get('hidden',[])+['weapon']);cv=raster((Q*A([2,2,1]))[~hid],V.w*2,V.h*2)[1]>=0;iou=(cv&m2).sum()/(cv|m2).sum()
    for k,P in enumerate(cand):
        q=P[t];c=q.mean(1);W=(own if k==0 else V.skin(v,True))[t];n=np.cross(W[:,1]-W[:,0],W[:,2]-W[:,0])*(1 if k==0 else -1);n/=np.linalg.norm(n,axis=1)[:,None]+1e-12;vd=A([0,np.sin(V.p),np.cos(V.p)]);f=n@vd;xi=np.clip((c[:,0]*2).astype(int),0,V.w*2-1);yi=np.clip((c[:,1]*2).astype(int),0,V.h*2-1);vz=(c[:,2]>z[yi,xi]-.022);vis.append((f,vz))
    S=np.where(vis[0][1],vis[0][0],-1);M=np.where(vis[1][1],vis[1][0],-1);use=np.where((S>.40)&(S>=M-.35),0,np.where(M>.40,1,2));nm=np.array(B.names)[B.part];ctr=v[:,:3][t].mean(1)
    if 'hood' in B.names:
        I=(nm=='head')&((np.abs(ctr[:,2])>.060)|(ctr[:,0]<.030))&(ctr[:,1]>1.56);o.setdefault('dark',I)
    far=np.isin(nm,['trunk','pelvis'])&(ctr[:,2]<(-.10 if 'hood' in B.names else -.02))&(M>.25);use[far]=1   # his near half is the better one
    force=o.get('from',{})
    for k in force:use[nm==k]=force[k]
    uv=np.zeros((len(t),3,2))
    for k in(0,1):I=use==k;uv[I]=cand[k][t][I][:,:,:2]
    EDGE(V,np.zeros((1,2)));dd=_EC[id(V)][0];q=uv.mean(1)*2;dc=dd[np.clip(q[:,1].astype(int),0,V.h*2-1),np.clip(q[:,0].astype(int),0,V.w*2-1)]
    use[(use<2)&(dc<1.5)&np.isin(np.char.rstrip(nm.astype(str),'RL'),['arm','leg','shaft','trunk','pelvis','cowl','hood'])]=2;q=uv.mean(1);use[(use<2)&np.isin(nm,['trunk','collar'])&(q[:,0]>o.get('stop',999))]=2   # past his outline there is nothing to see
    I=np.where(use==2)[0];pv=v.copy();back=np.isin(nm,list(FR_BACK))
    # the unseen back of the trunk: his side, turned round; limbs: straight through
    for i in I:
        if nm[i].startswith('weapon'):continue
        L=nm[i].endswith('L');k=1 if L or (nm[i] in FR_BACK and ctr[i][2]<0) else 0
        if nm[i] in force:k=force[nm[i]]
        P=v[t[i]].copy()
        if nm[i] in('trunk','pelvis'):
            P[:,0]=np.abs(P[:,0])*.6+.02;zz=np.abs(P[:,2]);zm=max(.12,zz.max());P[:,2]=(.055+.085*zz/.18)*(1 if k==0 else 1);q=V.px(V.skin(P))
        elif nm[i] in('hood','cowl'):P[:,2]=np.abs(P[:,2])*.75+.03;P[:,0]=np.minimum(P[:,0]*.5,.02)+.0;q=V.px(V.skin(P))
        elif nm[i][:-1] in LIMB:   # the back of a limb: its front once more, turned round its own axis, so nothing is drawn out long
            nmb=nm[i][:-1];O=B.R
            if nmb in('leg','shaft'):
                y=P[:,1].copy();y=np.where((y>.40)&(y<.60),.40-(y-.40)*.35,y) if nmb=='leg' else y;c0=np.where(y>.5,0,.0);P[:,1]=y;zc=O['K'][2]*(1 if P[:,2].mean()>0 else -1);side=np.sign(zc);P[:,0]=np.abs(P[:,0]-.004)*.8+.02;P[:,2]=zc+(P[:,2]-zc)*.62
            else:
                sg=1 if P[:,2].mean()>0 else -1;P[:,0]=np.abs(P[:,0])*.75+.006
            q=V.px(V.skin(P,k==1))
        else:q=V.px(V.skin(P,k==1))
        uv[i]=q[:,:2]
    for part,(x0,y0,x1,y1) in o.get('rect',{}).items():   # things he hides in this frame take a piece of cloth of the same kind
        I=np.where(np.char.startswith(nm.astype(str),part))[0]
        if len(I):
            q=v[:,:3][t[I]];lo,hi=q.reshape(-1,3).min(0),q.reshape(-1,3).max(0);n=np.abs(np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0]));ax=np.where(n[:,0]>n[:,2],2,0);h=np.stack([(q[i,:,a]-lo[a])/(hi[a]-lo[a]+1e-6) for i,a in enumerate(ax)]);w=(hi[1]-q[:,:,1])/(hi[1]-lo[1]+1e-6);uv[I]=np.stack([x0+(x1-x0)*h,y0+(y1-y0)*w],2);use[I]=3
    # keep off his black outer line: draw towards the middle of the limb
    for part in set(nm):
        I=nm==part
        if part in('head','nose','brow'):continue
        for k in(0,1,2):
            J_=I&(use==k)
            if J_.any():
                q=uv[J_].reshape(-1,2);
                for _ in range(3):
                    e=EDGE(V,q);q=q+e
                uv[J_]=q.reshape(-1,3,2)
    if 'dark' in o:uv[o['dark']]=A(o.get('darkpx',(74,86)))
    import patch;patch.lay(B,V,o,uv,use,nm)
    return uv,use,iou,cover,m2
_EC={}
def EDGE(V,q):   # a step away from the edge of his figure, where a point lies outside or on the outer line (2.2 px)
    if id(V) not in _EC:
        a=V.im.getchannel('A').point(lambda x:255 if x>110 else 0).resize((V.w*2,V.h*2),0);b=a
        d=np.zeros((V.h*2,V.w*2));x=np.asarray(a)>0;y=x.copy()
        for i in range(9):y=y&np.roll(y,1,0)&np.roll(y,-1,0)&np.roll(y,1,1)&np.roll(y,-1,1);d+=y
        y=~x
        for i in range(12):y=y&np.roll(y,1,0)&np.roll(y,-1,0)&np.roll(y,1,1)&np.roll(y,-1,1);d-=y
        d=np.asarray(Image.fromarray(((d+12)*10).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))).astype(float)/10-12;_EC[id(V)]=(d,*np.gradient(d))
    d,gy,gx=_EC[id(V)];x=np.clip((q[:,0]*2).astype(int),0,V.w*2-1);y=np.clip((q[:,1]*2).astype(int),0,V.h*2-1);g=np.stack([gx[y,x],gy[y,x]],1);l=np.linalg.norm(g,axis=1)[:,None]+1e-6;need=np.clip(4.6-d[y,x],0,6)[:,None]/2/2;return g/l*need*(l>.05)
WHITE={'kai':[((170,205),(30,42))]};PURPLE={'gunner':0};CALM={'kai':(120,197,1.,.66),'rusher':(54,130,.85,.60),'grunt':(50,130,.62,.58),'gunner':(58,122,.85,.62)};DETEAL={'kai':197,'rusher':0,'grunt':0}
def texture(V,up=3,who='kai'):   # his frame, three times as large and crisp; colours run on beyond the edge
    im=V.im;a=np.asarray(im).astype(float);c,m=a[:,:,:3].copy(),(a[:,:,3]>150);
    white=m&(a[:,:,:3].min(2)>150);w2=white.copy()   # paper left between arm and body
    for _ in range(3):w2=w2|np.roll(w2,1,0)|np.roll(w2,-1,0)|np.roll(w2,1,1)|np.roll(w2,-1,1)
    big=np.zeros_like(m)
    for y,x in WHITE.get(who,[]):big[y[0]:y[1],x[0]:x[1]]=True
    m&=~(w2&big);pu=np.minimum(c[:,:,0],c[:,:,2])-c[:,:,1];e=m.copy()
    for _ in range(9):e=e&np.roll(e,1,0)&np.roll(e,-1,0)&np.roll(e,1,1)&np.roll(e,-1,1)
    m&=~((pu>26)&~e&(PURPLE.get(who,1)>0));te=np.minimum(c[:,:,1],c[:,:,2])-c[:,:,0];e2=m.copy()
    for _ in range(5):e2=e2&np.roll(e2,1,0)&np.roll(e2,-1,0)&np.roll(e2,1,1)&np.roll(e2,-1,1)
    m&=~((te>16)&~e2&(np.arange(V.h)[:,None]>dict(DETEAL,gunner=0).get(who,999)));e3=m.copy()
    for _ in range(4):e3=e3&np.roll(e3,1,0)&np.roll(e3,-1,0)&np.roll(e3,1,1)&np.roll(e3,-1,1)
    m&=~(~e3&(c@A([.35,.5,.15])<58));f=m.copy()   # his dark outer line goes too (the shader draws it round the body); what runs on beyond the edge is cloth.  his purple light on the far edge comes from our lamps instead
    for _ in range(40):
        s=np.zeros_like(c);n=np.zeros(m.shape)
        for dy,dx in((0,1),(0,-1),(1,0),(-1,0)):r=np.roll(f,(dy,dx),(0,1));s+=np.roll(c,(dy,dx),(0,1))*r[:,:,None];n+=r
        g=(~f)&(n>0);c[g]=(s[g].T/n[g]).T;f|=g
    CA=CALM.get(who)
    if CA:
        so=np.asarray(Image.fromarray(np.clip(c,0,255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(5))).astype(float);kk=np.where(np.arange(V.h)[:,None]<CA[0],1.,np.where(np.arange(V.h)[:,None]<CA[1],CA[2],CA[3]))[:,:,None];c=so*.96+(c-so)*kk+so*.04
    # edge light he painted for his own backdrop: taken off where it is no line of the clothes
    lu=c@A([.35,.5,.15]);te=np.minimum(c[:,:,1],c[:,:,2])-c[:,:,0];yy=np.arange(V.h)[:,None]*np.ones(V.w)
    k=ss(14,40,te)*(yy>DETEAL.get(who,999));c=c*(1-k[:,:,None])+(np.minimum(lu,95)*.62)[:,:,None]*A([.95,1.02,1.05])*k[:,:,None]
    if who=='gunner':k=ss(10,30,te)*(yy>126)*(yy<204);c=c*(1-k[:,:,None])+(np.minimum(lu,90)*.55)[:,:,None]*A([.85,1.05,1.12])*k[:,:,None]   # no turquoise fields on the thighs
    if who=='grunt':k=ss(4,16,te)*(yy<128)*(yy>84);c=c*(1-k[:,:,None])+(np.minimum(lu,110)*.9)[:,:,None]*A([1.75,.92,.36])*k[:,:,None]
    if PURPLE.get(who,1):k=ss(10,30,np.minimum(c[:,:,0],c[:,:,2])-c[:,:,1]);c=c*(1-k[:,:,None])+(np.minimum(lu,95)*.7)[:,:,None]*A([.85,1,1.25])*k[:,:,None]
    im=Image.fromarray(np.clip(c,0,255).astype(np.uint8)).resize((V.w*up,V.h*up),Image.LANCZOS).filter(ImageFilter.UnsharpMask(2.2,110,2));return im
