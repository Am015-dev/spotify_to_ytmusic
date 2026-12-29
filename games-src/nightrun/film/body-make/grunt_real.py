"""The grunt after his drawing: rust brown leather jacket, torn and patched, dark hood under it, cap, stubble and a scar, radio on a shoulder strap, khaki cargo trousers, steel knee shells, muddy laced boots, a wound iron pipe."""
from real import *
from people import locks,hands
def grunt():
    m=Man();m.q=.37;RUST=(122,66,34);OLIVE=(96,92,66);DARK=(56,46,38);HOOD=(40,44,46);WEB=(34,36,38);ch=one(CH)
    S1=[(-.125,1.42,-.105),(-.03,1.508,-.112),(.06,1.480,-.112),(.125,1.39,-.114),(.150,1.30,-.112)]
    breeches(m,OLIVE,5600,22,1.06,.010,1.05);laced(m,DARK,(30,27,25),1800,.335,1.05,(86,76,62));knee(m,(84,96,104),480,METAL);cargo(m,(88,84,60),(82,78,56),400)
    tr=[(.900,0,.136,.144,.190),(.920,0,.146,.152,.200),(.955,.002,.160,.158,.208),(1.0,.004,.162,.154,.206),(1.05,.006,.156,.144,.196),(1.14,.006,.148,.130,.184),(1.24,.005,.146,.132,.190),(1.33,.002,.142,.134,.196),(1.40,-.004,.122,.128,.184),(1.45,-.014,.098,.112,.140),(1.49,-.016,.084,.096,.098),(1.505,-.016,.078,.090,.088)]
    sl=[(0,.087,.089,.080),(.07,.086,.088,.082),(.16,.080,.082,.078),(.25,.074,.077,.073),(.30,.074,.074,.072),(.38,.074,.075,.071),(.44,.070,.072,.068),(.475,.061,.062,.059),(.49,.050,.050,.049),(.505,.043,.043,.043)]
    gap=lambda p,d:cut(d,np.maximum(np.abs(p[:,2])-(.028+.030*ss(1.10,1.47,p[:,1])),.045-p[:,0]),.004)
    F=jacket(m,RUST,tr,sl,9000,23,LEATHER,heavy=1.65,k=.05,cutaway=gap,extra=lambda q:press(q,S1));wc=m.wC;F0=m.fS;FF=lambda p:np.minimum(F0(p),F(p))
    inn=lambda p:loft(p,[(y,x,a-.014,b-.014,z-.014) for y,x,a,b,z in tr],2.35);m.add('shirt',lambda p:np.maximum(inn(p)+.0020*np.cos(p[:,2]*2*np.pi/.030+lump(p,6,3)*2.5),.02-p[:,0]),(0,.92,-.12),(.18,1.52,.12),.009,520,lambda v:(CH,HIP,ss(.95,1.12,v[:,1])),HOOD,CLOTH)
    H=ribhem(m,(64,44,32),(.142,.150,.196),.884,.026);ribcuff(m,(64,44,32),.500,.0455,.021)
    for s in(1,-1):   # facing of the open front with its zip teeth, shoulder and arm seams, breast pocket cut
        E_=[(.16,.90,.030*s),(.16,1.10,.031*s),(.15,1.30,.047*s),(.11,1.45,.060*s)];m.line(F,E_,.0050,wc,(70,38,22),LEATHER,.03,.8);m.line(F,[A(q)+A(0,0,-.006*s) for q in E_],.0024,wc,(120,112,96),METAL,.03,1.3)
        seam(m,F,[(m.S+m.a*.012+X*.087*np.cos(t)+m.Z*.087*np.sin(t))*A(1,1,s) for t in np.linspace(-1.9,3.6,16)],(66,36,20),wc,.0032,LEATHER);q=lambda t,u,o,s=s:(m.S+m.a*t+X*u+m.Z*o)*A(1,1,s);seam(m,F,[q(.0,-.05,.08),q(.15,-.05,.07),q(.30,-.05,.06),q(.47,-.04,.05)],(66,36,20),wc,.0028,LEATHER,.03)
        m.line(F,[(.145,1.02,.105*s),(.125,1.09,.150*s)],.0062,wc,(58,32,20),LEATHER,.02,.9);m.line(F,[(.147,1.022,.100*s),(.127,1.092,.145*s)],.0022,wc,(120,112,96),METAL,.02,1.3)
    seam(m,F,[(-.14,1.385,-.17),(-.14,1.372,0),(-.14,1.385,.17)],(66,36,20),wc,.0032,LEATHER);seam(m,F,[(-.15,1.37,0),(-.15,1.15,0),(-.16,.94,0)],(66,36,20),wc,.0030,LEATHER)
    r=np.random.RandomState(4)   # tears: a dark hole with a frayed light rim
    for P,k in((m.S+m.a*.20+m.Z*.08+X*.02,1.),(m.S+m.a*.40+m.Z*.07-X*.02,.8),(A(.10,.99,.17),1.2),(A(-.14,1.02,-.10),1.1),((m.S+m.a*.34+m.Z*.08-X*.03)*A(1,1,-1),.9)):
        c=on_skin(F,[P])[0];e=.003;n_=nrm([(F(c[None]+np.eye(3)[i]*e)-F(c[None]-np.eye(3)[i]*e))[0] for i in range(3)]);u=nrm(np.cross(n_,Y));v=np.cross(n_,u);L=[c+(u*np.cos(t)*.030+v*np.sin(t)*.011+(u+v)*.005*r.randn())*k for t in np.linspace(0,2*np.pi,11)[:-1]]
        m.add('hole',lambda p,c=c,u=u,v=v,k=k:np.maximum(np.maximum(F(p)-.0016,-F(p)-.004),(np.hypot((p-c)@u/.029,(p-c)@v/.0105)/k-1)*.010),c-.05*k,c+.05*k,.0046,90,wc,(26,20,18),CLOTH);m.line(F,L,.0024,wc,(168,120,82),CLOTH,.02,1.2,True)
    hands(m,(158,110,86),None,1.08,.35,900)
    wr=lambda p:(p-m.W)@m.a;hb=hand(m,False,0.,1.08);m.add('wrap',lambda p:np.maximum(hb(p)-.0042+.0013*np.cos((wr(p)+.35*p[:,0])*2*np.pi/.013),np.abs(wr(p)-.035)-.040),m.W+A(-.08,-.12,-.05),m.W+A(.08,.06,.13),.0056,460,one(HR),(150,134,104),CLOTH)
    f,HH,FH=visage(m,dict(jaw=1.18,chin=1.12,nose=1.22,wide=1.06,age=1.6,browup=-.50,browt=1.5,squint=.13,mouth=.10,broken=.35,heavybrow=.28,gaunt=.9,dirt=.5,seed=9),(168,118,92),4600,1.06,brow=(52,42,34),iris=(60,60,56),stub=.50);C=hc(0,0,0,1.06)
    scar(m,f,[hc(7.6,3.6,-3.4,1.06),hc(7.4,.4,-5.0,1.06),hc(6.6,-3.0,-5.2,1.06)],(226,170,146),.0016);scar(m,f,[hc(7.4,-1.6,4.6,1.06),hc(6.8,-3.4,5.2,1.06)],(120,52,44),.0018)
    for s in(1,-1):scar(m,f,[hc(8.6,-3.6,2.0*s,1.06),hc(7.9,-5.6,3.3*s,1.06)],(132,86,68),.0012)
    slack=slackhood(m,HOOD,2100,1.04,64)
    # cap: six panels with seams, a button, vent holes, a bent peak with rows of stitching, a strap behind
    CAP=(86,84,62);cr0=lambda p:np.maximum(U(egg(p,(-1.0,6.0,0),(10.9,7.1,9.0)),loft(p,[(3.7,-.9,10.9,10.2,8.75),(6.5,-.9,10.8,10.2,8.75)],2.3),.8),3.7-p[:,1])
    def cr(p):t=np.arctan2(p[:,2],p[:,0]+1.);return cr0(p)+.16*np.exp(-(np.sin(3*t)/.10)**2)*(p[:,1]>5.4)+lump(p,.16,71)*.16+tuck(p,[A(-9,9.5,-5),A(-6,12,0),A(-9.5,9.,5)],(0,-1.2,0),.8,.45)
    m.add('cap',HH(cr),C+A(-.14,.02,-.115),C+A(.13,.16,.115),.0064,1500,one(HD),CAP,CLOTH);over(m,HH(cr0),'capband',HH(lambda p:np.abs(p[:,1]-4.6)-.85),.0030,C+A(-.14,.02,-.115),C+A(.13,.08,.115),.0058,480,one(HD),(74,72,52),CLOTH)
    m.add('cap',HH(lambda p:egg(p,(-1,13.1,0),(.9,.5,.9))),hc(-3,11,-2),hc(2,16,2),.0045,50,one(HD),(66,64,46),CLOTH)
    br=lambda p:np.maximum(np.maximum(np.abs(p[:,1]-(5.5-.16*(p[:,0]-8.)-.060*p[:,2]**2))-.42,np.hypot((p[:,0]-6.2)/10.2,p[:,2]/8.5)*8.5-8.5),5.0-p[:,0]);m.add('peak',HH(br),C+A(.03,-.01,-.105),C+A(.19,.09,.105),.0052,760,one(HD),(70,68,50),CLOTH)
    for k in(.80,.90,.985):m.line(HH(br),[A(*C)+A(6.2+10.2*k*np.cos(t),6.1-.16*(10.2*k*np.cos(t)-1.8)-.060*(8.5*k*np.sin(t))**2,8.5*k*np.sin(t))*.0106 for t in np.linspace(-1.15,1.15,15)],.0012,one(HD),(104,100,78),CLOTH,.03,1.4)
    ha=lambda p:np.maximum(egg(p,(-1.3,3.4,0),(9.85,8.8,7.82))+lump(p,.55,72)*.12,np.maximum(-3.6-p[:,1],np.maximum(p[:,1]-5.,(p[:,0]+.4-.35*(p[:,1]+2)))));m.add('hair',HH(ha),C+A(-.13,-.06,-.10),C+A(.07,.07,.10),.0058,460,one(HD),(58,46,36),HAIR)
    # shoulder strap with a pad, the radio on it, its lead, an arm badge, elbow patches
    strap_on(m,lambda p:np.minimum(FF(p),slack(p)),S1,.021,.0095,WEB,ch,700);strap_on(m,FF,[(-.03,1.508,-.112),(.03,1.50,-.112),(.085,1.44,-.113)],.030,.0170,(58,68,72),ch,420,HARD,name='pad')
    g=on_skin(F0,[(.155,1.300,-.110)],.022)[0];R=np.stack([nrm((.25,0,1)),Y,nrm(np.cross((.25,0,1),Y))],1);m.add('radio',lambda p:cut(U(box(p,g,(.026,.046,.014),R,.005),cone(p,g+R[:,0]*.017+Y*.04,g+R[:,0]*.017+Y*.078,.0048,.0038),.003),np.maximum(box(p,g+R[:,2]*(-.014)-Y*.018,(.016,.015,.004),R,.001),.0022-np.abs(((p-g)@Y+.018)%.007-.0035)),.001),g-.10,g+.10,.0044,420,ch,(48,58,64),HARD)
    m.add('lamp',lambda p:box(p,g-R[:,2]*.0142+Y*.022,(.012,.007,.0015),R,.001),g-.05,g+.05,.0035,24,ch,(60,220,200),LIGHT);pts=[g-Y*.045,A(.165,1.19,-.125),A(.160,1.14,-.085),A(.155,1.17,-.045)];m.add('lead',lambda p:path(p,on_pts,[.0042]*len(on_pts),.004),np.min(pts,0)-.03,np.max(pts,0)+.03,.0048,170,ch,(22,24,26),RUBBER) if (on_pts:=list(on_skin(F0,pts,.008))) else 0
    q=m.S+m.a*.115+m.Z*.09;c=on_skin(F,[q],.002)[0];n_=nrm(m.Z);R2=np.stack([m.a,X,n_],1);sh=lambda p:(lambda e:np.maximum(np.maximum(F(p)-.0055,-F(p)-.004),(np.maximum(np.maximum(np.abs(e[:,0]),np.abs(e[:,1])),(np.abs(e[:,0])+np.abs(e[:,1]))*.74)-.040)))((p-c)@R2);m.add('badge',sh,c-.06,c+.06,.0048,330,wc,(60,66,70),LEATHER);V_=[c+m.a*u+X*w for u,w in((-.016,-.018),(-.016,.018),(.020,0))];m.line(lambda p:F(p)-.0055,V_,.0034,wc,(130,138,142),CLOTH,.02,.9,True)
    w=lambda v:(np.where(v[:,2]>0,FR,FL),np.where(v[:,2]>0,UR,UL),.5)
    for s in(1,-1):M=A(1,1,s);c=on_skin(F,[(m.E+m.Z*.05-X*.05)*M])[0];over(m,F,'elbow',lambda p,c=c,M=M:np.linalg.norm((p-c)*A(1,1,1),axis=1)-.048,.0055,c-.065,c+.065,.0056,300,w,(78,44,28),LEATHER)
    # iron pipe: scale and dents, a screwed cap, wound cloth and a cord
    a=m.a;h=m.W+a*.06;Rr=lambda p:np.linalg.norm(p-h-((p-h)@a)[:,None]*a,axis=1);T=lambda p:(p-h)@a
    m.add('weapon',lambda p:np.maximum(np.maximum(Rr(p)-.0185-.0014*lump(p,14,75),.013-Rr(p)),np.abs(T(p)-.245)-.415),h+A(-.04,-.62,-.18),h+A(.04,.20,.52),.0068,760,one(HR),(112,82,66),METAL)
    m.add('weapon',lambda p:np.minimum(np.maximum(np.maximum(Rr(p)-.029+.0016*np.cos(6*np.arctan2((p-h)@X,(p-h)@np.cross(a,X))),.014-Rr(p)),np.abs(T(p)-.640)-.034),np.maximum(Rr(p)-.0265,np.abs(T(p)+.172)-.018)),h+A(-.05,-.62,-.18),h+A(.05,.20,.52),.0062,420,one(HR),(92,74,64),METAL)
    m.add('grip',lambda p:np.maximum(Rr(p)-.0225+.0016*np.cos((T(p)+.012*np.arctan2((p-h)@X,(p-h)@np.cross(a,X))/np.pi)*2*np.pi/.017),np.abs(T(p)-.0)-.135),h+A(-.04,-.16,-.16),h+A(.04,.16,.16),.0056,560,one(HR),(128,112,84),CLOTH)
    c0=h-a*.13;m.add('cord',lambda p:path(p,[c0+X*.02,c0+A(.030,-.05,-.02),c0+A(.012,-.11,-.02),c0+A(.02,-.16,-.012)],[.0036]*4),c0+A(-.03,-.18,-.05),c0+A(.06,.03,.03),.0044,130,one(HR),(110,94,70),CLOTH)
    return m.done(nod=9)
