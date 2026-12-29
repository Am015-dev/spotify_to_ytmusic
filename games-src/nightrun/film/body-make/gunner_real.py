"""The gunman after his drawing: open red leather jacket with a stiff high collar, red cloth over nose and mouth, goggles on the forehead, steel shoulder cap, harness, rolled cuffs, armoured fingerless gloves, buckled boots, a heavy pistol."""
from real import *
from people import head,locks,hands
def gunner():
    m=Man();m.q=.34;RED=(120,26,30);PANT=(40,46,56);DARK=(44,42,42);SK=(206,156,128);VIO=(205,70,255);WEB=(32,34,40);ch=one(CH);STEEL=(108,114,126)
    S0=[(-.105,1.43,.100),(-.03,1.505,.105),(.06,1.475,.108),(.120,1.385,.112),(.142,1.28,.115),(.134,1.17,.136),(.06,1.10,.175),(-.05,1.095,.174),(-.135,1.13,.120)]
    TP=lambda y:[m.J*A(1,1,-1)+A(.085*np.cos(t),y+.030*np.cos(t),.082*np.sin(t)) for t in np.linspace(0,2*np.pi,13)]
    breeches(m,PANT,5400,32,1.0,.007,1.05,extra=lambda q:sum(press(q,TP(y),.014,.005) for y in(-.115,-.200))*(q[:,2]<0));cargo(m,(44,50,60),(38,44,54),400,(1,));laced(m,DARK,(26,24,24),1700,.365,1.04,(40,40,42));w2=lambda v:(np.where(v[:,2]>0,SR,SL),)*2+(1.,)
    kf=lambda p:(lambda q:(lambda e:np.maximum(np.maximum(np.abs(np.hypot(e[:,0]+.058,e[:,2])-.082)-.007+.0,np.abs(e[:,1])*.62+np.abs(e[:,2])*.95-.062),np.abs(e[:,1])-.074)-.004*np.clip(1-np.abs(e[:,2])/.012,0,1))(q-m.K-A(.050,0,0)))(side(p));m.add('pad',kf,(-.02,.39,-.21),(.15,.61,.21),.0056,560,w2,STEEL,METAL)
    for dy in(.042,.0,-.042):over(m,m.fP0,'kneestrap',lambda p,dy=dy:np.maximum(np.abs(p[:,1]-m.K[1]-dy)-.0120,p[:,0]-.045),.0060,(-.12,m.K[1]+dy-.02,-.23),(.09,m.K[1]+dy+.02,.23),.0070,230,w2,(92,48,96) if dy else WEB,LEATHER)
    bw=lambda v:(np.where(v[:,2]>0,OR,OL),np.where(v[:,2]>0,SR,SL),1-ss(.09,.17,v[:,1]))
    for y in(.130,.215,.290):   # three broad boot straps, each with its buckle plate
        over(m,m.fB,'bootstrap',lambda p,y=y:np.abs(p[:,1]-y-.16*(p[:,0]-m.N[0])*(y<.15))-.0145,.0065,(-.12,y-.05,-.22),(.13,y+.05,.22),.0062,360,bw,(58,56,56),LEATHER)
        for s in(1,-1):g=on_skin(m.fB,[(m.N+A(.03,y-m.N[1],.055))*A(1,1,s)],.009)[0];n_=nrm((g-A(m.N[0]-.01,g[1],m.N[2]*s))*A(1,0,1));u=np.cross(Y,n_);buckle(m,g,u,Y,.0215,.0170,(128,132,140),one(OR if s>0 else OL) if y<.15 else one(SR if s>0 else SL),.0045)
    tr=[(.915,0,.126,.134,.180),(.935,0,.134,.144,.188),(.965,0,.144,.148,.194),(1.0,.002,.146,.144,.192),(1.05,.003,.142,.134,.182),(1.14,.004,.134,.120,.170),(1.24,.004,.136,.122,.178),(1.33,.002,.134,.126,.188),(1.40,-.004,.118,.120,.174),(1.45,-.012,.094,.106,.132),(1.49,-.014,.082,.092,.094),(1.515,-.014,.076,.084,.084)]
    sl=[(0,.080,.082,.075),(.07,.079,.081,.076),(.16,.073,.075,.071),(.25,.069,.071,.068),(.30,.070,.070,.068),(.35,.074,.075,.071),(.385,.071,.072,.069),(.400,.052,.052,.052)]
    gap=lambda p,d:cut(d,np.maximum(np.abs(p[:,2])-(.026+.028*ss(1.10,1.47,p[:,1])),.045-p[:,0]),.004);F=jacket(m,RED,tr,sl,8200,33,LEATHER,heavy=1.5,strap=S0,cutaway=gap);wc=m.wC;F0=m.fS;FF=lambda p:np.minimum(F0(p),F(p))
    inn=lambda p:loft(p,[(y,x,a-.014,b-.014,z-.014) for y,x,a,b,z in tr],2.35);m.add('shirt',lambda p:np.maximum(inn(p)+lump(p,14,34)*.0022,.02-p[:,0]),(0,.92,-.12),(.18,1.52,.12),.009,420,lambda v:(CH,HIP,ss(.95,1.12,v[:,1])),(36,42,50),CLOTH)
    H=ribhem(m,(34,36,42),(.134,.142,.186),.898,.024,560,LEATHER,0);m.add('beltbuckle',lambda p:cut(box(p,(.136,.898,0),(.0065,.024,.030),None,.004),box(p,(.144,.898,0),(.004,.014,.019),None,.002),.001),(.11,.86,-.05),(.16,.94,.05),.0045,170,HEM,(150,156,166),METAL)
    cf=ribcuff(m,(44,32,34),.382,.0745,.026,520,LEATHER,0);fa=lambda p:tube(side(p),m.S,m.a,X,[(.36,.044,.046,.044),(.42,.043,.045,.043),(.49,.035,.036,.034),(.55,.031,.032,.031)]);m.add('forearm',fa,(-.06,.95,-.60),(.06,1.20,.60),.0075,420,arm,SK,SKIN);ribcuff(m,(34,36,42),.508,.0425,.026,460,LEATHER,0)
    for s in(1,-1):
        E_=[(.15,.925,.028*s),(.15,1.10,.029*s),(.14,1.30,.044*s),(.10,1.45,.056*s)];m.line(F,E_,.0050,wc,(40,34,38),LEATHER,.03,.8);m.line(F,[A(q)+A(0,0,-.006*s) for q in E_],.0024,wc,(130,134,142),METAL,.03,1.3)
        q=lambda t,u,o,s=s:(m.S+m.a*t+X*u+m.Z*o)*A(1,1,s);m.line(F,[q(.13,.0,.075),q(.24,.0,.07),q(.345,.0,.07)],.0034,wc,VIO,step=.02);seam(m,F,[(m.S+m.a*.012+X*.080*np.cos(t)+m.Z*.080*np.sin(t))*A(1,1,s) for t in np.linspace(-1.9,3.6,16)],(62,14,18),wc,.0030,LEATHER)
        strap_on(m,m.fA,loop_pts((m.S+m.a*.205)*A(1,1,s),m.a*A(1,1,s),X,.076),.012,.0085,WEB,wc,300);c=on_skin(m.fA,[q(.205,.0,.08)],.011)[0];buckle(m,c,X,m.a*A(1,1,s),.0150,.0165,(120,124,132),one(UR if s>0 else UL))
        m.line(F,[(.140,1.02,.095*s),(.115,1.10,.150*s)],.0060,wc,(44,30,34),LEATHER,.02,1.)
        m.line(F,[(.10,1.13,.165*s),(.135,1.17,.115*s),(.140,1.22,.080*s)],.0030,wc,VIO,step=.02)
    seam(m,F,[(-.13,1.385,-.16),(-.13,1.370,0),(-.13,1.385,.16)],(62,14,18),wc,.0030,LEATHER);seam(m,F,[(-.14,1.37,.05),(-.13,1.15,.05),(-.14,.94,.06)],(62,14,18),wc,.0028,LEATHER);seam(m,F,[(-.14,1.37,-.05),(-.13,1.15,-.05),(-.14,.94,-.06)],(62,14,18),wc,.0028,LEATHER)
    hands(m,SK,(34,36,42),1.0,.55,950)
    for s in(1,-1):
        M=A(1,1,s);b=HR if s>0 else HL;W=m.W*M;a,Z=m.a*M,m.Z*M;R=np.stack([a,X,Z],1);m.add('glove',lambda p:U(box(p,W+a*.045+Z*.034,(.024,.028,.007),R,.005),box(p,W+a*.045+Z*.038,(.014,.016,.007),R,.003),.002),W-.07,W+a*.045+.07 if s>0 else W+A(.07,.07,.04),.0048,170,one(b),(108,96,120),METAL)
        for u in(.030,.010,-.010,-.029):c=W+a*.086+X*u+Z*.030;m.add('knuckle',lambda p,c=c:box(p,c,(.012,.0085,.0065),R,.005),c-.022,c+.022,.0050,56,one(b),(70,74,84),HARD)
    def colr(p):
        y=p[:,1]-1.440;r=np.hypot((p[:,0]+.010),p[:,2]);fl=.096+.24*np.clip(y,0,.13);t=np.arctan2(np.abs(p[:,2]),p[:,0]+.01);d=np.abs(r-fl)-.0075;top=.104+.014*np.cos(t);return np.maximum(np.maximum(d,np.maximum(-y,y-top)),(.62-t+.8*y)*.09)
    cl=lambda p:colr(p)+lump(p,15,35)*.0012;m.add('collar',cl,(-.17,1.42,-.17),(.16,1.59,.17),.0066,1300,ch,RED,LEATHER);ct=np.linspace(.74,2*np.pi-.74,30)
    for dy,cc,rr in((-.001,(52,34,40),.0062),(.016,(62,14,18),.0024)):m.line(cl,[A(-.010+.121*np.cos(t),1.440+.104+.014*np.cos(t)-dy,.121*np.sin(t)) for t in ct],rr,ch,cc,LEATHER,.02,.9)
    for s in(1,-1):g=on_skin(cl,[A(.075,1.50,.088*s)],.003)[0];m.add('stud',lambda p,g=g:ball(p,g,.0068),g-.015,g+.015,.0045,40,ch,(70,255,235),LIGHT)
    f,HH,FH=head(m,dict(jaw=.92,chin=.95,nose=.95,gaunt=-.3,browt=.36),SK,3000,1.03,brow=(24,22,26),iris=(70,60,80));lids(m,f);C=hc(0,0,0,1.03)
    def mask(p):   # the cloth over nose and mouth: it hangs from the ears to the knot, falls in folds to a point
        d=U(FH(p)-.55,egg(p,(3.2,-5.6,0),(8.0,6.2,6.6)),1.);d=U(d,path(p,[A(5.,-9.,0),A(9.2,-19.,0)],[5.2,.7]),1.5)
        for P,h in(([(9.8,-2.6,0),(8.5,-3.8,3.5),(3,-3.4,6.6),(-4,-2.8,6.8)],.40),([(9.6,-4.6,-.6),(7.6,-6.4,-3.6),(2,-5.6,-6.8),(-4,-4,-6.8)],.42),([(9.4,-6.2,.6),(6.5,-8.4,4.2),(1,-7.6,6.8)],.40),([(9.2,-7.6,-.8),(6.5,-10.2,-4.0),(1,-9.6,-6.2)],.40),([(9.0,-9.4,.5),(7.5,-12.,3.2),(3.5,-12.5,5.)],.38),([(8.9,-11.2,0),(8.6,-14.,-1.6),(6.5,-14.8,-3.6)],.34),([(8.6,-2.2,-3.),(4,-1.8,-6.2),(-2,-1.8,-7.2)],.34)):d+=tuck(p,P,(0,-.95,0),.55,h)
        return np.maximum(d,np.maximum(p[:,1]-(-1.0-.12*np.abs(p[:,2])-.10*np.maximum(-p[:,0],0)+.25*np.maximum(p[:,0]-7,0)),-19-p[:,1]+.9*np.maximum(5-p[:,0],0)))
    SC=(142,24,28);m.add('scarf',HH(mask),C+A(-.14,-.225,-.11),C+A(.14,.01,.11),.0062,1900,lambda v:(HD,CH,ss(1.47,1.55,v[:,1])),SC,CLOTH)
    kn=HH(lambda p:np.minimum(egg(p,(-9.8,-2.6,0),(1.5,1.4,1.7)),U(cone(p,(-10,-2.8,.5),(-15.6,-1.0,3.4),.6,1.3),cone(p,(-10,-3,-.5),(-14.6,-7.0,-2.4),.6,1.3),.3))+lump(p,.35,36)*.18);m.add('scarf',kn,C+A(-.19,-.10,-.06),C+A(-.07,.03,.07),.0052,380,one(HD),SC,CLOTH)
    locks(m,HH,FH,tufts(3,150,3.4,6.6,lambda d:(.55*d[0]+.35,.55+.45*d[1],.85*d[2]) if d[1]>.12 else (-.45,-.8,.35*d[2]),.98,lambda d:d[1]<.30 and d[0]>-.30,.9),(34,36,42),3000,base=SCALP,k=.18,h=.0040)
    bf=lambda p:egg(p,(-.75,3.0,0),(10.6,10.2,8.35));m.add('band',HH(lambda p:np.maximum(bf(p),np.abs(p[:,1]-5.3-.09*p[:,0])-1.05)),C+A(-.13,.01,-.10),C+A(.12,.10,.10),.0058,420,one(HD),(40,42,50),LEATHER)
    gb=lambda p:np.maximum(egg(p,(-.4,4.6,0),(11.7,8.0,8.8)),np.maximum(np.abs(p[:,1]-6.3)-1.95+.35*np.exp(-(p[:,2]/1.)**2),np.maximum(4.6-p[:,0],np.abs(p[:,2])-6.0)));hole=lambda p:np.maximum(np.abs(np.abs(p[:,2])-2.9)-2.15,np.abs(p[:,1]-6.3)-1.25);m.add('goggle',HH(lambda p:cut(gb(p),np.maximum(hole(p),-(egg(p,(-.4,4.6,0),(11.0,7.5,8.2)))),.15)),C+A(.03,.03,-.075),C+A(.13,.10,.075),.0044,560,one(HD),(58,62,72),HARD)
    m.add('glass',HH(lambda p:np.maximum(egg(p,(-.4,4.6,0),(11.25,7.7,8.4)),np.maximum(hole(p)-.1,4.8-p[:,0]))),C+A(.03,.03,-.075),C+A(.13,.10,.075),.0048,200,one(HD),(58,120,140),EYE)
    # harness, steel shoulder cap in two plates, badge, holster left, heavy pistol
    for s in(1,-1):
        strap_on(m,FF,[A(q)*A(1,1,s) for q in S0],.019,.0095,WEB,ch,640)
        for P in((.128,1.36,.112),(.146,1.24,.118)):buckle(m,on_skin(F0,[A(P)*A(1,1,s)],.012)[0],(-.1,0,1),(0,1,0),.0215,.0155,(126,130,138),ch,.0045)
    for s in(1,-1):strap_on(m,FF,[A(q)*A(1,1,s) for q in((-.09,1.44,.098),(-.13,1.36,.050),(-.14,1.27,.006),(-.14,1.20,.055),(-.135,1.13,.120))],.016,.0085,WEB,ch,420)
    g=on_skin(F0,[(-.14,1.27,0)],.010)[0];m.add('ring',lambda p:np.maximum(np.abs(np.hypot(p[:,1]-g[1],p[:,2])-.021)-.0045,np.abs(p[:,0]-g[0])-.0045),g-.04,g+.04,.0046,150,ch,(126,130,138),METAL)
    for s in(1,-1):
        M=A(1,1,s)
        for t0,t1,o in((-.035,.042,.0170),(.030,.092,.0110)):m.add('shoulder',lambda p,t0=t0,t1=t1,o=o:(lambda q:np.maximum(np.maximum(m.fA(p)-o,-m.fA(p)-.001+o*.45),np.maximum(np.abs((q-m.S)@m.a-(t0+t1)/2)-(t1-t0)/2,.030-(q-m.S)@m.Z)))(p*M),m.S*M-.13,m.S*M+.13,.0058,300,wc,STEEL,METAL)
    c=on_skin(F,[m.S+m.a*.140+m.Z*.09],.002)[0];R2=np.stack([m.a,X,nrm(m.Z)],1);e8=lambda e,r:np.maximum(np.maximum(np.abs(e[:,0]),np.abs(e[:,1])),(np.abs(e[:,0])+np.abs(e[:,1]))*.74)-r;m.add('badge',lambda p:(lambda e:cut(np.maximum(np.maximum(F(p)-.0085,-F(p)-.004),e8(e,.036)),np.maximum(np.abs(e8(e,.027))-.0016,.0050-F(p)),.001))((p-c)@R2),c-.055,c+.055,.0044,330,wc,(104,108,116),METAL);m.line(lambda p:F(p)-.0085,[c+m.a*u+X*w for u,w in((-.014,0),(0,.014),(.014,0),(0,-.014))],.0032,wc,(190,40,44),CLOTH,.02,.9,True)
    for s in(-1,1):m.line(m.fP0,[m.J*A(1,1,s)+A(.05,-.10,.07*s),m.J*A(1,1,s)+A(.055,-.22,.055*s),m.J*A(1,1,s)+A(.03,-.33,.065*s)],.0036,lambda v,s=s:(TR if s>0 else TL,)*2+(1.,),VIO,step=.03)
    J=m.J*A(1,1,-1);tl=one(TL)
    for y in(-.115,-.200):Q=TP(y);over(m,m.fP0,'thighstrap',lambda p,Q=Q:np.maximum(path(p,Q,[.0125]*len(Q)),p[:,2]+.004),.0075,J+A(-.13,y-.06,-.13),J+A(.13,y+.06,.13),.0060,340,tl,WEB,LEATHER)
    hb=lambda p:cut(U(box(p,J+A(.0,-.155,-.106),(.036,.082,.0185),rot(4),.010),box(p,J+A(.0,-.060,-.100),(.014,.060,.006),None,.004),.008),box(p,J+A(.004,-.085,-.108),(.024,.05,.0125),rot(4),.004),.003);m.add('holster',hb,J+A(-.06,-.26,-.15),J+A(.06,.03,-.05),.0056,480,tl,(38,40,46),LEATHER)
    a=m.a;Z=np.cross(a,X);R=np.stack([a,X,Z],1);h=m.W+a*.06;k=1.35;at=lambda x,y,z=0:h+(a*x+X*y+Z*z)*k
    def pistol(p):   # slide with grooves over a frame, a barrel with vents, a trigger guard, a slanting grip
        e=(p-h)@R/k;d=U(box(p,at(.085,.062),A(.115,.019,.0150)*k,R,.003),box(p,at(.075,.036),A(.095,.012,.0125)*k,R,.003));d=U(d,box(p,at(-.012,-.012),A(.022,.055,.0145)*k,R@rot(-12),.006),.004);d=U(d,box(p,at(.215,.062),A(.028,.012,.0110)*k,R,.003));d=U(d,box(p,at(.045,.086),A(.030,.006,.004)*k,R,.002))
        g=np.maximum(np.abs(np.hypot((e[:,0]-.040)/1.2,e[:,1]-.012)-.017)-.0026,np.abs(e[:,2])-.0045)*k;d=np.minimum(d,g);d=cut(d,np.maximum(np.maximum(np.abs((e[:,0]+.005)%.0085-.00425)-.0016,np.abs(e[:,0]-.0)-.024),np.maximum(.050-e[:,1],.0135-np.abs(e[:,2])))*k,.0005);d=cut(d,np.maximum(np.maximum(np.abs((e[:,0])%.020-.010)-.0055,np.abs(e[:,0]-.150)-.030),np.maximum(np.abs(e[:,1]-.062)-.0065,.0125-np.abs(e[:,2])))*k,.0005);return cut(d,np.maximum(np.hypot(e[:,1]-.062,e[:,2])-.0062,.225-e[:,0])*k,.0005)
    m.add('weapon',pistol,h+A(-.12,-.30,-.07),h+A(.15,.10,.30),.0042,1700,one(HR),(92,98,112),METAL)
    for s in(-1,1):m.add('lamp',lambda p,s=s:box(p,at(.075,.038,.0132*s),A(.055,.0030,.0016)*k,R,.001),h+A(-.12,-.30,-.07),h+A(.15,.10,.30),.0040,30,one(HR),VIO,LIGHT)
    return m.done(nod=8)
