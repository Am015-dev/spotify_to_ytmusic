"""The four men of the street, sculpted: python3 people.py look <who> <out.png> [stand|guard]   |   python3 people.py pack   (-> ../street-people.js)"""
import sys,json,base64,os
from sculpt import *
X=A(1,0,0)
CLOTH,LEATHER,HARD,SKIN,HAIR,RUBBER,METAL,LIGHT,EYE=range(9)
def trousers(m,c,rows,wide=1.,baggy=0.,n=1500,name='pants'):
    a1=nrm(m.K-m.J);a2=nrm(m.N-m.K);L=np.linalg.norm(m.K-m.J)
    th=[(-.03,.080,.096,.058),(.05,.086,.098,.070),(.14,.083,.090,.076),(.26,.071,.076,.069),(.36,.063,.064,.060),(L,.061,.060,.058),(L+.03,.05,.05,.05)];sh=[(-.03,.05,.05,.05),(0,.060,.060,.058),(.08,.056,.066,.057),(.15,.054,.069,.056),(.18,.058+baggy,.074+baggy,.060+baggy),(.215,.062+baggy,.078+baggy,.063+baggy),(.238,.060+baggy*.7,.072+baggy*.6,.060+baggy*.6),(.256,.048,.056,.048)]
    sc=lambda T:[(t,f*wide,b*wide,z*wide) for t,f,b,z in T]
    def F(p):
        q=side(p);d=U(tube(q,m.J,a1,X,sc(th)),tube(q,m.K,a2,X,sc(sh)),.045);h=loft(p,[(.80,0,.05,.05,.07),(.85,0,.096,.104,.135),(.91,-.002,.100,.112,.146),(.97,0,.092,.098,.138),(1.02,0,.088,.088,.130)],2.3);h=U(h,egg(q,(-.050,.885,.070),(.062,.080,.076)),.06);d=U(d,h,.05)
        K=m.K;d+=fold(q,[K+A(.03,.12,-.055),K+A(.062,.085,-.02),K+A(.05,.075,.045)],.013,.007)+fold(q,[K+A(-.05,.13,-.05),K+A(-.07,.10,.0),K+A(-.035,.085,.06)],.013,.008)+fold(q,[K+A(-.06,.012,-.05),K+A(-.066,.0,.0),K+A(-.05,.018,.055)],.011,.009)+fold(q,[K+A(-.055,-.028,-.05),K+A(-.066,-.036,.01),K+A(-.02,-.012,.062)],.010,.006)+fold(q,[K+A(-.055,.055,.05),K+A(.01,.045,.064),K+A(.055,.075,.02)],.011,.005)
        d+=fold(q,[(.10,.905,.018),(.075,.865,.055),(.03,.845,.10)],.012,.008)+fold(q,[(.095,.87,.012),(.085,.82,.05),(.065,.79,.095)],.011,.005)+fold(q,[(-.118,.835,.03),(-.11,.812,.08),(-.07,.815,.14)],.012,.007)
        J=m.J;d+=tuck(q,[J+A(.09,-.10,-.05),J+A(.085,-.12,.02),J+A(.02,-.10,.085)],(0,-.018,0),.010,.009)+tuck(q,[J+A(-.085,-.15,-.06),J+A(-.09,-.175,.0),J+A(-.02,-.15,.08)],(0,-.018,0),.010,.009)+tuck(q,[J+A(.07,-.24,-.06),J+A(.08,-.265,.0),J+A(.02,-.245,.07)],(0,-.017,0),.009,.007)
        N=m.N;d+=fold(q,[N+A(.06,.20,-.04),N+A(.055,.175,.02),N+A(-.02,.20,.06)],.012,.012)+fold(q,[N+A(-.075,.215,-.03),N+A(-.07,.19,.02),N+A(.0,.225,.062)],.012,.011)+fold(q,[N+A(.07,.26,-.03),N+A(.065,.235,.03),N+A(-.01,.25,.07)],.012,.008)+fold(q,[N+A(-.085,.285,-.03),N+A(-.08,.255,.03),N+A(-.0,.275,.07)],.013,.009);return d
    m.add(name,F,(-.17,.24,-.26),(.17,1.03,.26),.011,n,m.legw,c,CLOTH);return F
def boots(m,c,sole,top=.36,g=1.,n=760,trim=None,buckle=0):
    N=m.N;loc=lambda p:(lambda q:np.stack([(q[:,0]-N[0])/g,q[:,1],(q[:,2]-N[2])/g],1))(side(p))
    def F(p):
        e=loc(p);y=e[:,1]
        s=loft(e,[(.05,-.014,.050,.058,.040),(.10,-.012,.043,.050,.038),(.15,-.012,.044,.050,.040),(.21,-.012,.049,.058,.046),(top-.03,-.012,.053,.064,.050),(top,-.012,.056,.067,.053)],2.2)
        f=U(cone(e,(-.050,.050,0),(.075,.047,.002),.043,.041),cone(e,(.075,.044,.002),(.150,.036,.005),.043,.033),.025);d=U(s,f,.05);d+=fold(e,[(.045,.100,-.04),(.052,.094,0),(.045,.10,.04)],.007,.007)+fold(e,[(.038,.132,-.04),(.042,.126,0),(.036,.132,.04)],.007,.005)+fold(e,[(-.06,.105,-.03),(-.066,.10,0),(-.06,.105,.03)],.008,.005)
        d=np.minimum(d,np.maximum(d-.0035,np.maximum(e[:,0]-.0,.030-y)*0+np.maximum(y-.085,.0-e[:,0]-.0+.02)))if 0 else d
        return np.maximum(d,.022-y)*min(g,1)
    w=lambda v:(np.where(v[:,2]>0,OR,OL),np.where(v[:,2]>0,SR,SL),1-ss(.09,.17,v[:,1]))
    m.add('boot',F,(-.14,.0,-.24),(.24,top+.02,.24),.0085,n,w,c,LEATHER)
    def S(p):e=loc(p);x,y,z=e.T;d=U(U(np.hypot(x+.045,z)-.046,np.hypot(x-.143,z-.005)-.043),box(np.stack([x,y*0,z],1),(.05,0,.002),(.095,.1,.047),None,.02),.03);return np.maximum(d,np.maximum(y-.030,np.maximum(.001-y,.012*np.exp(-((x-.030)/.024)**2)-y)))
    m.add('sole',S,(-.14,-.01,-.24),(.24,.05,.24),.0075,240,w,sole,RUBBER)
    t=trim or tuple(min(255,int(q*1.35+8)) for q in c)
    rim=lambda p:(lambda y:np.maximum(F(p)-.005,np.abs(y-top+.016)-.013))(p[:,1]);m.add('trim',rim,(-.10,top-.05,-.21),(.09,top+.01,.21),.0085,150,w,t,LEATHER)
    for y in((.135,.215,.29) if buckle else (.155,.235))[:3 if top>.31 else 2 if buckle else 1]:   # straps over the boot
        st=lambda p,y=y:np.maximum(F(p)-.0045,np.abs(p[:,1]-y-.10*(loc(p)[:,0]))-.011);m.add('trim',st,(-.10,y-.05,-.21),(.10,y+.05,.21),.0085,150,w,t,METAL if buckle else LEATHER)
    return F
def kneepad(m,c,n=240):
    K=m.K
    def F(p):q=side(p);d=box(q,K+A(.050,-.004,0),(.020,.064,.045),rot(3),.018);d=np.maximum(d,-(np.hypot(q[:,0]-K[0]+.012,q[:,2]-K[2])-.058));return d+fold(q,[K+A(.075,-.03,-.03),K+A(.08,-.034,.03)],.006,.004)
    m.add('pad',F,(-.02,.40,-.20),(.12,.60,.20),.008,n,lambda v:(np.where(v[:,2]>0,SR,SL),)*2+(1.,),c,HARD)
def coat(m,c,trunk,sleeve,n=2300,k=.045,folds=None,stuff=CLOTH,cutaway=None,name='coat'):
    Zl=m.Z
    fT=lambda p:U(loft(p,trunk,2.35),cone(side(p),(-.012,1.475,.045),m.S+A(-.004,.004,-.012),.050,.050),.05)
    def fA(p):
        q=side(p);d=tube(q,m.S-m.a*0,m.a,X,sleeve,2.05);d=U(d,ball(q,m.S+A(-.002,-.006,-.004),sleeve[0][1]*.985),.02);E=m.E   # the cloth is pressed together inside the elbow and before the cuff
        d+=fold(q,[E+X*.045-Zl*.035-m.a*.012,E+X*.058-m.a*.004,E+X*.035+Zl*.045-m.a*.022],.012,.013)+fold(q,[E+X*.04-Zl*.04+m.a*.022,E+X*.055+m.a*.028,E+X*.02+Zl*.05+m.a*.012],.012,.010)+fold(q,[E+X*.01-Zl*.055-m.a*.045,E+X*.05-Zl*.02-m.a*.05,E+X*.045+Zl*.035-m.a*.07],.013,.009)
        W=m.W;d+=fold(q,[W-m.a*.055+X*.045-Zl*.02,W-m.a*.065+Zl*.045,W-m.a*.048-X*.04],.010,.008)+fold(q,[W-m.a*.09-X*.045,W-m.a*.082-Zl*.045,W-m.a*.10+X*.045],.011,.007);return d
    def F(p):
        q=side(p);d0=U(fT(p),fA(p),k);d=d0+0;d+=fold(q,[(-.10,1.40,.06),(-.12,1.30,.10),(-.11,1.18,.12)],.018,.007)+fold(q,[(.12,1.28,.12),(.135,1.17,.09),(.135,1.10,.03)],.015,.006)+fold(q,[(-.11,1.13,.01),(-.115,1.09,.08),(-.05,1.05,.15)],.014,.007);d+=fold(q,[(.075,1.30,.150),(.055,1.36,.165),(.045,1.43,.150)],.013,.006)+fold(q,[(-.085,1.28,.150),(-.075,1.36,.165),(-.05,1.42,.155)],.013,.006)
        d+=fold(p,[(-.12,1.04,0),(-.12,1.20,0),(-.125,1.36,0)],.022,.007)+fold(q,[(-.125,1.33,.055),(-.12,1.24,.085)],.030,-.007)+fold(q,[(.135,1.32,.055),(.13,1.30,.10)],.032,-.006)
        d+=tuck(q,[(.14,.99,.02),(.135,1.02,.09),(.06,1.075,.165)],(0,.020,0),.010,.010)+tuck(q,[(-.13,.98,.01),(-.12,1.02,.09),(-.04,1.09,.17)],(0,.021,0),.010,.010)+tuck(q,[(.13,1.12,.06),(.09,1.155,.13),(.02,1.21,.17)],(0,.019,0),.010,.008)+tuck(q,[(-.12,1.10,.05),(-.09,1.15,.13),(-.0,1.20,.17)],(0,.019,0),.010,.008)
        S=m.S;az=m.a;d+=tuck(q,[S+az*.055-X*.07-m.Z*.02,S+az*.035-X*.05+m.Z*.05,S+az*.045+X*.02+m.Z*.07],az*.018,.009,.007)+tuck(q,[S+az*.13+X*.065-m.Z*.02,S+az*.115+X*.045+m.Z*.05,S+az*.15-X*.03+m.Z*.06],az*.017,.009,.008)+tuck(q,[S+az*.20-X*.06-m.Z*.02,S+az*.19-X*.04+m.Z*.05,S+az*.215+X*.03+m.Z*.055],az*.016,.009,.008)
        if folds:d+=folds(p,q)
        d=d0+(d-d0)*ss(trunk[0][0]+.012,trunk[0][0]+.085,p[:,1])
        return cutaway(p,d) if cutaway else d
    lo=trunk[0][0];m.add(name,F,(-.19,lo-.02,-.62),(.20,1.56,.62),.0125,n,m.coatw(fT,fA),c,stuff);m.fT,m.fA,m.fC=fT,fA,F;m.fS=lambda p:U(fT(p),fA(p),k);m.wC=m.coatw(fT,fA);return F
def band(m,F,name,y0,y1,out,c,stuff,w,n=260,extra=None):   # a ring round the trunk that follows the cloth
    f=lambda p:np.maximum(F(p)-out,np.maximum(y0-p[:,1],p[:,1]-y1))
    m.add(name,f,(-.2,y0-.01,-.22),(.2,y1+.01,.22),.009,n,w,c,stuff)
def cuffs(m,c,t0,t1,r,stuff=CLOTH,n=260,e=.008):
    def f(p):q=side(p);t=(q-m.S)@m.a;d=np.linalg.norm(q-m.S-t[:,None]*m.a,axis=1)-r+.0012*np.cos(8*np.pi*(t-t0)/(t1-t0));return np.maximum(d,np.abs(t-(t0+t1)/2)-(t1-t0)/2)
    o=m.S+m.a*(t0+t1)/2;m.add('cuff',f,(-.08,o[1]-.09,-o[2]-.09),(.08,o[1]+.09,o[2]+.09),e,n,lambda v:(np.where(v[:,2]>0,FR,FL),)*2+(1.,),c,stuff)
def hands(m,skin,glove=None,g=1.,open_=.55,n=430):
    for left in(0,1):
        F=hand(m,left,open_ if left else 0.,g);W=m.W*A(1,1,-1 if left else 1);b=HL if left else HR;fr=FL if left else FR;lo,hi=W+A(-.075,-.16,-.13 if left else -.05),W+A(.085,.06,.05 if left else .13)
        w=lambda v,b=b,fr=fr,s=(-1 if left else 1):(b,fr,ss(-.03,.02,(v*A(1,1,s)-m.W)@m.a))
        if glove is None:m.add('hand',F,lo,hi,.0045,n,w,skin,SKIN);continue
        s=-1 if left else 1;al=lambda p:((p*A(1,1,s)-m.W)@m.a)
        # fingerless gloves: the hand in his skin, a slightly thicker one up to the first finger joint
        m.add('hand',F,lo,hi,.0045,int(n*.62),w,skin,SKIN);Zz=m.Z
        G=lambda p:np.maximum(F(p)-.0032,np.maximum(al(p)-.099*g,-(((p*A(1,1,s)-m.W)@Zz)+.030*g+.2*np.maximum(0,.05-al(p)))));m.add('glove',G,lo,hi,.0050,int(n*.62),w,glove,LEATHER)
def head(m,o,skin,n=2100,hs=.96,c=(.012,1.655,0),brow=(40,30,26),iris=(40,46,50),lash=1,stub=0.,scar=None):
    F0=face(o);H=head_at(hs,c);F=H(F0);L=lambda v:(v-A(c))/(.01*hs)
    def paint(v,n_):   # rose lips, dark lids, a shadow of beard: painted into the points
        q=side(L(v));k=np.ones(len(v));k*=1-.42*np.exp(-(((q[:,0]-7.6)/2.2)**2+((q[:,1]-.75)/1.0)**2+((q[:,2]-3.2)/1.9)**2)**2);k*=1-.30*np.exp(-(((q[:,1]+5.9)/.75)**2+(q[:,2]/2.5)**2)**2)*(q[:,0]>6);k*=1-stub*ss(-3.6,-6.,q[:,1])*ss(-2,1.5,q[:,0])*ss(-13,-10.6,q[:,1]);return k
    lo,hi=A(c)+A(-.12,-.20,-.10)*hs,A(c)+A(.13,.135,.10)*hs;w=lambda v:(HD,CH,ss(1.475,1.535,v[:,1]))
    m.add('head',F,lo,hi,.0046,n,w,skin,SKIN,paint)
    for s in(-1,1):   # the eye: white, dark iris, a dark upper lid line and the brow as one strong stroke
        e=H(lambda p,s=s:ball(p,(6.05,.42,3.15*s),1.52));m.add('eye',e,A(c)+A(.045,-.014,.031*s-.02)*hs,A(c)+A(.08,.022,.031*s+.02)*hs,.0035,90,m.one(HD),(196,192,184),EYE,shade=False)
        i=H(lambda p,s=s:np.maximum(ball(p,(6.10,.42,3.15*s),1.55),np.hypot(p[:,1]-.46,p[:,2]-(3.05*s))-.62));m.add('iris',i,A(c)+A(.068,-.006,.0305*s-.009)*hs,A(c)+A(.08,.014,.0305*s+.009)*hs,.0016,50,m.one(HD),iris,EYE,shade=False)
        P=[A(7.75,.98,1.75*s),A(8.0,1.12,2.7*s),A(7.5,1.0,3.8*s),A(6.6,.45,4.75*s)];toW=lambda P:[A(c)+q*.01*hs for q in P]
        if lash:m.line(F,toW(P),.0017,m.one(HD),(16,12,12),HAIR,step=.006)
        b=o.get('browup',0.);bf=H(lambda p,s=s:np.maximum(F0(p)-.28,-U(-path(p,[A(8.6,2.25+b,1.0*s),A(8.6,3.15+b,2.9*s),A(6.4,3.15+b,5.3*s)],[.50,.55,.22]),9.*np.ones(len(p)))) if 0 else np.maximum(F0(p)-.30,path(p,[A(8.6,2.15+b,1.0*s),A(8.6,3.05+b,3.0*s),A(6.4,3.05+b,5.3*s)],[.9,.95,.75])*0+np.abs(p[:,1]-(2.35+b+.42*(np.abs(p[:,2])-1.0)-.13*np.maximum(np.abs(p[:,2])-3.2,0)**2))-o.get('browt',.50)+.09*np.maximum(np.abs(p[:,2])-2.5,0)))
        bf2=lambda p,s=s,bf=bf:np.maximum(bf(p),np.maximum(-(L(p)[:,2]*s-.75),L(p)[:,2]*s-5.4)*.01);m.add('brow',bf2,A(c)+A(.045,.012,.031*s-.027)*hs,A(c)+A(.10,.05,.031*s+.027)*hs,.0024,110,m.one(HD),brow,HAIR,shade=False)
    return F,H,F0
def locks(m,H,F0,sp,c,n=1300,name='hair',base=None,k=.55,h=.0055,stuff=HAIR,lo=(-.16,-.10,-.13),hi=(.17,.21,.13),ce=(.012,1.655,0)):
    """hair in thick locks: (from, bend, to, width) in centimetres of the head"""
    def f(p):
        d=base(p) if base else None
        for a,b,e,w in sp:q=path(p,[A(a),A(b),A(e)],[w,w*.78,.12],.1);d=q if d is None else U(d,q,k)
        return d
    m.add(name,H(f),A(ce)+A(lo),A(ce)+A(hi),h,n,m.one(HD),c,stuff,lambda v,nn:.75+.35*ss(1.66,1.80,v[:,1]))
def gun(m,c,c2,k=1.,lamp=None):
    a=m.a;Z=np.cross(a,X);R=np.stack([a,X,Z],1);h=m.W+a*.06;at=lambda x,y,z=0:h+a*x*k+X*y*k+Z*z*k
    f=lambda p:U(U(box(p,at(.085,.062),A(.115,.019,.0145)*k,R,.004),box(p,at(.075,.036),A(.095,.012,.013)*k,R,.004)),box(p,at(-.012,-.012),A(.022,.055,.0145)*k,R@rot(-12),.007),.006)
    m.add('weapon',f,h+A(-.10,-.24,-.05)*k,h+A(.13,.08,.24)*k,.0055,380,m.one(HR),c,METAL,shade=False)
    if lamp is not None:
        for s in(-1,1):m.add('lamp',lambda p,s=s:box(p,at(.10,.062,.0150*s),A(.055,.0035,.0016)*k,R,.001),h+A(-.10,-.24,-.05)*k,h+A(.13,.08,.24)*k,.0035,24,m.one(HR),lamp,LIGHT,shade=False)
def blade(m,c,grip):
    a=m.a;h=m.W+a*.06;m.plate('weapon',[(.055,-.022),(.30,-.024),(.385,.020),(.335,.030),(.16,.028),(.055,.024)],h,a,X,.0055,m.one(HR),c,METAL,edge=.22,taper=lambda x,y:.35+.65*ss(-.02,.02,y))
    m.plate('grip',[(.044,-.040),(.058,-.040),(.058,.042),(.044,.042)],h,a,X,.013,m.one(HR),grip,HARD,edge=.12);m.plate('grip',[(-.082,-.015),(.046,-.013),(.046,.015),(-.075,.018),(-.088,.006)],h,a,X,.013,m.one(HR),grip,RUBBER,edge=.25)
def sack(m,c,c2,parts,n=700,stuff=CLOTH):   # a rucksack: rounded soft boxes
    def f(p):
        d=None
        for ce,h,k in parts:q=box(p,ce,h,None,k);d=q if d is None else U(d,q,.018)
        return d
    m.add('pack',f,(-.44,1.0,-.27),(-.08,1.58,.27),.011,n,m.one(CH),c,stuff);return f
def straps(m,F,c,pts,r=.02,out=.013,n=420,w=None):
    for s in(-1,1):
        P=[A(q)*A(1,1,s) for q in pts]
        f=lambda p,P=P:np.maximum(np.maximum(path(p,P,[r]*len(P)),F(p)-out),-F(p)-.003);lo=np.min(P,0)-.04;hi=np.max(P,0)+.04;m.add('strap',f,lo,hi,.0052,n//2,w or m.one(CH),c,LEATHER)
def kai():
    m=Man();TEAL=(70,255,205);NAVY=(48,64,88);PANT=(50,52,54);DARK=(30,34,42)
    trousers(m,PANT,None,1.0,.005,1600);boots(m,DARK,(16,17,20),.34);kneepad(m,(46,54,66))
    tr=[(.905,0,0.126,0.134,0.180),(.920,0,0.134,0.140,0.186),(.965,0,.140,.136,.180),(1.045,.002,.137,.128,.172),(1.14,.004,.128,.114,.160),(1.24,.004,.132,.118,.170),(1.33,.002,.130,.122,.178),(1.40,-.004,.114,.116,.168),(1.45,-.012,.092,.102,.128),(1.49,-.014,.080,.088,.092),(1.515,-.014,.074,.080,.082)]
    sl=[(0,.072,.074,.068),(.07,.070,.072,.067),(.16,.063,.064,.061),(.25,.058,.060,.057),(.30,.058,.058,.056),(.38,.056,.057,.054),(.46,.051,.052,.050),(.50,.046,.046,.045),(.515,.038,.038,.038)]
    fo=lambda p,q:fold(q,[(.125,1.03,.03),(.128,1.05,.08),(.10,1.09,.14)],.014,.006)+fold(q,[(-.115,1.03,.02),(-.11,1.06,.09),(-.07,1.10,.15)],.014,.006)+fold(q,[(.0,1.03,.17),(.02,1.08,.165),(-.02,1.13,.16)],.013,.005)
    F=coat(m,NAVY,tr,sl,2500,folds=fo);hem=lambda v:(CH,HIP,.0)
    band(m,lambda p:loft(p,[(.85,0,.131,.137,.180),(1.0,0,.131,.137,.180)],2.35),'hem',.880,.918,0,(34,46,64),CLOTH,hem);cuffs(m,(34,46,64),.500,.535,.041);hands(m,(206,152,122),(28,31,38))
    # the stiff collar, open in front
    def col(p):
        y=p[:,1]-1.455;r=np.hypot((p[:,0]+.010)/(1.0),p[:,2]);fl=.092+.10*np.clip(y,0,.1);t=np.arctan2(np.abs(p[:,2]),p[:,0]+.01);d=np.abs(r-fl)-.007;top=.078+.012*np.cos(t);return np.maximum(np.maximum(d,np.maximum(-y,y-top)),(.40-t+.5*y)*.09)
    m.add('collar',col,(-.14,1.44,-.14),(.13,1.56,.14),.0075,620,m.one(CH),NAVY,CLOTH)
    H0=dict(jaw=.92,chin=.95,nose=.95);f,H,F0=head(m,H0,(214,160,130),1500,.95,brow=(30,28,30),iris=(38,70,72))
    ho=lambda p:p-A(.012,1.655,0)
    def hood(p):
        q=ho(p);x,y,z=q.T;s=side(q);d=egg(q,(-.006,.028,0),(.142,.128,.106));d=U(d,egg(q,(-.108,.055,0),(.052,.062,.048),rot(30)),.06);d=U(d,loft(q,[(-.20,-.020,.10,.128,.126),(-.165,-.020,.10,.126,.122),(-.10,-.012,.11,.106,.102),(-.03,-.008,.12,.104,.103),(.04,-.006,.12,.11,.100)],2.1),.03)
        d+=fold(s,[(.10,.125,.0),(.0,.158,.0),(-.10,.125,.0),(-.155,.05,.0),(-.125,-.05,.0)],.007,-.005)
        d+=fold(s,[(.045,-.03,.105),(-.04,-.012,.108),(-.115,.02,.06),(-.135,.03,.0)],.013,-.010)+fold(s,[(.03,-.080,.105),(-.05,-.067,.10),(-.12,-.040,.0)],.012,-.010)+fold(s,[(-.0,-.125,.108),(-.06,-.115,.09),(-.115,-.10,.0)],.012,-.009)+fold(s,[(.085,.045,.095),(.0,.085,.095),(-.09,.095,.05)],.014,-.008)
        inn=U(egg(q,(.006,.022,0),(.128,.114,.094)),loft(q,[(-.24,-.004,.12,.094,.100),(-.09,0,.12,.090,.090),(.03,0,.12,.09,.090)],2.1),.02);d=cut(d,inn,.006)
        return np.maximum(d,x-(.076+.034*ss(-.02,.11,y)-.050*ss(-.04,-.17,y)))
    m.add('hood',hood,(-.21,1.44,-.16),(.15,1.84,.16),.0085,1250,lambda v:(HD,CH,ss(1.485,1.56,v[:,1])),(42,58,80),CLOTH)
    fr=[((4.5,8.6,z),(9.0,7.2,z*1.12+.3*j),(9.9,3.4+.5*(i%3),z*1.3+.7*j),1.4) for i,(z,j) in enumerate(((-4.6,-1),(-2.9,1),(-1.2,-1),(.6,1),(2.4,1),(4.3,1)))]+[((3.6,6.0,6.0*s),(5.6,3.2,6.7*s),(5.8,-.6,6.6*s),.95) for s in(-1,1)]
    locks(m,H,F0,fr,(26,26,32),520,lo=(-.02,-.03,-.09),hi=(.13,.12,.09))
    PC=(34,42,54);P=sack(m,PC,0,[((-.190,1.235,0),(.066,.170,.118),.034),((-.262,1.165,0),(.034,.080,.092),.024)],400)
    for s in(-1,1):m.add('pack',lambda p,s=s:box(p,(-.185,1.17,.128*s),(.046,.085,.026),None,.020),(-.25,1.07,.09*s-.05*(s<0)-.02),(-.12,1.27,.09*s+.05*(s>0)+.03),.010,130,m.one(CH),(46,56,70),CLOTH)
    lid=lambda p:cut(box(p,(-.198,1.405,0),(.080,.050,.128),rot(8),.030),box(p,(-.18,1.33,0),(.055,.05,.2),None,.01),.01);m.add('pack',lid,(-.31,1.32,-.15),(-.09,1.48,.15),.0095,230,m.one(CH),(46,56,70),CLOTH)
    for s in(-1,1):m.plate('buckle',[(-.011,-.085),(.011,-.085),(.011,.045),(-.011,.045)],(-.262 if 1 else 0,1.335,.062*s),(0,0,1),(.02,1,0),.010,m.one(CH),(22,26,32),LEATHER,edge=.12)
    S=[(-.10,1.44,.095),(-.02,1.497,.100),(.06,1.47,.105),(.115,1.38,.108),(.135,1.28,.112),(.125,1.17,.130),(.05,1.10,.165),(-.05,1.105,.160),(-.15,1.14,.115)];straps(m,m.fS,(28,32,40),S)
    wc=m.wC;m.line(F,[(.145,.925,0),(.145,1.2,0),(.13,1.40,0)],.0032,wc,TEAL)                                             # zip
    h=lambda p:loft(p,[(.85,0,.131,.137,.180),(1.0,0,.131,.137,.180)],2.35);an=np.linspace(0,2*np.pi,30)[:-1];m.line(h,[(.131*np.cos(t),.897,.180*np.sin(t)) for t in an],.0042,hem,TEAL,closed=True)
    for s in(-1,1):
        q=lambda t,u,o:(m.S+m.a*t+X*u+m.Z*o)*A(1,1,s)
        m.line(F,[q(-.03,.0,.07),q(.10,.0,.075),q(.28,.0,.065),q(.49,.0,.055)],.0036,wc,TEAL);m.line(F,[(.13,1.10,.075*s),(.135,1.155,.105*s)],.0030,wc,TEAL)
    ct=np.linspace(.52,2*np.pi-.52,26);m.line(lambda p:np.hypot(p[:,0]+.010,p[:,2])-(.0995+.10*np.clip(p[:,1]-1.455,0,.1)),[(-.010+.107*np.cos(t),1.526+.012*np.cos(t),.107*np.sin(t)) for t in ct],.0036,m.one(CH),TEAL)
    m.line(P,[(-.31,1.215,-.070),(-.31,1.215,.070)],.0045,m.one(CH),TEAL,step=.05);m.line(lid,[(-.30,1.375,-.095),(-.30,1.375,.095)],.0045,m.one(CH),TEAL,step=.05)
    hol=lambda p:U(box(p,m.J+A(.0,-.155,.098),(.034,.075,.017),rot(4),.012),box(p,m.J+A(.0,-.060,.094),(.016,.05,.010),None,.006),.01);m.add('holster',hol,m.J+A(-.06,-.26,.05),m.J+A(.06,.02,.14),.008,220,m.one(TR),DARK,LEATHER)
    gun(m,(58,66,80),0);return m.done(nod=5)
def rusher():
    m=Man();GREEN=(66,84,52);PANT=(54,60,62);DARK=(38,42,46)
    trousers(m,PANT,None,1.0,.008,1600);boots(m,DARK,(18,20,22),.30,1.02);kneepad(m,(70,84,92))
    tr=[(.900,0,0.126,0.134,0.180),(.920,0,0.136,0.142,0.188),(.965,.002,.143,.138,.182),(1.045,.004,.140,.128,.174),(1.14,.004,.130,.116,.162),(1.24,.002,.130,.120,.170),(1.33,-.002,.126,.124,.178),(1.40,-.008,.108,.118,.166),(1.45,-.016,.086,.104,.124),(1.49,-.018,.074,.088,.088),(1.505,-.018,.070,.084,.080)]
    sl=[(0,.074,.076,.069),(.07,.073,.075,.070),(.16,.067,.068,.065),(.25,.061,.063,.060),(.30,.061,.061,.059),(.38,.060,.060,.057),(.45,.055,.056,.053),(.49,.047,.047,.046),(.505,.040,.040,.040)]
    fo=lambda p,q:fold(q,[(.13,1.03,.03),(.13,1.05,.08),(.10,1.09,.14)],.014,.007)+fold(q,[(-.115,1.03,.02),(-.11,1.06,.09),(-.07,1.10,.15)],.014,.006)+fold(q,[(.0,1.03,.17),(.02,1.08,.165),(-.02,1.13,.16)],.013,.005)
    F=coat(m,GREEN,tr,sl,2500,folds=fo);hem=lambda v:(CH,HIP,.0);band(m,lambda p:loft(p,[(.85,0,.131,.137,.180),(1.0,0,.131,.137,.180)],2.35),'hem',.872,.914,0,(48,62,40),CLOTH,hem);cuffs(m,(48,62,40),.490,.530,.043)
    pk=lambda p:np.maximum(np.maximum(F(p)-.007,-F(p)-.004),np.maximum(np.abs(p[:,1]-1.055)-.060,np.maximum(np.abs(p[:,2])-.105+.55*np.maximum(p[:,1]-1.045,0),-p[:,0])));m.add('pocket',pk,(.05,.98,-.12),(.17,1.13,.12),.0085,260,m.wC,(58,74,46),CLOTH)
    hands(m,(212,160,134))
    f,H,F0=head(m,dict(jaw=.88,chin=1.05,nose=1.1,gaunt=.25),(218,166,138),1650,.96,brow=(74,58,36),iris=(70,100,90),stub=.12)
    def slack(p):   # the hood lies on his back
        q=p-A(-.03,1.475,0);t=np.arctan2(p[:,2],-(p[:,0]+.01));r=np.hypot(q[:,0]*.95,q[:,2]);y=q[:,1]-.02*np.cos(t);d=np.hypot(r-.088,(y-.012)*.72)-(.026+.014*ss(1.6,.0,np.abs(t)));d=U(d,egg(p,(-.112,1.425,0),(.050,.075,.095),rot(-14)),.04);d=cut(d,egg(p,(-.05,1.535,0),(.066,.060,.066)),.02);s=side(p);return d+fold(s,[(-.15,1.47,0),(-.13,1.44,.05),(-.09,1.47,.10)],.012,.007)
    m.add('hoodback',slack,(-.20,1.32,-.16),(.12,1.57,.16),.0095,760,m.one(CH),GREEN,CLOTH)
    rs=np.random.RandomState(8);sp=[];g=np.pi*(3-5**.5)
    for i in range(40):
        u=1-(i+.4)/40*.80;rr=np.sqrt(1-u*u);t=i*g;d=A(np.cos(t)*rr,u,np.sin(t)*rr)
        if u<.34 and d[0]>-.35:continue
        b=A(-1.0,3.9,0)+d*A(8.0,7.6,6.8);L=(4.0+2.6*rs.rand())*(.62+.45*u+.20*max(d[0],0));e=b+nrm(d*A(.8,1.1,.8)+A(.55,.45,0)+(rs.rand(3)-.5)*.7)*L;sp.append((b,(b+e)/2+A(-.5,.5,0),e,1.45))
    base=lambda p:np.maximum(egg(p,(-1.3,3.7,0),(9.75,8.6,7.7)),np.maximum(6.6-p[:,1],-9.)*ss(-3.,-1.,p[:,0])+(1-ss(-3.,-1.,p[:,0]))*(-1.6-p[:,1]))
    locks(m,H,F0,sp,(128,108,72),1050,base=base,k=.25,h=.0048)
    bd=H(lambda p:np.maximum(egg(p,(-.75,3.0,0),(10.6,10.2,8.35)),np.abs(p[:,1]-5.2-.09*p[:,0])-1.25));C=A(.012,1.655,0);m.add('band',bd,C+A(-.13,.01,-.09),C+A(.115,.09,.09),.0062,340,m.one(HD),(40,66,64),CLOTH)
    for s in(-1,1):gl=H(lambda p,s=s:egg(p,(9.1,6.2,2.6*s),(1.5,1.45,2.5),rot(-20,-14*s,0)));m.add('goggle',gl,C+A(.06,.03,.025*s-.035),C+A(.11,.09,.025*s+.035),.005,110,m.one(HD),(96,150,146),METAL)
    for s in(-1,1):m.add('mask',lambda p,s=s:U(cone(p,(.105,1.452,.034*s),(.128,1.448,.052*s),.024,.026),egg(p,(.112,1.470,0),(.026,.030,.034)),.012),(.05,1.39,-.02 if s>0 else -.10),(.17,1.52,.10 if s>0 else .02),.0066,170,m.one(CH),(52,62,68),RUBBER)
    P=sack(m,(40,46,50),0,[((-.185,1.235,0),(.058,.145,.118),.036),((-.246,1.175,0),(.028,.070,.085),.022)],600)
    S=[(-.10,1.44,.095),(-.02,1.497,.100),(.06,1.47,.105),(.115,1.38,.108),(.135,1.28,.112),(.125,1.17,.130),(.05,1.10,.165),(-.05,1.105,.160),(-.15,1.14,.115)];straps(m,m.fS,(34,38,42),S)
    el=lambda p:(lambda q:np.maximum(m.fA(p)-.010,np.maximum(np.abs((q-m.E)@m.a)-.042,-((q-m.E)@m.Z)*.8-((q-m.E)@X)*-.6)))(side(p));m.add('elbow',el,(-.10,1.08,-.50),(.10,1.32,.50),.0085,300,lambda v:(np.where(v[:,2]>0,FR,FL),np.where(v[:,2]>0,UR,UL),.5),(60,72,78),HARD)
    blade(m,(176,196,206),(30,32,34));return m.done(nod=13)
def opened(w0,w1):   # a jacket that stands open: what lies between its two edges is taken out
    return lambda p,d:cut(d,np.maximum(np.abs(p[:,2])-(w0+(w1-w0)*ss(1.10,1.47,p[:,1])),.035-p[:,0]),.004)
def shirt(m,tr,c,inset=.013,n=520):
    f=lambda p:np.maximum(loft(p,[(y,x,a-inset,b-inset,z-inset) for y,x,a,b,z in tr],2.35),.02-p[:,0]);w=lambda v:(CH,HIP,ss(.95,1.12,v[:,1]));m.add('shirt',f,(0,.92,-.19),(.17,1.53,.19),.012,n,w,c,CLOTH)
def pockets(m,c):   # cargo pockets on the thighs
    m.add('cargo',lambda p:(lambda q:U(box(q,m.J+A(.002,-.235,.084),(.050,.062,.017),rot(3,0,-3),.012),box(q,m.J+A(.002,-.185,.089),(.053,.018,.016),rot(3,0,-3),.008)))(side(p)),(-.08,.60,-.24),(.08,.80,.24),.009,300,m.one(TR) if 0 else (lambda v:(np.where(v[:,2]>0,TR,TL),)*2+(1.,)),c,CLOTH)
def shoulder(m,c,stuff=HARD,n=260,t0=.0,t1=.10,out=.010):   # a cap over the outer shoulder
    f=lambda p:(lambda q:np.maximum(m.fA(p)-out,np.maximum(np.abs((q-m.S)@m.a-(t0+t1)/2)-(t1-t0)/2,.035-(q-m.S)@m.Z)))(side(p));m.add('shoulder',f,(-.10,1.28,-.36),(.10,1.52,.36),.0085,n,m.wC,c,stuff)
def grunt():
    m=Man();RUST=(118,72,44);OLIVE=(88,86,66);DARK=(48,44,40);HOOD=(44,48,50)
    trousers(m,OLIVE,None,1.06,.010,1600);boots(m,DARK,(22,20,20),.33,1.05);kneepad(m,(70,78,84));pockets(m,(80,78,60))
    tr=[(.905,0,0.136,0.140,0.188),(.920,0,0.144,0.146,0.194),(.965,.002,.150,.142,.190),(1.045,.004,.148,.134,.184),(1.14,.006,.146,.124,.180),(1.24,.006,.148,.128,.190),(1.33,.002,.144,.134,.198),(1.40,-.004,.124,.128,.186),(1.45,-.014,.098,.112,.142),(1.49,-.016,.084,.096,.100),(1.505,-.016,.078,.090,.090)]
    sl=[(0,.084,.086,.078),(.07,.083,.085,.079),(.16,.076,.078,.074),(.25,.069,.071,.068),(.30,.068,.069,.066),(.38,.067,.067,.064),(.45,.061,.062,.059),(.49,.052,.052,.051),(.505,.042,.042,.042)]
    fo=lambda p,q:fold(q,[(.145,1.03,.05),(.14,1.06,.10),(.10,1.10,.15)],.014,.008)+fold(q,[(-.13,1.03,.02),(-.12,1.07,.09),(-.07,1.11,.16)],.014,.007)
    F=coat(m,RUST,tr,sl,2500,.05,fo,LEATHER,opened(.030,.052));shirt(m,tr,HOOD);hem=lambda v:(CH,HIP,.0);nk=lambda p:cut(loft(p,[(.85,0,.137,.143,.186),(1.0,0,.137,.143,.186)],2.35),np.maximum(np.abs(p[:,2])-.032,-p[:,0]));band(m,nk,'hem',.872,.916,0,(58,44,34),CLOTH,hem);cuffs(m,(58,44,34),.490,.530,.045)
    hands(m,(196,146,116),(92,78,60),1.08,.25)
    f,H,F0=head(m,dict(jaw=1.12,chin=1.25,nose=1.35,wide=1.05,gaunt=.4,browup=-.25),(200,150,120),1650,.98,brow=(52,42,34),iris=(60,60,56),stub=.34)
    def slack(p):
        q=p-A(-.03,1.480,0);t=np.arctan2(p[:,2],-(p[:,0]+.01));r=np.hypot(q[:,0]*.92,q[:,2]);y=q[:,1]-.02*np.cos(t);d=np.hypot(r-.094,(y-.014)*.72)-(.026+.014*ss(1.6,.0,np.abs(t)));d=U(d,egg(p,(-.120,1.435,0),(.052,.078,.100),rot(-14)),.04);d=cut(d,egg(p,(-.05,1.545,0),(.068,.062,.070)),.02);s=side(p);return d+fold(s,[(-.16,1.48,0),(-.14,1.45,.05),(-.09,1.48,.10)],.012,.007)
    m.add('hoodback',slack,(-.21,1.32,-.17),(.12,1.58,.17),.0095,760,m.one(CH),HOOD,CLOTH)
    cr=lambda p:np.maximum(U(egg(p,(-1.0,6.0,0),(10.9,7.1,9.0)),loft(p,[(3.9,-.9,10.9,10.2,8.75),(6.5,-.9,10.8,10.2,8.75)],2.3),.8),4.0-p[:,1]);C=A(.012,1.655,0);CAP=(84,84,64);m.add('cap',H(cr),C+A(-.13,.02,-.10),C+A(.12,.15,.10),.0072,560,m.one(HD),CAP,CLOTH)
    br=lambda p:np.maximum(np.abs(p[:,1]-(5.7-.14*(p[:,0]-8.)-.055*p[:,2]**2))-.42,np.hypot((p[:,0]-6.2)/9.9,p[:,2]/8.3)*8.3-8.3);bm=H(lambda p:np.maximum(br(p),5.0-p[:,0]));m.add('cap',bm,C+A(.03,.0,-.10),C+A(.175,.08,.10),.0058,330,m.one(HD),(66,66,50),CLOTH)
    ha=lambda p:np.maximum(egg(p,(-1.3,3.4,0),(9.75,8.8,7.72)),np.maximum(-2.6-p[:,1],np.maximum(p[:,1]-5.,(p[:,0]+.4-.35*(p[:,1]+2)))));m.add('hair',H(ha),C+A(-.12,-.05,-.09),C+A(.06,.06,.09),.0065,240,m.one(HD),(62,50,40),HAIR)
    S=[(-.12,1.44,.105),(-.02,1.505,.110),(.07,1.47,.112),(.135,1.38,.114),(.155,1.27,.118),(.14,1.16,.150)];straps(m,m.fS,(40,42,44),S,.022,.010,340);shoulder(m,(58,72,76),HARD,260,.02,.11)
    m.plate('radio',[(-.026,-.045),(.026,-.045),(.026,.045),(-.026,.045)],(.158,1.33,-.105),(.25,0,1),(-.10,1,0),.014,m.one(CH),(52,62,68),HARD,edge=.12)
    a=m.a;h=m.W+a*.06;m.add('weapon',lambda p:np.minimum(cone(p,h-a*.17,h+a*.66,.0165,.021),np.minimum(cone(p,h+a*.64,h+a*.70,.030,.030),cone(p,h-a*.185,h-a*.165,.026,.026))),h+A(-.04,-.62,-.18),h+A(.04,.20,.52),.0075,340,m.one(HR),(120,92,78),METAL,shade=False)
    m.add('grip',lambda p:cone(p,h-a*.13,h+a*.10,.0205,.0205),h+A(-.04,-.14,-.14),h+A(.04,.14,.14),.0065,130,m.one(HR),(96,84,66),CLOTH,shade=False);return m.done(nod=9)
def gunner():
    m=Man();RED=(116,32,38);PANT=(46,54,68);DARK=(40,42,48);SK=(206,156,128);VIO=(205,70,255)
    trousers(m,PANT,None,1.0,.004,1600);boots(m,DARK,(18,18,22),.37,1.04,760,(98,102,112),1)
    def pad(p):q=side(p);K=m.K;d=box(q,K+A(.052,.0,0),(.026,.072,.050),rot(3),.016);d=np.maximum(d,(np.abs(q[:,1]-K[1])*.8+np.abs(q[:,2]-K[2])-.088));d=np.maximum(d,-(np.hypot(q[:,0]-K[0]+.012,q[:,2]-K[2])-.058));return d+fold(q,[K+A(.08,-.02,-.05),K+A(.085,-.026,.05)],.006,.005)
    m.add('pad',pad,(-.02,.40,-.21),(.13,.60,.21),.008,300,lambda v:(np.where(v[:,2]>0,SR,SL),)*2+(1.,),(112,118,130),METAL)
    tr=[(.910,0,0.126,0.132,0.180),(.925,0,0.132,0.136,0.184),(.965,0,.134,.130,.176),(1.045,.002,.132,.124,.170),(1.14,.004,.130,.116,.166),(1.24,.004,.134,.120,.176),(1.33,.002,.132,.124,.186),(1.40,-.004,.116,.118,.174),(1.45,-.012,.092,.104,.132),(1.49,-.014,.080,.090,.094),(1.515,-.014,.074,.082,.084)]
    sl=[(0,.077,.079,.073),(.07,.075,.077,.073),(.16,.067,.069,.066),(.25,.062,.064,.061),(.30,.063,.063,.061),(.36,.066,.066,.064),(.395,.064,.064,.062),(.405,.050,.050,.050)]
    F=coat(m,RED,tr,sl,2500,.045,None,LEATHER,opened(.026,.044));shirt(m,tr,(40,48,58));cuffs(m,(48,30,34),.375,.412,.0665)
    fa=lambda p:tube(side(p),m.S,m.a,X,[(.36,.044,.046,.044),(.42,.043,.045,.043),(.49,.035,.036,.034),(.55,.031,.032,.031)]);m.add('forearm',fa,(-.06,.95,-.60),(.06,1.20,.60),.008,300,lambda v:(np.where(v[:,2]>0,FR,FL),)*2+(1.,),SK,SKIN);cuffs(m,(36,38,44),.500,.545,.042,LEATHER)
    hands(m,SK,(36,38,44));hem=lambda v:(CH,HIP,.0);nk=lambda p:loft(p,[(.85,0,.130,.136,.178),(1.0,0,.130,.136,.178)],2.35);band(m,nk,'hem',.878,.920,0,(34,36,42),LEATHER,hem)
    m.plate('buckle',[(-.026,-.020),(.026,-.020),(.026,.020),(-.026,.020)],(.131,.899,0),(0,0,1),(0,1,0),.007,m.one(HIP),(150,156,166),METAL,edge=.15)
    def col(p):
        y=p[:,1]-1.445;r=np.hypot((p[:,0]+.010),p[:,2]);fl=.098+.22*np.clip(y,0,.12);t=np.arctan2(np.abs(p[:,2]),p[:,0]+.01);d=np.abs(r-fl)-.0075;top=.088+.012*np.cos(t);return np.maximum(np.maximum(d,np.maximum(-y,y-top)),(.62-t+.8*y)*.09)
    m.add('collar',col,(-.16,1.43,-.16),(.15,1.57,.16),.0075,480,m.one(CH),RED,LEATHER)
    f,H,F0=head(m,dict(jaw=.92,chin=.95,nose=1.),SK,1450,.95,brow=(24,22,26),iris=(70,60,80));C=A(.012,1.655,0)
    def mask(p):   # the cloth over nose and mouth, a point on the breast, a knot behind
        d=U(F0(p)-.55,egg(p,(3.2,-5.6,0),(8.0,6.2,6.6)),1.);q=side(p);d+=fold(q,[A(9.5,-3.5,0),A(6.,-6.5,5.),A(0,-5,7.)],.7,.45)+fold(q,[A(9.,-7.5,0),A(5.,-10.,4.)],.7,.4);d=U(d,path(p,[A(5.,-9.,0),A(9.2,-19.,0)],[5.2,.7]),1.5);return np.maximum(d,np.maximum(p[:,1]-(-1.0-.12*np.abs(p[:,2])-.10*np.maximum(-p[:,0],0)+.25*np.maximum(p[:,0]-7,0)),-19-p[:,1]+.9*np.maximum(5-p[:,0],0)+0))
    m.add('scarf',H(mask),C+A(-.13,-.21,-.10),C+A(.13,.01,.10),.0075,760,lambda v:(HD,CH,ss(1.47,1.55,v[:,1])),(138,28,34),CLOTH)
    kn=H(lambda p:np.minimum(egg(p,(-9.6,-2.6,0),(1.5,1.4,1.7)),U(cone(p,(-10,-2.8,.5),(-15.,-1.2,3.2),.7,1.5),cone(p,(-10,-3,-.5),(-14.,-6.4,-2.2),.7,1.5),.3)));m.add('scarf',kn,C+A(-.17,-.09,-.05),C+A(-.07,.02,.06),.006,170,m.one(HD),(138,28,34),CLOTH)
    rs=np.random.RandomState(3);sp=[];g=np.pi*(3-5**.5)
    for i in range(38):
        u=1-(i+.4)/38*.80;rr=np.sqrt(1-u*u);t=i*g;d=A(np.cos(t)*rr,u,np.sin(t)*rr)
        if u<.34 and d[0]>-.35:continue
        b=A(-1.0,3.9,0)+d*A(8.0,7.6,6.9);L=(3.2+2.4*rs.rand())*(.7+.35*u);e=b+nrm(d*A(.9,.75,.9)+A(.75 if d[0]>-.3 else -.35,.12,0)+(rs.rand(3)-.5)*.7)*L;sp.append((b,(b+e)/2+A(-.1,.8,0),e,1.7))
    base=lambda p:np.maximum(egg(p,(-1.3,3.7,0),(9.75,8.6,7.7)),np.maximum(6.6-p[:,1],-9.)*ss(-3.,-1.,p[:,0])+(1-ss(-3.,-1.,p[:,0]))*(-1.6-p[:,1]))
    locks(m,H,F0,sp,(34,36,42),900,base=base,k=.25,h=.0048)
    bd=H(lambda p:np.maximum(egg(p,(-.75,3.0,0),(10.6,10.2,8.35)),np.abs(p[:,1]-5.3-.09*p[:,0])-1.0));m.add('band',bd,C+A(-.13,.01,-.09),C+A(.115,.09,.09),.0062,300,m.one(HD),(44,46,54),LEATHER)
    gl=H(lambda p:np.maximum(egg(p,(-.4,4.6,0),(11.6,8.0,8.6)),np.maximum(np.abs(p[:,1]-6.2)-1.75+.25*np.exp(-(p[:,2]/1.)**2),np.maximum(5.0-p[:,0],np.abs(p[:,2])-5.6))));m.add('goggle',gl,C+A(.03,.03,-.07),C+A(.12,.09,.07),.0055,200,m.one(HD),(60,150,170),METAL)
    S=[(-.10,1.44,.105),(-.02,1.500,.108),(.065,1.47,.110),(.122,1.38,.112),(.142,1.28,.114),(.130,1.17,.135),(.05,1.10,.172)];straps(m,m.fS,(36,38,44),S);shoulder(m,(70,74,84),HARD,280,.0,.10)
    w=lambda v:(np.where(v[:,2]>0,TR,TL),)*2+(1.,);PF=lambda p:tube(side(p),m.J,nrm(m.K-m.J),X,[(-.03,.080,.096,.058),(.05,.086,.098,.070),(.14,.083,.090,.076),(.26,.071,.076,.069),(.43,.061,.060,.058)])-.001
    for s in(-1,1):m.line(PF,[m.J*A(1,1,s)+A(.05,-.10,.07*s),m.J*A(1,1,s)+A(.055,-.22,.055*s),m.J*A(1,1,s)+A(.03,-.33,.065*s)],.0034,w,VIO)
    for s in(-1,1):q=lambda t,u,o,s=s:(m.S+m.a*t+X*u+m.Z*o)*A(1,1,s);m.line(F,[q(.13,.0,.075),q(.24,.0,.065),q(.36,.0,.065)],.0034,m.wC,VIO)
    hol=lambda p:U(box(p,m.J+A(.0,-.155,-.098-2*m.J[2]+.0),(.034,.075,.017),rot(4),.012),box(p,m.J+A(.0,-.060,-.094-2*m.J[2]),(.016,.05,.010),None,.006),.01);o=m.J*A(1,1,-1);m.add('holster',hol,o+A(-.06,-.26,-.14),o+A(.06,.02,-.05),.008,180,m.one(TL),DARK,LEATHER)
    gun(m,(92,98,112),0,1.35,VIO);return m.done(nod=8)
MEN=dict(kai=kai,rusher=rusher,grunt=grunt,gunner=gunner)
def look(who,out,st='stand'):
    from PIL import Image
    m=MEN[who]();print(who,len(m.T),'triangles',len(m.V),'points');d={}
    for n,k in m.names:d[n]=d.get(n,0)+k
    print(d);r=[view(m,y,st) for y in(90,45,0,-90,-140)]+[view(m,y,st,w=420,h=760,S=1500,cy=1.60) for y in(90,45,0)];o=Image.new('RGB',(420*8,760))
    for i,q in enumerate(r):o.paste(q,(i*420,0))
    o.save(out)
if __name__=='__main__':
    if sys.argv[1]=='look':look(*sys.argv[2:])
    if sys.argv[1]=='pack':
        b64=lambda a:base64.b64encode(np.ascontiguousarray(a).tobytes()).decode();size=0
        for fn,men in(('a',('kai','rusher')),('b',('grunt','gunner'))):
            out=[]
            for who in men:
                m=MEN[who]();assert len(m.T)<=12000,(who,len(m.T))
                order=np.full(len(m.V),-1);k=0;ix=[]   # points in the order of their first use; a corner = how far back the point lies (255 = two more bytes say it)
                for i in m.T.reshape(-1):
                    if order[i]<0:order[i]=k;ix.append(0);k+=1
                    else:
                        d=k-order[i]
                        ix+= [d] if d<255 else [255,d&255,d>>8]
                o=np.argsort(np.where(order<0,1<<30,order),kind='stable')[:k];B=m.B[o];C=m.C[o];run=[]
                for c in C:
                    if run and run[-1][0]==int(c):run[-1][1]+=1
                    else:run.append([int(c),1])
                d=dict(v=2,g=1,n=len(m.T),p=b64(np.round(m.V[o]*16000).astype('<i2')),q=b64(np.round(m.NN[o]*127).astype(np.int8)),w=b64(np.stack([B[:,0],B[:,1],np.round(B[:,2]*255)],1).astype(np.uint8)),o=b64(np.clip(np.round(m.O[o]*160),0,255).astype(np.uint8)),c=sum(run,[]),l=[[*c,k] for c,k in m.pal],i=b64(np.array(ix,np.uint8)))
                out.append(who+':'+json.dumps(d,separators=(',',':')));print(who,len(m.T),'triangles',len(out[-1])//1024,'KB')
            js="// The men of the street as smooth solid bodies in flat colours; made by body-make/people.py pack (never by hand). How the card draws them: street-figs-glsl.js. Only with ?shot=1 until the owner has seen them.\nif(/[?&]shot=1/.test(location.search))window.STREETBODY=Object.assign(window.STREETBODY||{},{\n"+',\n'.join(out)+'});\n'
            open(os.path.dirname(os.path.abspath(__file__))+'/../street-people-'+fn+'.js','w').write(js);print(fn,len(js)//1024,'KB')
