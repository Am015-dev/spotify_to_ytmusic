/* The paper look (the look of the game since the owner's yes, 22 Dec; ?look=old shows the one before): the scissors and the glue. A drawing is a list of pieces of card (pens below); PC.cut builds it once as a bitmap:
   every piece has a hand-cut edge, grain, a light rim towards the lamp (upper left) and a shadow on what lies behind it. No drawn outlines.
   Marks on a piece: h height over the piece behind (0 = printed flat), f [x1,y1,x2,y2] a fold (the right side lies in the shade), t torn edge, k corrugated, a opacity.
   Used by paper-folk.js (people, houses), paper-map.js (the land), paper-battle.js (battlefield, comic page). ART-BIBLE.md has the rules. */
(function(root){'use strict';
const on=typeof location!=='undefined'&&!/[?&]look=old/.test(location.search);root.PC={on};if(!on)return;
const hex=c=>[1,3,5].map(i=>parseInt(c.substr(i,2),16)),mix=(c,d,t)=>{const a=hex(c),b=hex(d);return '#'+a.map((v,i)=>Math.round(v+(b[i]-v)*t).toString(16).padStart(2,'0')).join('')};
let sd=1;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;
/* grain: noise, long fibres, a few flecks. Neutral grey, laid over the colour */
let GR=null;
function grain(){if(GR)return GR;const n=384,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d'),d=g.createImageData(n,n);sd=77;for(let i=0;i<n*n;i++){const v=rnd();d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=v>.5?255:0;d.data[i*4+3]=Math.abs(v-.5)*34}g.putImageData(d,0,0);
  const f=(q,a,w,l)=>{for(let i=0;i<q;i++){const x=rnd()*n,y=rnd()*n,t=rnd()*6.3,m=l*(.5+rnd());g.strokeStyle=rnd()>.45?`rgba(255,255,255,${a*rnd()})`:`rgba(20,8,30,${a*rnd()})`;g.lineWidth=w*(.5+rnd());for(const [ox,oy] of [[0,0],[n,0],[0,n],[-n,0],[0,-n]]){g.beginPath();g.moveTo(x+ox,y+oy);g.quadraticCurveTo(x+ox+Math.cos(t)*m*.5+rnd()*5,y+oy+Math.sin(t)*m*.5+rnd()*5,x+ox+Math.cos(t+.4)*m,y+oy+Math.sin(t+.4)*m);g.stroke()}}};
  f(900,.14,.9,12);f(150,.2,1,20);
  /* cloudy pulp: large soft patches */
  for(let i=0;i<46;i++){const x=rnd()*n,y=rnd()*n,r=26+rnd()*50,w=rnd()>.5;for(const ox of [0,n,-n])for(const oy of [0,n,-n]){const q=g.createRadialGradient(x+ox,y+oy,0,x+ox,y+oy,r);q.addColorStop(0,w?'rgba(255,255,255,.055)':'rgba(20,8,30,.055)');q.addColorStop(1,w?'rgba(255,255,255,0)':'rgba(20,8,30,0)');g.fillStyle=q;g.fillRect(x+ox-r,y+oy-r,2*r,2*r)}}
  return GR=c}
const mul=(m,n)=>[m[0]*n[0]+m[2]*n[1],m[1]*n[0]+m[3]*n[1],m[0]*n[2]+m[2]*n[3],m[1]*n[2]+m[3]*n[3],m[0]*n[4]+m[2]*n[5]+m[4],m[1]*n[4]+m[3]*n[5]+m[5]];
function trace(d,m,snip){const T=d.match(/[a-zA-Z]|-?(?:\d*\.\d+|\d+\.?)(?:e-?\d+)?/g)||[],S=[];let i=0,x=0,y=0,sx=0,sy=0,cx=0,cy=0,c='',p=null,last='';
  const at=(a,b)=>[m[0]*a+m[2]*b+m[4],m[1]*a+m[3]*b+m[5]],num=()=>+T[i++],to=(a,b,k)=>{const q=at(a,b);if(k)q.k=1;p.push(q)},
  curve=(f,len,lo)=>{const n=Math.max(lo||3,Math.min(60,Math.ceil(len/snip)));for(let j=1;j<=n;j++){const q=f(j/n);to(q[0],q[1],j===n)}},sc=Math.hypot(m[0],m[1]);
  const cub=(a,b,e,f,g,h)=>{const X=x,Y=y;curve(t=>{const u=1-t;return [u*u*u*X+3*u*u*t*a+3*u*t*t*e+t*t*t*g,u*u*u*Y+3*u*u*t*b+3*u*t*t*f+t*t*t*h]},(Math.hypot(a-X,b-Y)+Math.hypot(e-a,f-b)+Math.hypot(g-e,h-f))*sc);cx=e;cy=f;x=g;y=h};
  while(i<T.length){if(/[a-zA-Z]/.test(T[i]))c=T[i++];const r=c===c.toLowerCase(),C=c.toUpperCase(),ox=r?x:0,oy=r?y:0;
    if(C==='M'){x=ox+num();y=oy+num();sx=x;sy=y;p=[];S.push(p);to(x,y,1);c=r?'l':'L'}
    else if(C==='L'){x=ox+num();y=oy+num();to(x,y,1)}else if(C==='H'){x=ox+num();to(x,y,1)}else if(C==='V'){y=oy+num();to(x,y,1)}
    else if(C==='C'){const v=[num(),num(),num(),num(),num(),num()];cub(ox+v[0],oy+v[1],ox+v[2],oy+v[3],ox+v[4],oy+v[5])}
    else if(C==='S'){const v=[num(),num(),num(),num()];const a=/[CS]/i.test(last)?2*x-cx:x,b=/[CS]/i.test(last)?2*y-cy:y;cub(a,b,ox+v[0],oy+v[1],ox+v[2],oy+v[3])}
    else if(C==='Q'||C==='T'){let a,b;if(C==='Q'){a=ox+num();b=oy+num()}else{a=/[QT]/i.test(last)?2*x-cx:x;b=/[QT]/i.test(last)?2*y-cy:y}const e=ox+num(),f=oy+num(),X=x,Y=y;curve(t=>{const u=1-t;return [u*u*X+2*u*t*a+t*t*e,u*u*Y+2*u*t*b+t*t*f]},(Math.hypot(a-X,b-Y)+Math.hypot(e-a,f-b))*sc);cx=a;cy=b;x=e;y=f}
    else if(C==='A'){let rx=num(),ry=num();const ph=num()*Math.PI/180,la=num(),sw=num(),e=ox+num(),f=oy+num(),co=Math.cos(ph),si=Math.sin(ph),dx=(x-e)/2,dy=(y-f)/2,X=co*dx+si*dy,Y=co*dy-si*dx,L=X*X/rx/rx+Y*Y/ry/ry;if(L>1){rx*=Math.sqrt(L);ry*=Math.sqrt(L)}
      const q=(la===sw?-1:1)*Math.sqrt(Math.max(0,(rx*rx*ry*ry-rx*rx*Y*Y-ry*ry*X*X)/(rx*rx*Y*Y+ry*ry*X*X)))||0,kx=q*rx*Y/ry,ky=-q*ry*X/rx,ux=co*kx-si*ky+(x+e)/2,uy=si*kx+co*ky+(y+f)/2,a0=Math.atan2((Y-ky)/ry,(X-kx)/rx);let da=Math.atan2((-Y-ky)/ry,(-X-kx)/rx)-a0;if(sw&&da<0)da+=2*Math.PI;if(!sw&&da>0)da-=2*Math.PI;
      curve(t=>{const a=a0+da*t,g=rx*Math.cos(a),h=ry*Math.sin(a);return [ux+co*g-si*h,uy+si*g+co*h]},Math.abs(da)*Math.max(rx,ry)*sc,Math.ceil(Math.abs(da)*2.4));x=e;y=f}
    else if(C==='Z'){x=sx;y=sy;if(p)p.z=1;if(i<T.length&&!/[a-zA-Z]/.test(T[i]))i++}else i++;last=c}return S}
const line=(g,S,dx,dy)=>{g.beginPath();for(const p of S){p.forEach((q,i)=>i?g.lineTo(q[0]+dx,q[1]+dy):g.moveTo(q[0]+dx,q[1]+dy));if(p.z)g.closePath()}};
const hand=(S,j)=>{for(const p of S)for(const q of p){q[0]+=(rnd()-.5)*j;q[1]+=(rnd()-.5)*j}return S};
const box=S=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const p of S)for(const q of p){a=Math.min(a,q[0]);b=Math.min(b,q[1]);c=Math.max(c,q[0]);d=Math.max(d,q[1])}return [a,b,c,d]};
const tear=(S,z,r)=>S.map(p=>{const o=[];o.z=p.z;p.forEach((q,i)=>{const n=p[i+1]||(p.z?p[0]:null);o.push(q);if(!n)return;const l=Math.hypot(n[0]-q[0],n[1]-q[1]),k=Math.min(80,l/(3*z)|0),nx=(n[1]-q[1])/(l||1),ny=(q[0]-n[0])/(l||1);let w=0;for(let j=1;j<k;j++){w=w*.6+(rnd()-.5)*r;o.push([q[0]+(n[0]-q[0])*j/k+nx*w,q[1]+(n[1]-q[1])*j/k+ny*w])}});return o});
function piece(g,S,col,z,o){const b=box(S),w=b[2]-b[0],h=b[3]-b[1];if(!(w>.6&&h>.6)&&!o.w||b[0]>g.canvas.width+40||b[1]>g.canvas.height+40||b[2]<-40||b[3]<-40)return;const size=Math.sqrt(Math.max(1,w*h))/z,H=o.h!==undefined?o.h:Math.max(.5,Math.min(4.5,size*.05)),t=Math.max(.55,Math.min(1.5*z,(.32+H*.16)*z)),core=mix(col,'#fff6e2',o.t?.86:.5),fillIt=(dx,dy)=>{if(o.w){line(g,S,dx,dy);g.stroke()}else{line(g,S,dx,dy);g.fill()}};
  g.save();g.globalAlpha=o.a;g.lineCap=o.cap||'butt';g.lineJoin='round';if(o.w)g.lineWidth=o.w;
  if(H>0&&o.a>.5&&w*h>1.2e6){g.fillStyle='rgba(14,6,30,.085)';for(let i=7;i;i--)fillIt(H*.17*i*z,H*.26*i*z);g.fillStyle=core;fillIt(0,0)}   /* a blur over a sheet as large as the table takes a second */
  else if(H>0&&o.a>.5){g.shadowColor='rgba(14,6,30,.5)';g.shadowBlur=H*1.9*z;g.shadowOffsetX=H*.75*z;g.shadowOffsetY=H*1.15*z;g.fillStyle=g.strokeStyle=core;fillIt(0,0);g.shadowColor='rgba(14,6,30,.42)';g.shadowBlur=H*.5*z;g.shadowOffsetX=H*.22*z;g.shadowOffsetY=H*.36*z;fillIt(0,0);g.shadowColor='transparent'}
  if(o.w){g.strokeStyle=H>0?core:col;fillIt(0,0);if(H>0){g.lineWidth=Math.max(.5,o.w-t*1.5);g.strokeStyle=col;fillIt(t*.35,t*.45);g.globalAlpha=o.a*.55;g.strokeStyle=pat(g,z);fillIt(t*.35,t*.45)}g.restore();return}
  let F=S;if(o.t){g.fillStyle=core;fillIt(0,0);F=tear(S,z,5*z)}
  line(g,S,0,0);g.clip();if(o.t){g.fillStyle=col;line(g,F,3.2*z,3.6*z);g.fill();line(g,F,1.2*z,-2*z);g.fill();g.globalAlpha=.5*o.a;line(g,F,0,0);g.fill();g.globalAlpha=o.a}else{g.fillStyle=col;line(g,S,0,0);g.fill()}
  if(o.f){const [x1,y1,x2,y2]=o.f,l=Math.hypot(x2-x1,y2-y1)||1,ux=(x2-x1)/l,uy=(y2-y1)/l,R=3e3,nx=-uy,ny=ux,A=[x1-ux*R,y1-uy*R],B=[x2+ux*R,y2+uy*R];const half=(s,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1]);g.lineTo(B[0]+nx*R*s,B[1]+ny*R*s);g.lineTo(A[0]+nx*R*s,A[1]+ny*R*s);g.fill()};
    half(-1,'rgba(30,10,50,.24)');half(1,'rgba(255,240,205,.13)');g.lineWidth=1*z;g.strokeStyle='rgba(255,246,225,.42)';g.beginPath();g.moveTo(A[0]+nx*.6*z,A[1]+ny*.6*z);g.lineTo(B[0]+nx*.6*z,B[1]+ny*.6*z);g.stroke();g.strokeStyle='rgba(20,5,40,.25)';g.beginPath();g.moveTo(A[0]-nx*.5*z,A[1]-ny*.5*z);g.lineTo(B[0]-nx*.5*z,B[1]-ny*.5*z);g.stroke()}
  if(o.k){g.lineWidth=1.5*z;for(let x=b[0]-h;x<b[2];x+=5*z){g.strokeStyle='rgba(60,28,20,.42)';g.beginPath();for(let y=0;y<=h;y+=2*z)g.lineTo(x+h*.0+Math.sin(y/z*.9)*0+(x*0)+2.4*z*Math.sin((y/h)*Math.PI*2),b[1]+y);g.stroke()}}
  if(size>5){const q=g.createLinearGradient(b[0],b[1],b[0]+w*.6,b[1]+h);q.addColorStop(0,'rgba(255,238,200,.15)');q.addColorStop(.5,'rgba(255,238,200,0)');q.addColorStop(1,'rgba(24,8,48,.17)');g.fillStyle=q;g.fillRect(b[0],b[1],w,h);
    g.fillStyle=pat(g,z);g.fillRect(b[0],b[1],w,h)}
  if(H>0&&!o.t){g.lineWidth=t*1.1;g.strokeStyle=core;g.globalAlpha=o.a*.5;line(g,S,0,0);g.stroke();g.globalAlpha=o.a*.9;g.lineWidth=t*1.5;line(g,S,t*.45,t*.55);g.stroke();g.globalAlpha=o.a*.3;g.strokeStyle='#1a0a30';line(g,S,-t*.35,-t*.45);g.lineWidth=t;g.stroke()}
  g.restore()}
function pat(g,z){const p=g.createPattern(grain(),'repeat'),k=Math.max(.7,z*.62);if(p.setTransform&&root.DOMMatrix)p.setTransform(new DOMMatrix([k,0,0,k,rnd()*400|0,rnd()*400|0]));return p}

/* ---- pens: each gives back a list of pieces ---- */
const r1=v=>Math.round(v*10)/10,poly=q=>'M'+q.map(a=>r1(a[0])+' '+r1(a[1])).join('L')+'z';
const soft=(q,open)=>{const n=q.length;if(!n)return "";const at=i=>open?q[Math.max(0,Math.min(n-1,i))]:q[(i+n)%n];let d='M'+r1(q[0][0])+' '+r1(q[0][1]);for(let i=0;i<(open?n-1:n);i++){const a=at(i-1),b=at(i),c=at(i+1),e=at(i+2),k=.18,u=b[2]?[0,0]:[(c[0]-a[0])*k,(c[1]-a[1])*k],v=c[2]?[0,0]:[(e[0]-b[0])*k,(e[1]-b[1])*k];d+='C'+[b[0]+u[0],b[1]+u[1],c[0]-v[0],c[1]-v[1],c[0],c[1]].map(r1).join(' ')}return d+(open?'':'z')};
const P=(q,c,o)=>[Object.assign({d:poly(q),c},o)],B=(q,c,o)=>[Object.assign({d:soft(q),c},o)],D=(d,c,o)=>[Object.assign({d,c},o)];
const E=(x,y,a,b,c,o)=>[Object.assign({d:`M${r1(x-a)} ${r1(y)}A${a} ${b} 0 0 1 ${r1(x+a)} ${r1(y)}A${a} ${b} 0 0 1 ${r1(x-a)} ${r1(y)}z`,c},o)];
const L=(d,c,w,o)=>[Object.assign({d:typeof d==='string'?d:soft(d,1),c,w},o)];
const Zm=(x,y,r,k,...l)=>{const a=(r||0)*Math.PI/180,c=Math.cos(a)*k,s=Math.sin(a)*k;return [{m:[c,s,-s,c,x,y],l:l.flat(9)}]},G=(x,y,r,...l)=>Zm(x,y,r,1,...l);   /* Zm scales, G does not */
const M=(x,l)=>[{m:[-1,0,0,1,2*x,0],l:l.flat(9),mir:1}],glow=(x,y,r,c,a)=>[{glow:[x,y,r,c,a===undefined?.8:a]}],shade=(x,y,a,b,o)=>[{sh:[x,y,a,b,o||.4]}];
const star=(n,x,y,R,r,t)=>[...Array(2*n)].map((_,i)=>{const a=i*Math.PI/n+(t||0),q=i%2?r:R;return[x+Math.sin(a)*q,y-Math.cos(a)*q]});
/* a row of chances of its own; an edge that waves from side to side; the sheet of card below it */
const rng=n=>()=>(n=n*16807%2147483647)/2147483647;
const wave=(W,y,a,n,r)=>[...Array(n+1)].map((_,i)=>[W*i/n,y+(r()-.5)*2*a]);
const sheet=(q,H,c,h)=>D(soft([[-60,q[0][1]]].concat(q,[[q[q.length-1][0]+60,q[q.length-1][1]]]),1)+'V'+(H+60)+'H-60z',c,{h});
/* ---- gluing: list -> small steps on a canvas ---- */
function steps(g,l,m,z,a,out){for(const q of l.flat(9)){if(!q)continue;
  if(q.l)steps(g,q.l,mul(m,q.m),z,a*(q.a===undefined?1:q.a),out);
  else if(q.glow||q.sh)out.push(()=>{const [x,y,r]=q.glow||q.sh,X=m[0]*x+m[2]*y+m[4],Y=m[1]*x+m[3]*y+m[5],u=Math.hypot(m[0],m[1]),R=r*u;g.save();g.translate(X,Y);if(q.sh)g.scale(1,q.sh[3]/r);const G=g.createRadialGradient(0,0,0,0,0,R),v=q.glow?hex(q.glow[3]):[18,8,30],o=(q.glow||q.sh)[4]*a;G.addColorStop(0,`rgba(${v},${o})`);G.addColorStop(.5,`rgba(${v},${o*(q.glow?.38:.75)})`);G.addColorStop(1,`rgba(${v},0)`);g.fillStyle=G;g.fillRect(-R,-R,2*R,2*R);g.restore()});
  else if(q.fn)out.push(()=>q.fn(g,m,z));
  else out.push(()=>{const u=Math.hypot(m[0],m[1]),S=trace(q.d,m,Math.max(3,Math.min(9*u,11*z)));if(!S.length)return;const o={a:a*(q.a===undefined?1:q.a),h:q.h===undefined?undefined:q.h*u/z,t:q.t,k:q.k};
    if(q.w){o.w=q.w*u;o.cap=q.cap||'round';if(q.h===undefined)o.h=q.w<3.4?0:Math.min(2.6,.5+q.w*.09)*u/z;piece(g,S,q.c,z,o);return}
    if(q.f){const f=q.f;o.f=[m[0]*f[0]+m[2]*f[1]+m[4],m[1]*f[0]+m[3]*f[1]+m[5],m[0]*f[2]+m[2]*f[3]+m[4],m[1]*f[2]+m[3]*f[3]+m[5]]}
    piece(g,hand(S,.5*z*Math.min(1,u)),q.c,z,o)})}return out}
/* art = {w,h,l}: width and height in its own units, l its pieces (or a function that gives them). s = device px per unit; z = how thick the card looks */
function plan(art,s,mirror,c){c=c||document.createElement('canvas');c.width=Math.max(1,Math.round(art.w*s));c.height=Math.max(1,Math.round(art.h*s));const g=c.getContext('2d',{willReadFrequently:true});sd=(Math.round(art.w*31+art.h*7)+(art.seed||0)*977)%2147483646+1;return {c,ops:steps(g,typeof art.l==='function'?art.l():art.l,mirror?[-s,0,0,s,art.w*s,0]:[s,0,0,s,0,0],art.z?art.z*s:s,1,[])}}
const cutNow=(art,s,mirror)=>{const q=plan(art,s,mirror);for(const f of q.ops)f();return q.c};
/* ---- the drawer: pictures by name, cut when the hands are free, the ones asked for first ---- */
const art={},pics={},queue=[],stat={n:0,ms:0,max:0},wait={};let busy=0;
const breath=()=>new Promise(r=>setTimeout(r));
/* a canvas only notes what it is told and paints all of it when it is read: so read one dot after every few pieces, and rest when 12 ms are over */
async function run(ops,c){const g=c.getContext('2d');let t=performance.now(),ms=0,n=0;for(const f of ops){f();if(++n%3&&n<ops.length)continue;g.getImageData(0,0,1,1);const d=performance.now()-t;if(d>12){ms+=d;stat.max=Math.max(stat.max,d);await breath();t=performance.now()}}return ms+performance.now()-t}
function def(k,f,s,mirror){art[k]={f,s,mirror}}
function url(k){if(pics[k])return pics[k];if(!wait[k]){wait[k]=1;queue.push(k);pump()}return ''}
function soon(l){l.forEach(url);const a=l.filter((k,i)=>queue.includes(k)&&l.indexOf(k)===i);queue.splice(0,queue.length,...a,...queue.filter(k=>!a.includes(k)))}   /* these first, in this order */
/* a page turns a canvas into a file only when it has nothing else to do, so a helper does it; where there is no helper, the page */
let help=null;const jobs={};let job=0;
try{if(root.OffscreenCanvas&&root.createImageBitmap){help=new Worker(URL.createObjectURL(new Blob(['onmessage=async e=>{const d=e.data;try{const c=new OffscreenCanvas(d.b.width,d.b.height);c.getContext("2d").drawImage(d.b,0,0);postMessage({n:d.n,f:await c.convertToBlob({type:d.t,quality:.93})})}catch(x){postMessage({n:d.n})}}'])));help.onmessage=e=>jobs[e.data.n](e.data.f);help.onerror=()=>{help=null;Object.values(jobs).forEach(f=>f())}}}catch(e){help=null}
const byPage=(c,t)=>new Promise(r=>c.toBlob(r,t,.93)),encode=(c,t)=>!help?byPage(c,t):createImageBitmap(c).then(b=>new Promise(r=>{const n=++job;jobs[n]=f=>{delete jobs[n];r(f||byPage(c,t))};help.postMessage({n,t,b},[b])}),()=>byPage(c,t));
let fly=0;const show=k=>document.querySelectorAll('[data-pc="'+k+'"]').forEach(e=>e.tagName==='IMG'?e.src=pics[k]:e.setAttribute('href',pics[k]));
async function pump(){if(busy)return;busy=1;await breath();while(queue.length){while(fly>3)await breath();const k=queue.shift(),q=art[k];if(!q){console.log('PC no art '+k);continue}try{const a=q.f(),v=plan(a,q.s,q.mirror);{const ms=await run(v.ops,v.c);stat.ms+=ms;(stat.by=stat.by||{})[k]=ms|0}stat.n++;fly++;encode(v.c,a.flat?'image/jpeg':'image/png').then(b=>{fly--;const u=URL.createObjectURL(b),i=new Image(),go=()=>{pics[k]=u;show(k);if(root.PC.whenCut)root.PC.whenCut(k,u)};i.src=u;(i.decode?i.decode():Promise.resolve()).then(go,go)})}catch(e){console.log('PC '+k+' '+e.stack)}}busy=0}
const need=k=>{const u=url(k),i=u?0:queue.indexOf(k);if(i>0)queue.unshift(...queue.splice(i,1));return u};   /* asked for by the screen: before everything that is only cut ahead */
const img=(k,x,y,w,h,a)=>`<image data-pc="${k}" ${need(k)?`href="${pics[k]}"`:''} x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}"${a||''}/>`;
/* the drawer of card */
const C={ivory:'#f8eedb',cream:'#ecdcb8',sand:'#dcc08e',kraft:'#b98a58',wood:'#86603f',bark:'#57392f',red:'#c8432f',wine:'#8a2430',rose:'#e58f78',orange:'#e08236',gold:'#e8b33c',butter:'#f8dc8a',green:'#7ba257',pine:'#3f6e50',moss:'#adc06e',teal:'#2f8a8a',mint:'#8ccabb',lapis:'#2c59ab',navy:'#1e3569',sky:'#7fa9d8',purple:'#733588',plum:'#46294f',night:'#261a33',lilac:'#a78bc4',skin:'#efbd98',tan:'#cf9068',brown:'#8a5b44',grey:'#9a94a0',iron:'#625e70',steel:'#bfcad8',pale:'#dcdfd6',ink:'#2a1a38'};
Object.assign(root.PC,{known:art,rng,wave,sheet,C,P,B,D,E,L,G,Zm,M,glow,shade,star,poly,soft,plan,run,cutNow,piece,trace,hand,rnd,seed:n=>{sd=n},grain,mix,hex,def,url,need,soon,img,stat,breath,idle:()=>!busy&&!queue.length&&!fly,ready:k=>!!pics[k]});
document.documentElement.classList.add('paper');{const c=document.createElement('canvas'),q=grain();c.width=c.height=q.width;const g=c.getContext('2d');g.globalAlpha=.45;g.drawImage(q,0,0);c.toBlob(b=>document.documentElement.style.setProperty('--grain','url('+URL.createObjectURL(b)+')'))}   /* thinner under text */
})(typeof window!=='undefined'?window:globalThis);
