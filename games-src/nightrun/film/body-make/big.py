"""The big foes of the street, sculpted with sculpt.py: python3 big.py look <who> <out.png> [stand|guard|rest]   |   python3 big.py pack [who ...]   (-> ../street-big-<who>.js)
Bones, places and reach are those of street-body-big.js; only the shape is new. GLASS = the half clear pane of the shield (the last lines of street-body-big.js draw it)."""
import sys,json,base64,os
import sculpt
from sculpt import *
import real
from real import lump as lump_
import people as M4   # trousers, boots, coat and face of the four men: used, not changed
X,Y,Z3=A(1,0,0),A(0,1,0),A(0,0,1)
CLOTH,LEATHER,HARD,SKIN,HAIR,RUBBER,METAL,LIGHT,EYE,GLASS=range(10)
LEGR=np.arange(17);DOGM=np.array([0,1,2,3,7,8,9,4,5,6,13,14,15,10,11,12,16])
def slab(t,a,b):return np.abs(t-(a+b)/2)-(b-a)/2
def groove(d,r,h):return h*np.exp(-(d/r)**2)
def facet(d,p,n,c,k=.012):return both(d,p@nrm(n)-c,k)   # cuts one flat plane: the body ends c metres out along n
def bone(b,mir=MIR):return lambda v:(np.where(v[:,2]>0,b,mir[b]),)*2+(1.,)
def arm(m,p):   # along the arm, ahead, outwards
    q=side(p)-m.S;return q@m.a,q[:,0],q@m.Z
def mirrored(P):return[A(q)*A(1,1,-1) for q in P]
def seg(m,name,f,lo,hi,h,n,b,c,stuff,both_=True):m.add(name,f,A(lo)*A(1,1,1),hi,h,n,bone(b) if isinstance(b,(int,np.integer)) else b,c,stuff)
def limbs(m,c,th,sh,ar,n=900):
    """the dark suit under the plates: hips, legs, arms. th, sh, ar = rows of tube()"""
    a1=nrm(m.K-m.J);a2=nrm(m.N-m.K)
    F=lambda p:U(U(tube(side(p),m.J,a1,X,th),tube(side(p),m.K,a2,X,sh),.04),loft(p,[(.78,0,.06,.06,.08),(.84,0,.13,.13,m.J[2]+.05),(.95,0,.155,.15,m.J[2]+.075),(1.06,0,.15,.14,m.J[2]+.07),(1.10,0,.13,.13,m.J[2]+.05)],2.4),.05)
    m.add('suit',F,(-.24,.10,-.36),(.24,1.13,.36),.014,n,m.legw,c,CLOTH)
    def aw(v):t=arm(m,v)[0];r=v[:,2]>0;return np.where(r,FR,FL),np.where(r,UR,UL),ss(m.ua-.05,m.ua+.05,t)
    G=lambda p:tube(side(p),m.S,m.a,X,ar);o=m.W;m.add('sleeve',G,(-.14,o[1]-.05,-o[2]-.10),(.14,1.56,o[2]+.10),.012,int(n*.5),aw,c,CLOTH);return F,G
def fists(m,c,g,n=520,stuff=LEATHER,sides=(0,1),open_=0.,empty=(1,)):
    for left in sides:
        F=hand(m,left,open_ if left else 0.,g);
        if left in empty:F=(lambda F0,s:lambda p:U(F0(p),cone(p*A(1,1,s),m.W+m.a*.060*g+X*.034*g-m.Z*.018*g,m.W+m.a*.066*g-X*.026*g-m.Z*.018*g,.021*g,.021*g),.008*g))(F,-1 if left else 1)   # nothing in it: a closed fist
        W=m.W*A(1,1,-1 if left else 1);b=HL if left else HR;e=.17*g;m.add('hand',F,W-A(e*.6,e,e),W+A(e*.7,e*.5,e),.0055*g,n,m.one(b),c,stuff)
def big_boots(m,c,sole,g=1.3,top=.24,n=620,stuff=HARD):
    N=m.N;loc=lambda p:(side(p)-A(N[0],0,N[2]))/A(g,1,g)
    F=lambda p:np.maximum(U(loft(loc(p),[(.05,-.014,.050,.058,.044),(.12,-.012,.047,.054,.044),(top,-.012,.056,.064,.054)],2.4),U(box(loc(p),(-.02,.062,0),(.075,.044,.046),None,.032),box(loc(p),(.092,.050,.003),(.062,.032,.049),rot(-9),.028),.03),.05),.022-p[:,1])*.9
    w=lambda v:(np.where(v[:,2]>0,OR,OL),np.where(v[:,2]>0,SR,SL),1-ss(.12,.20,v[:,1]));m.add('boot',F,(-.22,0,-.36),(.30,top+.02,.36),.0095,n,w,c,stuff)
    S=lambda p:(lambda e:np.maximum(both(box(e*A(1,0,1),(.030,0,.002),(.128,.2,.053),None,.045),np.abs(p[:,1]-.018)-.017,.006),groove(e[:,0]-.028,.012,.012)-p[:,1]))(loc(p));m.add('sole',S,(-.22,-.01,-.36),(.30,.05,.36),.0095,260,w,sole,RUBBER);return F
def disc(m,name,c0,ax,r,th,b,c,stuff=HARD,n=70,inner=None):
    """a round joint with a ring cut into it, on both sides of him"""
    ax=nrm(ax);f=lambda p:(lambda q:(lambda t,rr:both(rr-r,np.abs(t)-th-0*rr+groove(rr-r*.58,r*.10,th*.9)*(t>0),r*.16))(q@ax,np.linalg.norm(q-(q@ax)[:,None]*ax,axis=1)))(side(p)-A(c0));e=r+th+.01
    for s in(1,-1):o=A(c0)*A(1,1,s);m.add(name,f,o-e,o+e,max(.004,r*.13),n,bone(b) if not callable(b) else b,c,stuff)
def lamp(m,f,pts,r,b,c,**k):m.line(f,pts,r,bone(b) if not callable(b) else b,c,LIGHT,**k)
def lamps(m,f,pts,r,b,c,**k):
    for s in(1,-1):lamp(m,f,[A(q)*A(1,1,s) for q in pts],r,b,c,**k)
# ---------------------------------------------------------------- the shield man: weight, clean blue armour, a pane of light in his left hand
PINK=(255,58,214);TEAL=(70,250,228)
def guard():
    m=Man(.285,.125,.30,.30);m.q=0.678;BLUE=(48,72,116);MID=(27,39,68);SUIT=(24,28,40);DARK=(36,40,52);U0=m.ua
    limbs(m,SUIT,[(-.04,.11,.12,.09),(.10,.12,.125,.10),(.30,.095,.10,.085),(.45,.08,.085,.075)],[(-.03,.075,.08,.07),(.12,.078,.09,.074),(.30,.07,.075,.062),(.40,.055,.06,.052)],[(-.02,.085,.085,.08),(.14,.080,.082,.076),(.30,.066,.068,.064),(.40,.072,.072,.068),(.59,.052,.052,.050)],1000)
    C=[(1.00,.012,.170,.155,.215),(1.06,.015,.200,.170,.236),(1.14,.022,.232,.182,.258),(1.24,.028,.258,.194,.288),(1.33,.026,.262,.200,.306),(1.41,.012,.236,.196,.300),(1.47,-.006,.180,.172,.250),(1.52,-.014,.130,.140,.170)]
    seam=lambda q:q[:,1]-(1.225+.16*np.maximum(q[:,2]-.02,0)-.05*ss(.05,-.1,q[:,0]))
    def chest(p):
        q=side(p);d=loft(p,C,3.0)-.022;d=facet(d,q,(1,.42,.34),.808,.016);d=facet(d,q,(1,-.30,.30),-.128,.016);d=facet(d,q,(1,-.05,1.05),.262+.0,.016);s=seam(q);d+=.014*ss(.004,-.012,s)+groove(s,.009,.016)
        fr=ss(.02,.08,q[:,0]);d+=fr*groove(p[:,2],.010,.012)*(s>0)+fr*groove(q[:,2]-.115,.008,.008)*ss(.0,-.02,s)+(1-fr)*groove(q[:,2]-.09,.010,.010);return d
    m.add('chest',chest,(-.24,.98,-.36),(.32,1.54,.36),.0115,1650,m.one(CH),BLUE,HARD)
    rm=lambda p:np.maximum(np.abs(loft(p,[(1.42,-.02,.195,.205,.245),(1.52,-.010,.190,.200,.222),(1.64,.0,.198,.198,.205)],2.2)+.012)-.016,slab(p[:,1]-.055*ss(.10,-.12,p[:,0])-.0,1.42,1.545))
    m.add('collar',rm,(-.27,1.40,-.27),(.22,1.63,.27),.0095,520,m.one(CH),MID,HARD)
    pel=lambda p:(lambda q:both(both(loft(p,[(.76,0,.10,.10,.14),(.84,.0,.168,.165,.215),(.97,.004,.196,.180,.246),(1.0,.004,.196,.18,.246)],2.8),slab(p[:,1],.79,.975),.012),-(np.hypot(q[:,0]*0+(q[:,1]-.765)*1.0,q[:,2]-.150)-.10-.5*np.abs(q[:,0])*0),.012)+groove(q[:,2]-.066,.008,.010))(side(p));m.add('hip',pel,(-.22,.76,-.29),(.23,1.0,.29),.0105,560,m.one(HIP),MID,HARD)
    bl=lambda p:both(loft(p,[(.90,.004,.212,.196,.262),(1.1,.004,.212,.196,.262)],2.8),slab(p[:,1],.968,1.030),.010);m.add('belt',bl,(-.23,.95,-.29),(.25,1.05,.29),.011,260,m.one(HIP),(44,44,48),LEATHER)
    po=[((.16,.985,.135),(.05,.050,.046)),((.075,.985,.225),(.055,.056,.044)),((-.075,.985,.232),(.060,.056,.040)),((-.175,.985,.12),(.036,.050,.055))]
    pf=lambda p:np.minimum.reduce([box(side(p),c,h,None,.016)+groove(p[:,1]-c[1]-.018,.005,.006) for c,h in po]);m.add('pouch',pf,(-.24,.92,-.30),(.24,1.05,.30),.0095,620,m.one(HIP),(58,58,62),LEATHER)
    # his machine on the back: two bottles in one clean case
    bk=lambda p:(lambda q:U(box(q,(-.265,1.30,0),(.085,.155,.175),None,.045),cone(q,(-.285,1.17,.115),(-.285,1.45,.115),.092,.092),.03)+groove(q[:,1]-1.36,.009,.012))(side(p));m.add('pack',bk,(-.40,1.05,-.23),(-.15,1.57,.23),.0125,620,m.one(CH),MID,HARD)
    for s in(1,-1):m.add('cap',lambda p,s=s:both(np.hypot(p[:,0]+.285,p[:,2]-.115*s)-.058,slab(p[:,1],1.52,1.575),.012),(-.36,1.50,.115*s-.075),(-.21,1.59,.115*s+.075),.010,80,m.one(CH),DARK,HARD)
    lamps(m,bk,[(-.40,1.20,.055),(-.40,1.20,.165)],.0055,CH,PINK)
    # shoulders: one big shell, one narrower ring under it
    def pau(p):t,x,o=arm(m,p);d=egg(side(p),m.S+A(0,.012,.022),(.196,.182,.176));d=facet(d,side(p),(0,1,.62),1.462,.014);d=facet(d,side(p),(1,.55,.35),.976,.014);d=facet(d,side(p),(-1,.55,.35),.976,.014);d=both(d,t-.080,.014);return np.maximum(d,-(o+.115))+groove(t-.030,.007,.009)
    m.add('shoulder',pau,(-.23,1.18,-.52),(.23,1.66,.52),.011,900,bone(UR),BLUE,HARD)
    def pa2(p):t,x,o=arm(m,p);d=tube(side(p),m.S,m.a,X,[(.05,.135,.135,.118),(.12,.128,.128,.112),(.20,.104,.104,.094)],2.4);return both(both(d,slab(t,.076,.190),.010),-(o+.055),.010)
    m.add('shoulder',pa2,(-.17,1.14,-.50),(.17,1.46,.50),.0105,420,bone(UR),MID,HARD)
    at=lambda t,x,o:m.S+m.a*t+X*x+m.Z*o
    for o in(.128,.150):lamps(m,pa2,[at(o,.045,.10),at(o,-.045,.10)],.0052,UR,PINK)
    tri=[at(-.045,-.050,.16),at(-.045,.050,.16),at(.018,0,.18)];lamps(m,pau,tri,.0048,UR,(150,170,196),closed=True)
    disc(m,'joint',at(U0,0,.064),m.Z,.050,.022,FR,DARK)
    # forearm: a case with one clean window
    def fo(p):t,x,o=arm(m,p);R=np.stack([m.a,X,m.Z],1);d=box(side(p),at(U0+.165,0,.004),(.132,.112,.098),R,.018);return U(d,-9*np.ones(len(p))*0+box(side(p),at(U0+.10,-.02,.0),(.064,.126,.086),R,.016),.02)+groove(t-U0-.255,.007,.010)
    m.add('forearm',fo,(-.17,.88,-.76),(.17,1.26,.76),.0115,760,bone(FR),BLUE,HARD)
    for s in(1,-1):
        o_=at(U0+.165,0,.1015)*A(1,1,s);zz=m.Z*A(1,1,s);aa=m.a*A(1,1,s);m.plate('window',[(-.046,-.034),(.046,-.034),(.046,.034),(-.046,.034)],o_,aa,X,.006,bone(FR),PINK,LIGHT,edge=.05);m.plate('frame',[(-.060,-.048),(.060,-.048),(.060,.048),(-.060,.048)],o_-zz*.003,aa,X,.005,bone(FR),(18,22,34),HARD,edge=.05)
    fists(m,(38,46,66),1.42,460)
    # legs
    J,K,N=m.J,m.K,m.N;a1=nrm(K-J)
    def th(p):q=side(p);t=(q-J)@a1;d=tube(q,J+A(0,0,.012),a1,X,[(.02,.150,.140,.120),(.14,.158,.142,.124),(.27,.140,.128,.112),(.36,.118,.110,.098)],2.7);d=both(d,slab(t+.35*(q[:,2]-J[2]),.045,.352),.014);d=facet(d,q-J,(1,0,.75),.150,.014);return both(d,-(q[:,2]-J[2]+.070),.012)+groove(q[:,0]+.045,.008,.010)
    m.add('thigh',th,(-.18,.53,-.32),(.20,.96,.32),.0115,900,bone(TR),BLUE,HARD)
    for y in(.79,.765):lamps(m,th,[(.10,y,.235),(.02,y,.262)],.0048,TR,PINK)
    def kn(p):q=side(p);d=box(q,K+A(.062,.005,.004),(.050,.088,.086),rot(2),.034);return U(d,box(q,K+A(.070,.070,.004),(.036,.028,.072),rot(-14),.016),.02)+groove(q[:,1]-K[1]-.045,.007,.008)
    m.add('knee',kn,(-.02,.38,-.28),(.16,.64,.28),.0105,420,bone(SR),MID,HARD);disc(m,'joint',K+A(-.012,.0,.078),Z3,.046,.020,SR,DARK)
    def sh(p):q=side(p);d=loft(q-A(0,0,N[2]+.004),[(.13,-.004,.082,.080,.080),(.20,-.004,.112,.104,.102),(.32,-.004,.122,.122,.112),(.42,.0,.104,.110,.100)],2.8);d=facet(d,q-A(0,0,N[2]),(1,0,.7),.122,.014);d=both(d,slab(q[:,1]-.16*np.maximum(q[:,0],0),.140,.420),.014);return d+groove(q[:,0]+.02,.008,.010)*(q[:,2]>N[2])+groove(q[:,1]-.225-.25*q[:,0],.007,.008)*(q[:,0]>0)
    m.add('shin',sh,(-.17,.13,-.30),(.17,.44,.30),.0115,800,bone(SR),BLUE,HARD)
    big_boots(m,(34,50,88),(14,15,20),1.42,.20,640);disc(m,'joint',N+A(-.012,.045,.066),Z3,.034,.016,OR,DARK,n=50)
    # helmet
    c0=A(.048,1.628,0)
    def hel(p):
        q=side(p-c0);d=loft(p-c0,[(-.150,.018,.070,.070,.070),(-.115,.010,.104,.110,.100),(-.05,.0,.122,.140,.122),(.02,-.004,.128,.148,.128),(.08,-.012,.112,.136,.114),(.125,-.020,.074,.098,.080),(.150,-.022,.030,.045,.035)],2.35)
        d=facet(d,q,(1,-.42,.95),.150,.008);d=facet(d,q,(1,.95,.25),.172,.010);d=facet(d,q,(.1,.75,1),.158,.010);d=cut(d,both(slab(q[:,1]-.22*np.maximum(q[:,2]-.02,0),-.024,.016),.045-q[:,0],.004),.004)                                       # mask; the deep band for the eyes
        d=U(d,both(loft(p-c0,[(.02,-.002,.142,.150,.138),(.05,-.006,.136,.146,.132)],2.35),slab(q[:,1]+.12*(.1-q[:,0])*0,.024,.050),.008),.006);d+=groove(q[:,2]-.040,.006,.007)*ss(.05,.07,q[:,1]);return d
    m.add('helmet',hel,c0+A(-.18,-.17,-.16),c0+A(.18,.17,.16),.0078,1300,m.one(HD),BLUE,HARD)
    inn=lambda p:loft(p-c0,[(-.04,0,.112,.10,.112),(.03,-.002,.114,.10,.114)],2.35);m.add('dark',lambda p:np.maximum(inn(p),.02-(p-c0)[:,0]),c0+A(0,-.05,-.13),c0+A(.13,.04,.13),.011,110,m.one(HD),(8,10,16),HARD,shade=False)
    vi=lambda p:both(inn(p)-.007,np.maximum(slab((p-c0)[:,1]-.22*np.maximum(np.abs(p[:,2])-.02,0),-.014,.006),.055-(p-c0)[:,0]),.002);m.add('visor',vi,c0+A(.03,-.04,-.14),c0+A(.14,.03,.14),.0062,190,m.one(HD),TEAL,LIGHT,shade=False)
    mk=lambda p:(lambda q:facet(facet(facet(box(q,(.100,-.088,0),(.062,.062,.078),rot(8),.010),q,(1,0,.85),.186,.006),q,(1,-.9,.0),.232,.006),q,(1,1.2,.0),.098,.006)+groove(q[:,2]-.040,.005,.007))(side(p-c0));m.add('mask',mk,c0+A(.02,-.17,-.10),c0+A(.18,.0,.10),.0072,300,m.one(HD),MID,HARD)
    disc(m,'ear',c0+A(-.010,-.035,.128),Z3,.044,.020,HD,DARK);lamps(m,hel,[(c0+A(.06,.075,.10)),(c0+A(-.02,.085,.11))],.0042,HD,PINK)
    # the stick
    a=m.a;h=m.W+a*.068;bt=lambda p:np.minimum.reduce([cone(p,h-a*.17,h+a*.10,.022,.022),both(np.linalg.norm(np.cross(p-h,a),axis=1)-.040,slab((p-h)@a,.10,.128),.006),cone(p,h+a*.14,h+a*.62,.032,.036)])
    m.add('stick',bt,h+A(-.06,-.56,-.18),h+A(.06,.20,.48),.0095,330,m.one(HR),(92,104,122),METAL,shade=False)
    # the shield: a dark thin frame, one line of light, a clear pane, a solid heart with the grip
    c=m.W*A(1,1,-1)+A(.10,-.06,0);out=[(-.63,-.15),(-.63,.15),(-.56,.215),(-.13,.215),(-.09,.255),(.09,.255),(.13,.215),(.57,.215),(.64,.15),(.64,-.15),(.57,-.215),(.13,-.215),(.09,-.255),(-.09,-.255),(-.13,-.215),(-.56,-.215)]
    m.O_=len(m.names);of=m.one(OFF)
    def ring(k0,k1,x0,x1,col,st,x=0):   # a flat band between two copies of the outline
        P=A(out);n=len(P);e=np.roll(P,-1,0)-P;e/=np.linalg.norm(e,axis=1)[:,None];nn=np.stack([-e[:,1],e[:,0]],1);nn=nn if ((P.mean(0)-P[0])@nn[0])>0 else -nn;pr=np.roll(nn,1,0);bi=nn+pr;bi/=(1+(nn*pr).sum(1))[:,None];at=lambda k,x:np.stack([np.full(n,c[0]+x),c[1]+P[:,0]+bi[:,0]*k,c[2]+P[:,1]+bi[:,1]*k],1);R=[at(k0,x0),at(k0,x1),at(k1,x1),at(k1,x0)];V=[];Nn=[];T=[]
        mid=(at((k0+k1)/2,(x0+x1)/2))
        for i in range(n):
            j=(i+1)%n
            for u in range(4):
                q=A([R[u][i],R[u][j],R[(u+1)%4][j],R[(u+1)%4][i]]);g=np.cross(q[1]-q[0],q[2]-q[0]);g/=np.linalg.norm(g)+1e-12
                if g@(q.mean(0)-(mid[i]+mid[j])/2)<0:q=q[::-1];g=-g
                b=len(V);V+=list(q);Nn+=[g]*4;T+=[[b,b+1,b+2],[b,b+2,b+3]]
        m.put('frame',A(V),np.array(T),A(Nn),of,col,st)
    ring(-.002,.022,-.016,.016,(30,48,92),HARD);ring(.022,.030,-.009,.009,(80,214,255),LIGHT)
    def sheet(ps,x,col,st):
        for d in(1,-1):
            P=A([[c[0]+x*d,c[1]+y,c[2]+z] for y,z in ps]);g=np.cross(P[1]-P[0],P[2]-P[0]);P=P if g[0]*d>0 else P[::-1];n=len(P);m.put('pane',P,np.array([[0,i,i+1] for i in range(1,n-1)]),np.tile(A(d,0,0),(n,1)),of,col,st)
    for s in(1,-1):sheet([(s*.12,-.186),(s*.12,.186),(s*.555,.186),(s*.61,.13),(s*.61,-.13),(s*.555,-.186)],.001,(84,176,236),GLASS)
    ht=lambda p:(lambda q:both(both(np.abs(q[:,0])-.030,np.abs(q[:,1])-.125,.010),both(np.abs(q[:,2])-.225,(np.abs(q[:,1])+np.abs(q[:,2]))*.707-.215,.004),.012)+groove(np.maximum(np.abs(q[:,1])/.085,np.abs(q[:,2])/.165)*.1-.1,.006,.008)*(q[:,0]>0))(p-c)
    m.add('heart',ht,c-A(.05,.15,.25),c+A(.05,.15,.25),.0095,420,of,BLUE,HARD,shade=False);m.line(ht,[c+A(.03,y,z) for y,z in((-.072,-.150),(-.072,.150),(.072,.150),(.072,-.150))],.0055,of,PINK,closed=True,step=.05)
    m.add('grip',lambda p:box(p,c+A(-.055,0,0),(.045,.028,.030),None,.012),c-A(.12,.04,.04),c+A(0,.04,.04),.010,70,of,DARK,HARD,shade=False)
    for s_ in(1,-1):
        real.hose(m,[A(-.30,1.565,.115*s_),A(-.22,1.64,.17*s_),A(-.02,1.60,.175*s_),A(.115,1.555,.085*s_)],.017,lambda v:(HD,CH,ss(-.12,.06,v[:,0])),(30,32,38),RUBBER,8,6,.2);real.hose(m,[A(-.24,1.08,.16*s_),A(-.20,1.0,.23*s_),A(-.02,.97,.262*s_)],.013,lambda v:(CH,HIP,ss(.98,1.08,v[:,1])),(30,32,38),RUBBER,7)
        real.hub(m,(m.S+m.a*U0+m.Z*.070)*A(1,1,s_),m.Z*A(1,1,s_),.054,.030,m.one(FR if s_>0 else FL),(58,64,76),(44,48,56),14);real.hub(m,(K+A(-.012,0,.092))*A(1,1,s_),Z3*s_,.048,.024,m.one(SR if s_>0 else SL),(58,64,76),(44,48,56),14)
        for y_ in(1.23,1.40):real.lathe(m,'ring',A(-.285,y_,.115*s_),Y,[(-.012,.090),(-.010,.0985),(.010,.0985),(.012,.090)],m.one(CH),(70,76,86),METAL,16)
    real.dress(m,31,((34,40,54),(10,12,18),(120,130,146)),13,5,20);return m.done()
# ---------------------------------------------------------------- the hound: one lean mass of muscle and cable, few big rusty plates
def lx(p,rows,e=2.2):return loft(p[:,[1,0,2]],rows,e)   # a body along x. rows: x, middle height, up, down, half width
def shound():
    m=Man();m.q=0.628;m.dog=1;RUST=(74,66,60);RUS2=(50,47,46);CAB=(38,36,40);RED=(255,36,22);HRR,HRK,HRP,FRR,FRK,FRP=4,5,6,10,11,12;J1,K1,A1=A(.225,.715,.165),A(.205,.415,.168),A(.295,.085,.1815);J0,K0,A0=A(-.225,.705,.135),A(-.395,.345,.143),A(-.345,.085,.1485);kn=A(-.150,.470,.140);dg=lambda b:bone(b,DOGM)
    B=[(-.42,.735,.03,.04,.04),(-.36,.735,.085,.10,.090),(-.24,.740,.112,.125,.112),(-.10,.738,.092,.080,.084),(.02,.735,.110,.115,.104),(.14,.738,.165,.190,.142),(.26,.748,.185,.225,.155),(.36,.762,.165,.195,.140),(.44,.775,.110,.120,.105),(.49,.780,.040,.050,.045)]
    def core(p):   # chest, waist, haunch: muscle that runs from the ribs into the thigh
        q=side(p);d=lx(p,B,2.1);d=U(d,path(q,[A(.10,.60,.085),A(-.10,.665,.070),A(-.26,.640,.095)],[.050,.032,.055],.02),.05);w=ss(-.24,-.16,p[:,0])*ss(.10,.0,p[:,0]);an=np.arctan2(q[:,2],p[:,1]-.735);return d+w*.011*np.cos(an*9+p[:,0]*16)+(1-w)*0
    m.add('core',core,(-.46,.48,-.19),(.52,.98,.19),.0115,1500,lambda v:(1,0,ss(-.14,.04,v[:,0])),CAB,RUBBER)
    # neck: thick cords from the shoulders to the skull
    n0,n1=A(.27,.80,0),A(.575,.985,0);dn=nrm(n1-n0);un=A(-dn[1],dn[0],0)
    def neck(p):t=(p-n0)@dn;q=p-n0-t[:,None]*dn;an=np.arctan2(q[:,2],q@un);d=path(p,[n0,A(.42,.905,0),n1],[.150,.112,.086],.03);return d+.014*np.abs(np.sin(an*4.5+t*2.2))-.007
    m.add('neck',neck,(.10,.62,-.18),(.68,1.10,.18),.0098,1150,lambda v:(2,1,ss(.10,.26,(v-n0)@dn)),(50,46,48),RUBBER)
    for s in(1,-1):   # two loose hoses each side
        for P,r in(([(.16,.93,.075),(.30,1.03,.10),(.45,1.045,.075),(.53,1.0,.05)],.010),([(.34,.69,.13),(.47,.72,.12),(.56,.83,.085),(.60,.90,.06)],.012)):
            f=lambda p,P=P,r=r,s=s:path(p,[A(q)*A(1,1,s) for q in P],[r]*4,.01);Q=A(P)*A(1,1,s);m.add('hose',f,Q.min(0)-.03,Q.max(0)+.03,.0075,110,lambda v:(2,1,ss(.12,.24,(v-n0)@dn)),RUS2,RUBBER)
    # plates: ribs, spine, haunch, breast
    rib=lambda p:(lambda q:both(both(lx(p,B,2.1)-.020,slab(p[:,0]+.45*(p[:,1]-.75)*.6,.045,.355),.012),both(slab(p[:,1]+.25*(p[:,0]-.2),.655,.875),-(q[:,2]-.030),.01),.012)+groove(p[:,0]-.155+.3*(p[:,1]-.75),.008,.012))(side(p));m.add('ribs',rib,(-.05,.60,-.21),(.44,.96,.21),.0105,850,m.one(1),RUST,HARD)
    bre=lambda p:both(both(lx(p,B,2.1)-.022,.335-p[:,0]-.4*np.abs(p[:,2]),.012),slab(p[:,1]-.55*np.maximum(np.abs(p[:,2])-.02,0),.560,.735),.014)+groove(p[:,2],.010,.012);m.add('breast',bre,(.24,.55,-.20),(.55,.83,.20),.0105,420,m.one(1),RUS2,HARD)
    ru=lambda p:both(both(lx(p,B,2.1)-.020,slab(p[:,0],-.385,-.135),.014),.775-.35*np.maximum(-.2-p[:,0],0)-p[:,1],.012)+groove(p[:,2],.010,.012);m.add('rump',ru,(-.45,.68,-.16),(-.10,.92,.16),.0100,420,m.one(0),RUST,HARD)
    sp=lambda p:U(both(box(p,(.165,.945,0),(.135,.052,.078),rot(6),.026),.06+.9*(p[:,0]-.30)-0.0+0*p[:,1]+-.05,.01),box(p,(.115,.985,0),(.075,.030,.052),rot(6),.016),.008)+groove(p[:,0]-.13,.008,.010);m.add('engine',sp,(.0,.86,-.10),(.33,1.04,.10),.0095,420,m.one(1),RUS2,HARD);lamps(m,sp,[(.215,.955,.09),(.255,.960,.09)],.007,1,RED)
    rb=lambda p:box(p,(-.255,.872,0),(.070,.030,.052),rot(-4),.014);m.add('engine',rb,(-.34,.83,-.07),(-.17,.92,.07),.0095,130,m.one(0),RUS2,HARD);lamps(m,rb,[(-.275,.878,.06),(-.235,.876,.06)],.0055,0,RED)
    lamps(m,rib,[(.300,.700,.17),(.300,.745,.17)],.007,1,TEAL)
    # head
    H0=A(.585,.985,0);d1=nrm(A(1,-.24,0));u1=A(-d1[1],d1[0],0);Rh=np.stack([d1,u1,Z3],1);hl=lambda p:(p-H0)@Rh
    def skull(p):
        q=side(hl(p));d=egg(q,(-.005,.012,0),(.125,.078,.088));d=U(d,loft(hl(p)[:,[1,0,2]]*A(1,1,1),[(-.06,0,.01,.01,.01),(.06,0,.01,.01,.01)],2)*0+9,.0)
        d=U(d,lx(hl(p),[(.04,-.012,.050,.040,.062),(.12,-.016,.040,.032,.050),(.20,-.020,.033,.028,.041),(.268,-.024,.029,.026,.035),(.292,-.026,.018,.018,.024)],2.7),.035)
        d=U(d,path(q,[A(.02,.052,.052),A(.105,.034,.046),A(.150,.020,.030)],[.022,.020,.010],.01),.012)                                    # brow, a hard edge over the eyes
        d=U(d,path(q,[A(-.05,-.020,.080),A(.06,-.030,.066),A(.12,-.030,.046)],[.024,.022,.010],.01),.02);d=cut(d,path(q,[A(.030,.015,.090),A(.100,.013,.068),A(.155,.014,.036),A(.160,.017,0)],[.017,.016,.013,.012]),.008)   # cheek; the slit
        d=cut(d,egg(q,(.150,.034,0),(.09,.012,.012)),.01);return d+groove(q[:,2],.007,.006)*(q[:,1]>0)*(q[:,0]<.06)
    at=lambda x,y,z:H0+d1*x+u1*y+Z3*z;m.add('skull',skull,(.42,.84,-.13),(.92,1.12,.13),.0072,1500,m.one(2),RUST,HARD)
    for s in(1,-1):
        m.add('eye',lambda p,s=s:(lambda q:path(q,[A(.020,.016,.080*s),A(.085,.014,.066*s),A(.140,.013,.040*s),A(.150,.016,.0)],[.0135,.0135,.0115,.0105]))(hl(p)),at(-.02,-.05,.065*s-.05),at(.18,.05,.065*s+.05),.0052,150,m.one(2),RED,LIGHT,shade=False)
        ear=lambda p,s=s:cut(both(cone(p,at(-.045,.050,.056*s),at(-.100,.150,.090*s),.042,.004),np.abs((p-at(-.045,.05,.056*s))@nrm(A(.75,.35,-.35*s)))-.017,.006),cone(p,at(-.015,.075,.068*s),at(-.075,.135,.092*s),.022,.003),.004);m.add('ear',ear,at(-.17,.0,.075*s-.07),at(.05,.21,.075*s+.07),.0066,150,m.one(2),RUS2,HARD)
    m.add('nose',lambda p:egg(hl(p),(.286,-.006,0),(.020,.017,.022)),at(.24,-.04,-.04),at(.32,.03,.04),.007,60,m.one(2),(16,15,17),RUBBER)
    # under jaw, a little open: bone 3 turns about (.70,.90)
    dj=nrm(A(1,-.36,0));uj=A(-dj[1],dj[0],0);Rj=np.stack([dj,uj,Z3],1);j0=A(.625,.905,0);jl=lambda p:(p-j0)@Rj
    jaw=lambda p:U(lx(jl(p),[(-.01,-.012,.030,.034,.058),(.08,-.016,.014,.026,.046),(.18,-.016,.010,.021,.036),(.232,-.014,.008,.012,.022)],2.6),path(side(jl(p)),[A(-.02,.03,.058),A(.05,-.012,.052)],[.028,.018]),.02);m.add('jaw',jaw,(.56,.75,-.09),(.90,.97,.09),.0078,430,m.one(3),RUS2,HARD)
    m.add('gum',lambda p:lx(hl(p),[(.05,-.040,.012,.016,.040),(.24,-.040,.012,.012,.028)],2.5),at(.0,-.08,-.06),at(.28,-.0,.06),.009,90,m.one(2),(58,14,14),RUBBER)
    def fang(o,d,l,w,b):
        d=nrm(d);x=nrm(np.cross(d,A(0,0,1))) if abs(d[2])<.9 else X;z=np.cross(d,x);V=[];N_=[];T=[];R=[o+x*w,o+(-x*.5+z*.87)*w,o+(-x*.5-z*.87)*w];tp=o+d*l
        for i in range(3):
            q=A([R[i],R[(i+1)%3],tp]);g=np.cross(q[1]-q[0],q[2]-q[0]);g/=np.linalg.norm(g);q,g=(q,g) if g@(q.mean(0)-(o+d*l*.3))>0 else (q[::-1],-g);k=len(V);V+=list(q);N_+=[g]*3;T+=[[k,k+1,k+2]]
        m.put('tooth',A(V),np.array(T),A(N_),m.one(b),(226,214,186),HARD)
    for s in(1,-1):
        for x,z,l in((.255,.024,.040),(.215,.032,.020),(.180,.035,.018),(.145,.040,.020),(.110,.045,.016)):fang(at(x,-.040,z*s),-u1*1.+d1*.05,l,.0085,2)
        for x,z,l in((.205,.022,.036),(.165,.030,.016),(.130,.034,.016),(.095,.038,.014)):fang(j0+dj*x+uj*.0+Z3*z*s,uj+dj*.1,l,.0080,3)
    # legs. front: shoulder blade and upper arm in one sweep, a thin sinewy shank
    def up1(p):q=side(p);d=path(q,[A(.150,.860,.115),A(.245,.720,.168),A(.215,.560,.176),K1],[.055,.098,.066,.042],.03);d=U(d,path(q,[A(.12,.66,.15),A(.17,.52,.17),K1+A(-.02,.02,0)],[.050,.042,.026],.02),.03);return d
    m.add('foreleg',up1,(.04,.35,-.30),(.38,.95,.30),.0105,900,dg(FRR),CAB,RUBBER)
    p1=lambda p:(lambda q:both(both(up1(p)-.016,-(q[:,2]-.150-.10*(q[:,1]-.6)),.012),slab(q[:,1]+.35*(q[:,0]-.22),.505,.845),.016)+groove(q[:,1]-.640+.5*(q[:,0]-.22),.008,.012))(side(p));m.add('foreplate',p1,(.04,.45,-.32),(.38,.93,.32),.0100,800,dg(FRR),RUST,HARD);disc(m,'joint',A(.238,.715,.262),Z3,.060,.022,FRR,RUS2,n=80) if 0 else None
    def shank(K,A_,r):
        a=nrm(A_-K);L=np.linalg.norm(A_-K);f=lambda p:U(tube(side(p),K,a,X,[(-.03,r*.95,r*.95,r*.85),(.04,r*1.05,r*1.15,r*.92),(L*.45,r*.82,r*.95,r*.78),(L*.85,r*.62,r*.66,r*.64),(L+.02,r*.66,r*.66,r*.66)],2.2),path(side(p),[K+A(-r*1.05,.02,0),K+a*L*.5+A(-r*1.0,0,0),A_+A(-r*.75,.03,0)],[r*.42,r*.30,r*.34]),.012);return f,a,L
    for K,A_,r,b in((K1,A1,.046,FRK),(K0,A0,.044,HRK)):
        f,a,L=shank(K,A_,r);w=(lambda b:lambda v:dg(b)(v))(b);lo=np.minimum(K,A_)-.07;hi=np.maximum(K,A_)+.07;m.add('shank',f,lo*A(1,1,0)-A(0,0,hi[2]),hi,.0092,420,w,CAB,RUBBER)
        g=lambda p,f=f,K=K,a=a,L=L:(lambda q,t:both(both(f(p)-.010,slab(t-.6*(q[:,0]-K[0]),.035,L*.80),.010),-(q[:,0]-(K+a*L*.5)[0]-(a[0]/a[1])*(q[:,1]-(K+a*L*.5)[1])+.012)*1.0,.008))(side(p),(side(p)-K)@a);m.add('shinplate',g,lo*A(1,1,0)-A(0,0,hi[2]),hi,.0085,330,w,RUST,HARD);disc(m,'joint',K+A(0,0,r*.80),Z3,r*.80,.016,b,RUS2,n=60)
    # hind: a big thigh, knee ahead, hock behind
    def up0(p):q=side(p);d=path(q,[A(-.270,.765,.095),A(-.235,.655,.142),kn,],[.075,.112,.052],.03);d=U(d,path(q,[A(-.32,.66,.13),A(-.30,.52,.14),K0],[.070,.050,.030],.02),.05);return U(d,path(q,[kn,K0],[.050,.036]),.03)
    m.add('hindleg',up0,(-.47,.28,-.28),(-.04,.87,.28),.0105,950,dg(HRR),CAB,RUBBER)
    p0=lambda p:(lambda q:both(both(up0(p)-.016,-(q[:,2]-.140),.012),slab(q[:,1]-.45*(q[:,0]+.2),.475,.800),.016)+groove(q[:,0]+.262-.35*(q[:,1]-.6),.008,.012))(side(p));m.add('hindplate',p0,(-.47,.38,-.30),(-.04,.87,.30),.0100,800,dg(HRR),RUST,HARD)
    for A_,b,k in((A1,FRP,FRK),(A0,HRP,HRK)):
        o=A_*A(1,0,1)
        def paw(p,o=o,A_=A_):
            q=side(p)-o;d=U(cone(q,(-.004,A_[1]+.02,0),(.018,.046,0),.032,.036),egg(q,(.040,.040,0),(.062,.034,.048)),.03)
            for z,l in((-.040,.088),(-.014,.108),(.014,.108),(.040,.088)):d=U(d,path(q,[A(.045,.045,z*.7),A(l-.018,.044,z),A(l+.008,.020,z*1.05)],[.016,.0175,.014]),.006)
            return np.maximum(d,.004-q[:,1])
        m.add('paw',paw,A(o[0]-.06,0,-o[2]-.08),A(o[0]+.15,.16,o[2]+.08),.0078,520,(lambda b,k:lambda v:(np.where(v[:,2]>0,b,DOGM[b]),np.where(v[:,2]>0,k,DOGM[k]),1-ss(.075,.115,v[:,1])))(b,k),RUS2,HARD)
        for s in(1,-1):
            for z,l in((-.040,.088),(-.014,.108),(.014,.108),(.040,.088)):fang(A(o[0]+l+.010,.024,(o[2]+z*1.05)*s),A(1,-.52,0),.036,.0085,b if s>0 else DOGM[b]);m.C[-1][:]=m.col((168,160,148),HARD)
    m.add('tail',lambda p:path(p,[A(-.38,.76,0),A(-.50,.76,0),A(-.62,.70,0),A(-.74,.72,0)],[.032,.020,.014,.007],.01),(-.78,.66,-.05),(-.34,.82,.05),.0085,170,lambda v:(16,0,ss(-.40,-.47,v[:,0])),CAB,RUBBER)
    STL=(62,58,55);ow=lambda b:(lambda v:dg(b)(v))
    for s_ in(1,-1):
        z=A(1,1,s_);Zs=A(0,0,s_)
        for o_,r_,h_,b_ in((A(.225,.735,.262),.078,.034,FRR),(A(-.245,.725,.250),.070,.032,HRR),(K1+A(0,0,.036),.042,.024,FRK),(K0+A(0,0,.034),.040,.024,HRK),(kn+A(0,0,.044),.040,.022,HRR),(A1+A(0,.012,.022),.028,.018,FRP),(A0+A(0,.012,.022),.028,.018,HRP)):real.hub(m,o_*z,Zs,r_,h_,ow(b_),STL,(40,38,38),12 if r_>.05 else 8)
        for K_,A_2,b_ in((K1,A1,FRK),(K0,A0,HRK)):d_=nrm(A_2-K_);real.piston(m,(K_+A(.040,-.02,.012))*z,(A_2+A(.034,.05,.010))*z,.0115,ow(b_),(44,42,42),(150,146,140),6)
        real.piston(m,A(.15,.80,.150)*z,A(.02,.70,.110)*z,.018,m.one(1),(48,45,44),(150,146,140),6)
    rr=np.random.RandomState(6)   # the mane: cables from the collar to the skull
    for i in range(20):
        t=(i/19*1.7-.85)*np.pi*.62+np.pi/2;R0=.128+.014*rr.rand();p0_=A(.36,.80+np.sin(t)*R0,np.cos(t)*R0*.95);p3=A(.655,.915+np.sin(t)*.076,np.cos(t)*.078);mid=(p0_+p3)/2+A(0,np.sin(t),np.cos(t))*(.034+.030*rr.rand())+A(0,-.018*rr.rand(),0);real.hose(m,[p0_,p0_*.7+mid*.3+A(0,.006,0),mid,p3],.0075+.0050*rr.rand(),lambda v:(2,1,ss(.40,.62,v[:,0])),((34,33,35),(50,46,44),(62,50,44))[i%3],RUBBER,5,2,.25*(i%3==0))
    for i in range(10):z_=(-1)**i;y_=.60+.022*(i//2);real.hose(m,[A(.10,y_+.02,.105*z_),A(-.03,y_+.02+.012*rr.randn(),.092*z_),A(-.17,y_+.035,.098*z_)],.008+.003*rr.rand(),lambda v:(1,0,ss(-.14,.04,v[:,0])),(36,34,36),RUBBER,5,2)
    real.dress(m,34,((40,36,38),(12,10,10),(130,118,104)),10,4,22);return m.done()
# ---------------------------------------------------------------- the bruiser: a barrel of a man, one arm is a machine
def heavy():
    m=Man(.315,.135,.34,.42);m.q=0.46;VEST=(72,44,82);VES2=(46,32,56);PANT=(46,46,52);BOOT=(34,32,38);STEEL=(92,100,104);DARK=(44,48,54);SK=(196,142,116);T_=(64,238,226);a=m.a;U0=m.ua
    J,K,N=m.J,m.K,m.N;a1=nrm(K-J)
    def fo(p):q=side(p);return fold(q,[(.13,.82,.05),(.13,.78,.14),(.05,.75,.24)],.018,.010)+fold(q,[K+A(.0,.13,-.1),K+A(.12,.11,0),K+A(.02,.10,.11)],.016,.010)+fold(q,[K+A(-.11,.03,-.06),K+A(-.12,.02,.04),K+A(-.02,.0,.11)],.015,.013)
    th=[(-.04,.12,.15,.10),(.10,.150,.158,.128),(.28,.138,.140,.124),(.45,.112,.110,.106)];sh=[(-.03,.11,.10,.10),(.08,.104,.106,.100),(.16,.112,.120,.108),(.20,.100,.108,.096),(.24,.09,.10,.09)]
    F=lambda p:U(U(tube(side(p),J,a1,X,th),tube(side(p),K,nrm(N-K),X,sh),.04),loft(p,[(.78,0,.08,.09,.12),(.86,0,.180,.180,.235),(.96,0,.200,.185,.250),(1.06,0,.19,.17,.24)],2.4),.05);C1=real.Folds();RR=lambda t:.12
    for s in(1,-1):
        M=A(1,1,s);b1,b2=a1*M,nrm(N-K)*M;real.round_tube(C1,J*M,b1,X,RR,[(.12,.05,4,10,60,70,.12,.017,.012),(.13,.06,4,185,50,80,.12,.017,.014),(.28,.09,5,60,170,60,.14,.017,.010),(.40,.05,4,180,70,75,.10,.015,.012)],50+s,s);real.round_tube(C1,K*M,b2,X,RR,[(-.005,.05,4,180,60,95,.08,.014,.014),(.09,.05,5,60,180,85,.09,.015,.013),(.17,.03,5,200,180,95,.05,.012,.013)],54+s,s)
    F1=F;real.snap(C1,F1);F=lambda p:(lambda d:d+np.where(np.abs(d)<.06,C1(p)+lump_(p,8,51)*.003,0))(F1(p));m.add('pants',F,(-.25,.22,-.36),(.26,1.08,.36),.0110,2300,m.legw,PANT,CLOTH)
    real.laced(m,BOOT,(18,18,20),1500,.32,1.60,(58,56,60));kp=lambda p:(lambda q:facet(box(q,K+A(.088,.0,0),(.042,.078,.076),rot(3),.024),q-K,(1,.0,.8),.148,.010)+groove(q[:,1]-K[1]+.030,.007,.008))(side(p));m.add('pad',kp,(.02,.38,-.27),(.16,.62,.27),.010,340,bone(SR),(66,62,78),HARD)
    bag=lambda p:(lambda q:U(box(q,J+A(-.01,-.20,.145),(.075,.095,.034),rot(3),.018),box(q,J+A(-.01,-.125,.150),(.080,.030,.038),rot(3),.010),.005))(side(p));m.add('cargo',bag,(-.12,.58,-.34),(.10,.86,.34),.0105,360,bone(TR),(54,54,60),CLOTH)
    C=[(.93,.02,.226,.190,.262),(1.00,.034,.272,.205,.286),(1.12,.044,.300,.216,.306),(1.26,.036,.290,.230,.326),(1.40,.006,.245,.236,.326),(1.49,-.018,.185,.205,.272),(1.54,-.022,.13,.16,.20)]
    def vest(p):   # belly plate, breast plate, sides
        q=side(p);d=loft(p,C,2.7);d=facet(d,q,(1,.50,.40),.880,.018);fr=ss(.04,.10,q[:,0]);w=ss(.215,.195,q[:,2])*fr;d-=.012*w;d+=fr*groove(q[:,1]-1.235-.18*np.maximum(q[:,2]-.10,0),.012,.022)+groove(q[:,2]-.215,.010,.014)*fr+(1-fr)*groove(q[:,2]-.10,.012,.012);return d+lump_(p,7,52)*.004+lump_(p,19,53)*.0018+real.press(p,[(-.2,1.5,.15),(-.24,1.3,.15),(-.24,1.1,.15)],.026,.007)*0+groove((q[:,1]-1.0)%.095-.0475,.008,.006)*(1-fr)*(q[:,1]>1.0)
    m.add('vest',vest,(-.27,.92,-.36),(.37,1.56,.36),.0115,2300,m.one(CH),VEST,LEATHER)
    st=lambda p:(lambda q:np.maximum(vest(p)-.012,np.abs(q[:,2]-.150-.10*(1.40-q[:,1])*0)-.024))(side(p));m.add('strap',lambda p:both(st(p),slab(p[:,1],1.10,1.50),.004),(-.30,1.08,-.20),(.38,1.52,.20),.0115,520,m.one(CH),(36,34,40),LEATHER)
    po=[(.332,1.070,.072),(.300,1.070,.180)];pf=lambda p:(lambda q:np.minimum.reduce([U(box(q,A(c),(.040,.068,.048),None,.018),box(q,A(c)+A(.004,.040,0),(.043,.028,.052),None,.010),.004) for c in po]))(side(p));m.add('pouch',pf,(.20,.98,-.26),(.38,1.17,.26),.0095,560,m.one(CH),(60,54,62),LEATHER)
    bl=lambda p:both(loft(p,[(.85,.01,.222,.200,.266),(1.0,.01,.222,.200,.266)],2.6),slab(p[:,1],.890,.940),.008);m.add('belt',bl,(-.22,.87,-.29),(.25,.96,.29),.0115,240,m.one(HIP),(36,33,36),LEATHER);m.plate('buckle',[(-.040,-.028),(.040,-.028),(.040,.028),(-.040,.028)],(.236,.915,0),Z3,Y,.010,m.one(HIP),(120,124,130),METAL,edge=.12)
    # the high collar: a wide open cup, higher behind than before, thick at the edge
    def col(p):
        t=np.arctan2(np.abs(p[:,2]),p[:,0]+.02);y=p[:,1]-1.44;r=np.hypot((p[:,0]+.02)*.98,p[:,2]*.92);top=.125+.080*ss(.6,2.3,t);d=np.abs(r-(.178+.34*np.clip(y,0,.2)))-(.017+.05*np.clip(y-.09,0,.05));return np.maximum(both(d,slab(y,-.02,top),.010),(.50-1.6*y*0-t)*.17)
    m.add('collar',col,(-.33,1.40,-.33),(.28,1.68,.33),.0115,900,m.one(CH),VES2,LEATHER)
    # head: small, sunk between the shoulders
    c=(.040,1.660,0);f,H,F0=real.visage(m,dict(jaw=1.24,chin=1.25,nose=1.25,wide=1.06,gaunt=.5,age=1.,browup=-.35,browt=1.4),SK,2600,1.02,c=c,brow=(40,32,30),iris=(60,60,60),stub=.30);c_=A(c)
    ha=H(lambda p:np.maximum(egg(p,(-1.3,3.4,0),(9.85,8.9,7.85)),np.maximum(-1.6-p[:,1],np.maximum(p[:,0]-5.6+.0*p[:,1],(p[:,0]-.4-.9*(p[:,1]-2.0))))));m.add('hair',ha,c_+A(-.13,-.04,-.10),c_+A(.09,.14,.10),.0075,300,m.one(HD),(44,38,38),HAIR)
    gl=H(lambda p:both(loft(p,[(-.6,-.6,9.9,9.,7.9),(2.2,-.6,10.2,9.,7.9)],2.5),np.maximum(slab(p[:,1],-.75,2.1),2.4-p[:,0]),.25));m.add('goggle',gl,c_+A(.01,-.02,-.10),c_+A(.12,.04,.10),.0062,260,m.one(HD),(30,34,40),HARD)
    for s in(1,-1):e=H(lambda p,s=s:both(loft(p,[(-.6,-.6,10.15,9.,8.1),(2.2,-.6,10.45,9.,8.1)],2.5),np.maximum(slab(p[:,1],-.05,1.45),np.maximum(4.0-p[:,0],np.abs(p[:,2]*s-3.6)-2.2)),.1));m.add('lens',e,c_+A(.03,-.012,.036*s-.045),c_+A(.12,.03,.036*s+.045),.0045,110,m.one(HD),T_,LIGHT,shade=False)
    disc(m,'ear',c_+A(-.012,.006,.080),Z3,.030,.014,HD,(84,90,98),n=80)
    # left arm: cloth and a glove
    at=lambda t,x,o:m.S+a*t+X*x+m.Z*o;C2=real.Folds();real.round_tube(C2,m.S*A(1,1,-1),a*A(1,1,-1),X,lambda t:.088 if t<U0+.15 else .07,[(.16,.06,4,20,150,80,.09,.014,.012),(U0,.06,6,0,60,100,.05,.012,.013),(U0+.20,.08,6,60,180,80,.08,.013,.011),(U0+.32,.03,4,200,180,110,.03,.010,.010)],56,-1);L=lambda p:tube(p*A(1,1,-1),m.S,a,X,[(-.02,.105,.105,.100),(.10,.108,.110,.102),(.22,.095,.096,.090),(U0,.080,.082,.078),(U0+.10,.086,.088,.082),(U0+.34,.060,.062,.058),(U0+.39,.05,.05,.05)])+fold(p*A(1,1,-1),[at(U0-.03,.09,-.03),at(U0-.01,.05,.08)],.015,.012)+fold(p*A(1,1,-1),[at(U0+.04,.09,-.03),at(U0+.03,.05,.08)],.015,.010)+C2(p)+lump_(p,9,55)*.003
    def aw(v):t=(v*A(1,1,-1)-m.S)@a;return FL,UL,ss(U0-.05,U0+.05,t)
    o=m.W*A(1,1,-1);m.add('sleeve',L,(-.14,o[1]-.05,o[2]-.10),(.14,1.56,-.18),.0100,1300,aw,PANT,CLOTH);sp=lambda p:(lambda q:both(both(egg(q,m.S+A(0,.010,.020),(.155,.145,.138)),(q-m.S)@a-.085,.012),-((q-m.S)@m.Z+.10),.01))(p*A(1,1,-1));m.add('shoulder',sp,(-.19,1.24,-.50),(.19,1.60,-.18),.0115,360,m.one(UL),VEST,LEATHER)
    fists(m,(34,33,38),1.45,470,sides=(1,))
    # right arm: the machine
    def ball_(p):t,x,o=arm(m,p);d=egg(p,m.S+A(0,.020,.040),(.205,.195,.185));d=facet(d,p,(0,1,.55),1.492,.014);d=facet(d,p,(1,.6,.35),1.052,.014);d=facet(d,p,(-1,.6,.35),1.052,.014);return both(both(d,t-.120,.014),-(o+.12),.01)+groove(t-.066,.008,.012)
    m.add('machine',ball_,(-.23,1.15,.14),(.23,1.69,.58),.0115,900,m.one(UR),STEEL,HARD);u1,f1,h1=m.one(UR),m.one(FR),m.one(HR);Zz=m.Z;RUB=(26,27,30);ROD=(150,156,160)
    real.hub(m,at(-.02,.150,.075),nrm(X*.8+Zz*.6),.062,.030,u1,(74,80,84),(60,64,68))
    real.piston(m,at(.085,.010,.095),at(U0-.02,-.010,.085),.030,u1,DARK,ROD,12);real.piston(m,at(.10,-.075,.02),at(U0-.01,-.050,.02),.020,u1,(66,72,78),ROD);m.add('piston',lambda p:cone(p,at(.05,0,0),at(U0,0,0),.056,.050),(-.14,1.05,.24),(.14,1.45,.62),.0130,160,u1,(34,36,40),RUBBER)
    pl=lambda p:(lambda q:both(both(np.abs(q[:,1]-.095+.10*np.abs(q[:,2]))-.012,(np.abs(q[:,0])*.8+np.abs(q[:,2])*.75)-.078,.004),np.abs(q[:,0])-.080,.006))((p-at(.195,0,.01))@np.stack([a,X,Zz],1));m.add('machine',pl,at(.195,.09,.01)-.13,at(.195,.09,.01)+.13,.0080,300,u1,STEEL,HARD)
    for k,(x0,o0,x1,o1,c_) in enumerate(((-.12,.05,-.10,.06,RUB),(-.10,.09,-.075,.10,RUB),(-.135,-.01,-.11,.02,(40,120,118)),(.10,-.05,.09,-.04,RUB))):real.hose(m,[at(.10,x0*.8,o0),at(.18,x0*1.35-.02,o0+.02),at(U0-.02,x1*1.55-.02,o1+.03),at(U0+.09,x1,o1)],.0135-.002*(k%2),lambda v:(FR,UR,ss(U0-.10,U0+.06,(v-m.S)@a)),c_,RUBBER,7,None,.22 if k<2 else 0)
    for s_ in(1,-1):real.hub(m,m.E+Zz*.070*s_,Zz*s_,.092,.046,f1,(70,76,80),(56,60,64),18)
    m.add('joint',lambda p:both(np.hypot((p-m.E)@a,p[:,0])-.070,np.abs((p-m.E)@Zz)-.075,.008),m.E-.16,m.E+.16,.0125,140,f1,DARK,HARD)
    R=np.stack([a,X,Zz],1);c1=m.S+a*(U0+.215);q0=lambda p:(p-c1)@R
    def case(p):   # a flared cuff with a fin behind, a waist, a deep window, a ring at the wrist
        q=q0(p);t=q[:,0];r_=.098+.052*ss(-.02,-.15,t)+.010*ss(.07,.12,t);d=both(np.maximum(np.maximum(np.abs(q[:,1])-r_,np.abs(q[:,2])-r_*.92),(np.abs(q[:,1])+np.abs(q[:,2]))*.72-r_*1.02),slab(t+.35*np.maximum(q[:,1],0),-.150,.165),.010)
        d=U(d,both(np.maximum(np.abs(q[:,2])-.048+.10*np.maximum(-.05-q[:,1]-.10,0),slab(q[:,1]+.45*t,-.235,-.085)),slab(t,-.215,-.02),.006),.010);d+=groove(t+.055-.25*np.abs(q[:,1]),.006,.012)+groove(t-.105,.006,.012)
        w_=np.maximum(np.maximum(np.abs(t-.030)-.062,np.abs(q[:,1]+.005)-.052+.18*(t-.03)),(np.abs(t-.03)+np.abs(q[:,1]))*.72-.066);d=cut(d,np.maximum(w_,.040-q[:,2]),.003);w2=np.maximum(np.maximum(np.abs(t-.030)-.055,np.abs(q[:,2])-.050),(np.abs(t-.03)+np.abs(q[:,2]))*.72-.060);return cut(d,np.maximum(w2,.048-q[:,1]),.003)
    m.add('machine',case,c1-.28,c1+.28,.0088,2100,f1,STEEL,HARD)
    for n_,uu in((Zz,X),(X,Zz)):   # in the windows: a lit core behind dark coils
        g=c1+a*.030;lathe_=real.lathe;lathe_(m,'core',g+n_*.030-a*.060,a,[(0,.030),(.120,.030)],f1,(36,190,184),LIGHT,12,0)
        for i in range(5):lathe_(m,'coil',g+n_*.030+a*(-.050+.024*i),a,[(-.004,.0335),(-.003,.0385),(.003,.0385),(.004,.0335)],f1,(30,44,48),METAL,12,.5)
        for q in(-.034,.034):real.hose(m,[g+n_*.058+uu*q-a*.055,g+n_*.070+uu*q*.6-a*.01,g+n_*.060+uu*q*.9+a*.055],.0045,f1,(60,200,196) if q<0 else RUB,LIGHT if q<0 else RUBBER,5)
    real.piston(m,at(U0+.06,.128,-.045),at(U0+.40,.066,-.040),.018,f1,DARK,ROD);real.piston(m,at(U0+.06,.128,.045),at(U0+.40,.066,.040),.018,f1,DARK,ROD)
    lathe_(m,'ring',at(U0+.365,0,0),a,[(-.012,.070),(-.012,.092),(.012,.092),(.016,.086),(.016,.060)],f1,(70,76,80),METAL,18)
    for i in range(7):t=i*2*np.pi/7;d_=X*np.cos(t)+Zz*np.sin(t);real.hose(m,[at(U0+.37,0,0)+d_*.056,at(U0+.40,0,0)+d_*.064,at(U0+.445,0,0)+d_*.050],.010,h1,(40,150,146) if i%3==0 else RUB,RUBBER,5,2)
    fists(m,(52,58,63),2.2,700,HARD,(0,),0.,(0,))
    for u_ in(.034,.012,-.012,-.034):   # steel over the back of the hand and the fingers
        k=2.2;c_=m.W+a*.094*k+X*u_*k+Zz*.030*k;m.add('knuckle',lambda p,c_=c_:box(p,c_,(.026,.0215,.012),R,.007),c_-.045,c_+.045,.0085,70,h1,STEEL,HARD);c2_=m.W+a*.118*k+X*u_*k+Zz*.004*k;m.add('knuckle',lambda p,c2_=c2_:box(p,c2_,(.011,.0195,.024),R,.006),c2_-.04,c2_+.04,.0085,60,h1,STEEL,HARD)
    c3=m.W+a*.045*2.2+Zz*.034*2.2;m.add('knuckle',lambda p:both(box(p,c3,(.052,.074,.014),R,.008),(np.abs((p-c3)@X)+np.abs((p-c3)@a))-.100,.005),c3-.10,c3+.10,.0085,190,h1,STEEL,HARD)
    real.dress(m,32,((44,44,48),(12,12,14),(134,126,116)),8,3,24);return m.done()
# ---------------------------------------------------------------- the big one at the end of the street: horns, gold, red plates, a cape and a broad blade
def bigheavy():
    m=Man(.315,.135,.34,.36);m.q=0.702;RED=(82,20,24);GOLD=(118,88,48);BLK=(28,34,38);CAPE=(30,42,44);SUIT=(24,24,28);a=m.a;U0=m.ua;J,K,N=m.J,m.K,m.N;a1=nrm(K-J);at=lambda t,x,o:m.S+a*t+X*x+m.Z*o
    limbs(m,SUIT,[(-.04,.11,.12,.09),(.10,.122,.126,.106),(.30,.100,.104,.092),(.45,.085,.088,.080)],[(-.03,.08,.085,.075),(.12,.08,.092,.078),(.30,.068,.074,.064),(.40,.058,.062,.055)],[(-.02,.095,.095,.09),(.14,.092,.094,.088),(.30,.078,.080,.074),(.44,.080,.080,.074),(.65,.055,.056,.052)],1050)
    ab=lambda p:loft(p,[(.96,.006,.165,.155,.215),(1.06,.01,.172,.158,.216),(1.18,.016,.196,.170,.240),(1.26,.02,.21,.18,.26)],2.6)+.010*np.cos((p[:,1]-.02*0)*95+2.5*np.abs(p[:,2]))*ss(.02,.1,p[:,0]);m.add('belly',ab,(-.20,.96,-.28),(.27,1.27,.28),.0115,520,m.one(CH),BLK,HARD)
    C=[(1.13,.02,.17,.16,.23),(1.20,.026,.235,.190,.276),(1.31,.026,.262,.206,.312),(1.41,.008,.232,.204,.312),(1.48,-.012,.172,.180,.250),(1.53,-.018,.12,.14,.17)]
    ch=lambda p:(lambda q:(lambda d:both(d,-(q[:,1]-1.165-.30*np.maximum(q[:,2]-.02,0)+0*q[:,0])+0,.012)+groove(p[:,2],.010,.010)*(q[:,0]>0)+(q[:,0]<0)*groove(q[:,2]-.1,.012,.012))(facet(facet(loft(p,C,3.0)-.016,q,(1,.42,.34),.806,.016),q,(1,-.05,1.05),.262,.016)))(side(p));m.add('chest',ch,(-.25,1.12,-.36),(.33,1.55,.36),.0115,1000,m.one(CH),RED,HARD)
    lamps(m,ch,[(.24,1.185,.03),(.23,1.215,.14),(.15,1.25,.24)],.011,CH,GOLD)
    # shoulders: three ribs of gold over a black shell
    def pau(p):t,x,o=arm(m,p);d=egg(side(p),m.S+A(0,.030,.034),(.222,.205,.200));d=facet(d,side(p),(0,1,.55),1.512,.02);return both(both(d,t-.050,.012),-(o+.13),.01)-.012*ss(.02,-.01,np.abs(t-.022)-.018)+groove(t+.105,.014,.026)+groove(t+.040,.014,.026)
    m.add('shoulder',pau,(-.26,1.20,-.58),(.26,1.72,.58),.0115,1050,bone(UR),GOLD,HARD)
    pa2=lambda p:(lambda t,x,o:both(both(egg(side(p),m.S+A(0,-.01,.030),(.190,.190,.172)),slab(t,.03,.135),.012),-(o+.09),.01)+0)(*arm(m,p));m.add('shoulder',pa2,(-.22,1.12,-.55),(.22,1.55,.55),.0120,380,bone(UR),BLK,HARD)
    boss=lambda p:egg(side(p),(.205,1.440,.205),(.030,.044,.044));m.add('stud',boss,(.15,1.38,-.27),(.25,1.50,.27),.010,120,m.one(CH),GOLD,HARD)
    # forearm: red shell, gold rims
    fa=lambda p:(lambda t,x,o:both(both(tube(side(p),m.S,a,X,[(U0,.108,.112,.100),(U0+.10,.114,.118,.106),(U0+.30,.080,.082,.074)],2.8),slab(t-.35*np.maximum(-x,0)*-1,U0+.045,U0+.285),.012),-(o+.075),.01))(*arm(m,p));m.add('forearm',fa,(-.17,.90,-.72),(.17,1.26,.72),.0110,560,bone(FR),RED,HARD)
    for t0 in(.050,.270):rm=lambda p,t0=t0:(lambda t,x,o:both(tube(side(p),m.S,a,X,[(U0,.113,.117,.105),(U0+.10,.119,.123,.111),(U0+.30,.085,.087,.079)],2.8),slab(t,U0+t0-.014,U0+t0+.014),.006))(*arm(m,p));m.add('rim',rm,(-.17,.88,-.76),(.17,1.26,.76),.0110,200,bone(FR),GOLD,HARD)
    fists(m,(30,30,34),1.5,430)
    # belt, front cloth, hip plates
    bl=lambda p:both(loft(p,[(.88,.004,.200,.186,.250),(1.1,.004,.200,.186,.250)],2.7),slab(p[:,1],.955,1.020),.010);m.add('belt',bl,(-.21,.93,-.28),(.23,1.04,.28),.011,250,m.one(HIP),RED,HARD);m.plate('buckle',[(-.062,.0),(-.036,-.052),(.036,-.052),(.062,0),(.036,.052),(-.036,.052)],(.212,.985,0),Z3,Y,.016,m.one(HIP),GOLD,HARD,edge=.16)
    cl=lambda p:both(np.abs(p[:,0]-.175-.05*(.95-p[:,1])-.012*np.cos(p[:,2]*70))-.007,both(slab(p[:,1]+.10*np.abs(p[:,2])*0-.02*np.sin(p[:,2]*60),.52,.96),np.abs(p[:,2])-.075-.05*(.95-p[:,1]),.004),.004);m.add('cloth',cl,(.12,.48,-.12),(.26,.98,.12),.0105,260,m.one(HIP),CAPE,CLOTH)
    TH=[(.02,.150,.140,.122),(.14,.160,.144,.130),(.27,.144,.130,.116),(.38,.118,.110,.100)];tf=lambda p,o_:tube(side(p),J+A(0,0,.012),a1,X,TH,2.6)-o_
    for nm,t0,t1,cc,o_,n in(('thigh',.03,.215,BLK,.004,480),('thigh',.225,.345,RED,.0,320),('rim',.205,.235,GOLD,.006,280)):
        f=lambda p,t0=t0,t1=t1,o_=o_:(lambda q:both(both(tf(p,o_),slab((q-J)@a1+.30*(q[:,2]-J[2]),t0,t1),.008),-(q[:,2]-J[2]+.075),.01))(side(p));m.add(nm,f,(-.18,.52,-.34),(.20,.98,.34),.0110,n,bone(TR),cc,HARD)
    kn=lambda p:facet(box(side(p),K+A(.066,.005,.0),(.050,.084,.086),rot(2),.026),side(p)-K,(1,0,.8),.146,.01);m.add('knee',kn,(-.02,.38,-.28),(.16,.64,.28),.0105,300,bone(SR),BLK,HARD)
    SH=[(.13,-.004,.080,.080,.078),(.20,-.004,.112,.104,.102),(.32,-.004,.124,.118,.110),(.44,.0,.112,.106,.100)];sf=lambda p,o_:facet(loft(side(p)-A(0,0,N[2]+.004),SH,2.7)-o_,side(p)-A(0,0,N[2]),(1,0,.7),.122+o_,.014)
    for nm,y0,y1,cc,o_,n in(('shin',.150,.415,RED,.0,600),('rim',.400,.430,GOLD,.005,240),('rim',.135,.165,GOLD,.005,220)):
        f=lambda p,y0=y0,y1=y1,o_=o_:both(sf(p,o_),slab(p[:,1]-.45*np.maximum(p[:,0]-.02,0),y0,y1),.007);m.add(nm,f,(-.17,.11,-.31),(.18,.52,.31),.0110,n,bone(SR),cc,HARD)
    big_boots(m,(30,28,32),(13,13,16),1.42,.20,560)
    # helmet: black dome, gold face with a T of darkness, two horns
    c0=A(.044,1.662,0);D=[(-.165,.022,.055,.060,.055),(-.125,.012,.092,.100,.086),(-.05,.0,.110,.126,.106),(.02,-.004,.114,.130,.108),(.08,-.012,.096,.116,.092),(.125,-.022,.050,.072,.055),(.142,-.024,.02,.03,.02)]
    dome=lambda p:loft(p-c0,D,2.3);m.add('helmet',dome,c0+A(-.17,-.18,-.13),c0+A(.13,.16,.13),.0085,620,m.one(HD),BLK,HARD)
    def mask(p):
        q=side(p-c0);d=facet(facet(dome(p)-.022,q,(1,-.05,.75),.116,.008),q,(.15,-.55,1),.118,.008);d=both(d,.022-q[:,0]+.45*np.maximum(q[:,1]-.02,0)+.35*np.maximum(-.06-q[:,1],0),.006);d=both(d,q[:,1]-.060-.55*q[:,2],.008)
        d=cut(d,both(slab(q[:,1]-.42*q[:,2],-.052,.012),np.abs(q[:,2]-.054)-.040,.006),.004);return cut(d,both(np.abs(q[:,2]-.040-.10*np.maximum(-.07-q[:,1],0))-.026,q[:,1]+.030,.004),.004)
    m.add('mask',mask,c0+A(-.0,-.19,-.13),c0+A(.17,.10,.13),.0068,900,m.one(HD),GOLD,HARD)
    for s in(1,-1):
        e=lambda p,s=s:both(dome(p)-.003,np.maximum(slab((p-c0)[:,1]-.42*np.abs(p[:,2]),-.022,-.006),np.abs((p-c0)[:,2]-.050*s)-.026),.001);m.add('eye',e,c0+A(.03,-.03,.045*s-.04),c0+A(.13,.04,.045*s+.04),.0042,80,m.one(HD),(255,196,70),LIGHT,shade=False)
        P=[A(.0,.075,.082*s),A(-.012,.110,.135*s),A(.004,.165,.158*s),A(.030,.215,.140*s)];hr=lambda p,P=P:path(p-c0,P,[.034,.029,.018,.003],.01);m.add('horn',hr,c0+A(-.06,.02,.115*s-.10),c0+A(.06,.24,.115*s+.10),.0080,240,m.one(HD),(62,52,58),HARD)
    rg=lambda p:both(np.abs(loft(p,[(1.42,-.02,.170,.190,.210),(1.60,-.01,.150,.180,.165)],2.2))-.012,np.maximum(slab(p[:,1]-.05*ss(.1,-.1,p[:,0]),1.43,1.520),-9),.006);m.add('collar',rg,(-.24,1.40,-.24),(.20,1.60,.24),.0100,420,m.one(CH),RED,HARD)
    # cape: one heavy sheet from shoulder to shin, three deep folds, a torn hem
    def cape(p):z=np.abs(p[:,2]);y=1.50-p[:,1];x=-.205-.22*y+.05*ss(.9,1.4,y)+.26*(z/.40)**2*(1-.35*y)-.026*np.cos(p[:,2]*25+1.2*np.sin(p[:,1]*3))*ss(.05,.5,y);hem=.27+.06*np.sin(p[:,2]*31)+.05*np.sin(p[:,2]*67+1);return both(np.abs(p[:,0]-x)*.75-.009,both(np.maximum(p[:,1]-1.52,hem-p[:,1]),z-.27-.13*ss(0,.8,y),.006),.005)
    m.add('cape',cape,(-.62,.12,-.44),(.10,1.56,.44),.0140,1000,lambda v:(CH,HIP,ss(.75,1.25,v[:,1])),CAPE,CLOTH)
    # blade
    h=m.W+a*.085;m.plate('weapon',[(.115,-.050),(.62,-.062),(.88,.030),(.74,.066),(.115,.058)],h,a,X,.013,m.one(HR),(232,176,64),METAL,edge=.20);m.plate('weapon',[(.13,-.014),(.52,-.018),(.56,.006),(.52,.022),(.13,.022)],h,a,X,.0145,m.one(HR),(92,66,30),METAL,edge=.05)
    m.plate('grip',[(.085,-.100),(.118,-.085),(.118,.085),(.085,.100),(.070,.05),(.070,-.05)],h,a,X,.024,m.one(HR),GOLD,HARD,edge=.12);m.add('grip',lambda p:np.minimum(cone(p,h-a*.17,h+a*.08,.020,.020),ball(p,h-a*.18,.032)),h+A(-.05,-.10,-.20),h+A(.05,.20,.12),.0105,120,m.one(HR),(56,46,34),LEATHER,shade=False)
    sl_=lambda p:tube(side(p),m.S,a,X,[(-.02,.095,.095,.09),(.14,.092,.094,.088),(.30,.078,.080,.074),(.44,.080,.080,.074)],2.1)
    for i,t in enumerate((.150,.190,.230,.270,.310)):f_=lambda p,t=t:(lambda q:both(both(sl_(p)-.004-.30*np.maximum(q-t+.030,0),-sl_(p)+.0-.004,.001),np.abs(q-t)-.028-.006*np.cos(9*np.arctan2(side(p)[:,0],(side(p)-m.S)@m.Z)),.002))((side(p)-m.S)@a);m.add('scale',f_,(-.14,1.02,-.60),(.14,1.46,.60),.0092,330,bone(UR),(46,44,46),METAL)
    for s_ in(1,-1):real.hub(m,A(.212,1.440,.205*s_),A(1,.1,.35*s_),.040,.022,m.one(CH),GOLD,(50,40,30),12);real.hub(m,(m.E+m.Z*.088)*A(1,1,s_),m.Z*A(1,1,s_),.046,.022,m.one(FR if s_>0 else FL),GOLD,(50,40,30),12);real.hub(m,(K+A(-.01,0,.092))*A(1,1,s_),Z3*s_,.044,.020,m.one(SR if s_>0 else SL),GOLD,(50,40,30),12)
    real.dress(m,33,((44,40,38),(14,10,10),(150,132,96)),12,4,24);return m.done()
# ---------------------------------------------------------------- the ninja: all line, a slit of light, the long blade
def sninja():
    m=Man(.205,.100,.28,.26);CL=(44,48,48);PL=(58,64,70);PL2=(40,44,50);DK=(22,24,28);PUR=(226,60,255);a=m.a;U0=m.ua;at=lambda t,x,o:m.S+a*t+X*x+m.Z*o;J,K,N=m.J,m.K,m.N;a1=nrm(K-J)
    real.breeches(m,(48,50,48),3300,42,1.0,.006);real.laced(m,DK,(12,12,15),1000,.34,.98,(40,42,48))
    kp=lambda p:facet(box(side(p),K+A(.050,.006,0),(.028,.074,.050),rot(4),.014),side(p)-K,(1,0,.9),.090,.006);m.add('pad',kp,(-.02,.40,-.20),(.12,.62,.20),.0085,240,bone(SR),PL,HARD)
    sg=lambda p:(lambda q:facet(both(both(tube(q,K,nrm(N-K),X,[(.0,.066,.066,.062),(.10,.068,.074,.066),(.24,.056,.062,.054),(.34,.054,.056,.052)],2.4)-.010,slab(p[:,1]-.3*np.maximum(q[:,0],0),.185,.400),.010),-(q[:,0]+.030),.008),q-A(0,0,N[2]),(1,0,.75),.078,.006))(side(p));m.add('shin',sg,(-.06,.16,-.21),(.12,.46,.21),.0085,360,bone(SR),PL2,HARD)
    tr=[(.950,0,.104,.106,.146),(.970,0,.114,.114,.156),(1.02,.002,.112,.108,.150),(1.10,.004,.108,.102,.144),(1.20,.006,.120,.110,.162),(1.32,.004,.128,.120,.184),(1.40,-.004,.112,.116,.178),(1.45,-.012,.090,.102,.136),(1.49,-.014,.078,.088,.094),(1.515,-.014,.072,.080,.082)];sl=[(0,.070,.072,.066),(.07,.068,.070,.065),(.16,.060,.061,.058),(.25,.053,.055,.052),(.30,.052,.052,.050),(.38,.049,.050,.047),(.46,.041,.042,.040),(.50,.036,.036,.035),(.515,.03,.03,.03)]
    F=real.jacket(m,CL,tr,sl,4200,43,heavy=1.25);hem=lambda v:(CH,HIP,.0);M4.band(m,lambda p:loft(p,[(.90,0,.118,.120,.160),(1.0,0,.118,.120,.160)],2.35),'belt',.945,.990,0,DK,LEATHER,hem);m.plate('buckle',[(-.026,-.020),(.026,-.020),(.026,.020),(-.026,.020)],(.121,.968,0),Z3,Y,.008,m.one(HIP),(110,116,124),METAL,edge=.15)
    br=lambda p:(lambda q:both(both(facet(loft(p,tr,2.35)-.017,q,(1,.35,.35),.590,.010),slab(q[:,1]-.35*np.maximum(q[:,2]-.02,0)*-.3,1.235,1.425),.010),np.maximum(.03-q[:,0],q[:,2]-.158+.55*(1.41-q[:,1])),.010)+groove(p[:,2],.007,.012))(side(p));m.add('breast',br,(-.0,1.20,-.19),(.18,1.45,.19),.0085,460,m.one(CH),PL,HARD)
    for y0,y1 in((1.165,1.222),(1.095,1.152)):m.add('breast',lambda p,y0=y0,y1=y1:both(both(loft(p,tr,2.35)-.013,slab(p[:,1]-.25*np.abs(p[:,2]),y0,y1),.006),np.maximum(.03-p[:,0],np.abs(p[:,2])-.095),.008),(.0,1.08,-.12),(.17,1.27,.12),.0085,170,m.one(CH),PL2,HARD)
    sp=lambda p:(lambda t,x,o:facet(both(both(m.fA(p)-.017,slab(t+.25*np.abs(x),-.03,.105),.010),-(o-.005),.008),side(p)-m.S,(0,.6,1),.092,.008))(*arm(m,p));m.add('shoulder',sp,(-.11,1.27,-.38),(.11,1.53,.38),.0085,380,bone(UR),PL,HARD)
    fp=lambda p:(lambda t,x,o:facet(both(both(m.fA(p)-.013,slab(t-.25*np.maximum(-x,0),U0+.045,U0+.205),.008),-(o+.010),.008),(side(p)-m.E)@np.stack([X,m.Z],1),(.0,1),.056,.006))(*arm(m,p));m.add('forearm',fp,(-.10,.98,-.58),(.10,1.26,.58),.0082,330,bone(FR),PL2,HARD)
    lamps(m,sp,[at(.012,-.030,.09),at(.012,.034,.09)],.0062,UR,PUR);lamps(m,fp,[at(U0+.075,.0,.06),at(U0+.175,.0,.06)],.0055,FR,PUR)
    M4.hands(m,(34,36,42),None,1.04,.45,520)
    ph=lambda p:(lambda q:np.minimum.reduce([U(box(q,A(c),(h0,.040,h1),None,.010),box(q,A(c)+A(0,.022,0),(h0+.004,.018,h1+.004),None,.006),.004) for c,h0,h1 in(((.045,.945,.165),.030,.022),((-.045,.945,.160),.032,.024))]))(side(p));m.add('pouch',ph,(-.09,.89,-.20),(.09,1.0,.20),.0085,340,m.one(HIP),(44,46,46),LEATHER)
    # the cloth round his neck, up to the chin
    def sc(p):t=np.arctan2(np.abs(p[:,2]),p[:,0]+.012);y=p[:,1]-1.475-.030*np.cos(t);r=np.hypot(p[:,0]+.012,p[:,2]);d=np.hypot((r-.082),(y-.012)*.62)-.030;return d+.007*np.sin(y*120+3*np.cos(t))
    m.add('scarf',sc,(-.15,1.38,-.14),(.14,1.58,.14),.0085,620,m.one(CH),(34,37,38),CLOTH)
    # helmet: long, pointed forward, a slit that runs back like a blade
    c0=A(.024,1.640,0)
    def hel(p):
        q=side(p-c0);d=U(egg(p-c0,(-.006,.030,0),(.116,.100,.090)),path(p-c0,[A(.040,-.040,0),A(.072,-.092,0)],[.068,.030]),.05);d=U(d,egg(p-c0,(-.030,-.050,0),(.078,.080,.066)),.03);d=facet(d,q,(1,-.25,.80),.108,.006);d=facet(d,q,(1,.85,.45),.118,.008);d=facet(d,q,(.1,.8,1),.106,.008)
        d=cut(d,both(slab(q[:,1]-.34*q[:,2]-.10*(.1-q[:,0]),-.021,.010),.022-q[:,0],.004),.003);d+=groove(q[:,2]-.040,.006,.008)*ss(.035,.05,q[:,1])+groove(q[:,1]+.040-.30*(q[:,0]-.06),.005,.008)*(q[:,0]>.03);return d
    m.add('helmet',hel,c0+A(-.14,-.14,-.11),c0+A(.14,.15,.11),.0062,1250,m.one(HD),PL2,HARD);inn=lambda p:egg(p-c0,(-.006,.012,0),(.103,.100,.080));m.add('dark',lambda p:np.maximum(np.maximum(inn(p),np.abs(p[:,1]-c0[1]-.01)-.045),.01-(p-c0)[:,0]),c0+A(0,-.05,-.09),c0+A(.12,.06,.09),.009,110,m.one(HD),(8,8,12),HARD,shade=False)
    vi=lambda p:(lambda q:both(inn(p)-.006,np.maximum(slab(q[:,1]-.34*q[:,2]-.10*(.1-q[:,0]),-.014,.002),.032-q[:,0]),.001))(side(p-c0));m.add('visor',vi,c0+A(.02,-.03,-.10),c0+A(.12,.05,.10),.0046,240,m.one(HD),PUR,LIGHT,shade=False);disc(m,'ear',c0+A(-.012,-.012,.086),Z3,.028,.014,HD,(70,76,82),n=80)
    # two sheaths: one over the shoulder, one low behind the hip; they make his outline
    for p0,p1,b in((A(-.150,1.56,.150),A(-.185,1.00,-.150),CH),(A(.02,.965,-.195),A(-.62,.66,-.235),HIP)):
        d_=nrm(p1-p0);nx=nrm(np.cross(d_,Z3));L=np.linalg.norm(p1-p0);m.plate('sheath',[(0,-.024),(L-.02,-.020),(L,.004),(L-.03,.018),(0,.022)],p0,d_,nx,.013,m.one(b),(26,29,33),HARD,edge=.16);m.plate('sheath',[(-.012,-.029),(.05,-.028),(.05,.026),(-.012,.027)],p0,d_,nx,.018,m.one(b),(84,90,98),HARD,edge=.12)
    p0=A(-.150,1.56,.150);d_=nrm(p0-A(-.185,1.00,-.150));m.add('grip',lambda p:cone(p,p0,p0+d_*.17,.0165,.0150),p0-.05,p0+A(.05,.20,.15),.0085,90,m.one(CH),(36,32,40),LEATHER)
    # the blade
    h=m.W+a*.055;n=9;up=[];lo=[]
    for i in range(n):u=i/(n-1);x=.145+.90*u;b_=.075*u**2.1;up.append((x,b_+.016-.004*u));lo.append((x,b_-.018+.004*u))
    V=lo[:-1]+[(1.06,.088)]+up[::-1][1:];m.plate('weapon',V,h,a,X,.0062,m.one(HR),(196,206,216),METAL,edge=.0,taper=lambda x,y:.9)
    m.plate('grip',[(.132,-.042),(.146,-.042),(.146,.042),(.132,.042)],h,a,X,.030,m.one(HR),(96,88,70),HARD,edge=.15);m.add('grip',lambda p:cone(p,h-a*.12,h+a*.135,.0165,.0165)+.002*np.sin(((p-h)@a)*190),h+A(-.04,-.16,-.12),h+A(.04,.14,.13),.0075,170,m.one(HR),(40,34,46),LEATHER,shade=False);real.dress(m,35,((36,38,44),(10,10,13),(120,126,136)),4,2,12);return m.done()
FOE=dict(guard=guard,shound=shound,heavy=heavy,bigheavy=bigheavy,sninja=sninja)
def dog_stance(m,k):
    if k=='rest':return{}
    r=lambda z:rot(z);J=lambda x,y,z:(x,y,z);I=np.eye(3);d={2:(r(-6),(.42,.80,0),1),1:(r(2),(.10,.72,0),None),0:(r(0),(0,.7,0),None),3:(r(-14),(.70,.90,0),2)}
    if k=='stand':L=[(8,-10),(-12,6),(-10,4),(14,-18)]
    else:L=[(-48,30),(-34,20),(52,-20),(38,-30)]
    for i,((a,b),(jt,kk,an)) in enumerate(zip(L,(((-.225,.705,.135),(-.395,.345,.143),(-.345,.085,.1485)),((-.225,.705,-.135),(-.395,.345,-.143),(-.345,.085,-.1485)),((.225,.715,.165),(.205,.415,.168),(.295,.085,.1815)),((.225,.715,-.165),(.205,.415,-.168),(.295,.085,-.1815))))):q=4+i*3;d[q]=(r(a),jt,None if i<2 else 1);d[q+1]=(r(b),kk,q);d[q+2]=(r(-a-b),an,q+1)
    d[16]=(r(0),(0,.7,0),None);return d
_st=sculpt.stance
def big_stance(m,k='stand'):
    if getattr(m,'dog',0):return dog_stance(m,k)
    d=_st(m,k)
    if d and any(n[0]=='pane' for n in m.names):
        w=m.W*A(1,1,-1);R=d[UL][0]@d[FL][0];d[UL]=(rot(20,0,-18),d[UL][1],CH);d[FL]=(rot(62,30,-10),d[FL][1],UL);P=np.eye(3);t=w   # the shield stands upright where the hand is
        for b in(FL,UL,CH):Rb,o,_=d[b];t=Rb@(t-A(o))+A(o)
        d[OFF]=(rot(-3,28,0),w,None);d['shift']=t-w
    return d
def see(m,yaw,k,cy=None,S=390,w=420,h=760,cx=0):
    st=big_stance(m,k);sh=st.pop('shift',None);old=sculpt.stance;sculpt.stance=lambda *_:st;V=m.V
    if sh is not None:m.V=V.copy()
    if sh is not None:I=m.B[:,0]==OFF;P=st[OFF][0];w0=A(st[OFF][1]);m.V[I]=(V[I]-w0)@P.T+w0+sh;st[OFF]=(np.eye(3),(0,0,0),None)
    try:   # the pane: the man first, then the glass over him
        gl=[i for i,(c,s) in enumerate(m.pal) if s==GLASS];im=None
        if gl:
            T=m.T;g=np.isin(m.C[T[:,0]],gl);m.T=T[~g];a=view(m,yaw,'x',w,h,S,cy,cx);m.T=T;b=view(m,yaw,'x',w,h,S,cy,cx);from PIL import Image;im=Image.blend(a,b,.36)
        else:im=view(m,yaw,'x',w,h,S,cy,cx)
    finally:sculpt.stance=old;m.V=V
    return im
def shot(q):who,yaw,st,o=q;return see(CACHE[who],yaw,st,**o)
CACHE={}
def look(whos,out,st='stand'):
    from PIL import Image;from multiprocessing import Pool
    whos=whos.split(',')
    with Pool(4) as p:
        for w,m in zip(whos,p.map(make,whos)):CACHE[w]=m
    jobs=[]
    for w in whos:
        m=CACHE[w];d={}
        for n,k in m.names:d[n]=d.get(n,0)+k
        print(w,len(m.T),'triangles',d);dog=getattr(m,'dog',0);sz=dict(S=350,w=520) if dog else {}
        jobs+=[(w,y,st,sz) for y in(90,45,0,-90,-140)]+([(w,y,st,dict(S=900,cy=.93,cx=(.60 if y==0 else .40 if y==45 else 0),w=520)) for y in(90,45,0)] if dog else [(w,y,st,dict(S=1250,cy=1.56)) for y in(90,45,0)])
    with Pool(4) as p:r=p.map(shot,jobs,1)
    rows=[r[i*8:i*8+8] for i in range(len(whos))];W=max(sum(q.width for q in l) for l in rows);o=Image.new('RGB',(W,760*len(rows)))
    for j,l in enumerate(rows):
        x=0
        for q in l:o.paste(q,(x,760*j));x+=q.width
    o.save(out)
WAY=dict(guard=dict(sw=.285,hw=.125,ua=.30,fa=.30),heavy=dict(sw=.315,hw=.135,ua=.34,fa=.42),bigheavy=dict(sw=.315,hw=.135,ua=.34,fa=.36),sninja=dict(sw=.205,hw=.100,ua=.28,fa=.26),shound=None)
def pack(m):   # the same small numbers as people.py pack; STREETFIGS.flat reads them
    b64=lambda a:base64.b64encode(np.ascontiguousarray(a).tobytes()).decode();at=np.full(len(m.V),-1);k=0;ix=[]
    for i in m.T.reshape(-1):
        if at[i]<0:at[i]=k;ix.append(0);k+=1
        else:d=k-at[i];ix+=[d] if d<255 else [255,d&255,d>>8]
    o=np.argsort(np.where(at<0,1<<30,at),kind='stable')[:k];B=m.B[o];run=[]
    for c in m.C[o]:
        if run and run[-1][0]==int(c):run[-1][1]+=1
        else:run.append([int(c),1])
    return dict(v=2,n=len(m.T),p=b64(np.round(m.V[o]*16000).astype('<i2')),q=b64(np.round(m.NN[o]*127).astype(np.int8)),w=b64(np.stack([B[:,0],B[:,1],np.round(B[:,2]*255)],1).astype(np.uint8)),o=b64(np.clip(np.round(m.paint[o]*160),0,255).astype(np.uint8)),e=b64(np.round(m.edge[o]*255).astype(np.uint8)),h=b64(np.round(m.gap[o]*255).astype(np.uint8)),c=sum(run,[]),l=[[*c,k] for c,k in m.pal],i=b64(np.array(ix,np.uint8)))
def write(m,w):
    assert len(m.T)<=18000,(w,len(m.T));assert np.abs(m.V).max()<2.04;d=pack(m);d['way']=WAY[w];s="// "+w+" as a smooth solid body with marks for wear and dirt; made by body-make/big.py pack (never by hand). Put into the street by the end of street-body-big.js, only with ?shot=1.\n(window.STREETBIG=window.STREETBIG||{})."+w+"="+json.dumps(d,separators=(',',':'))+";\n"
    open(os.path.dirname(os.path.abspath(__file__))+'/../street-big-'+w+'.js','w').write(s);return w,len(m.T),len(s)//1024
def pack1(w):return write(make(w),w)
def make(w):m=real.marks(FOE[w]());m.parts=[];m.F=[];m.__dict__={k:v for k,v in m.__dict__.items() if not callable(v)};return m   # fields cannot travel between processes
if __name__=='__main__':
    if sys.argv[1]=='look':look(*sys.argv[2:])
    if sys.argv[1]=='pack':
        from multiprocessing import Pool
        with Pool(4) as p:
            for w,n,k in p.imap(pack1,sys.argv[2:] or list(FOE)):print(w,n,'triangles',k,'KB')
    if sys.argv[1]=='outline':   # python3 big.py outline <out.png> : everyone as a black shape 60 pixels high, shown three times as large
        from PIL import Image;from multiprocessing import Pool;W=list(FOE)
        with Pool(4) as p:M=p.map(make,W)
        o=Image.new('RGB',(5*2*210,190),(205,205,205))
        for i,(w,m) in enumerate(zip(W,M)):
            m.pal=[((0,0,0),CLOTH if k!=GLASS else GLASS) for _,k in m.pal];m.O[:]=0;m.NN[:]=A(0,0,1)
            for j,y in enumerate((40,0)):
                q=see(m,y,'stand',S=390,w=1000,h=960);a=np.asarray(q.convert('L')).astype(int);bg=a[:,:3].mean(1,keepdims=True);k=np.abs(a-bg)>9;ys,xs=np.where(k);b=Image.fromarray(np.where(k,0,205).astype(np.uint8)).crop((xs.min(),ys.min(),xs.max()+1,ys.max()+1));h=60 if w!='shound' else 40;b=b.resize((max(1,int(b.width*h/b.height)),h),1);b=b.resize((b.width*3,h*3),0);o.paste(b.convert('RGB').crop((0,0,min(b.width,205),h*3)),((i*2+j)*210+5,185-h*3))
        o.save(sys.argv[2])
