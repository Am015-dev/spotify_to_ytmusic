"""The knife man after his drawing: green hoodie with the hood on his back, headband with a plate, respirator at the throat, one harness, elbow shells, cargo trousers, low boots, tattooed bare hands."""
from real import *
from people import locks,hands
def rusher():
    m=Man();m.q=.38;GREEN=(66,92,48);PANT=(48,54,54);DARK=(40,44,46);WEB=(32,34,36);ch=one(CH)
    H1=[(-.115,1.42,.085),(-.03,1.500,.095),(.055,1.475,.100),(.115,1.38,.105),(.140,1.27,.108),(.130,1.17,.125),(.06,1.09,.170),(-.05,1.08,.170),(-.135,1.12,.110)]
    breeches(m,PANT,5600,12,1.0,.010,1.1);laced(m,DARK,(20,22,23),1700,.245,1.04,(96,100,98));knee(m,(76,90,96),460);cargo(m,(52,58,58),(44,50,50))
    # socks or gaiters over the low boots
    m.add('sock',lambda p:(lambda q:np.maximum(tube(q,m.K,nrm(m.N-m.K),X,[(.15,.056,.066,.056),(.30,.053,.062,.053)])+.0018*np.cos(q[:,1]*2*np.pi/.014),np.abs(q[:,1]-.275)-.055))(side(p)),(-.10,.21,-.22),(.10,.34,.22),.0072,420,lambda v:(np.where(v[:,2]>0,SR,SL),)*2+(1.,),(30,33,34),CLOTH)
    tr=[(.905,0,.130,.140,.184),(.925,0,.140,.150,.194),(.955,.002,.154,.156,.204),(1.0,.004,.156,.150,.202),(1.05,.005,.150,.138,.190),(1.14,.005,.138,.122,.172),(1.24,.003,.136,.124,.176),(1.33,-.002,.130,.126,.182),(1.40,-.008,.112,.120,.170),(1.45,-.016,.090,.106,.128),(1.49,-.018,.078,.090,.092),(1.505,-.018,.074,.086,.084)]
    sl=[(0,.079,.081,.074),(.07,.078,.080,.075),(.16,.073,.074,.071),(.25,.068,.070,.067),(.30,.068,.068,.066),(.38,.069,.070,.067),(.44,.068,.069,.066),(.475,.060,.061,.058),(.49,.049,.049,.048),(.505,.042,.042,.042)]
    F=jacket(m,GREEN,tr,sl,8600,13,CLOTH,heavy=1.5,extra=lambda q:press(q,H1));wc=m.wC;F0=m.fS;ribhem(m,(48,68,36),(.137,.146,.192),.888,.024);ribcuff(m,(48,68,36),.500,.0435,.020)
    pk=lambda p:np.maximum(np.maximum(np.abs(p[:,1]-1.035)-.068,np.abs(p[:,2])-.118+.62*np.maximum(p[:,1]-1.035,0)),-p[:,0]);over(m,F,'pocket',pk,.0085,(.04,.95,-.14),(.20,1.12,.14),.0064,700,wc,(60,84,44),CLOTH)
    for s in(1,-1):seam(m,F,[(.15,1.035,.112*s),(.15,1.095,.076*s)],(40,56,30),wc,.0026)
    for s in(1,-1):sr=[(m.S+m.a*.012+X*.079*np.cos(t)+m.Z*.079*np.sin(t))*A(1,1,s) for t in np.linspace(-1.9,3.6,16)];seam(m,F,sr,(42,58,32),wc,.0028)
    hands(m,(172,124,100),None,1.02,.55,900)
    f,H,FH=visage(m,dict(jaw=.86,chin=.90,nose=.90,gaunt=1.1,squint=.07,mouth=.03,dirt=.45,seed=4),(182,134,108),4300,1.04,brow=(74,58,36),iris=(70,100,90),stub=.16)
    C=hc(0,0,0);slack=slackhood(m,GREEN,2300)
    for s in(1,-1):m.line(F,[(.10,1.455,.040*s),(.13,1.38,.034*s),(.15,1.29+.02*s,.036*s)],.0028,ch,(150,150,136),CLOTH,.025,1.5);e=on_skin(F,[(.15,1.285+.02*s,.036*s)],.003)[0];m.add('tip',lambda p,e=e:cone(p,e,e-Y*.014,.0036,.0036),e-.025,e+.015,.0045,30,ch,(130,134,130),METAL)
    under(m,H,(84,68,44));strands(m,8,190,((142,120,80),(112,92,58),(166,144,100),(92,74,48)),lambda d:(.70+.4*d[0],.75+.3*d[1],.6*d[2]) if d[1]>.10 else (-.35,-.9,.3*d[2]),(4.0,8.6),1.04,.72,lambda d:d[1]<.34 and d[0]>-.30,lift=1.3)
    bf=lambda p:egg(p,(-.75,3.0,0),(10.6,10.2,8.35));bd=H(lambda p:np.maximum(bf(p)+.16*np.cos((p[:,1]-5.2-.09*p[:,0]+.02*p[:,2])*3.6),np.abs(p[:,1]-5.2-.09*p[:,0])-1.35));m.add('band',bd,C+A(-.13,.01,-.09),C+A(.115,.09,.09),.0058,700,one(HD),(40,66,64),CLOTH)
    over(m,H(bf),'plate',H(lambda p:np.maximum(np.maximum(np.abs(p[:,1]-6.0)-1.35,np.abs(p[:,2]-1.0)-3.5),4.-p[:,0])),.0045,hc(3,3,-6),hc(12,9,8),.0044,300,one(HD),(104,140,136),METAL)
    kn=H(lambda p:U(egg(p,(-11.0,4.3,0),(1.2,1.3,1.5)),U(cone(p,(-11.2,4.,.5),(-14.,-.5,2.2),.55,1.0),cone(p,(-11.2,4.,-.5),(-13.4,-1.8,-1.4),.55,1.0),.2),.3));m.add('band',kn,hc(-17,-5,-4),hc(-8,8,5),.0052,260,one(HD),(38,60,58),CLOTH)
    TAT=(70,88,92)
    for P in([hc(1,-6,7),hc(.5,-8.5,6.6),hc(1.6,-11,6.2)],[hc(2.4,-6.5,6.6),hc(2,-9,6.2),hc(3,-10.8,5.6)],[hc(5.6,-1.4,6),hc(5.2,-2.6,6)],[hc(6.3,-1.6,5.6),hc(5.9,-2.6,5.7)]):scar(m,f,P,TAT,.0016)
    scar(m,f,[hc(7.5,-3.2,-4),hc(6.5,-5.6,-4.6)])
    # respirator: rubber mask with two ribbed filters and a strap round the neck
    RB=(46,54,58);m.add('mask',lambda p:U(egg(p,(.118,1.462,0),(.034,.034,.036)),cone(p,(.118,1.440,0),(.136,1.420,0),.019,.017),.012),(.06,1.38,-.06),(.18,1.52,.06),.0060,420,ch,RB,RUBBER)
    for s in(1,-1):
        a_=nrm((.55,-.25,.80*s));o=A(.122,1.452,.028*s);R_=lambda p,o=o,a_=a_:(lambda q:(q@a_,np.linalg.norm(q-(q@a_)[:,None]*a_,axis=1)))(p-o)
        m.add('filter',lambda p,R_=R_:(lambda t,r:np.maximum(r-.0275+.0016*np.cos(t*2*np.pi/.0072),np.abs(t-.024)-.017))(*R_(p)),o-.07,o+.07,.0046,330,ch,(74,86,90),HARD);m.add('filter',lambda p,R_=R_:(lambda t,r:np.maximum(np.maximum(r-.021,np.abs(t-.0425)-.003),-(np.abs(r-.012)-.002)))(*R_(p)),o-.07,o+.07,.0042,130,ch,(40,46,48),METAL)
    strap_on(m,lambda p:U(F0(p),slack(p)),[(.10,1.468,-.03),(.05,1.485,-.085),(-.03,1.50,-.115)],.009,.007,WEB,ch,120);strap_on(m,lambda p:U(F0(p),slack(p)),[(.10,1.468,.03),(.05,1.485,.085),(-.03,1.50,.115)],.009,.007,WEB,ch,120)
    # one harness on the right, with pouch, buckles and loose ends; a strap across the back
    FF=lambda p:np.minimum(F0(p),F(p));strap_on(m,lambda p:np.minimum(FF(p),slack(p)),H1,.019,.0095,WEB,ch,800);strap_on(m,FF,[(-.135,1.12,.11),(-.15,1.18,.0),(-.14,1.25,-.10),(-.09,1.30,-.17),(.0,1.28,-.185),(.10,1.20,-.135),(.145,1.16,-.02),(.135,1.17,.10)],.014,.0085,WEB,ch,700)
    for P in((.142,1.335,.107),(.145,1.225,.112)):buckle(m,on_skin(F0,[P],.012)[0],(-.1,0,1),(0,1,0),.0215,.0150,(110,114,118),ch,.0045)
    po=A(.158,1.285,.108);m.add('pouch',lambda p:box(p,po,(.015,.030,.022),rot(3),.007),po-.05,po+.05,.0056,150,ch,(44,48,50),LEATHER);g_=on_skin(F0,[(.15,1.145,.112)],.011)[0];m.add('web',lambda p:box(p,g_-A(0,.025,0),(.002,.040,.0105),rot(3),.002),g_-.08,g_+.05,.0050,70,ch,WEB,LEATHER)
    m.add('pouch',lambda p:box(p,(-.146,1.17,.02),(.020,.048,.060),rot(4),.012)+lump(p,16,70)*.002,(-.21,1.12,-.06),(-.11,1.26,.10),.0066,300,ch,(46,50,52),CLOTH);over(m,lambda p:box(p,(-.146,1.17,.02),(.020,.048,.060),rot(4),.012),'flap',lambda p:np.maximum(1.178-p[:,1],p[:,0]+.131),.0050,(-.21,1.17,-.06),(-.13,1.26,.10),.0056,200,ch,(38,42,44),LEATHER)
    # elbow shells on straps
    for s in(1,-1):
        M=A(1,1,s);E=m.E*M;a=m.a*M;Zz=m.Z*M;w=lambda v:(np.where(v[:,2]>0,FR,FL),np.where(v[:,2]>0,UR,UL),.5);n_=nrm(Zz*.8-X*.6);R_=np.stack([a,np.cross(n_,a),n_],1);c=E+n_*.064
        m.add('elbow',lambda p:(lambda q:np.maximum(np.maximum(np.linalg.norm(q+A(0,0,.060),axis=1)-.076,-(np.linalg.norm(q+A(0,0,.060),axis=1)-.060)),(np.maximum(np.abs(q[:,0])/.050,np.abs(q[:,1])/.038)+.35*np.minimum(np.abs(q[:,0])/.050,np.abs(q[:,1])/.038)-1.15)*.035))((p-c)@R_),c-.09,c+.09,.0056,360,w,(66,80,86),HARD)
        for t in(-.034,.034):strap_on(m,m.fA,loop_pts(E+a*t,a,X,.070),.0085,.0070,WEB,w,230)
    # his knife: a real blade with a ground edge, a guard, a wound grip
    a=m.a;h=m.W+a*.06;m.plate('weapon',[(.055,-.020),(.29,-.022),(.385,.018),(.335,.028),(.175,.027),(.165,.022),(.055,.022)],h,a,X,.0050,one(HR),(176,190,198),METAL,edge=.24,taper=lambda x,y:.35+.65*ss(-.02,.02,y));R=np.stack([a,X,np.cross(a,X)],1)
    m.add('grip',lambda p:box(p,h+a*.050,(.0055,.046,.0125),R,.004),h-.12,h+.12,.0052,120,one(HR),(96,100,104),METAL);m.add('grip',lambda p:U(cone(p,h-a*.075,h+a*.044,.0145,.0140),egg((p-h+a*.085)@R,(0,0,0),(.012,.018,.016)),.004)+.0014*np.cos((p-h)@a*2*np.pi/.0115),h-.12,h+.10,.0048,330,one(HR),(34,36,38),RUBBER)
    for P in([(.0,.024),(.03,.026)],[(.034,.014),(.062,.012)]):scar(m,hand(m),[m.W+a*(t+.02)+X*u+m.Z*.03 for t,u in P],TAT,.0016,HR)
    return m.done(nod=13)
