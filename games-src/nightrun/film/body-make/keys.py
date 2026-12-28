"""python3 keys.py [act ...] : his key frames as poses of our rig, true bone lengths, fitted until the outline covers his frame -> ../street-keys-men.js and a sheet of proof
A frame: joints in his pixels, found by eye: hip neck | elbow, wrist right (near) and left | knee, ankle right and left | yaws: hip chest head | feet: pitch right, left"""
import sys
from men import *
from kai import kai
F=dict(   # act, frame, moment of the blow?   turn = he falls towards the left side of the sheet: seen in a mirror
 punch1=[('melee',1,dict(hip=(83,206),neck=(97,128),ER=(120,138),WR=(158,137),EL=(108,170),WL=(112,176),KR=(62,262),AR=(20,303),KL=(128,250),AL=(122,305)),(35,20,18),(-35,0)),('melee',2,dict(hip=(80,206),neck=(112,142),ER=(138,160),WR=(158,192),EL=(112,172),WL=(116,178),KR=(58,262),AR=(20,300),KL=(128,250),AL=(122,305)),(35,20,18),(-40,0))],
 punch2=[('combo2',2,dict(hip=(74,202),neck=(86,124),ER=(122,134),WR=(158,133),EL=(90,165),WL=(100,176),KR=(57,256),AR=(18,302),KL=(112,246),AL=(108,304)),(35,20,25),(-35,0))],
 punch3=[('combo3',0,dict(hip=(92,190),neck=(82,122),ER=(82,150),WR=(112,136),EL=(118,150),WL=(140,132),KR=(72,250),AR=(52,300),KL=(150,190),AL=(140,240)),(35,30,25),(-15,20)),('combo3',2,dict(hip=(70,192),neck=(54,122),ER=(24,156),WR=(56,146),EL=(74,140),WL=(86,136),KR=(72,250),AR=(74,303),KL=(130,150),AL=(180,130)),(40,45,30),(0,70))],
 shoot=[('shoot',0,dict(hip=(75,197),neck=(80,124),ER=(90,142),WR=(128,130),EL=(116,160),WL=(140,140),KR=(56,252),AR=(28,304),KL=(112,246),AL=(108,298)),(40,40,35),(-5,0))],
 aimup=[('aimup',0,dict(hip=(76,190),neck=(64,114),ER=(90,120),WR=(107,90),EL=(92,112),WL=(110,84),KR=(57,246),AR=(50,303),KL=(92,244),AL=(86,295)),(45,30,12,-22),(0,0))],
 grenade=[('grenade',0,dict(hip=(90,208),neck=(96,136),ER=(40,150),WR=(22,130),EL=(130,170),WL=(152,190),KR=(64,262),AR=(32,305),KL=(140,250),AL=(138,302)),(45,50,40),(0,0)),('grenade',2,dict(hip=(84,203),neck=(98,124),ER=(120,130),WR=(150,110),EL=(108,170),WL=(114,190),KR=(62,260),AR=(20,302),KL=(122,252),AL=(118,305)),(35,20,20),(-35,0))],
 dash=[('dash',1,dict(hip=(112,258),neck=(178,212),ER=(116,214),WR=(92,234),EL=(150,250),WL=(140,262),KR=(158,290),AR=(108,300),KL=(76,290),AL=(24,302)),(25,15,12),(-75,-75))],
 hurt=[('hurt',1,dict(hip=(66,206),neck=(92,142),ER=(42,172),WR=(72,188),EL=(96,180),WL=(98,206),KR=(60,260),AR=(24,300),KL=(106,248),AL=(92,302)),(40,30,25,40),(-30,0))],
 die=[('die',1,dict(hip=(110,218),neck=(66,156),ER=(96,172),WR=(122,140),EL=(120,176),WL=(146,176),KR=(130,268),AR=(88,300),KL=(168,252),AL=(148,300)),(35,25,20,-60),(0,15),1),('die',3,dict(hip=(110,296),neck=(40,296),ER=(62,308),WR=(100,314),EL=(66,292),WL=(100,300),KR=(152,296),AR=(196,304),KL=(154,288),AL=(190,300)),(30,25,20,-90),(80,80),1)],
 victory=[('victory',2,dict(hip=(66,190),neck=(60,114),ER=(28,164),WR=(48,144),EL=(104,116),WL=(106,84),KR=(48,250),AR=(38,303),KL=(80,246),AL=(72,295)),(50,50,42),(0,0))])
B,V0,o=kai();R=B.R;O=R['org'];S=142.22
hide=np.isin(np.array(B.names)[B.part],['browL','browR','earL','earR','nose','thumbL','thumbR']);T_=B.t[~hide]
def two(Aa,T,a,b,pole):
    d=T-Aa;l=np.linalg.norm(d);m=(a+b)*.998
    if l>m:d=d*m/l;l=m
    if l<abs(a-b)+.02:d=d/(l+1e-9)*(abs(a-b)+.02);l=abs(a-b)+.02
    X=d/l;c=np.clip((a*a+l*l-b*b)/(2*a*l),-1,1);Z=nrm(np.cross(X,pole));Y=np.cross(Z,X);return Aa+(X*c+Y*np.sqrt(1-c*c))*a,Aa+X*l
def solve(q):   # q: the numbers of one pose, metres and degrees -> bones
    M={};H=A([q['hx'],q['hy'],0]);Rh=yaw(q['hyaw'],q['hp']);Rc=yaw(q['cyaw'],q['cp']);Rd=yaw(q['nyaw'],q['np']);wa=H+Rh@(A([0,1.06,0])-O[HIP]);nk=wa+Rc@A([0,.46,0]);M[HIP]=(Rh,O[HIP],H);M[TAIL]=M[HIP];M[CH]=(Rc,A([0,1.06,0]),wa);M[HD]=(Rd,O[HD],nk);J={'nb':wa+A([.40*np.sin(np.radians(q['cp'])),.40*np.cos(np.radians(q['cp']*.9)),0]),'nk':nk}
    def limb(b,r0,r1,p0,p1,pr,pp):M[b]=(base(p1-p0,pp)@base(r1-r0,pr).T,r0,p0)
    for i,s in enumerate('RL'):
        m=A([1,1,-1 if i else 1]);u,f,h,t,k,ob=((UR,FR,HR,TR,SR,OR),(UL,FL,HL,TL,SL,OL))[i];Sp=wa+Rc@(O[u]-A([0,1.06,0]));W=A(q['W'+s]);pe=A(q['E'+s])-(Sp+W)/2;pe=pe if np.linalg.norm(pe)>.02 else A([0,-1,0]);El,Wr=two(Sp,W,.28,.26,pe);pr=A([-1.,0,0]);pl=nrm(pe+Rc@A([-.03,0,0]));limb(u,O[u],O[f],Sp,El,pr,pl);limb(f,O[f],O[h],El,Wr,pr,pl);a=R['a']*m;M[h]=(M[f][0],O[h],Wr)
        Jp=H+Rh@(O[t]-O[HIP]);An=A(q['A'+s]);kp=A(q['K'+s])-(Jp+An)/2;kp=nrm(kp+A([.05,0,.02]));Kn,Ak=two(Jp,An,np.linalg.norm(O[k]-O[t]),np.linalg.norm(O[ob]-O[k]),kp);limb(t,O[t],O[k],Jp,Kn,A([1.,0,0]),kp);limb(k,O[k],O[ob],Kn,Ak,A([1.,0,0]),kp);M[ob]=(yaw(q['fy'+s],q['f'+s]*-1),O[ob],Ak);J.update({'W'+s:Wr,'E'+s:El,'K'+s:Kn,'A'+s:Ak,'S'+s:Sp})
    M[OFF]=M[HL];return M,J
class P_(View):
    def __init__(s,act,fr,flip):
        j=json.load(open(f'{SH}kai/{act}-strip.json'));im=Image.open(f'{SH}kai/{act}-strip.webp').convert('RGBA').crop((fr*j['w'],0,(fr+1)*j['w'],j['h']));s.im=im.transpose(0) if flip else im;s.w,s.h=im.size;s.S=S;s.x0=s.w/2;s.p=np.radians(9);s.gy=s.h-1;s.fps=j['fps'];s.m=np.asarray(s.im.getchannel('A'))>110
def iou(V,q):
    V.M,J=solve(q);P=V.px(V.skin(B.v))
    P[:,0]+=0;_,i,_=raster(P[T_],V.w,V.h);c=i>=0;return (c&V.m).sum()/max(1,(c|V.m).sum()),c
def fit(act,fr,j,yw,ft,flip=0,n=900,seed=1):
    V=P_(act,fr,flip);w=lambda k,d:V.world(*j[k],d);hp,nk=w('hip',0),w('neck',0);d=nk-hp;cp=np.degrees(np.arctan2(d[0],d[1]));np0=yw[3] if len(yw)>3 else cp*.5
    q=dict(hx=hp[0],hy=hp[1]+.02,hyaw=yw[0],hp=cp*.6,cyaw=yw[1],cp=cp,nyaw=yw[2],np=np0,ER=w('ER',.22),WR=w('WR',.22),EL=w('EL',-.16),WL=w('WL',-.10),KR=w('KR',.12),AR=w('AR',.13),KL=w('KL',-.10),AL=w('AL',-.12),fR=ft[0],fL=ft[1],fyR=15,fyL=8)
    r=np.random.RandomState(seed);b,_=iou(V,q);b0=b;ks=list(q)
    for it in range(n):
        s=1.-.75*it/n;c={k:(v.copy() if isinstance(v,np.ndarray) else v) for k,v in q.items()}
        for k in r.choice(ks,3,False):
            if isinstance(c[k],np.ndarray):c[k]=c[k]+A([1,1,.4])*r.randn(3)*.035*s
            elif k in('hx','hy'):c[k]+=r.randn()*.02*s
            else:c[k]=c[k]+r.randn()*7*s
        if min(solve(c)[1][k][1] for k in('AR','AL'))<.05:continue
        v,_=iou(V,c)
        if v>b:b,q=v,c
    return V,q,b0,b
def out(V,q,fr,fps):   # the same words as PO in avenue-street-cast.js, plus the joints themselves
    M,J=solve(q);g=lambda v:[round(float(x),3) for x in v];rd=lambda a:round(float(np.radians(a)),3);nb=J['nb'];mid=(J['AR'][0]+J['AL'][0])/2;hx=q['hx']-mid
    po=dict(hx=round(hx,3),hy=round(q['hy']-.945,3),hp=rd(q['hp']),yaw=-rd(q['hyaw']),sp=rd(q['cp']-q['hp']*.55),sy=-rd(q['cyaw']-q['hyaw']),sr=0,np=rd(q['np']),ny=-rd(q['nyaw']-q['hyaw']*.45),rx=round(J['WR'][0]-nb[0],3),ry=round(J['WR'][1]-nb[1],3),rz=round(J['WR'][2]-nb[2],3),lx=round(J['WL'][0]-nb[0],3),ly=round(J['WL'][1]-nb[1],3),lz=round(J['WL'][2]-nb[2],3),w=0,wz=0,fr=round(J['AR'][0]-mid,3),fl=round(J['AL'][0]-mid,3),fz=0,sh=0,pr=0)
    v=J['WR']-J['ER'];po['w']=round(float(np.arctan2(v[1],v[0])),3);off=A([mid,0,0]);return dict(t=round(fr/fps,3),po=po,joints={k:g(J[k]-off) for k in('nk','SR','ER','WR','SL','EL','WL','KR','AR','KL','AL')},hip=g(A([q['hx'],q['hy'],0])-off),feet=[rd(q['fR']),rd(q['fL'])])
if __name__=='__main__':
    from multiprocessing import Pool
    L=[(a,i,*x) for a in (sys.argv[1:] or F) for i,x in enumerate(F[a])]
    with Pool(4) as p:res=p.starmap(fit,[x[2:] for x in L])
    D={};ims=[]
    for (a,i,act,fr,*_),(V,q,b0,b) in zip(L,res):
        k=out(V,q,fr,V.fps);k['fit']=round(b,3);D.setdefault(a,[]).append(k);print(a,act,fr,'overlap %.2f -> %.2f'%(b0,b));_,c=iou(V,q);bg=Image.new('RGBA',V.im.size,(96,100,112,255));bg.alpha_composite(V.im);e=np.asarray(bg.convert('RGB')).copy();z=np.zeros_like(e);z[c&V.m]=(90,160,90);z[c&~V.m]=(70,90,240);z[V.m&~c]=(230,60,60);ims.append(np.concatenate([e,z],1))
    if not sys.argv[1:]:
        for a in D:
            f=json.load(open(f"{SH}kai/{F[a][0][0]}-strip.json"))
            for k in D[a]:k['of']=round(f['frames']/f['fps'],3)
        open(os.path.dirname(os.path.abspath(__file__))+'/../street-keys-men.js','w').write('''// Kai's key poses, taken from the owner's own frames by body-make/keys.py (true bone lengths, outline fitted). Data only: nothing plays them yet.
//   STREETKEYS.kai[act] = [{t: seconds into the act (his timing), of: length of the act, po: the pose in the words of PO (avenue-street-cast.js), joints: metres, from the middle between the feet, x ahead, y up, z right hand; hip; feet: pitch right, left; fit: share of his outline covered}]
window.STREETKEYS=Object.assign(window.STREETKEYS||{},{kai:'''+json.dumps(D,separators=(',',':'))+'''});
// ?keys=1: his poses take the place of ours in the pose table (the join, one line); off by default, the timing between them is the movement worker's
if(/[?&]keys=1/.test(location.search)&&window.STREETCAST){const K=STREETKEYS.kai,P=STREETCAST.poses;for(const[a,k,i]of[['punchR','punch1',0],['punchL','punch2',0],['aim','shoot',0],['throw0','grenade',0],['throw1','grenade',1],['dash','dash',0],['hurt','hurt',0],['win','victory',0]])Object.assign(P[a],K[k][i].po);}
''')
    H=326;rows=[ims[i:i+4] for i in range(0,len(ims),4)];W=max(sum(i.shape[1]+6 for i in r) for r in rows);im=Image.new('RGB',(W,(H+6)*len(rows)))
    for y,r in enumerate(rows):
        x=0
        for i in r:im.paste(Image.fromarray(i),(x,y*(H+6)));x+=i.shape[1]+6
    im.save('/tmp/claude-0/s/552788590868/scratchpad/keys.png' if sys.argv[1:] else os.path.dirname(os.path.abspath(__file__))+'/../../proof/figures/keys-kai.jpg',quality=85)
