"""Makes film/street-motion-data.js from recorded people (CMU motion capture database, free for commercial projects, terms in that file).
   git clone --depth 1 --filter=blob:none --no-checkout https://github.com/una-dinosauria/cmu-mocap <dir>; cd <dir>; git checkout HEAD -- data/039/39_01.bvh ... (the takes in W)
   python3 qa/walk-data.py <dir>/data/        needs numpy"""
import json,sys
import numpy as np
D=sys.argv[1] if len(sys.argv)>1 else ''
U=.0254/.45
def path(c): return D+'%03d/%s.bvh'%(int(c.split('_')[0]),c)
def load(c):
    L=open(path(c)).read().split('\n');names=[];par=[];off=[];st=[];i=0
    while not L[i].startswith('MOTION'):
        t=L[i].split()
        if t and t[0] in('ROOT','JOINT','End'):
            names.append(t[1] if t[0]!='End' else names[st[-1]]+'_e');par.append(st[-1] if st else -1);st.append(len(names)-1)
        elif t and t[0]=='OFFSET':off.append([float(x) for x in t[1:]])
        elif t and t[0]=='}':st.pop()
        i+=1
    M=np.array([[float(x) for x in l.split()] for l in L[i+3:] if l.strip()])[1:]   # the first row is the T pose
    n=len(M);R={};P={};k=3
    def rot(ax,d):
        a=np.radians(d);c,s=np.cos(a),np.sin(a);o=np.zeros((n,3,3));i,j=[(1,2),(2,0),(0,1)][ax];o[:,ax,ax]=1;o[:,i,i]=c;o[:,j,j]=c;o[:,i,j]=-s;o[:,j,i]=s;return o
    for q,nm in enumerate(names):
        p=par[q]
        if nm.endswith('_e'):P[nm]=P[names[p]]+R[names[p]]@np.array(off[q])*U;continue
        r=rot(2,M[:,k])@rot(1,M[:,k+1])@rot(0,M[:,k+2]);k+=3
        if p<0:P[nm]=M[:,:3]*U;R[nm]=r
        else:P[nm]=P[names[p]]+R[names[p]]@np.array(off[q])*U;R[nm]=R[names[p]]@r
    return P,R
# channels in a frame whose x axis is heading (angle array or number), y up, z right
def chans(c,head=None,sm=0):
    P,R=load(c);n=len(P['Hips']);hl=P['RightUpLeg']-P['LeftUpLeg'];hy=np.unwrap(np.arctan2(hl[:,2],-hl[:,0]))  # facing angle from hip line
    right=hl.copy();right[:,1]=0;right/=np.linalg.norm(right,axis=1)[:,None]
    up=np.array([0,1.,0]);fw=np.cross(up,right)   # y x right = forward
    if head is None:X=fw
    elif isinstance(head,str):  # travel
        v=P['Hips'][-1]-P['Hips'][0];v[1]=0;X=np.repeat((v/np.linalg.norm(v))[None],n,0)
    else:X=np.asarray(head)
    Z=np.cross(X,up)
    def loc(v):return np.stack([(v*X).sum(1),v[:,1],(v*Z).sum(1)],1)
    o={};leg=np.linalg.norm(P['RightUpLeg']-P['RightLeg'],axis=1).mean()+np.linalg.norm(P['RightLeg']-P['RightFoot'],axis=1).mean();floor=np.percentile(np.minimum(P['RightToeBase'][:,1],P['LeftToeBase'][:,1]),3)
    def ang(prefix,line,Rm):
        l=loc(line);o[prefix+'y']=np.unwrap(np.arctan2(l[:,0],l[:,2]));u=Rm@up;uu=loc(u)
        cy,sy=np.cos(o[prefix+'y']),np.sin(o[prefix+'y'])   # up vector in the turned frame
        o[prefix+'p']=np.arctan2(uu[:,0]*cy-uu[:,2]*sy,uu[:,1]);o[prefix+'r']=np.arctan2(l[:,1],np.hypot(l[:,0],l[:,2]))
    ang('h',hl,R['Hips']);ang('c',P['RightArm']-P['LeftArm'],R['Spine1']);
    hf=loc(R['Head']@np.array([0,0,1.]));o['ny']=np.unwrap(np.arctan2(-hf[:,2],hf[:,0]));o['np']=np.arctan2(-hf[:,1],np.hypot(hf[:,0],hf[:,2]))
    hip=(P['RightUpLeg']+P['LeftUpLeg'])/2;ank=.5*0
    o['hh']=(hip[:,1]-floor)/leg
    rp=loc(hip);o['rx'],o['rz']=rp[:,0]/leg,rp[:,2]/leg
    cy,sy=np.cos(o['cy']),np.sin(o['cy'])
    for s,S,sg in(('R','Right',1),('L','Left',-1)):
        def d(a,b,ch=False):
            v=loc(P[b]-P[a])
            if ch:v=np.stack([v[:,0]*cy-v[:,2]*sy,v[:,1],v[:,0]*sy+v[:,2]*cy],1)
            v/=np.linalg.norm(v,axis=1)[:,None];return np.unwrap(np.arctan2(v[:,0],-v[:,1])),np.arcsin(np.clip(v[:,2]*sg,-1,1))
        o['t'+s],o['ta'+s]=d(S+'UpLeg',S+'Leg');o['s'+s],o['sa'+s]=d(S+'Leg',S+'Foot')
        f=loc(P[S+'ToeBase']-P[S+'Foot']);o['f'+s]=np.unwrap(np.arctan2(f[:,1],f[:,0]))
        o['u'+s],o['ua'+s]=d(S+'Arm',S+'ForeArm',1);o['e'+s],o['ea'+s]=d(S+'ForeArm',S+'Hand',1)
        tx=loc(P[S+'ToeBase']-hip);o['tx'+s]=tx[:,0]/leg;e=P[S+'ToeBase_e'];o['px'+s]=loc(e-hip)[:,0]/leg;o['py'+s]=(e[:,1]-floor)/leg;a=loc(P[S+'Foot']-hip);o['ax'+s]=a[:,0]/leg;o['ay'+s]=(P[S+'Foot'][:,1]-floor)/leg;o['az'+s]=a[:,2]*sg/leg;o['toe'+s]=(P[S+'ToeBase'][:,1]-floor)/leg
    o['v']=np.gradient(hip,1/120,axis=0);o['speed']=np.hypot(o['v'][:,0],o['v'][:,2]);o['leg']=leg;o['hip']=hip;return o
CH=['hy','hp','hr','cy','cp','cr','ny','np','hh','rz','hx']; SD=['t','ta','s','sa','f','u','ua','e','ea']; ODD={'hy','hr','cy','cr','ny','rz'}
def cycles(c,a=0,b=None,head='travel'):
    o=chans(c,head);b=b or len(o['hy']);d=(o['axR']-o['axL'])[a:b]
    d=np.convolve(np.pad(d,4,'edge'),np.ones(9)/9,'valid')
    pk=lambda y:[i for i in range(3,len(y)-3) if y[i]==y[i-12 if i>12 else 0:i+13].max() and y[i]>.35*y.max()]
    r,l=pk(d),pk(-d);return o,np.array(r)+a,np.array(l)+a
def fit(c,H=5,**k):
    o,r,l=cycles(c,**k);H_=H;rows=[]
    # phase from both kinds of step: right peak = 0, left = .5
    ev=sorted([(i,0) for i in r]+[(i,.5) for i in l]);t=[];ph=[];p=None
    for i,q in ev:
        if p is None:p=q
        else:
            if q==(ph[-1]%1):continue
            p=ph[-1]+.5
        t.append(i);ph.append(p)
    t=np.array(t);ph=np.array(ph);i=np.arange(t[0],t[-1]+1);f=np.interp(i,t,ph);out={}
    A=lambda f:np.stack([np.ones_like(f)]+[g(2*np.pi*h*f) for h in range(1,H+1) for g in(np.cos,np.sin)],1)
    B=np.concatenate([A(f),A(f+.5)])
    for n in CH:
        if n=='hx':continue
        y=o[n][i];
        if n=='rz':y=y-np.polyval(np.polyfit(f,y,1),f)
        out[n]=np.linalg.lstsq(B,np.concatenate([y,-y if n in ODD else y]),rcond=None)[0]
    y=(o['hip'][i]-o['hip'][i[0]])[:,[0,2]];u_=y[-1]/np.linalg.norm(y[-1]);y=y@u_/o['leg'];y=y-np.polyval(np.polyfit(f,y,1),f);y=y-y.mean();out['hx']=np.linalg.lstsq(B,np.concatenate([y,y]),rcond=None)[0];out['hx'][[0,1,2,5,6,9,10]]=0   # twice a cycle: slower at the landing, faster at the push-off
    for n in SD+['ax','ay','toe','tx','px','py']:out[n]=np.linalg.lstsq(B,np.concatenate([o[n+'R'][i],o[n+'L'][i]]),rcond=None)[0]
    T=(t[-1]-t[0])/120/(ph[-1]-ph[0]);v=np.linalg.norm((o['hip'][t[-1]]-o['hip'][t[0]])[[0,2]])/((t[-1]-t[0])/120)
    return out,dict(T=T,v=v,leg=o['leg'],D=v*T/o['leg'],cyc=ph[-1]-ph[0],ev=[(int(a)) for a in t])
def ev(c,f):
    H=(len(c)-1)//2;y=np.full_like(f,c[0],dtype=float)
    for h in range(1,H+1):y+=c[2*h-1]*np.cos(2*np.pi*h*f)+c[2*h]*np.sin(2*np.pi*h*f)
    return y
def contact(u,m):   # part of the cycle in which heel, ball or toe tip stands still on the ground
    f=np.arange(400)/400;d=lambda y:np.gradient(np.concatenate([y,y,y]))[400:800]*400*m['leg']/m['T'];r=[]
    ok=np.zeros(400,bool)
    for x,y in(('ax','ay'),('tx','toe'),('px','py')):
        X,Y=ev(u[x],f),ev(u[y],f);ok|=(np.abs(d(X)+m['v'])<.22*m['v'])&(Y<Y.min()+.05)
    i=np.flatnonzero(ok);c=np.roll(ok,-200)   # longest run
    best=(0,0);k=0
    while k<800:
        if ok[k%400]:
            j=k
            while ok[j%400] and j-k<400:j+=1
            if j-k>best[1]-best[0]:best=(k,j)
            k=j
        k+=1
    a,b=best[0]/400,best[1]/400;a-=round(a);b-=round((best[0]/400)-a);return a,b
# the knee of some skeletons reads a few degrees bent on a straight leg (seen on people standing still): bias taken off, half at the thigh, half at the shank
W=[('walk','39_01',{},9),('brisk','08_06',{},2),('jog','16_35',{},8),('run','09_06',{},0),('sprint','127_06',dict(a=60),8),('crouch','136_09',dict(a=350,b=1050),0)]
HEAD='''// Real people's movement as numbers, for avenue-street-cast.js. No library.
// SOURCE: Carnegie Mellon University motion capture database, mocap.cs.cmu.edu, takes named in src (subject_take), read from the BVH conversion by B. Hahne (public copy: github.com/una-dinosauria/cmu-mocap, READMEFIRST.txt).
// TERMS, as printed there: "This data is free for use in research and commercial projects worldwide." CMU asks for this line: "The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217."
// Made by qa/walk-data.py: every channel = a0 + sum over h=1..5 of a cos(2 pi h p) + b sin(2 pi h p), p = place in the step cycle (0 = right foot farthest ahead); the left side is the right side half a cycle later.
// Angles in radians, y up, x ahead. h = pelvis, c = chest (y turn, p lean ahead, r right side up), ny np = head, hh = height of the hip joints rz = sway and hx = running ahead of the even speed, in leg lengths;
// t ta = thigh from straight down (ahead, outwards), s sa = shank, f = foot (toe up), u ua = upper arm and e ea = forearm, seen from the chest. v = speed in leg lengths a second, T = seconds a cycle, on off = when the foot stands.
const STREETMOVE={cyc:{
'''
if __name__=='__main__':
    np.set_printoptions(precision=2,suppress=True,linewidth=200);out={}
    for n,c,k,bias in W:
        u8,m=fit(c,H=7,**k);u,_=fit(c,H=5,**k);a,b=contact(u8,m);b-=.03*(b-a<.45);   # a runner's last 3 percent only brush the ground
        f=np.linspace(a,b,50);flat=np.median(ev(u8['f'],np.linspace(a+.25*(b-a),a+.55*(b-a),20)));u['f'][0]-=flat;u['t'][0]-=np.radians(bias)/2;u['s'][0]+=np.radians(bias)/2
        out[n]=dict(v=round(m['v']/m['leg'],3),T=round(m['T'],3),on=round(a,3),off=round(b,3),src=c,c={q:[round(float(x),3) for x in u[q]] for q in CH+SD})
        print(n,c,'v %.2f T %.2f contact %.2f..%.2f duty %.2f flat %.0f'%(m['v'],m['T'],a,b,b-a,np.degrees(flat)),'foot at contact',np.degrees(ev(u['f'],np.array([a,b]))),'knee',np.degrees(ev(u['t'],np.array([a,b]))-ev(u['s'],np.array([a,b]))))
    one=[]   # single moves, a value every 0.1 s: trunk and pelvis lean, head, hip height, as the difference to the last one
    for n,c,a,k in(('start','104_54',96,11),('stop','127_05',84,13),('brake','127_20',106,10)):
        q=chans(c);i=a+12*np.arange(k);one.append(' %s:{src:"%s",%s}'%(n,c,','.join('%s:%s'%(h,json.dumps([round(float(x),3) for x in q[h][i]-(q[h][i[-1]] if n in('stop','brake') else np.median(q[h][-40:]))],separators=(',',':')).replace('0.','.')) for h in('cp','hp','np','hh'))))
    o=HEAD+',\n'.join(' %s:{v:%s,T:%s,on:%s,off:%s,src:"%s",c:{%s}}'%(n,q['v'],q['T'],q['on'],q['off'],q['src'],','.join('%s:%s'%(k,json.dumps(v,separators=(',',':')).replace('0.','.')) for k,v in q['c'].items())) for n,q in out.items())+"},one:{\n"+',\n'.join(one)+"}};\nwindow.STREETMOVE=STREETMOVE;\n"
    p=__file__.rsplit('qa/',1)[0]+'film/street-motion-data.js';open(p,'w',encoding='utf8').write(o);print(p,len(o))
