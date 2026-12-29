"""Kai as in his drawings, for a camera two metres behind him: short wet jacket with a high collar and piping, hood out of the collar, rucksack, holster on thigh straps, knee shells, laced boots."""
from real import *
from people import head,locks,gun,hands
def kai():
    m=Man();m.q=.525;TEAL=(70,255,205);NAVY=(40,52,72);PANT=(62,64,56);DARK=(32,34,40);WEB=(30,32,36);one=m.one
    S=[(-.105,1.43,.095),(-.03,1.500,.100),(.055,1.475,.105),(.115,1.385,.110),(.140,1.28,.116),(.132,1.17,.135),(.06,1.10,.172),(-.05,1.095,.170),(-.135,1.13,.120)]
    TP=lambda y:[m.J+A(.085*np.cos(t),y+.030*np.cos(t),.082*np.sin(t)) for t in np.linspace(0,2*np.pi,13)]
    thigh=lambda q:sum(press(q,TP(y),.015,.0055) for y in(-.115,-.200))*(q[:,2]>0)
    P=breeches(m,PANT,5200,2,1.0,.007,extra=thigh);laced(m,DARK,(17,17,19),1500,.345)
    knee(m,(46,54,64))
    tr=[(.915,0,.124,.134,.178),(.935,0,.134,.144,.188),(.965,0,.146,.152,.198),(1.0,.002,.148,.148,.196),(1.05,.003,.144,.136,.184),(1.14,.004,.134,.120,.168),(1.24,.004,.136,.122,.174),(1.33,.002,.132,.124,.180),(1.40,-.004,.116,.118,.170),(1.45,-.012,.094,.104,.130),(1.49,-.014,.082,.090,.094),(1.515,-.014,.076,.082,.084)]
    sl=[(0,.076,.079,.072),(.07,.074,.077,.072),(.16,.068,.070,.066),(.25,.064,.067,.063),(.30,.064,.064,.062),(.38,.064,.065,.062),(.44,.064,.066,.062),(.475,.060,.061,.058),(.495,.048,.048,.047),(.515,.040,.040,.040)]
    throat=lambda p,d:cut(d,np.maximum(np.abs(p[:,2])-.052*ss(1.33,1.47,p[:,1]),np.maximum(1.33-p[:,1],.030-p[:,0])),.004)
    F=jacket(m,NAVY,tr,sl,8800,1,LEATHER,strap=S,heavy=1.55,cutaway=throat);m.add('shirt',lambda p:np.maximum(loft(p,[(y,x,a-.013,b-.013,z-.013) for y,x,a,b,z in tr],2.35),np.maximum(.02-p[:,0],1.30-p[:,1])),(0,1.28,-.1),(.17,1.53,.1),.011,200,one(CH),(38,42,46),CLOTH);wc=m.wC;F0=m.fS;hem=lambda v:(CH,HIP,.0)
    rib=lambda p:.0016*np.cos(np.arctan2(p[:,2]*.72,p[:,0])*78);HE=lambda p:loft(p,[(.85,0,.129,.139,.182),(1.0,0,.129,.139,.182)],2.35)
    m.add('hem',lambda p:np.maximum(HE(p)+rib(p),np.abs(p[:,1]-.900)-.021),(-.2,.87,-.22),(.2,.93,.22),.0072,820,hem,(30,38,52),CLOTH)
    def cu(p):q=side(p);v=q-m.S;t=v@m.a;v=v-t[:,None]*m.a;r=np.linalg.norm(v,axis=1);an=np.arctan2(v@m.Z,v@X);return np.maximum(r-.0425+.0013*np.cos(an*30),np.abs(t-.512)-.019)
    o=m.S+m.a*.512;m.add('cuff',cu,(-.06,o[1]-.06,-o[2]-.06),(.06,o[1]+.06,o[2]+.06),.0062,560,lambda v:(np.where(v[:,2]>0,FR,FL),)*2+(1.,),(30,38,52),CLOTH)
    hands(m,(206,152,122),(30,32,38),1.0,.55,900)
    for s in(1,-1):   # glove: strap with a plate, a pad on every knuckle
        M=A(1,1,s);b=HR if s>0 else HL;W=m.W*M;a,Z=m.a*M,m.Z*M;R=np.stack([a,X,Z],1);m.add('glove',lambda p:np.maximum(np.abs((p-W)@a-.004)-.013,np.linalg.norm(p-W-((p-W)@a)[:,None]*a,axis=1)-.0375),W-.06,W+.06,.0055,200,one(b),(24,25,29),LEATHER)
        for u in(.030,.010,-.010,-.029):c=W+a*.086+X*u+Z*.030;m.add('knuckle',lambda p,c=c:box(p,c,(.012,.0085,.0065),R,.005),c-.022,c+.022,.0050,56,one(b),(58,64,74),HARD)
    # the collar: high, stiff, lined, open in front, folded outwards at its rim
    def colr(p,o,i,tp=0):
        y=p[:,1]-1.440;r=np.hypot((p[:,0]+.012),p[:,2]*.97);t=np.arctan2(np.abs(p[:,2]),p[:,0]+.012);fl=.090+.16*np.clip(y,0,.12)+.10*np.clip(y-.07,0,1);top=.108+.014*np.cos(t)-tp;return np.maximum(np.maximum(np.maximum(r-fl-o,fl+i-r),np.maximum(-y-.005,y-top)),(.46-t+1.2*np.clip(y,0,1))*.10)
    cl=lambda p:colr(p,.0065,-.0065)+lump(p,16,9)*.0012;m.add('collar',cl,(-.17,1.42,-.16),(.15,1.58,.16),.0066,1300,one(CH),NAVY,LEATHER)
    f,H,FH=head(m,dict(jaw=.86,chin=.88,nose=.72,gaunt=-.75,browt=.30,browup=.12),(214,160,130),3200,.95,brow=(30,28,30),iris=(38,70,72))
    ho=lambda p:p-A(.012,1.655,0);K=Folds()
    for s in(1,-1):
        for Pt,q in((((.045,-.060,.110),(-.03,-.052,.116),(-.10,-.018,.075)),.0100),(((.02,-.112,.10),(-.06,-.100,.092),(-.115,-.070,.03)),.0110),(((.080,.050,.100),(.02,.080,.095),(-.03,.075,.095)),.0065),(((-.03,.045,.108),(-.085,.020,.085),(-.125,-.035,.030)),.0080)):K.add([(A(v)+A(.006*s,.011*s*(q*100-.8),0))*A(1,1,s) for v in Pt],.0125,q*(1.15 if s>0 else .8),(0,1,.2*s),.8)
    def hood0(p):
        q=ho(p);d=egg(q,(-.006,.028,0),(.142,.128,.115));d=U(d,egg(q,(-.100,.058,0),(.056,.060,.050),rot(30)),.07);return U(d,loft(q,[(-.20,-.018,.10,.112,.108),(-.165,-.018,.10,.112,.106),(-.10,-.012,.11,.106,.102),(-.03,-.008,.12,.106,.104),(.04,-.006,.12,.112,.106)],2.1),.03)
    cf=Folds();[cf.c.append(c) for c in K.c];snap(cf,lambda p:hood0(p+A(.012,1.655,0)))
    face_=lambda q:q[:,0]-(.078+.034*ss(-.02,.11,q[:,1])-.050*ss(-.04,-.17,q[:,1]))
    def hood(p):
        q=ho(p);d=hood0(p);I=np.where(np.abs(d)<.05)[0];d[I]+=cf(q[I])+lump(q[I],10,31)*.0022+lump(q[I],24,32)*.0012;d[I]+=.0035*np.exp(-(q[I,2]/.0040)**2)-.0022*np.exp(-((np.abs(q[I,2])-.0085)/.0045)**2)
        inn=U(egg(q,(.006,.022,0),(.126,.112,.100)),loft(q,[(-.24,-.004,.12,.094,.092),(-.09,0,.12,.090,.090),(.03,0,.12,.09,.091)],2.1),.02);return np.maximum(cut(d,inn,.006),face_(q))
    hw=lambda v:(HD,CH,ss(1.485,1.56,v[:,1]));HC=(36,48,66);m.add('hood',hood,(-.21,1.45,-.16),(.16,1.84,.16),.0072,3300,hw,HC,CLOTH)
    over(m,hood0,'hoodhem',lambda p:np.abs(face_(ho(p))+.012)-.012,.0065,(-.04,1.47,-.14),(.15,1.82,.14),.0066,620,hw,HC,CLOTH,.012)
    fr=[((4.5,8.6,z),(9.2,7.2,z*1.12+.3*j),(10.3,2.9+.7*(i%3),z*1.3+.8*j),1.15) for i,(z,j) in enumerate(((-5.0,-1),(-3.9,1),(-2.7,-1),(-1.5,1),(-.2,-1),(1.1,1),(2.4,1),(3.6,-1),(4.8,1)))]+[((3.6,6.0,6.0*s),(5.8,3.2,6.8*s),(6.0,-1.2,6.7*s),.9) for s in(-1,1)]+[((4.6,5.4,5.4*s),(7.4,3.8,5.9*s),(7.6,.6,6.2*s),.8) for s in(-1,1)]
    locks(m,H,FH,fr,(26,26,32),900,lo=(-.02,-.04,-.09),hi=(.13,.12,.09),h=.0048,k=.25)
    # rucksack: soft body, stiff lid, front pocket under a flap, side bags, webbing that cuts in, buckles, a loop, a lamp
    PC=(40,46,52);PD=(30,34,40);ch=one(CH);kr=Folds();r=np.random.RandomState(5)
    for i in range(16):y=1.10+.28*r.rand();z=.12*(1 if i%2 else -1);x=-.16-.09*r.rand();kr.add([(x+.03,y,z),(x-.02,y+.010*r.randn(),z),(-.262,y+.02*r.randn(),z*.8),(-.262,y+.03*r.randn(),z*.35)],.0095,.0070,(0,1,0),.5)
    pk0=lambda p:U(box(p,(-.190,1.225,0),(.068,.165,.122),None,.032),egg(p,(-.225,1.16,0),(.050,.105,.108)),.03);snap(kr,pk0)
    V=lambda p,z0:np.exp(-((np.abs(p[:,2])-z0)/.013)**4)
    def pk(p):d=pk0(p);I=np.where(np.abs(d)<.05)[0];q=p[I];d[I]+=kr(q)+lump(q,13,41)*.0024+.0045*V(q,.066)*(q[:,0]<-.2);return d
    m.add('pack',pk,(-.30,1.03,-.15),(-.10,1.42,.15),.0082,1100,ch,PC,CLOTH)
    lid0=lambda p:cut(box(p,(-.205,1.412,0),(.088,.050,.130),rot(10),.026),box(p,(-.18,1.335,0),(.062,.05,.112),rot(6),.01),.01);lid=lambda p:lid0(p)+lump(p,15,43)*.0016;m.add('lid',lid,(-.32,1.33,-.16),(-.09,1.49,.16),.0072,620,ch,(48,55,64),LEATHER)
    fp0=lambda p:box(p,(-.268,1.140,0),(.030,.070,.088),rot(-3),.020);fp=lambda p:fp0(p)+lump(p,18,44)*.0022;m.add('pocket',fp,(-.32,1.05,-.11),(-.22,1.23,.11),.0070,420,ch,PC,CLOTH)
    fl=lambda p:np.maximum(1.165-.012*np.cos(p[:,2]*22)-p[:,1],p[:,1]-1.235);over(m,fp0,'flap',fl,.0060,(-.32,1.13,-.11),(-.22,1.24,.11),.0056,360,ch,(48,55,64),LEATHER)
    for s in(1,-1):
        b0=lambda p,s=s:box(p,(-.190,1.155,.146*s),(.050,.082,.028),None,.020);m.add('bag',lambda p,b0=b0,s=s:b0(p)+lump(p,16,45+s)*.0024,(-.26,1.05,.146*s-.05),(-.12,1.26,.146*s+.05),.0070,300,ch,(44,51,58),CLOTH)
        over(m,b0,'flap',lambda p:np.maximum(1.190-p[:,1],p[:,1]-1.245),.0055,(-.26,1.17,.146*s-.05),(-.12,1.25,.146*s+.05),.0056,190,ch,(52,59,68),LEATHER)
        over(m,b0,'web',lambda p:np.maximum(np.abs(p[:,0]+.19)-.008,1.10-p[:,1]),.0085,(-.21,1.09,.146*s-.05),(-.17,1.25,.146*s+.05),.0050,120,ch,WEB,LEATHER);buckle(m,(-.19,1.165,.184*s),X,Y,.0135,.0115,(120,124,130),ch,.0035)
        z=.066*s;w_=U
        body=lambda p:np.minimum(np.minimum(pk0(p),lid0(p)),fp0(p));over(m,body,'web',lambda p,z=z:np.maximum(np.abs(p[:,2]-z)-.0115,p[:,0]+.205),.0060,(-.33,1.04,z-.02),(-.19,1.48,z+.02),.0054,460,ch,WEB,LEATHER,.006)
        buckle(m,on_skin(body,[(-.31,1.310,z)],.009)[0],(0,0,1),(.05,1,0),.0170,.0145,(120,124,130),ch);buckle(m,on_skin(body,[(-.33,1.150,z)],.009)[0],(0,0,1),(.05,1,0),.0165,.0130,(120,124,130),ch)
        g_=on_skin(body,[(-.31,1.255,z*1.02)],.010)[0];m.add('web',lambda p,g_=g_:box(p,g_-A(.004,.012,0),(.0022,.028,.0100),rot(-8,0,0),.002),g_-.05,g_+.05,.0050,60,ch,WEB,LEATHER)   # a loose end
    m.line(lid0,[(-.195,1.47,-.030),(-.215,1.47,.0),(-.195,1.47,.030)],.0055,ch,WEB,LEATHER,.02,1.9)
    for s in(1,-1):seam(m,pk0,[(-.25,1.08,.117*s),(-.255,1.22,.118*s),(-.25,1.36,.117*s)],PD,ch,.0032)
    lamp=lambda p:np.maximum(np.hypot(p[:,1]-1.408,p[:,2])-.019,np.abs(p[:,0]+.296)-.010);m.add('lampring',lambda p:cut(lamp(p),np.hypot(p[:,1]-1.408,p[:,2])-.0125),(-.32,1.38,-.03),(-.27,1.44,.03),.0048,130,ch,(90,96,104),METAL);m.add('lens',lambda p:egg(p,(-.297,1.408,0),(.006,.0122,.0122)),(-.31,1.39,-.02),(-.285,1.425,.02),.0045,50,ch,TEAL,LIGHT)
    m.line(fp0,[(-.31,1.095,-.060),(-.31,1.095,.060)],.0034,ch,TEAL,step=.05)
    for s in(1,-1):   # shoulder straps with stitched edges and a slider
        Q=[A(q)*A(1,1,s) for q in S];over(m,F0,'strap',ribbon(Q,.021),.0095,np.min(Q,0)-.035,np.max(Q,0)+.035,.0060,640,ch,WEB,LEATHER,.004)
        g_=on_skin(F0,[A(.142,1.265,.118*s)],.012)[0];buckle(m,g_,(-.1,0,1),(0,1,0),.0230,.0140,(112,116,122),ch,.0045)
    # his piping: zip, hem, cuffs, two lines down each sleeve, collar, slanting pockets
    m.line(F,[(.15,.93,0),(.15,1.2,0),(.14,1.325,0)],.0032,wc,TEAL,step=.018)
    for s in(-1,1):seam(m,F,[(.15,.935,.012*s),(.15,1.2,.012*s),(.14,1.325,.012*s)],(24,30,42),wc,.0030)
    an=np.linspace(0,2*np.pi,36)[:-1];m.line(HE,[(.129*np.cos(t),.916,.182*np.sin(t)) for t in an],.0030,hem,TEAL,closed=True)
    for s in(-1,1):
        q=lambda t,u,o,s=s:(m.S+m.a*t+X*u+m.Z*o)*A(1,1,s)
        m.line(F,[q(-.05,.004,.05),q(.0,.004,.075),q(.10,.004,.075),q(.20,.004,.07),q(.28,.004,.065),q(.38,.004,.06),q(.475,.004,.055)],.0034,wc,TEAL,step=.017)
        for u in(.016,-.008):seam(m,F,[q(-.03,u,.07),q(.12,u,.075),q(.28,u,.065),q(.47,u,.055)],(26,34,48),wc,.0024,step=.03)
        m.line(cu,[(m.S+m.a*.500+X*.0425*np.cos(t)+m.Z*.0425*np.sin(t))*A(1,1,s) for t in an[::2]],.0026,one(FR if s>0 else FL),TEAL,closed=True)
        m.line(F,[(.13,1.075,.085*s),(.135,1.150,.125*s)],.0030,wc,TEAL);seam(m,F,[(.13,1.068,.092*s),(.135,1.146,.133*s)],(22,28,40),wc,.0040)
        sr=[(m.S+m.a*.012+X*.076*np.cos(t)+m.Z*.076*np.sin(t))*A(1,1,s) for t in np.linspace(-1.9,3.6,16)];seam(m,F,sr,(26,34,48),wc,.0030)
    seam(m,F0,[(-.13,1.40,-.15),(-.13,1.385,0),(-.13,1.40,.15)],(26,34,48),wc,.0028)
    ct=np.linspace(.62,2*np.pi-.62,34)
    for dy,cc,rr in((.004,TEAL,.0030),(.018,(24,32,44),.0026)):m.line(cl,[A(-.012+.118*np.cos(t),1.440+.108+.014*np.cos(t)-dy,.118*np.sin(t)) for t in ct],rr,ch,cc,LIGHT if cc==TEAL else CLOTH)
    # holster on two thigh straps, hung from the belt
    tl=one(TR);J=m.J;P0=m.fP0
    for y in(-.115,-.200):Q=TP(y);over(m,P0,'thighstrap',lambda p,Q=Q:np.maximum(path(p,Q,[.0125]*len(Q)),.004-p[:,2]),.0075,J+A(-.13,y-.06,-.13),J+A(.13,y+.06,.13),.0060,360,tl,WEB,LEATHER);g_=on_skin(P0,[J+A(.075,y+.028,.035)],.0095)[0];buckle(m,g_,(-.4,0,1),(0,1,0),.0150,.0150,(112,116,122),tl)
    hb=lambda p:cut(U(box(p,J+A(.0,-.155,.106),(.036,.082,.0185),rot(4),.010),box(p,J+A(.0,-.060,.100),(.014,.060,.006),None,.004),.008),box(p,J+A(.004,-.085,.108),(.024,.05,.0125),rot(4),.004),.003);m.add('holster',hb,J+A(-.06,-.26,.05),J+A(.06,.03,.15),.0056,560,tl,(36,38,44),LEATHER)
    over(m,lambda p:box(p,J+A(.0,-.155,.106),(.036,.082,.0185),rot(4),.010),'web',lambda p:np.abs(p[:,1]-J[1]+.130)-.008,.0040,J+A(-.06,-.15,.08),J+A(.06,-.11,.15),.0052,90,tl,WEB,LEATHER)
    gun(m,(58,66,80),0);return m.done(nod=5)
