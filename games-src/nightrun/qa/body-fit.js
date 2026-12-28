/* Finds the pose in which a body covers the owner's frame best (outline against outline): node qa/body-fit.js <kind> <sheet> <act> <frame> <{start pose}> [seconds] -> {"iou":..,"pose":{..}}
   Same scale for all (256 px = 1.80 m); only the numbers of the pose and the place sideways move. MASK=1: leaves out bright effect colours (slash, sparks, smoke). */
const B=require('./body-big.js'),{execFileSync}=require('child_process'),[,,k,who,act,fr,start,sec='15']=process.argv,D=__dirname+'/../../anims/mainhattan-nightrun/sheets/'+who+'/'+act+'-strip',J=JSON.parse(require('fs').readFileSync(D+'.json'));
const raw=execFileSync('python3',['-c',`import sys
from PIL import Image,ImageFilter
import colorsys
f=int(sys.argv[2]);w=int(sys.argv[3]);im=Image.open(sys.argv[1]).convert('RGBA');im=im.crop((f*w,0,f*w+w,im.height));a=im.split()[3].point(lambda v:255 if v>110 else 0)
if sys.argv[4]=='1':
    P=im.load();A=a.load()
    for y in range(im.height):
        for x in range(w):
            r,g,b,_=P[x,y]
            if A[x,y] and (max(r,g,b)>175 or (r>150 and b>150 and g<120)):A[x,y]=0
    a=a.filter(ImageFilter.MedianFilter(5))
sys.stdout.buffer.write(a.tobytes())`,D+'.webp',fr,String(J.w),process.env.MASK||'0'],{maxBuffer:1e8});
const w=J.w,h=J.h,ppm=B.ppm(who),tall={shield:1,bruiser:1,ninja:1,hound:1}[who];let nT=0;for(const v of raw)if(v)nT++;
const best={};const score=p=>{const{ma}=B.draw(k,p,(p.view||0),w,h,ppm,w/2+(p.ox||0),1);let i=0,n=0;for(let q=0;q<w*h;q++){if(ma[q]){n++;if(raw[q])i++;}}return i/(n+nT-i);};
const S0=JSON.parse(start);let P=S0,s=score(P),pen=p=>{let e=0;for(const n in p)if(typeof p[n]==='number'&&n!=='ox')e+=(p[n]-(S0[n]||0))**2;return s_=>s_-e*.03;},g=pen(P)(s);const s0=s,step={ox:9,hy:.05,hx:.05,hp:.12,sp:.12,sy:.12,np:.12,yaw:.14,rx:.08,ry:.08,rz:.05,lx:.08,ly:.08,lz:.05,w:.15,fr:.08,fl:.08,shy:.15,sht:.12,view:.06},ks=Object.keys(step).filter(n=>!/^sh/.test(n)||S0.shy!==undefined),t0=Date.now();let seed=7,n=0;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
while(Date.now()-t0<sec*1000){const q=JSON.parse(JSON.stringify(P)),z=.35+rnd()*1.1;for(let i=0;i<1+(rnd()*3|0);i++){const n=ks[rnd()*ks.length|0];q[n]=(q[n]===undefined?B.C.poses.stand[n]||0:q[n])+(rnd()*2-1)*step[n]*z;}if(q.legs&&rnd()<.5){const l=q.legs[rnd()*2|0];l[rnd()*3|0]+=(rnd()*2-1)*.14*z;l[1]=Math.max(0,l[1]);}const a=score(q),b=pen(q)(a);n++;if(b>g){P=q;s=a;g=b;}}
const r=v=>+v.toFixed(3);for(const n in P)if(typeof P[n]==='number')P[n]=r(P[n]);if(P.legs)P.legs=P.legs.map(l=>l.map(r));console.log(JSON.stringify({k,who,act,fr:+fr,n,from:r(s0),iou:r(s),pose:P}));
