"""Hip, knee and ankle of our run beside the raw recording it comes from: python3 qa/walk-curves.py <cmu data dir>/ proof/walk/curves.png   (right leg, one step cycle)"""
import sys,json,subprocess,importlib.util,os
import numpy as np
from PIL import Image,ImageDraw,ImageFont
H=os.path.dirname(os.path.abspath(__file__));sp=importlib.util.spec_from_file_location('wd',H+'/walk-data.py');wd=importlib.util.module_from_spec(sp);sp.loader.exec_module(wd)
TAKE='09_06';o,r,l=wd.cycles(TAKE);a,b=r[0],r[1] if len(r)>1 else r[0]+2*(l[0]-r[0]);i=np.arange(a,b+1);sx=(i-a)/(b-a)*100;deg=np.degrees
f=o['fR'][i];f=f-np.median(f[int(.16*len(i)):int(.24*len(i))])   # flat foot = 0
src=[deg(o['tR'][i]),deg(o['tR'][i]-o['sR'][i]),deg(f)]
A=np.array(json.loads(subprocess.check_output(['node',H+'/walk-strips.js','angles','run'])));A=A[np.argsort(A[:,0])];ox=A[:,0]*100
S=2;W,Hh=1200,430;im=Image.new('RGB',(W*S,Hh*S),'#ffffff');d=ImageDraw.Draw(im);F=lambda n,w='Regular':ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-%s.otf'%w,n*S);T=lambda x,y,s,f,c='#191919',an='la':d.text((x*S,y*S),s,font=f,fill=c,anchor=an)
OURS,SRC='#257de0','#e8702a'
T(24,16,'Our run follows the recorded runner, joint by joint',F(18,'SemiBold'));T(24,42,'Right leg over one step cycle, degrees. Recording: CMU motion capture, take %s, raw frames.'%TAKE,F(12),'#666666')
for k,(x,c,n) in enumerate(((24,OURS,'Ours, drawn bones at 3.4 m/s'),(250,SRC,'Recording, 3.6 m/s'))):d.line([(x*S,72*S),((x+22)*S,72*S)],fill=c,width=2*S+k);T(x+28,72,n,F(12),'#666666','lm')
for k,(n,lo,hi) in enumerate((('Hip: thigh from upright, ahead is up',-60,60),('Knee: bend, 0 = straight',-10,130),('Foot: toes up is up, 0 = flat',-120,40))):
    x0,x1,y0,y1=24+k*392+34,24+k*392+360,120,380;X=lambda p:(x0+(x1-x0)*p/100)*S;Y=lambda v:(y1-(y1-y0)*(v-lo)/(hi-lo))*S
    T(x0-34,94,n,F(13,'Medium'))
    for g in range(-120,131,40):
        if lo<=g<=hi:d.line([(X(0),Y(g)),(X(100),Y(g))],fill='#b0b0b0' if g==0 else '#e7e7e7',width=S);T(x0-6,Y(g)/S,str(g),F(11),'#666666','rm')
    for p in(0,50,100):T(X(p)/S,y1+8,'%d %%'%p,F(11),'#666666','ma')
    d.line([(X(p),Y(v)) for p,v in zip(sx,src[k])],fill=SRC,width=2*S+1,joint='curve');d.line([(X(p),Y(v)) for p,v in zip(ox,A[:,k+1])],fill=OURS,width=2*S,joint='curve')
    q=np.interp(ox,sx,src[k]);print(n,'mean difference %.1f deg, worst %.1f'%(np.abs(q-A[:,k+1]).mean(),np.abs(q-A[:,k+1]).max()))
im.save(sys.argv[2])
