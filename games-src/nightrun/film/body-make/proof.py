"""python3 proof.py <kind> <shots dir> <out.jpg> : his frames above, our body in the same pose below, then both at game size in the real street (shots of qa/figs-shots.js: near, run, far)"""
import sys,importlib
from men import *
from patch import atlas
from PIL import ImageDraw
who,sd,out=sys.argv[1:4];B,V,o=getattr(importlib.import_module(who),who)();uv,use,iou,_,_=paint(B,V,o);T,sz=atlas(V,o,who);U=uv/sz;own=V.skin(B.v);q=own[B.t];n=np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0]);N=np.zeros_like(own)
for i in range(3):np.add.at(N,B.t[:,i],n)
B.n=N/(np.linalg.norm(N,axis=1)[:,None]+1e-9);H=600;W=1800;im=Image.new('RGB',(W,H*3+20),(40,43,52));d=ImageDraw.Draw(im);art=o.get('art',who);sheet=lambda act:(json.load(open(f'{SH}{art}/{act}-strip.json')),Image.open(f'{SH}{art}/{act}-strip.webp').convert('RGBA'))
x=20;k=1.75
for act,fr in(('idle',0),('idle',2),('run',0),('run',2),('run',4),('melee',1)):
    j,s=sheet(act);f=s.crop((fr*j['w'],0,(fr+1)*j['w'],j['h']));k=(H-60)/f.height if f.height>300 else (H-60)/326*1.0*142.22/j['px_per_m'];f=f.resize((int(f.width*k),int(f.height*k)),3);im.paste(Image.new('RGB',f.size,(96,100,112)),(x,H-20-f.height));im.paste(f,(x,H-20-f.height),f);x+=f.width+14
d.text((10,4),'HIS SHEET',fill=(255,255,255));p=V.p;x=20
for a in(0,40,90,150,215,-60):
    t=np.radians(a);c,s=np.cos(t),np.sin(t);Rv=A([[1,0,0],[0,np.cos(p),-np.sin(p)],[0,np.sin(p),np.cos(p)]])@A([[c,0,s],[0,1,0],[-s,0,c]]).T;im.paste(show(B,V,T,U,Rv,285,H-40,290,posed=own),(x,H+20));x+=297
d.text((10,H+6),'OUR BODY, same pose (left), turned round. Outline overlap with his frame %.0f %%'%(iou*100),fill=(255,255,255));x=0
for nm,box in(('near',(300,0,800,620)),('run',(300,0,800,620)),('far',None)):
    s=Image.open(f'{sd}/{nm}.png').convert('RGB');s=s.crop(box) if box else s
    if nm=='far':
        j,f=sheet('idle');f=f.crop((0,0,j['w'],j['h']));h=258;f=f.resize((int(f.width*h/ (f.getchannel('A').getbbox()[3]-f.getchannel('A').getbbox()[1])),int(f.height*h/(f.getchannel('A').getbbox()[3]-f.getchannel('A').getbbox()[1]))),3);s.paste(f,((150 if who=='kai' else 60),545-f.height),f);s=s.crop((60,120,880,620))
    r=min((H)/s.height,1.15);s=s.resize((int(s.width*r),int(s.height*r)),3);im.paste(s,(x,2*H+20));x+=s.width+8
d.text((10,2*H+6),'IN THE REAL STREET, close, running; right: his drawing (left) and our body at game size',fill=(255,255,255));os.makedirs(os.path.dirname(out),exist_ok=True);im.save(out,quality=88)
