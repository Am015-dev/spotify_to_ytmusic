"""python3 sheet.py quick <who> <out.png>  |  python3 sheet.py <who> <out.jpg> : his drawing | before | after, from behind at two metres, side, front. Preview light of real.photo, NOT the game."""
import sys,json,importlib,time;from multiprocessing import Pool;from PIL import Image,ImageDraw;import real,people
SRC=dict(kai='kai_real',rusher='rusher_real',grunt='grunt_real',gunner='gunner_real');ART=dict(rusher='knife',gunner='gunman')
def body(j):
    who,new=j;m=getattr(importlib.import_module(SRC[who]),who)() if new else people.MEN[who]();real.marks(m);m.F=[];m.parts=[];m.__dict__={k:v for k,v in m.__dict__.items() if not callable(v)};return m
def shot(j):return real.photo(BODY[j[0]],j[1],**j[2])
BODY={}
if __name__=='__main__':
    t=time.time();quick=sys.argv[1]=='quick';who=sys.argv[2 if quick else 1];out=sys.argv[-1]
    with Pool(2) as p:B=p.map(body,[(who,1)] if quick else [(who,0),(who,1)])
    BODY.update({k:b for k,b in zip((1,) if quick else (0,1),B)});m=BODY[1];d={}
    for n,k in m.names:d[n]=d.get(n,0)+k
    print(len(m.T),'triangles',sorted(d.items(),key=lambda x:-x[1]))
    near=[(1,-60,dict(dist=1.15,at=(0,1.35,0),fov=44)),(1,-90,dict(dist=1.1,at=(0,.55,0),fov=44)),(1,70,dict(dist=.85,at=(.02,1.62,0),fov=30))]
    J=[(1,a,{}) for a in(-90,-40,0,90)]+near if quick else [(k,a,{}) for k in(0,1) for a in(-90,0,90)]+near
    with Pool(4) as p:R=p.map(shot,J,1)
    if quick:
        o=Image.new('RGB',(480*len(R),760));[o.paste(q,(480*i,0)) for i,q in enumerate(R)];o.save(out)
    else:
        SH=real.__file__.rsplit('/',4)[0]+'/anims/mainhattan-nightrun/sheets/'+ART.get(who,who)+'/idle-strip';j=json.load(open(SH+'.json'));a=Image.open(SH+'.webp').convert('RGBA').crop((0,0,j['w'],j['h']));a=a.crop(a.getbbox());k=700/a.height;a=a.resize((int(a.width*k),700),3)
        W=a.width+60;o=Image.new('RGB',(W+480*3,3*800+20),(46,50,60));dr=ImageDraw.Draw(o);T=lambda x,y,s:dr.text((x+10,y+6),s,fill=(255,255,255),font_size=20)
        for r in range(2):
            o.paste(a,(30,r*800+60),a);T(0,r*800,'HIS DRAWING')
            for i in range(3):o.paste(R[r*3+i],(W+480*i,r*800+36));T(W+480*i,r*800,('BEFORE','AFTER')[r]+': '+('from behind, 2 m','side','front')[i]+(' (%d triangles)'%len(BODY[r].T) if i==0 else ''))
        for i in range(3):o.paste(R[6+i],(W+480*i,1636));T(W+480*i,1600,'AFTER, near: '+('back','legs','face')[i])
        T(0,1640,'Preview light,');T(0,1670,'not the game.');o.save(out,quality=88)
    print(round(time.time()-t,1),'s')
