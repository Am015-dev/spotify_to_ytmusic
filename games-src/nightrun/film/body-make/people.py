"""The four men of the street, sculpted: python3 people.py look <who> <out.png> [stand|guard]   |   python3 people.py pack   (-> ../street-people.js)"""
import sys,json,base64,os
from sculpt import *
X=A(1,0,0)
CLOTH,LEATHER,HARD,SKIN,HAIR,RUBBER,METAL,LIGHT,EYE=range(9)
def trousers(m,c,rows,wide=1.,baggy=0.,n=1500,name='pants'):
    a1=nrm(m.K-m.J);a2=nrm(m.N-m.K);L=np.linalg.norm(m.K-m.J)
    th=[(-.03,.084,.100,.080),(.05,.089,.100,.086),(.14,.083,.090,.080),(.26,.071,.076,.069),(.36,.063,.064,.060),(L,.061,.060,.058),(L+.03,.05,.05,.05)];sh=[(-.03,.05,.05,.05),(0,.060,.060,.058),(.08,.056,.066,.057),(.15,.054,.069,.056),(.22,.054+baggy*.6,.062+baggy,.054+baggy*.6),(.255,.052+baggy*.5,.058+baggy*.8,.052+baggy*.6),(.275,.046,.050,.046)]
    sc=lambda T:[(t,f*wide,b*wide,z*wide) for t,f,b,z in T]
    def F(p):
        q=side(p);d=U(tube(q,m.J,a1,X,sc(th)),tube(q,m.K,a2,X,sc(sh)),.045);h=loft(p,[(.80,0,.05,.05,.07),(.85,0,.096,.104,.135),(.91,-.002,.108,.120,.162),(.97,0,.108,.112,.158),(1.02,0,.106,.104,.150)],2.3);h=U(h,egg(q,(-.055,.885,.072),(.068,.075,.076)),.05);d=U(d,h,.05)
        K=m.K;d+=fold(q,[K+A(-.06,.012,-.05),K+A(-.066,.0,.0),K+A(-.05,.018,.055)],.011,.009)+fold(q,[K+A(-.055,-.028,-.05),K+A(-.066,-.036,.01),K+A(-.02,-.012,.062)],.010,.006)+fold(q,[K+A(-.055,.055,.05),K+A(.01,.045,.064),K+A(.055,.075,.02)],.011,.005)
        d+=fold(q,[(.10,.905,.018),(.075,.865,.055),(.03,.845,.10)],.012,.008)+fold(q,[(.095,.87,.012),(.085,.82,.05),(.065,.79,.095)],.011,.005)+fold(q,[(-.118,.835,.03),(-.11,.812,.08),(-.07,.815,.14)],.012,.007)
        N=m.N;d+=fold(q,[N+A(.06,.20,-.04),N+A(.055,.175,.02),N+A(-.02,.20,.06)],.011,.007)+fold(q,[N+A(-.075,.215,-.03),N+A(-.07,.19,.02),N+A(.0,.225,.062)],.012,.007);return d
    m.add(name,F,(-.17,.24,-.26),(.17,1.03,.26),.011,n,m.legw,c,CLOTH);return F
def boots(m,c,sole,top=.36,g=1.,n=900,laces=None):
    N=m.N
    def F(p):
        q=side(p);x=q[:,0]-N[0];z=q[:,2]-N[2];y=q[:,1];e=np.stack([x/g,y,z/g],1)
        s=loft(e,[(.05,-.012,.055,.060,.043),(.10,-.012,.050,.056,.042),(.15,-.010,.050,.054,.043),(.22,-.010,.052,.060,.048),(top-.02,-.010,.056,.066,.053),(top,-.010,.054,.064,.051)],2.2)
        f=U(cone(e,(-.045,.052,0),(.085,.046,.002),.044,.040),cone(e,(.085,.044,.002),(.150,.038,.004),.041,.034),.03);f=np.maximum(f,.020-y);d=U(s,f,.045);d+=fold(e,[(.050,.098,-.04),(.058,.092,0),(.05,.098,.04)],.008,.005)+fold(e,[(.045,.130,-.04),(.050,.125,0),(.04,.13,.04)],.008,.004);return d*min(g,1)
    w=lambda v:(np.where(v[:,2]>0,OR,OL),np.where(v[:,2]>0,SR,SL),1-ss(.09,.17,v[:,1]))
    m.add('boot',F,(-.14,.0,-.24),(.23,top+.02,.24),.0085,n,w,c,LEATHER)
    def S(p):q=side(p);x=(q[:,0]-N[0])/g;z=(q[:,2]-N[2])/g;y=q[:,1];d=U(U(np.hypot(x+.045,z)-.043,np.hypot(x-.145,z-.004)-.040),box(np.stack([x,y*0,z],1),(.05,0,.002),(.095,.1,.044),None,.02),.03);return np.maximum(d,np.maximum(y-.026+.006*np.exp(-((x-.045)/.03)**2),.001-y))
    m.add('sole',S,(-.14,-.01,-.24),(.23,.05,.24),.0075,360,w,sole,RUBBER)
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
        d+=fold(q,[E+X*.045-Zl*.035-m.a*.012,E+X*.058-m.a*.004,E+X*.035+Zl*.045-m.a*.022],.010,.008)+fold(q,[E+X*.04-Zl*.04+m.a*.022,E+X*.055+m.a*.028,E+X*.02+Zl*.05+m.a*.012],.010,.006)+fold(q,[E+X*.01-Zl*.055-m.a*.045,E+X*.05-Zl*.02-m.a*.05,E+X*.045+Zl*.035-m.a*.07],.012,.005)
        W=m.W;d+=fold(q,[W-m.a*.055+X*.045-Zl*.02,W-m.a*.065+Zl*.045,W-m.a*.048-X*.04],.009,.005)+fold(q,[W-m.a*.09-X*.045,W-m.a*.082-Zl*.045,W-m.a*.10+X*.045],.010,.004);return d
    def F(p):
        q=side(p);d=U(fT(p),fA(p),k);d+=fold(q,[(.075,1.30,.150),(.055,1.36,.165),(.045,1.43,.150)],.013,.006)+fold(q,[(-.085,1.28,.150),(-.075,1.36,.165),(-.05,1.42,.155)],.013,.006)
        if folds:d+=folds(p,q)
        return cutaway(p,d) if cutaway else d
    lo=trunk[0][0];m.add(name,F,(-.19,lo-.02,-.62),(.20,1.56,.62),.0125,n,m.coatw(fT,fA),c,stuff);m.fT,m.fA,m.fC=fT,fA,F;m.wC=m.coatw(fT,fA);return F
def band(m,F,name,y0,y1,out,c,stuff,w,n=260,extra=None):   # a ring round the trunk that follows the cloth
    f=lambda p:np.maximum(F(p)-out,np.maximum(y0-p[:,1],p[:,1]-y1))
    m.add(name,f,(-.2,y0-.01,-.22),(.2,y1+.01,.22),.009,n,w,c,stuff)
def cuffs(m,c,t0,t1,r,stuff=CLOTH,n=260,e=.008):
    def f(p):q=side(p);t=(q-m.S)@m.a;d=np.linalg.norm(q-m.S-t[:,None]*m.a,axis=1)-r+.0012*np.cos(8*np.pi*(t-t0)/(t1-t0));return np.maximum(d,np.abs(t-(t0+t1)/2)-(t1-t0)/2)
    o=m.S+m.a*(t0+t1)/2;m.add('cuff',f,(-.08,o[1]-.09,-o[2]-.09),(.08,o[1]+.09,o[2]+.09),e,n,lambda v:(np.where(v[:,2]>0,FR,FL),)*2+(1.,),c,stuff)
def hands(m,skin,glove=None,g=1.,open_=.55,n=620):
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
    m.add('head',F,lo,hi,.0052,n,w,skin,SKIN,paint)
    for s in(-1,1):   # the eye: white, dark iris, a dark upper lid line and the brow as one strong stroke
        e=H(lambda p,s=s:ball(p,(6.05,.42,3.15*s),1.52));m.add('eye',e,A(c)+A(.045,-.014,.031*s-.02)*hs,A(c)+A(.08,.022,.031*s+.02)*hs,.0035,90,m.one(HD),(196,192,184),EYE,shade=False)
        i=H(lambda p,s=s:np.maximum(ball(p,(6.10,.42,3.15*s),1.55),np.hypot(p[:,1]-.46,p[:,2]-(3.05*s))-.62));m.add('iris',i,A(c)+A(.068,-.006,.0305*s-.009)*hs,A(c)+A(.08,.014,.0305*s+.009)*hs,.0016,50,m.one(HD),iris,EYE,shade=False)
        P=[A(7.75,.98,1.75*s),A(8.0,1.12,2.7*s),A(7.5,1.0,3.8*s),A(6.6,.45,4.75*s)];toW=lambda P:[A(c)+q*.01*hs for q in P]
        if lash:m.line(F,toW(P),.0017,m.one(HD),(16,12,12),HAIR,step=.006)
        b=o.get('browup',0.);bf=H(lambda p,s=s:np.maximum(F0(p)-.28,-U(-path(p,[A(8.6,2.25+b,1.0*s),A(8.6,3.15+b,2.9*s),A(6.4,3.15+b,5.3*s)],[.50,.55,.22]),9.*np.ones(len(p)))) if 0 else np.maximum(F0(p)-.30,path(p,[A(8.6,2.15+b,1.0*s),A(8.6,3.05+b,3.0*s),A(6.4,3.05+b,5.3*s)],[.9,.95,.75])*0+np.abs(p[:,1]-(2.35+b+.42*(np.abs(p[:,2])-1.0)-.13*np.maximum(np.abs(p[:,2])-3.2,0)**2))-.50+.09*np.maximum(np.abs(p[:,2])-2.5,0)))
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
    a=m.a;Z=np.cross(a,X);R=np.stack([a,X,Z],1);h=m.W+a*.06
    q=lambda p:(p-h)@R
    def f(p):   # a broad blade with a slanted point, thick back, thin edge
        q_=q(p);x,y,z=q_.T;w=np.maximum(np.maximum(-y-.024,y-.022),np.maximum(.070-x,(x-.385+(.022-y)*-1.5*0+(y+.024)*1.55)*.55));return np.maximum(w,np.abs(z)-(.0052*ss(-.026,.004,y)+.0006))
    m.add('weapon',f,h+A(-.05,-.33,-.02),h+A(.05,.02,.27),.0042,260,m.one(HR),c,METAL,shade=False)
    g=lambda p:U(cone(p,h-a*.075,h+a*.05,.015,.015),box(p,h+a*.060,(.007,.040,.012),R,.004),.004);m.add('grip',g,h+A(-.06,-.10,-.09),h+A(.06,.09,.09),.0055,200,m.one(HR),grip,RUBBER,shade=False)
def sack(m,c,c2,parts,n=700,stuff=CLOTH):   # a rucksack: rounded soft boxes
    def f(p):
        d=None
        for ce,h,k in parts:q=box(p,ce,h,None,k);d=q if d is None else U(d,q,.018)
        return d
    m.add('pack',f,(-.44,1.0,-.27),(-.08,1.58,.27),.011,n,m.one(CH),c,stuff);return f
def straps(m,F,c,pts,r=.02,out=.010,n=420,w=None):
    for s in(-1,1):
        P=[A(q)*A(1,1,s) for q in pts]
        f=lambda p,P=P:np.maximum(np.maximum(path(p,P,[r]*len(P)),F(p)-out),-F(p)-.006);lo=np.min(P,0)-.04;hi=np.max(P,0)+.04;m.add('strap',f,lo,hi,.0068,n//2,w or m.one(CH),c,LEATHER)
def kai():
    m=Man();TEAL=(70,255,205);NAVY=(44,60,84);PANT=(50,52,54);DARK=(30,34,42)
    trousers(m,PANT,None,1.0,.012);boots(m,DARK,(16,17,20),.34);kneepad(m,(46,54,66))
    tr=[(.950,0,.116,.112,.150),(.965,0,.124,.120,.160),(1.00,0,.132,.124,.166),(1.06,.002,.132,.120,.163),(1.14,.004,.128,.114,.160),(1.24,.004,.132,.118,.170),(1.33,.002,.130,.122,.178),(1.40,-.004,.114,.116,.168),(1.45,-.012,.092,.102,.128),(1.49,-.014,.080,.088,.092),(1.515,-.014,.074,.080,.082)]
    sl=[(0,.072,.074,.068),(.07,.070,.072,.067),(.16,.063,.064,.061),(.25,.058,.060,.057),(.30,.058,.058,.056),(.38,.056,.057,.054),(.46,.051,.052,.050),(.50,.046,.046,.045),(.515,.038,.038,.038)]
    fo=lambda p,q:fold(q,[(.125,1.03,.03),(.128,1.05,.08),(.10,1.09,.14)],.014,.006)+fold(q,[(-.115,1.03,.02),(-.11,1.06,.09),(-.07,1.10,.15)],.014,.006)+fold(q,[(.0,1.03,.17),(.02,1.08,.165),(-.02,1.13,.16)],.013,.005)
    F=coat(m,NAVY,tr,sl,2300,folds=fo);hem=lambda v:(CH,HIP,.0)
    band(m,lambda p:loft(p,[(.90,0,.112,.112,.152),(1.0,0,.112,.112,.152)],2.35),'hem',.925,.962,0,(34,46,64),CLOTH,hem);cuffs(m,(34,46,64),.500,.535,.041);hands(m,(206,152,122),(28,31,38))
    # the stiff collar, open in front
    def col(p):
        y=p[:,1]-1.455;r=np.hypot((p[:,0]+.010)/(1.0),p[:,2]);fl=.092+.10*np.clip(y,0,.1);t=np.arctan2(np.abs(p[:,2]),p[:,0]+.01);d=np.abs(r-fl)-.007;top=.078+.012*np.cos(t);return np.maximum(np.maximum(d,np.maximum(-y,y-top)),(.40-t+.5*y)*.09)
    m.add('collar',col,(-.14,1.44,-.14),(.13,1.56,.14),.0075,620,m.one(CH),NAVY,CLOTH)
    H0=dict(jaw=.92,chin=.95,nose=.95);f,H,F0=head(m,H0,(214,160,130),1700,.95,brow=(30,28,30),iris=(38,70,72))
    ho=lambda p:p-A(.012,1.655,0)
    def hood(p):
        q=ho(p);x,y,z=q.T;d=egg(q,(-.022,.030,0),(.122,.120,.096));d=U(d,egg(q,(-.095,.045,0),(.060,.070,.055),rot(24)),.05);d=U(d,loft(q,[(-.185,-.018,.090,.112,.104),(-.15,-.018,.092,.112,.104),(-.09,-.016,.090,.098,.094),(-.03,-.018,.09,.096,.094),(.03,-.02,.09,.09,.088)],2.1),.035);d-=.006*np.exp(-(z/.009)**2)*ss(-.02,.05,y)*0
        inn=U(egg(q,(-.004,.020,0),(.108,.108,.083)),loft(q,[(-.20,-.004,.10,.085,.085),(-.09,0,.10,.082,.080),(.02,0,.10,.08,.08)],2.1),.02);d=cut(d,inn,.006)
        rim=x-(.066+.030*ss(-.02,.11,y)-.055*ss(-.04,-.17,y));d=np.maximum(d,rim);s=side(q)
        d+=fold(s,[(-.05,.140,.0),(-.09,.09,.0),(-.125,.02,.0),(-.115,-.06,.0)],.006,.005)+fold(s,[(.02,-.05,.095),(-.05,-.03,.095),(-.11,.0,.05)],.014,.007)+fold(s,[(.0,-.10,.095),(-.06,-.085,.09),(-.11,-.07,.03)],.012,.006)+fold(s,[(.04,.03,.09),(-.02,.06,.085),(-.08,.07,.055)],.014,.005);return d
    m.add('hood',hood,(-.19,1.46,-.14),(.13,1.82,.14),.0085,1250,lambda v:(HD,CH,ss(1.485,1.56,v[:,1])),(38,54,74),CLOTH)
    fr=[((6.,7.6,z),(9.2,6.2,z*1.12+.3*j),(9.9,3.4+.5*(i%3),z*1.3+.7*j),1.25) for i,(z,j) in enumerate(((-4.6,-1),(-2.9,1),(-1.2,-1),(.6,1),(2.4,1),(4.3,1)))]+[((3.6,6.0,6.0*s),(5.6,3.2,6.7*s),(5.8,-.6,6.6*s),.95) for s in(-1,1)]
    locks(m,H,F0,fr,(26,26,32),520,lo=(-.02,-.03,-.09),hi=(.13,.12,.09))
    P=sack(m,(36,44,54),0,[((-.195,1.265,0),(.070,.165,.130),.040),((-.270,1.185,0),(.036,.085,.100),.026),((-.205,1.420,0),(.062,.032,.118),.026)],760)
    S=[(-.10,1.44,.095),(-.02,1.497,.100),(.06,1.47,.105),(.115,1.38,.108),(.135,1.28,.112),(.125,1.17,.130),(.05,1.09,.165),(-.06,1.08,.160)];straps(m,F,(28,32,40),S)
    wc=m.wC;m.line(F,[(.145,.985,0),(.145,1.2,0),(.13,1.40,0)],.0032,wc,TEAL)                                             # zip
    h=lambda p:loft(p,[(.90,0,.112,.112,.152),(1.0,0,.112,.112,.152)],2.35);an=np.linspace(0,2*np.pi,30)[:-1];m.line(h,[(.115*np.cos(t),.944,.155*np.sin(t)) for t in an],.0042,hem,TEAL,closed=True)
    for s in(-1,1):
        q=lambda t,u,o:(m.S+m.a*t+X*u+m.Z*o)*A(1,1,s)
        m.line(F,[q(-.03,.0,.07),q(.10,.0,.075),q(.28,.0,.065),q(.49,.0,.055)],.0036,wc,TEAL);m.line(F,[(.13,1.10,.075*s),(.135,1.155,.105*s)],.0030,wc,TEAL)
    ct=np.linspace(.52,2*np.pi-.52,26);m.line(lambda p:np.linalg.norm(p-A(0,1.45,0),axis=1)*0+np.hypot(p[:,0]+.010,p[:,2])-.1015,[(-.010+.1015*np.cos(t),1.533+.012*np.cos(t)-.002,.1015*np.sin(t)) for t in ct],.0034,m.one(CH),TEAL)
    m.line(P,[(-.31,1.245,-.075),(-.31,1.245,.075),(-.31,1.125,.075),(-.31,1.125,-.075)],.0034,m.one(CH),TEAL,closed=True)
    hol=lambda p:U(box(p,m.J+A(.0,-.155,.098),(.034,.075,.017),rot(4),.012),box(p,m.J+A(.0,-.060,.094),(.016,.05,.010),None,.006),.01);m.add('holster',hol,m.J+A(-.06,-.26,.05),m.J+A(.06,.02,.14),.008,220,m.one(TR),DARK,LEATHER)
    gun(m,(58,66,80),0);return m.done()
def rusher():
    m=Man();GREEN=(86,132,58);PANT=(54,60,62);DARK=(38,42,46)
    trousers(m,PANT,None,1.0,.014);boots(m,DARK,(18,20,22),.30,1.02);kneepad(m,(70,84,92))
    tr=[(.945,0,.116,.112,.150),(.965,0,.126,.120,.162),(1.00,.002,.136,.124,.168),(1.06,.004,.136,.120,.166),(1.14,.004,.130,.116,.162),(1.24,.002,.130,.120,.170),(1.33,-.002,.126,.124,.178),(1.40,-.008,.108,.118,.166),(1.45,-.016,.086,.104,.124),(1.49,-.018,.074,.088,.088),(1.505,-.018,.070,.084,.080)]
    sl=[(0,.074,.076,.069),(.07,.073,.075,.070),(.16,.067,.068,.065),(.25,.061,.063,.060),(.30,.061,.061,.059),(.38,.060,.060,.057),(.45,.055,.056,.053),(.49,.047,.047,.046),(.505,.040,.040,.040)]
    fo=lambda p,q:fold(q,[(.13,1.03,.03),(.13,1.05,.08),(.10,1.09,.14)],.014,.007)+fold(q,[(-.115,1.03,.02),(-.11,1.06,.09),(-.07,1.10,.15)],.014,.006)+fold(q,[(.0,1.03,.17),(.02,1.08,.165),(-.02,1.13,.16)],.013,.005)
    F=coat(m,GREEN,tr,sl,2300,folds=fo);hem=lambda v:(CH,HIP,.0);band(m,lambda p:loft(p,[(.90,0,.112,.112,.152),(1.0,0,.112,.112,.152)],2.35),'hem',.918,.958,0,(66,102,46),CLOTH,hem);cuffs(m,(66,102,46),.490,.530,.043)
    pk=lambda p:np.maximum(np.maximum(F(p)-.007,-F(p)-.004),np.maximum(np.abs(p[:,1]-1.055)-.060,np.maximum(np.abs(p[:,2])-.105+.55*np.maximum(p[:,1]-1.045,0),-p[:,0])));m.add('pocket',pk,(.05,.98,-.12),(.17,1.13,.12),.0085,260,m.wC,(78,120,53),CLOTH)
    hands(m,(212,160,134))
    f,H,F0=head(m,dict(jaw=.88,chin=1.05,nose=1.1,gaunt=.5),(218,166,138),1800,.96,brow=(74,58,36),iris=(70,100,90),stub=.12)
    def slack(p):   # the hood lies on his back
        q=p-A(-.03,1.475,0);t=np.arctan2(p[:,2],-(p[:,0]+.01));r=np.hypot(q[:,0]*.95,q[:,2]);y=q[:,1]-.02*np.cos(t);d=np.hypot(r-.088,(y-.012)*.72)-(.026+.014*ss(1.6,.0,np.abs(t)));d=U(d,egg(p,(-.112,1.425,0),(.050,.075,.095),rot(-14)),.04);d=cut(d,egg(p,(-.05,1.535,0),(.066,.060,.066)),.02);s=side(p);return d+fold(s,[(-.15,1.47,0),(-.13,1.44,.05),(-.09,1.47,.10)],.012,.007)
    m.add('hoodback',slack,(-.20,1.32,-.16),(.12,1.57,.16),.0095,760,m.one(CH),GREEN,CLOTH)
    rs=np.random.RandomState(5);sp=[];g=np.pi*(3-5**.5)
    for i in range(46):
        u=1-(i+.4)/46*.86;rr=np.sqrt(1-u*u);t=i*g;d=A(np.cos(t)*rr,u,np.sin(t)*rr)
        if d[0]>.55 and u<.42 or u<.22 and d[0]>-.1:continue
        b=A(-1.0,3.9,0)+d*A(8.2,7.6,6.9);L=(2.6+2.0*rs.rand())*(.55+.45*u+.25*max(d[0],0));e=b+nrm(d*A(1,1.1,1)+A(.42,.25,0)+(rs.rand(3)-.5)*.5)*L;sp.append((b,(b+e)/2+A(-.25,.35,0),e,1.55))
    base=lambda p:np.maximum(egg(p,(-1.3,3.7,0),(9.75,8.6,7.75)),np.maximum(5.4-p[:,1]-.0*p[:,0],0)*0+(4.6-p[:,1]+np.maximum(p[:,0]+1.,0)*.40-np.maximum(-p[:,0]-3.,0)*1.1)*.8)
    locks(m,H,F0,sp,(150,130,80),1500,base=base)
    bd=H(lambda p:np.maximum(egg(p,(-1.0,3.0,0),(9.95,9.6,7.85))*1.,np.abs(p[:,1]-4.7-.10*p[:,0])-1.15));m.add('band',bd,A(.012,1.655,0)+A(-.12,.01,-.09),A(.012,1.655,0)+A(.11,.09,.09),.0062,380,m.one(HD),(44,72,70),CLOTH)
    P=sack(m,(40,46,50),0,[((-.185,1.235,0),(.058,.145,.118),.036),((-.246,1.175,0),(.028,.070,.085),.022)],600)
    S=[(-.10,1.44,.095),(-.02,1.497,.100),(.06,1.47,.105),(.115,1.38,.108),(.135,1.28,.112),(.125,1.17,.130),(.05,1.09,.165),(-.06,1.08,.160)];straps(m,F,(34,38,42),S)
    el=lambda p:(lambda q:np.maximum(m.fA(p)-.010,np.maximum(np.abs((q-m.E)@m.a)-.042,-((q-m.E)@m.Z)*.8-((q-m.E)@X)*-.6)))(side(p));m.add('elbow',el,(-.10,1.08,-.50),(.10,1.32,.50),.0085,300,lambda v:(np.where(v[:,2]>0,FR,FL),np.where(v[:,2]>0,UR,UL),.5),(60,72,78),HARD)
    blade(m,(176,196,206),(30,32,34));return m.done()
MEN=dict(kai=kai,rusher=rusher)
def look(who,out,st='stand'):
    from PIL import Image
    m=MEN[who]();print(who,len(m.T),'triangles',len(m.V),'points');d={}
    for n,k in m.names:d[n]=d.get(n,0)+k
    print(d);r=[view(m,y,st) for y in(90,45,0,-90,-140)]+[view(m,y,st,w=420,h=760,S=1500,cy=1.60) for y in(90,45,0)];o=Image.new('RGB',(420*8,760))
    for i,q in enumerate(r):o.paste(q,(i*420,0))
    o.save(out)
if __name__=='__main__':
    if sys.argv[1]=='look':look(*sys.argv[2:])
