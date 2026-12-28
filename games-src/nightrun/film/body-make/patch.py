"""What his sheets never show, painted in his manner: the face from the front, backs of cloth, the back of the pack; and his own weapons cut out of his frames. All beside his frame in one picture (atlas)."""
from men import *
from PIL import ImageDraw
EX=140;K=12;UP=3   # room at the right of the frame (his pixels), drawing scale, scale of the finished picture
BOX=dict(face=(3,2,67,74),coat=(3,78,67,142),pants=(3,146,67,210),pack=(73,2,137,66),boot=(73,70,137,134),hair=(73,138,137,202),arms=(3,214,137,250))
def med(V,r):a=np.asarray(V.im)[r[1]:r[3],r[0]:r[2]].reshape(-1,4).astype(float);a=a[(a[:,3]>200)&(a[:,:3].max(1)>40)];return np.median(a[:,:3],0)
c_=lambda c,k=1.:tuple(int(max(0,min(255,x*k))) for x in c)
def stroke(d,P,w,col):   # a brush stroke, thin at both ends
    P=A(P,float);n=26;t=np.linspace(0,1,n);X=np.stack([np.interp(t,np.linspace(0,1,len(P)),P[:,i]) for i in(0,1)],1)
    for _ in range(3):X[1:-1]=(X[:-2]+2*X[1:-1]+X[2:])/4
    for i in range(n):r=w*np.sin(np.pi*(.08+.84*t[i]))**.7/2;d.ellipse([X[i,0]-r,X[i,1]-r,X[i,0]+r,X[i,1]+r],fill=col)
    for i in range(n-1):r=w*np.sin(np.pi*(.08+.84*t[i]))**.7;d.line([*X[i],*X[i+1]],fill=col,width=max(1,int(r)))
def cloth(col,seed,seam=1,band=None,dirt=0):
    s=64*K;im=Image.new('RGB',(s,s),c_(col,.62));d=ImageDraw.Draw(im);r=np.random.RandomState(seed);q=lambda x,y:(x*K,y*K)
    for _ in range(10):x,y=r.rand(2)*64;w=8+r.rand()*14;d.ellipse([*q(x-w*.5,y-w*.8),*q(x+w*.5,y+w*.8)],fill=c_(col,.62+.22*(r.rand()-.35)))
    im=im.filter(ImageFilter.GaussianBlur(3*K));d=ImageDraw.Draw(im)
    for i in range(13):
        x=6+r.rand()*52;y=4+r.rand()*56;sg=1 if x<32 else -1;L=9+r.rand()*13;dy=(r.rand()-.3)*12;P=[(x*K,y*K),((x+sg*L*.5)*K,(y+dy*.5+2.5)*K),((x+sg*L)*K,(y+dy)*K)];stroke(d,[(a+.4*K,b+1.5*K) for a,b in P],1.7*K,c_(col,1.12));stroke(d,P,(1.0+r.rand()*.9)*K,c_(col,.24))
    if seam:stroke(d,[q(32,-3),q(32.4,30),q(32,67)],.8*K,c_(col,.2))
    if band is not None:d.rectangle([0,s-5*K,s,s],fill=c_(col,.35));d.rectangle([0,s-4.2*K,s,s-2.6*K],fill=c_(band))
    for _ in range(dirt):x,y=r.rand(2)*64;w=.4+r.rand()*1.1;d.ellipse([*q(x-w,y-w*.7),*q(x+w,y+w*.7)],fill=c_(col,.3))
    return im
def quilt(base,rects,seed,w=64,h=64,seam=1,band=None,size=26,z=1.9,calm=.6,tone=lambda p:p):   # a piece of cloth woven from many small pieces of his own brushwork
    r=np.random.RandomState(seed);im=base.resize((int(base.width*z),int(base.height*z)),Image.LANCZOS);b=np.asarray(im).astype(float);soft=np.asarray(im.filter(ImageFilter.GaussianBlur(16))).astype(float);b=soft+(b-soft)*calm;rects=[[v*z for v in R] for R in rects];n=size*UP;W,H=w*UP,h*UP;out=np.zeros((H+2*n,W+2*n,3));wt=np.full((H+2*n,W+2*n,1),1e-6);e=np.minimum(np.arange(n),np.arange(n)[::-1])/(n*.30);f=np.clip(np.minimum.outer(e,e),0.02,1)[:,:,None];step=int(n*.62)
    for y in range(0,H+n,step):
        for x in range(0,W+n,step):
            best=None;have=wt[y:y+n,x:x+n]>.5
            for _ in range(24):   # the piece that goes on best with what lies there
                R=rects[r.randint(len(rects))];x0=r.randint(int(R[0]*UP),int(max(R[0]*UP+1,R[2]*UP-n)));y0=r.randint(int(R[1]*UP),int(max(R[1]*UP+1,R[3]*UP-n)));p=b[y0:y0+n,x0:x0+n]
                if p.shape[:2]!=(n,n):continue
                if r.rand()<.5:p=p[:,::-1]
                te=np.minimum(p[:,:,1],p[:,:,2])-p[:,:,0];pk=np.minimum(p[:,:,0],p[:,:,2])-p[:,:,1];bad=(np.maximum(te,pk)>62).mean()*3e4;cur=out[y:y+n,x:x+n]/wt[y:y+n,x:x+n];d=(((p-cur)**2)*have).sum()/(have.sum()+1)+bad
                if best is None or d<best[0]:best=(d,p)
            g=f*np.where(have,1.,1.);k=np.clip(f*1.6-.2,0.02,1);out[y:y+n,x:x+n]=out[y:y+n,x:x+n]*(1-k)+best[1]*k;wt[y:y+n,x:x+n]=wt[y:y+n,x:x+n]*(1-k)+k
    im=Image.fromarray(np.clip(out/wt,0,255).astype(np.uint8)[n//2:n//2+H,n//2:n//2+W]);im=tone(im);d=ImageDraw.Draw(im);q=lambda x,y:(x*UP,y*UP)
    if seam:stroke(d,[q(w/2,-3),q(w/2+.5,h/2),q(w/2,h+3)],1.1*UP,(10,12,14))
    if band is not None:d.rectangle([0,H-6*UP,W,H],fill=(14,18,22));d.rectangle([0,int(H-4.6*UP),W,int(H-2.8*UP)],fill=c_(band))
    return im
def pack(col,line,seed=4):
    s=64*K;im=cloth(col,seed,0);d=ImageDraw.Draw(im);q=lambda *v:[x*K for x in v];blk=(8,10,14)
    def pan(x0,y0,x1,y1,k=1.,r=5):d.rounded_rectangle(q(x0,y0,x1,y1),r*K,fill=c_(col,.75*k),outline=blk,width=int(1.3*K));d.line(q(x0+4,y0+2.2,x1-4,y0+2.2),fill=c_(col,1.5*k),width=int(.8*K))
    pan(3,2,61,20,1.1,8);pan(6,22,58,60,.9);pan(12,34,52,57,1.1)
    for x in(18,42):d.rectangle(q(x,2,x+4,40),fill=c_(col,.4),outline=blk,width=K//2);d.rectangle(q(x-1,25,x+5,30),fill=(96,108,118),outline=blk,width=K//2)
    d.line(q(12,42,52,42),fill=blk,width=K)
    if line is not None:
        d.line(q(9,19,55,19),fill=c_(line),width=int(1.4*K));d.rounded_rectangle(q(13.5,45,50.5,55.5),3*K,outline=c_(line,.85),width=int(1.*K))
    return im
def boot(col):
    im=cloth(col,9,1);d=ImageDraw.Draw(im)
    for y in range(6,60,9):d.rectangle([0,y*K,64*K,(y+1)*K],fill=c_(col,.25));d.rectangle([0,(y+1)*K,64*K,(y+1.7)*K],fill=c_(col,1.35))
    return im
def face(o,sk):   # seen from the front. u 32 = the middle, 1 = 3 mm; v from y 1.80 (0) down to 1.52 (72)
    f=o['face'];im=Image.new('RGB',(64*K,72*K),c_(sk,.97));d=ImageDraw.Draw(im);q=lambda P:[(x*K,y*K) for x,y in P];both=lambda P,c:[d.polygon(q([(32+s*x,y) for x,y in P]),fill=c) for s in(1,-1)];st=lambda P,w,c:[stroke(d,q([(32+s*x,y) for x,y in P]),w*K,c) for s in(1,-1)];blk=c_(sk,.10)
    both([(17,20),(34,14),(34,76),(12,76),(16,62),(21,48),(19,36)],c_(sk,.72));both([(8,46),(21,40),(19,50),(13,62),(9,58)],c_(sk,.64 if f.get('gaunt',1) else .78));both([(3,28),(16,26),(18,33),(12,37),(4,35)],c_(sk,.45))
    im=im.filter(ImageFilter.GaussianBlur(1.1*K));d=ImageDraw.Draw(im)
    d.polygon(q([(31,27),(33.6,27),(35,43),(32,46),(30.4,43)]),fill=c_(sk,1.16));d.polygon(q([(33.8,28),(36.6,43),(34.6,45),(34,40)]),fill=c_(sk,.55));both([(8,41),(18,37.5),(14,43)],c_(sk,1.12))
    ey=33;so=Image.new('RGB',im.size,0)
    both([(2.6,ey-4),(10,ey-6.5),(19,ey-5),(19,ey+1.5),(11,ey+4),(4,ey+2.4)],c_(sk,.40));im=im.filter(ImageFilter.GaussianBlur(.9*K));d=ImageDraw.Draw(im)
    for s in(1,-1):
        P=lambda L:q([(32+s*x,y) for x,y in L]);d.polygon(P([(5.4,ey+1.5),(9,ey+.1),(14.6,ey-.5),(13,ey+1.8),(8.6,ey+2.4)]),fill=(186,180,170));cx=32+s*9.8;d.ellipse([(cx-1.8)*K,(ey-.3)*K,(cx+1.8)*K,(ey+2.5)*K],fill=c_(f.get('eye',(70,110,110)),.7));d.ellipse([(cx-.9)*K,(ey+.2)*K,(cx+.9)*K,(ey+1.9)*K],fill=(6,6,8));d.ellipse([(cx-.1)*K,(ey+.2)*K,(cx+.6)*K,(ey+.9)*K],fill=(240,240,240))
    st([(4.4,ey+1.8),(9,ey-.2),(13,ey-1.1),(17,ey-1.3)],1.8,blk);st([(7,ey+2.9),(11,ey+3.2),(15,ey+1.8)],.9,c_(sk,.28))
    st([(2.4,ey-1.2),(8,ey-3.6),(14,ey-5.8),(19.4,ey-4.6)],f.get('brow',3.8),c_(f.get('hair',(26,22,20))));st([(1.4,ey-6.4),(2.0,ey-2.2)],1.0,c_(sk,.28))
    st([(3.6,43),(4.8,45.6),(2.6,46.8)],1.1,blk);stroke(d,q([(28.8,47),(32,47.8),(35.2,47)]),1.1*K,blk);st([(6,46.5),(9,50.5),(9.4,55)],.8,c_(sk,.42))
    stroke(d,q([(22.6,57),(27,54.6),(32,54.2),(37,54.6),(41.4,57)]),1.5*K,blk);stroke(d,q([(27,57.4),(32,58.4),(37,57.4)]),1.6*K,c_(sk,.60));stroke(d,q([(28,61),(32,61.8),(36,61)]),1.1*K,c_(sk,.45))
    if f.get('stubble'):
        m=Image.new('L',im.size,0);md=ImageDraw.Draw(m);md.polygon(q([(9,40),(16,47),(24,49),(32,50),(40,49),(48,47),(55,40),(55,73),(9,73)]),fill=78);md.ellipse([26*K,55.5*K,38*K,60*K],fill=40);im.paste(Image.new('RGB',im.size,c_(sk*A([.8,.95,1.1]),.34)),(0,0),m.filter(ImageFilter.GaussianBlur(2.2*K)));d=ImageDraw.Draw(im);stroke(d,q([(22.6,57),(27,54.6),(32,54.2),(37,54.6),(41.4,57)]),1.6*K,blk)
        for y in(20,23.5):stroke(d,q([(22,y+1),(32,y),(42,y+1)]),.9*K,c_(sk,.4))
    for P in f.get('scars',[]):stroke(d,q(P),1.1*K,c_(sk*A([1,.55,.5]),.75))
    if 'fringe' in f:   # his hair falls over the forehead
        r=np.random.RandomState(6);h=f['fringe'];d.rectangle([0,0,64*K,14*K],fill=c_(h,.5))
        for i in range(17):x=4+i*3.5;L=22+8*r.rand()+3*abs(i-8)/8-f.get('fup',0);d.polygon(q([(x-3.4,8),(x+3.4,8),(x+(r.rand()-.2)*5,L)]),fill=c_(h,.45+.9*r.rand()))
        for i in range(12):x=6+i*4.7;stroke(d,q([(x,8),(x+1,15),(x+2.2,21+4*r.rand())]),.7*K,c_(h,1.9))
    if 'mask' in f:   # a cloth over nose and mouth
        m=f['mask'];d.polygon(q([(0,39),(14,41),(26,38.5),(32,37),(38,38.5),(50,41),(64,39),(64,73),(0,73)]),fill=c_(m,.85));stroke(d,q([(2,39.6),(14,41.4),(26,39),(32,37.4),(38,39),(50,41.4),(62,39.6)]),1.6*K,c_(m,.2))
        for P in([(31,40),(24,50),(10,58)],[(33,40),(40,50),(54,58)],[(31,46),(27,58),(20,70)],[(33,46),(37,58),(44,70)]):stroke(d,q([(x+.6,y+1.4) for x,y in P]),1.4*K,c_(m,1.5));stroke(d,q(P),1.2*K,c_(m,.28))
        d.polygon(q([(31,39),(33.4,39),(34.4,46),(32,48),(30,46)]),fill=c_(m,1.35))
    return im
def strip(who,w):   # his weapon laid flat: along the line p0 -> p1 in his frame, +-hw
    j=json.load(open(f"{SH}{w['art']}/{w['act']}-strip.json"));im=Image.open(f"{SH}{w['art']}/{w['act']}-strip.webp").convert('RGBA').crop((w['fr']*j['w'],0,(w['fr']+1)*j['w'],j['h']));p,e=A(w['p0'],float),A(w['p1'],float);L=np.linalg.norm(e-p);u=(e-p)/L;n=A([-u[1],u[0]]);W,H=134*UP,36*UP;kx=L/W;ky=2*w['hw']/H
    a=np.asarray(im).astype(float);m=a[:,:,3]>120;c=a[:,:,:3]*m[:,:,None]+(~m)[:,:,None]*A(w.get('fill',(60,66,72)));im=Image.fromarray(np.clip(c,0,255).astype(np.uint8));o=p-n*w['hw'];return im.transform((W,H),Image.AFFINE,(u[0]*kx,n[0]*ky,o[0],u[1]*kx,n[1]*ky,o[1]),Image.BICUBIC).filter(ImageFilter.UnsharpMask(2,80,2)),L
def atlas(V,o,who):
    base=texture(V,UP,who);H=max(V.h,252);im=Image.new('RGB',((V.w+EX)*UP,H*UP),(30,32,38));im.paste(base,(0,0));C={k:(med(V,r) if len(r)==4 else A(r,float)) for k,r in o['cols'].items()};x=V.w
    def put(n,p):b=BOX[n];im.paste(p.resize(((b[2]-b[0])*UP,(b[3]-b[1])*UP),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.5,60,2)),((x+b[0])*UP,b[1]*UP))
    put('face',face(o,C['skin']));Q=o['cloth'];tone=lambda p,k:Image.fromarray(np.clip(np.asarray(p).astype(float)*(lambda m:((C[k]@A([.35,.5,.15]))*.80/(m@A([.35,.5,.15])))*((C[k]/(C[k]@A([.35,.5,.15])))/(m/(m@A([.35,.5,.15]))))**.55)(np.asarray(p).reshape(-1,3).mean(0)),0,255).astype(np.uint8));put('coat',quilt(base,Q['coat'],3,calm=1. if who=='kai' else .6,tone=lambda p:tone(p,'coat'),band=o.get('line') if who=='kai' else None));put('pants',quilt(base,Q['pants'],5,seam=0,tone=lambda p:tone(p,'pants')));put('pack',pack(C.get('pack',C['pants']),o.get('line')));put('boot',boot(C['boot']));put('hair',quilt(base,Q.get('hood',Q['coat']),12))
    if 'weapon' in o:s,_=strip(who,o['weapon']);b=BOX['arms'];im.paste(s,((x+b[0])*UP,b[1]*UP))
    return im,A([V.w+EX,H],float)
def lay(B,V,o,uv,use,nm,who=''):   # which triangle takes which patch
    v=B.v[:,:3][B.t];n=np.cross(v[:,1]-v[:,0],v[:,2]-v[:,0]);n/=np.linalg.norm(n,axis=1)[:,None]+1e-12;c=v.mean(1);X=V.w
    def to(I,box,u,w):
        b=BOX[box];u,w=np.clip(u,.01,.99),np.clip(w,.01,.99);uv[I]=np.stack([X+b[0]+(b[2]-b[0])*u,b[1]+(b[3]-b[1])*w],2)[I];use[I]=4
    has=lambda *P:np.isin(np.char.rstrip(nm.astype(str),'RL'),P)|np.isin(nm,P);z,y,x=v[:,:,2],v[:,:,1],v[:,:,0];hs=o.get('hs',1.)
    un=use>=2;yf=(1.655+(1.80-1.655)*hs-y)/(.28*hs)
    to((has('head')&(n[:,0]>.42)&(c[:,0]>.03)|has('nose','brow')|has('mask')&(n[:,0]>.30))&(not o.get('ownface')),'face',.5-z/(.192*hs),yf)
    to(has('trunk')&un|has('cowl')&un,'coat',.5+z/.40,(1.50-y)/.55);to(has('pelvis')&un|has('leg')&un,'pants',.5+(z-np.sign(c[:,2])[:,None]*np.where(has('leg'),.11,0)[:,None])/.26,(1.02-y)/.74)
    to(has('shaft')&un,'boot',.5+(z-np.sign(c[:,2])[:,None]*.12)/.18,(.42-y)/.40);to(has('hood')&un,'hair',.5+z/.30,(1.80-y)/.32)
    ri=np.hypot(c[:,1]-1.655,c[:,2]);J=has('hood')&(c[:,0]>.03)&((ri<.108)|(np.einsum('ij,ij->i',n,np.stack([c[:,0]*0,c[:,1]-1.655,c[:,2]],1))<0));use[J]=2;to(J,'hair',.5+z/.30,(1.80-y)/.32)   # the lining of the hood
    px=np.asarray(V.im).astype(int);q=uv.mean(1);s=px[np.clip(q[:,1].astype(int),0,V.h-1),np.clip(q[:,0].astype(int),0,V.w-1)];sk=(use<4)&(s[:,0]>s[:,2]+34)&(s[:,0]>105);to(sk&has('hood')&(o.get('ownface',0)>0),'hair',.5+z/.30,(1.80-y)/.32)   # no skin on cloth
    if o.get('jaw'):to(has('neck'),'face',.36+z*0+.02*(z>0),.60+0*y)
    to(has('pocket')&(o.get('packall',0)>0),'pack',.5+(x+.235)/.20,.60+.36*(1.26-y)/.18)
    a=B.R['a'];sg=np.sign(c[:,2]);t=y*a[1]+z*a[2]*sg[:,None]-(B.R['S']@a);to(has('arm')&un,'coat',.5+x/.24,(t+.08)/.66)
    pk=has('pack');ba=pk&(np.abs(n[:,0])>.6)
    if pk.any():p=v[pk];to(ba,'pack',.5+z/(p[:,:,2].max()*2.1),(p[:,:,1].max()-y)/(np.ptp(p[:,:,1])))
    if o.get('packall'):to(pk&~ba,'pack',.5+(x+.24)/.26,(p[:,:,1].max()-y)/(np.ptp(p[:,:,1])))
    if 'weapon' in o:
        w=o['weapon'];W=B.R['W']+a*.06;s=(v-W)@a*w['ppm']+w['s'];L=np.hypot(*(A(w['p1'],float)-A(w['p0'],float)));T=-(x-w.get('up',0))*w['ppm'];to(has('weapon'),'arms',s/L,.5+T/(2*w['hw']))
def weapon(B,o,H,hs,one):   # his own shape, cut out and given thickness. poly: along his line, across (his pixels)
    w=o['weapon'];a=B.R['a'];W=B.R['W']+a*.06;k=1/w['ppm'];Zl=nrm(np.cross(a,X_));at=lambda s,t,z:W+a*(s-w['s'])*k+X_*(w.get('up',0)-t*k)+Zl*z
    if 'turn' in w:B.loft([ring(at(s,0,0),X_,Zl,r*k,r*k,r*k,10) for s,r in w['turn']],one(HR),'weapon','metal');return
    for poly in w['polys']:
        P=A(poly,float);m=P.mean(0);h=w['thick'];rr=[]
        for q,z in((.80,-h),(1,-h*.55),(1,h*.55),(.80,h)):rr.append([at(*(m+(p-m)*(1-(1-q)*w.get('bevel',.6))),z) for p in P])
        B.loft(rr,one(HR),'weapon','metal')
