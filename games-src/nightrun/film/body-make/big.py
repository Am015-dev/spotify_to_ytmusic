"""The big foes of the street, sculpted with sculpt.py: python3 big.py look <who> <out.png> [stand|guard|rest]   |   python3 big.py pack [who ...]   (-> ../street-people-c.js, -d.js, -e.js)
Bones, places and reach are those of street-body-big.js; only the shape is new. GLASS = the half clear pane of the shield (the last lines of street-body-big.js draw it)."""
import sys,json,base64,os
import sculpt
from sculpt import *
X,Y,Z3=A(1,0,0),A(0,1,0),A(0,0,1)
CLOTH,LEATHER,HARD,SKIN,HAIR,RUBBER,METAL,LIGHT,EYE,GLASS=range(10)
LEGR=np.arange(17);DOGM=np.array([0,1,2,3,7,8,9,4,5,6,13,14,15,10,11,12,16])
def slab(t,a,b):return np.abs(t-(a+b)/2)-(b-a)/2
def groove(d,r,h):return h*np.exp(-(d/r)**2)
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
def fists(m,c,g,n=520,stuff=LEATHER,sides=(0,1),open_=0.):
    for left in sides:
        F=hand(m,left,open_ if left else 0.,g);W=m.W*A(1,1,-1 if left else 1);b=HL if left else HR;e=.17*g;m.add('hand',F,W-A(e*.6,e,e),W+A(e*.7,e*.5,e),.0055*g,n,m.one(b),c,stuff)
def big_boots(m,c,sole,g=1.3,top=.24,n=620):
    N=m.N;loc=lambda p:(side(p)-A(N[0],0,N[2]))/A(g,1,g)
    F=lambda p:np.maximum(U(loft(loc(p),[(.05,-.014,.050,.058,.044),(.12,-.012,.047,.054,.044),(top,-.012,.056,.064,.054)],2.4),U(box(loc(p),(-.02,.062,0),(.075,.044,.046),None,.032),box(loc(p),(.092,.050,.003),(.062,.032,.049),rot(-9),.028),.03),.05),.022-p[:,1])*.9
    w=lambda v:(np.where(v[:,2]>0,OR,OL),np.where(v[:,2]>0,SR,SL),1-ss(.12,.20,v[:,1]));m.add('boot',F,(-.22,0,-.36),(.30,top+.02,.36),.0095,n,w,c,LEATHER)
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
    m=Man(.285,.125,.30,.30);BLUE=(46,74,128);MID=(36,56,100);SUIT=(24,28,40);DARK=(36,40,52);U0=m.ua
    limbs(m,SUIT,[(-.04,.11,.12,.09),(.10,.12,.125,.10),(.30,.095,.10,.085),(.45,.08,.085,.075)],[(-.03,.075,.08,.07),(.12,.078,.09,.074),(.30,.07,.075,.062),(.40,.055,.06,.052)],[(-.02,.085,.085,.08),(.14,.080,.082,.076),(.30,.066,.068,.064),(.40,.072,.072,.068),(.59,.052,.052,.050)],1000)
    C=[(1.00,.012,.170,.155,.215),(1.06,.015,.200,.170,.236),(1.14,.022,.232,.182,.258),(1.24,.028,.258,.194,.288),(1.33,.026,.262,.200,.306),(1.41,.012,.236,.196,.300),(1.47,-.006,.180,.172,.250),(1.52,-.014,.130,.140,.170)]
    seam=lambda q:q[:,1]-(1.225+.16*np.maximum(q[:,2]-.02,0)-.05*ss(.05,-.1,q[:,0]))
    def chest(p):
        q=side(p);d=loft(p,C,2.9);d=U(d,egg(q,(.135,1.335,.135),(.155,.105,.140)),.05);s=seam(q);d+=.014*ss(.004,-.012,s)+groove(s,.009,.016)
        fr=ss(.02,.08,q[:,0]);d+=fr*groove(p[:,2],.010,.012)*(s>0)+fr*groove(q[:,2]-.115,.008,.008)*ss(.0,-.02,s)+(1-fr)*groove(q[:,2]-.09,.010,.010);return d
    m.add('chest',chest,(-.24,.98,-.36),(.32,1.54,.36),.0115,1650,m.one(CH),BLUE,HARD)
    rm=lambda p:np.maximum(np.abs(loft(p,[(1.42,-.02,.175,.195,.225),(1.52,-.015,.165,.190,.205),(1.64,-.005,.168,.188,.190)],2.2)+.012)-.016,slab(p[:,1]-.055*ss(.10,-.12,p[:,0])-.0,1.42,1.545))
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
    def pau(p):t,x,o=arm(m,p);d=egg(side(p),m.S+A(0,.012,.022),(.172,.158,.156));d=both(d,t+.35*(-o)*0-.068,.014);return np.maximum(d,-(o+.115))+groove(t-.030,.007,.009)
    m.add('shoulder',pau,(-.20,1.20,-.48),(.20,1.62,.48),.011,900,bone(UR),BLUE,HARD)
    def pa2(p):t,x,o=arm(m,p);d=tube(side(p),m.S,m.a,X,[(.05,.135,.135,.118),(.12,.128,.128,.112),(.20,.104,.104,.094)],2.4);return both(both(d,slab(t,.076,.190),.010),-(o+.055),.010)
    m.add('shoulder',pa2,(-.17,1.14,-.50),(.17,1.46,.50),.0105,420,bone(UR),MID,HARD)
    at=lambda t,x,o:m.S+m.a*t+X*x+m.Z*o
    for o in(.128,.150):lamps(m,pa2,[at(o,.045,.10),at(o,-.045,.10)],.0052,UR,PINK)
    tri=[at(-.075,-.045,.16),at(-.075,.045,.16),at(.0,0,.18)];lamps(m,pau,tri,.0048,UR,(150,170,196),closed=True)
    disc(m,'joint',at(U0,0,.064),m.Z,.050,.022,FR,DARK)
    # forearm: a case with one clean window
    def fo(p):t,x,o=arm(m,p);R=np.stack([m.a,X,m.Z],1);d=box(side(p),at(U0+.165,0,.004),(.125,.100,.090),R,.030);return U(d,-9*np.ones(len(p))*0+box(side(p),at(U0+.10,-.02,.0),(.070,.110,.080),R,.035),.02)+groove(t-U0-.255,.007,.010)
    m.add('forearm',fo,(-.17,.88,-.76),(.17,1.26,.76),.0115,760,bone(FR),BLUE,HARD)
    for s in(1,-1):
        o_=at(U0+.165,0,.0935)*A(1,1,s);zz=m.Z*A(1,1,s);aa=m.a*A(1,1,s);m.plate('window',[(-.046,-.034),(.046,-.034),(.046,.034),(-.046,.034)],o_,aa,X,.006,bone(FR),PINK,LIGHT,edge=.05);m.plate('frame',[(-.060,-.048),(.060,-.048),(.060,.048),(-.060,.048)],o_-zz*.003,aa,X,.005,bone(FR),(18,22,34),HARD,edge=.05)
    fists(m,(38,46,66),1.42,460)
    # legs
    J,K,N=m.J,m.K,m.N;a1=nrm(K-J)
    def th(p):q=side(p);t=(q-J)@a1;d=tube(q,J+A(0,0,.012),a1,X,[(.02,.150,.140,.120),(.14,.158,.142,.124),(.27,.140,.128,.112),(.36,.118,.110,.098)],2.7);d=both(d,slab(t+.35*(q[:,2]-J[2]),.055,.335),.014);return both(d,-(q[:,2]-J[2]+.070),.012)+groove(q[:,0]+.045,.008,.010)
    m.add('thigh',th,(-.18,.53,-.32),(.20,.96,.32),.0115,900,bone(TR),BLUE,HARD)
    for y in(.79,.765):lamps(m,th,[(.10,y,.235),(.02,y,.262)],.0048,TR,PINK)
    def kn(p):q=side(p);d=box(q,K+A(.062,.005,.004),(.050,.088,.086),rot(2),.034);return U(d,box(q,K+A(.070,.070,.004),(.036,.028,.072),rot(-14),.016),.02)+groove(q[:,1]-K[1]-.045,.007,.008)
    m.add('knee',kn,(-.02,.38,-.28),(.16,.64,.28),.0105,420,bone(SR),MID,HARD);disc(m,'joint',K+A(-.012,.0,.078),Z3,.046,.020,SR,DARK)
    def sh(p):q=side(p);d=loft(q-A(0,0,N[2]+.004),[(.13,-.004,.082,.080,.080),(.20,-.004,.112,.104,.102),(.32,-.004,.122,.122,.112),(.42,.0,.104,.110,.100)],2.8);d=both(d,slab(q[:,1]-.12*np.maximum(q[:,0],0),.155,.405),.014);return d+groove(q[:,0]+.02,.008,.010)*(q[:,2]>N[2])+groove(q[:,1]-.225-.25*q[:,0],.007,.008)*(q[:,0]>0)
    m.add('shin',sh,(-.17,.13,-.30),(.17,.44,.30),.0115,800,bone(SR),BLUE,HARD)
    big_boots(m,(34,50,88),(14,15,20),1.42,.20,640);disc(m,'joint',N+A(-.012,.045,.066),Z3,.034,.016,OR,DARK,n=50)
    # helmet
    c0=A(.030,1.655,0)
    def hel(p):
        q=side(p-c0);d=loft(p-c0,[(-.150,.018,.070,.070,.070),(-.115,.010,.104,.110,.100),(-.05,.0,.122,.140,.122),(.02,-.004,.128,.148,.128),(.08,-.012,.112,.136,.114),(.125,-.020,.074,.098,.080),(.150,-.022,.030,.045,.035)],2.35)
        d=U(d,box(q,(.098,-.092,0),(.040,.048,.052),rot(8),.022),.03);d=cut(d,both(slab(q[:,1]+.10*np.maximum(q[:,2]-.04,0),-.030,.026),.045-q[:,0],.004),.004)                                       # mask; the deep band for the eyes
        d=U(d,both(loft(p-c0,[(.02,-.002,.142,.150,.138),(.05,-.006,.136,.146,.132)],2.35),slab(q[:,1]+.12*(.1-q[:,0])*0,.024,.050),.008),.006);d+=groove(q[:,2]-.040,.006,.007)*ss(.05,.07,q[:,1]);d+=(groove(q[:,2]-.018,.005,.008)+groove(q[:,2]-.036,.005,.008))*ss(.115,.125,q[:,0])*ss(-.065,-.08,q[:,1]);return d
    m.add('helmet',hel,c0+A(-.18,-.17,-.16),c0+A(.18,.17,.16),.0078,1300,m.one(HD),BLUE,HARD)
    inn=lambda p:loft(p-c0,[(-.04,0,.112,.10,.112),(.03,-.002,.114,.10,.114)],2.35);m.add('dark',lambda p:np.maximum(inn(p),.02-(p-c0)[:,0]),c0+A(0,-.05,-.13),c0+A(.13,.04,.13),.011,110,m.one(HD),(8,10,16),HARD,shade=False)
    vi=lambda p:both(inn(p)-.007,np.maximum(slab((p-c0)[:,1]+.10*np.maximum(np.abs(p[:,2])-.04,0),-.014,.012),.055-(p-c0)[:,0]),.002);m.add('visor',vi,c0+A(.03,-.04,-.14),c0+A(.14,.03,.14),.0062,190,m.one(HD),TEAL,LIGHT,shade=False)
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
    m.add('grip',lambda p:box(p,c+A(-.055,0,0),(.045,.028,.030),None,.012),c-A(.12,.04,.04),c+A(0,.04,.04),.010,70,of,DARK,HARD,shade=False);return m.done()
# ---------------------------------------------------------------- the hound: one lean mass of muscle and cable, few big rusty plates
def lx(p,rows,e=2.2):return loft(p[:,[1,0,2]],rows,e)   # a body along x. rows: x, middle height, up, down, half width
def shound():
    m=Man();m.dog=1;RUST=(112,86,64);RUS2=(74,60,52);CAB=(38,36,40);RED=(255,36,22);HRR,HRK,HRP,FRR,FRK,FRP=4,5,6,10,11,12;J1,K1,A1=A(.225,.715,.165),A(.205,.415,.168),A(.295,.085,.1815);J0,K0,A0=A(-.225,.705,.135),A(-.395,.345,.143),A(-.345,.085,.1485);kn=A(-.150,.470,.140);dg=lambda b:bone(b,DOGM)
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
    bre=lambda p:both(both(lx(p,B,2.1)-.022,.335-p[:,0]-.4*np.abs(p[:,2]),.012),slab(p[:,1],.575,.800),.014)+groove(p[:,2],.010,.012);m.add('breast',bre,(.24,.55,-.20),(.55,.83,.20),.0105,420,m.one(1),RUST,HARD)
    ru=lambda p:both(both(lx(p,B,2.1)-.020,slab(p[:,0],-.385,-.135),.014),.775-.35*np.maximum(-.2-p[:,0],0)-p[:,1],.012)+groove(p[:,2],.010,.012);m.add('rump',ru,(-.45,.68,-.16),(-.10,.92,.16),.0100,420,m.one(0),RUST,HARD)
    sp=lambda p:U(both(box(p,(.165,.945,0),(.135,.052,.078),rot(6),.026),.06+.9*(p[:,0]-.30)-0.0+0*p[:,1]+-.05,.01),box(p,(.115,.985,0),(.075,.030,.052),rot(6),.016),.008)+groove(p[:,0]-.13,.008,.010);m.add('engine',sp,(.0,.86,-.10),(.33,1.04,.10),.0095,420,m.one(1),RUS2,HARD);lamps(m,sp,[(.215,.955,.09),(.255,.960,.09)],.007,1,RED)
    rb=lambda p:box(p,(-.255,.872,0),(.070,.030,.052),rot(-4),.014);m.add('engine',rb,(-.34,.83,-.07),(-.17,.92,.07),.0095,130,m.one(0),RUS2,HARD);lamps(m,rb,[(-.275,.878,.06),(-.235,.876,.06)],.0055,0,RED)
    lamp(m,bre,[(.50,.705,.045),(.50,.745,.045)],.007,1,TEAL)
    # head
    H0=A(.585,.985,0);d1=nrm(A(1,-.24,0));u1=A(-d1[1],d1[0],0);Rh=np.stack([d1,u1,Z3],1);hl=lambda p:(p-H0)@Rh
    def skull(p):
        q=side(hl(p));d=egg(q,(-.005,.012,0),(.125,.078,.088));d=U(d,loft(hl(p)[:,[1,0,2]]*A(1,1,1),[(-.06,0,.01,.01,.01),(.06,0,.01,.01,.01)],2)*0+9,.0)
        d=U(d,lx(hl(p),[(.04,-.012,.050,.040,.062),(.12,-.016,.040,.032,.050),(.20,-.020,.033,.028,.041),(.268,-.024,.029,.026,.035),(.292,-.026,.018,.018,.024)],2.7),.035)
        d=U(d,path(q,[A(.02,.052,.052),A(.105,.034,.046),A(.150,.020,.030)],[.022,.020,.010],.01),.012)                                    # brow, a hard edge over the eyes
        d=U(d,path(q,[A(-.05,-.020,.080),A(.06,-.030,.066),A(.12,-.030,.046)],[.024,.022,.010],.01),.02);d=cut(d,path(q,[A(.045,.014,.090),A(.125,.010,.060)],[.018,.012]),.008)   # cheek; the slit
        d=cut(d,egg(q,(.150,.034,0),(.09,.012,.012)),.01);return d+groove(q[:,2],.007,.006)*(q[:,1]>0)*(q[:,0]<.06)
    at=lambda x,y,z:H0+d1*x+u1*y+Z3*z;m.add('skull',skull,(.42,.84,-.13),(.92,1.12,.13),.0072,1500,m.one(2),RUST,HARD)
    for s in(1,-1):
        m.add('eye',lambda p,s=s:(lambda q:path(q,[A(.030,.013,.078*s),A(.085,.012,.066*s),A(.135,.007,.045*s)],[.0135,.0125,.007]))(hl(p)),at(-.02,-.05,.065*s-.05),at(.18,.05,.065*s+.05),.0052,150,m.one(2),RED,LIGHT,shade=False)
        ear=lambda p,s=s:cut(both(cone(p,at(-.045,.050,.056*s),at(-.115,.185,.092*s),.040,.004),np.abs((p-at(-.045,.05,.056*s))@nrm(A(.75,.35,-.35*s)))-.017,.006),cone(p,at(-.015,.075,.068*s),at(-.085,.165,.094*s),.022,.003),.004);m.add('ear',ear,at(-.17,.0,.075*s-.07),at(.05,.21,.075*s+.07),.0066,150,m.one(2),RUS2,HARD)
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
    m.add('tail',lambda p:path(p,[A(-.38,.76,0),A(-.50,.76,0),A(-.62,.70,0),A(-.74,.72,0)],[.032,.020,.014,.007],.01),(-.78,.66,-.05),(-.34,.82,.05),.0085,170,lambda v:(16,0,ss(-.40,-.47,v[:,0])),CAB,RUBBER);return m.done()
FOE=dict(guard=guard,shound=shound)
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
def make(w):m=FOE[w]();m.F=[];return m
if __name__=='__main__':
    if sys.argv[1]=='look':look(*sys.argv[2:])
