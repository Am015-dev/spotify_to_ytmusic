/* The scissors: every picture is cut from coloured card and glued up, painted once into a bitmap.
   HBP.canvas(svg,w,h,zoom) reads a drawing made with pen.js and builds it piece by piece: each filled shape is one piece
   of card with a hand-cut edge, grain, a light rim towards the lamp (upper left) and a shadow on what lies behind it.
   Extra marks on a shape:  data-h height above the piece behind (units)   data-f="x1 y1 x2 y2" a fold, the right side of the line lies in the shade
     data-t torn edge   data-k corrugated card   data-g a printed or glued-flat piece: no height   data-s="0" keep the colour as it is */
(function(root){'use strict';
/* the drawer of card: each colour of an older drawing takes the nearest sheet */
const SHEETS='#141b3a #1d2750 #2c3868 #46548a #7484ad #b4c1d8 #2e1f42 #46305c #6b4f92 #a18bc6 #6c6880 #948ca0 #c4bcc4 #fbf4e4 #f3e4c6 #dfc496 #b98a58 #86603f #57392f #c74636 #8e2d38 #e98a72 #df7f35 #ecb545 #f8da86 #5f9456 #35604a #9dbb6a #37908a #7fc4b6 #1f5a60 #efbd98 #cf9068 #8a5b44'.split(' ');
const hex=c=>[1,3,5].map(i=>parseInt(c.substr(i,2),16)),mix=(c,d,t)=>{const a=hex(c),b=hex(d);return '#'+a.map((v,i)=>Math.round(v+(b[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const SH=SHEETS.map(hex),near={},sheet=c=>{if(near[c])return near[c];const a=hex(c);let m=1e9,k=0;SH.forEach((b,i)=>{const r=(a[0]+b[0])/2,d=(2+r/256)*(a[0]-b[0])**2+4*(a[1]-b[1])**2+(2+(255-r)/256)*(a[2]-b[2])**2;if(d<m){m=d;k=i}});return near[c]=SHEETS[k]};
let sd=1;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;
/* grain: noise, long fibres, a few flecks. Neutral grey, laid over the colour */
let GR=null,CO=null;
function grain(){if(GR)return GR;const n=384,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d'),d=g.createImageData(n,n);sd=77;for(let i=0;i<n*n;i++){const v=rnd();d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=v>.5?255:0;d.data[i*4+3]=Math.abs(v-.5)*34}g.putImageData(d,0,0);
  const f=(q,a,w,l)=>{for(let i=0;i<q;i++){const x=rnd()*n,y=rnd()*n,t=rnd()*6.3,m=l*(.5+rnd());g.strokeStyle=rnd()>.45?`rgba(255,255,255,${a*rnd()})`:`rgba(20,8,30,${a*rnd()})`;g.lineWidth=w*(.5+rnd());for(const [ox,oy] of [[0,0],[n,0],[0,n],[-n,0],[0,-n]]){g.beginPath();g.moveTo(x+ox,y+oy);g.quadraticCurveTo(x+ox+Math.cos(t)*m*.5+rnd()*5,y+oy+Math.sin(t)*m*.5+rnd()*5,x+ox+Math.cos(t+.4)*m,y+oy+Math.sin(t+.4)*m);g.stroke()}}};
  f(900,.14,.9,12);f(150,.2,1,20);
  /* cloudy pulp: large soft patches */
  for(let i=0;i<46;i++){const x=rnd()*n,y=rnd()*n,r=26+rnd()*50,w=rnd()>.5;for(const ox of [0,n,-n])for(const oy of [0,n,-n]){const q=g.createRadialGradient(x+ox,y+oy,0,x+ox,y+oy,r);q.addColorStop(0,w?'rgba(255,255,255,.055)':'rgba(20,8,30,.055)');q.addColorStop(1,w?'rgba(255,255,255,0)':'rgba(20,8,30,0)');g.fillStyle=q;g.fillRect(x+ox-r,y+oy-r,2*r,2*r)}}
  return GR=c}
/* path text -> points in device px; straight snips instead of smooth curves */
const mul=(m,n)=>[m[0]*n[0]+m[2]*n[1],m[1]*n[0]+m[3]*n[1],m[0]*n[2]+m[2]*n[3],m[1]*n[2]+m[3]*n[3],m[0]*n[4]+m[2]*n[5]+m[4],m[1]*n[4]+m[3]*n[5]+m[5]];
const tf=(m,s)=>{for(const q of s.matchAll(/(\w+)\(([^)]*)\)/g)){const v=q[2].trim().split(/[ ,]+/).map(Number);if(q[1]==='translate')m=mul(m,[1,0,0,1,v[0],v[1]||0]);else if(q[1]==='scale')m=mul(m,[v[0],0,0,v[1]===undefined?v[0]:v[1],0,0]);else if(q[1]==='rotate'){const a=v[0]*Math.PI/180,c=Math.cos(a),z=Math.sin(a);if(v.length>1)m=mul(m,[1,0,0,1,v[1],v[2]]);m=mul(m,[c,z,-z,c,0,0]);if(v.length>1)m=mul(m,[1,0,0,1,-v[1],-v[2]])}else if(q[1]==='skewX')m=mul(m,[1,0,Math.tan(v[0]*Math.PI/180),1,0,0]);else if(q[1]==='matrix')m=mul(m,v)}return m};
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
/* one piece of card */
function piece(g,S,col,z,o){const b=box(S),w=b[2]-b[0],h=b[3]-b[1];if(!(w>.6&&h>.6)&&!o.w||b[0]>g.canvas.width+40||b[1]>g.canvas.height+40||b[2]<-40||b[3]<-40)return;const size=Math.sqrt(Math.max(1,w*h))/z,H=o.h!==undefined?o.h:Math.max(.5,Math.min(4.5,size*.05)),t=Math.max(.55,Math.min(1.5*z,(.32+H*.16)*z)),core=mix(col,'#fff6e2',o.t?.86:.5),fillIt=(dx,dy)=>{if(o.w){line(g,S,dx,dy);g.stroke()}else{line(g,S,dx,dy);g.fill()}};
  g.save();g.globalAlpha=o.a;g.lineCap=o.cap||'butt';g.lineJoin='round';if(o.w)g.lineWidth=o.w;
  if(H>0&&o.a>.5){g.shadowColor='rgba(14,6,30,.5)';g.shadowBlur=H*1.9*z;g.shadowOffsetX=H*.75*z;g.shadowOffsetY=H*1.15*z;g.fillStyle=g.strokeStyle=core;fillIt(0,0);g.shadowColor='rgba(14,6,30,.42)';g.shadowBlur=H*.5*z;g.shadowOffsetX=H*.22*z;g.shadowOffsetY=H*.36*z;fillIt(0,0);g.shadowColor='transparent'}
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
const INK='#2a1830';
/* the whole drawing */
function canvas(svg,w,h,z,later){const ops=[];   /* later: hand back the snips instead of making them, for a cut in small steps */
  const soft=/data-floor/.test(svg),n=svg.match(/<svg[^>]*>/)[0],full=/data-clip/.test(n),W=w||+n.match(/ width="([\d.]+)"/)[1],Hh=h||+n.match(/ height="([\d.]+)"/)[1],V=(n.match(/viewBox="([^"]+)"/)||[0,'0 0 '+W+' '+Hh])[1].split(/[ ,]+/).map(Number),c=document.createElement('canvas');c.width=Math.max(1,Math.round(W*z));c.height=Math.max(1,Math.round(Hh*z));const g=c.getContext('2d');sd=(svg.length*7919+c.width)%2147483646+1;
  const doc=new DOMParser().parseFromString(svg.replace(/&nbsp;/g,' '),'image/svg+xml').documentElement,ids={};doc.querySelectorAll('[id]').forEach(e=>ids[e.id]=e);
  let s=Math.min(W/V[2],Hh/V[3]);if(/slice/.test(n))s=Math.max(W/V[2],Hh/V[3]);const M=[s*z,0,0,s*z,(W-V[2]*s)/2*z-V[0]*s*z,(Hh-V[3]*s)/2*z-V[1]*s*z];kids(doc,M,{a:1});if(later)return {c,ops};for(const f of ops)f();return c;
  function kids(e,m,o){for(const k of e.children)node(k,m,o)}
  function node(e,m,o){const T=e.tagName,A=q=>e.getAttribute(q),N=q=>+A(q)||0;if(T==='defs'||T==='clipPath')return;if(A('transform'))m=tf(m,A('transform'));const a=o.a*(A('opacity')?+A('opacity'):1),u=Math.hypot(m[0],m[1]),clip=(A('clip-path')||'').match(/#([^)]+)/);
    if(clip&&ids[clip[1]])ops.push(()=>{g.save();const S=[];for(const q of ids[clip[1]].children)S.push(...trace(geo(q),m,6*z));line(g,S,0,0);g.clip()});
    if(T==='g')kids(e,m,Object.assign({},o,{a},A('data-g')!==null?{g:1}:0,A('data-h')?{h:+A('data-h')}:0));
    else if(T==='svg'){const v=(A('viewBox')||'0 0 '+N('width')+' '+N('height')).split(/[ ,]+/).map(Number),q=Math.min(N('width')/v[2],N('height')/v[3])||1;kids(e,mul(m,[q,0,0,q,N('x')-v[0]*q,N('y')-v[1]*q]),o)}
    else if(T==='text')ops.push(()=>{g.save();g.setTransform(m[0],m[1],m[2],m[3],m[4],m[5]);g.font=(A('font-weight')||'')+' '+N('font-size')+'px '+(A('font-family')||'serif');g.textAlign=A('text-anchor')==='middle'?'center':'left';g.fillStyle=A('fill');g.fillText(e.textContent,N('x'),N('y'));g.restore()});
    else ops.push(()=>shape(e,T,m,Object.assign({},o,{a}),A,u));if(clip&&ids[clip[1]])ops.push(()=>g.restore())}
  function geo(e){const N=q=>+e.getAttribute(q)||0,T=e.tagName;if(T==='path')return e.getAttribute('d');if(T==='rect'){const x=N('x'),y=N('y'),w=N('width'),h=N('height'),r=Math.min(N('rx'),w/2,h/2);return r?`M${x+r} ${y}H${x+w-r}Q${x+w} ${y} ${x+w} ${y+r}V${y+h-r}Q${x+w} ${y+h} ${x+w-r} ${y+h}H${x+r}Q${x} ${y+h} ${x} ${y+h-r}V${y+r}Q${x} ${y} ${x+r} ${y}z`:`M${x} ${y}h${w}v${h}h${-w}z`}
    const x=N('cx'),y=N('cy'),a=N('rx')||N('r'),b=N('ry')||N('r');return `M${x-a} ${y}A${a} ${b} 0 0 1 ${x+a} ${y}A${a} ${b} 0 0 1 ${x-a} ${y}z`}
  function shape(e,T,m,o,A,u){let f=A('fill')||'#000000',st=A('stroke'),sw=(+A('stroke-width')||1)*u,keep=A('data-s')==='0',hh=A('data-h');const op=o.a*(A('fill-opacity')?+A('fill-opacity'):1);
    const col=(c,q)=>{let r=c,a=op;if(c[0]==='u')return {e:ids[c.slice(5,-1)]};const v=c.match(/rgba?\(([^)]+)\)/);if(v){const p=v[1].split(',').map(Number);r='#'+p.slice(0,3).map(x=>Math.round(x).toString(16).padStart(2,'0')).join('');a*=p[3]===undefined?1:p[3]}if(/^#\w{3}$/.test(r))r='#'+[...r.slice(1)].map(x=>x+x).join('');if(r[0]!=='#')r='#2a1830';return {c:keep?r:soft?mix(r,sheet(r),.3):sheet(r),a,r}};
    const d=geo(e);if(!d)return;const S=trace(d,m,Math.max(3,Math.min(8*u,10*z)));if(!S.length)return;const N0=v=>+v||0,base={h:hh?+hh*u/z:o.h!==undefined?o.h*u/z:undefined,t:A('data-t')!==null,k:A('data-k')!==null};if(o.g||A('data-g')!==null)base.h=0;
    if(f!=='none'){const q=col(f);if(q.e&&T==='rect'&&q.e.tagName==='linearGradient'&&N0(A('height'))>200){   /* a sky that ran from one colour into the other: sheets with a wavy edge */
      const b=box(S),st0=[...q.e.querySelectorAll('stop')].map(s=>[+s.getAttribute('offset')||0,s.getAttribute('stop-color')]),n=7,at=t=>{let i=0;while(i<st0.length-2&&t>st0[i+1][0])i++;const a=st0[i],c=st0[i+1];return mix(a[1],c[1],Math.max(0,Math.min(1,(t-a[0])/(c[0]-a[0]||1))))};
      for(let i=0;i<n;i++){const y=b[1]+(b[3]-b[1])*.62*i/n-(i?0:30*z),P=[];for(let k=0;k<=22;k++)P.push([b[0]-20*z+(b[2]-b[0]+40*z)*k/22,y+(i?Math.sin(k*.9+i*1.7)*9*z:0)]);P.push([b[2]+20*z,b[3]+20*z],[b[0]-20*z,b[3]+20*z]);P.z=1;piece(g,[P],at(Math.min(1,.62*i/n*1.25)),z,{a:1,h:i?3.4:0})}}
      else if(q.e){const b=box(S),x=(b[0]+b[2])/2,y=(b[1]+b[3])/2;let R=Math.max(b[2]-b[0],b[3]-b[1])/2;if(!full)R=Math.min(R,Math.max(R*.4,Math.min(x,y,c.width-x,c.height-y)));const stops=[...q.e.querySelectorAll('stop')];const flat=q.e.tagName==='radialGradient',ky=(b[3]-b[1])/(b[2]-b[0]||1),G=flat?g.createRadialGradient(0,0,0,0,0,(full?(b[2]-b[0])/2:R)||1):g.createLinearGradient(b[0],b[1],b[0]+(+q.e.getAttribute('x2')||0)*(b[2]-b[0]),b[1]+(q.e.getAttribute('y2')===null?0:+q.e.getAttribute('y2'))*(b[3]-b[1]));stops.forEach(s=>{const c=col(s.getAttribute('stop-color')),p=hex(c.r||'#000000');G.addColorStop(Math.min(1,+s.getAttribute('offset')||0),`rgba(${p},${(s.getAttribute('stop-opacity')===null?1:+s.getAttribute('stop-opacity'))*op})`)});g.save();g.fillStyle=G;if(flat){g.translate(x,y);g.scale(1,ky);g.fillRect(-R/Math.min(1,ky),-R/Math.min(1,ky),2*R/Math.min(1,ky),2*R/Math.min(1,ky))}else{line(g,S,0,0);g.fill()}g.restore()}
      else if(q.a<.9&&T==='ellipse'&&hex(q.r)[0]<60){const b=box(S),R=(b[2]-b[0])/2;g.save();g.translate((b[0]+b[2])/2,(b[1]+b[3])/2);g.scale(1,(b[3]-b[1])/(b[2]-b[0]||1));const G=g.createRadialGradient(0,0,0,0,0,R||1),v=hex(q.r);[[0,1.1],[.55,.9],[1,0]].forEach(z=>G.addColorStop(z[0],`rgba(${v},${Math.min(1,q.a*z[1])})`));g.fillStyle=G;g.fillRect(-R,-R,2*R,2*R);g.restore()}
      else if(q.a<.9){if(q.a>.02){g.save();g.globalAlpha=q.a;g.fillStyle=q.r;line(g,S,0,0);if(A('data-h'))piece(g,S,q.c,z,Object.assign(base,{a:q.a}));else g.fill();g.restore()}}
      else{const F=A('data-f');if(F){const v=F.split(' ').map(Number);base.f=[m[0]*v[0]+m[2]*v[1]+m[4],m[1]*v[0]+m[3]*v[1]+m[5],m[0]*v[2]+m[2]*v[3]+m[4],m[1]*v[2]+m[3]*v[3]+m[5]]}
        piece(g,hand(S,.5*z*Math.min(1,u)),q.c,z,Object.assign(base,{a:op}))}}
    if(st&&st!=='none'&&(f==='none'||st!==INK)){const q=col(st);if(q.e)return;const dash=A('stroke-dasharray');if(dash)g.setLineDash(dash.split(/[ ,]+/).map(v=>v*u));
      if(st===INK){if(sw<7*u){g.save();g.globalAlpha=.5*op;g.lineCap='round';g.lineJoin='round';g.strokeStyle='#2a1230';g.lineWidth=Math.max(.8,sw*.62);line(g,S,0,0);g.stroke();g.restore()}}
      else piece(g,S,q.c,z,Object.assign(base,{f:0,t:0,a:q.a,w:sw,cap:A('stroke-linecap')||(sw>9*u?'round':'butt'),h:sw<3.4*u||q.a<.9?0:base.h!==undefined?base.h:Math.min(2.6,.5+sw/z*.09)}));g.setLineDash([])}}
}
/* pictures for the table: a clear stand-in of the right size first, the bitmap as soon as it is cut */
const Z=k=>{const big=innerWidth>=900,d=Math.min(3,devicePixelRatio||1);return /^(camp|title|map|range|world|end\w+)W$/.test(k)?Math.max(1,innerWidth/2048,innerHeight/1085)*Math.min(d,1.25):/^(camp|title|map|range|world|end\w+)T$/.test(k)?Math.min(d,2):/^ledge/.test(k)?Math.min(d,big?1.25:2.5):k[0]==='B'?Math.min(1.2,d*.8):/^tile/.test(k)?1.8:/^[cI]/.test(k)?1.5:big?1.6:1.7};
const queue=[],stat={n:0,ms:0,max:0};let run=0,fly=0;
function url(k,f,pics){const svg=f(),n=svg.match(/<svg[^>]*>/)[0],w=+n.match(/ width="([\d.]+)"/)[1],h=+n.match(/ height="([\d.]+)"/)[1],hold='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" id="${k}"/>`);queue.push({k,svg,hold,pics});pump();return hold}
/* the pictures that fill the screen stay on the canvas they were cut on: nothing to pack, nothing to unpack */
const SHEET=/^(camp|title|world|end\w+)[WT]$/,sheets={},place=()=>{for(const e of [...document.images]){const c=sheets[e.dataset.k];if(c){c.className=e.className;e.replaceWith(c)}}};
const breath=()=>new Promise(r=>setTimeout(r));
async function cut(q,now){let ms=0,t=performance.now();const {c,ops}=canvas(q.svg,0,0,Z(q.k),1);for(const f of ops){f();const d=performance.now()-t;if(d>(now?14:5)){ms+=d;await (now?breath():new Promise(r=>requestAnimationFrame(()=>setTimeout(r))));t=performance.now()}}ms+=performance.now()-t;stat.n++;stat.ms+=ms;if(ms>stat.max){stat.max=ms;stat.k=q.k}if(SHEET.test(q.k)){sheets[q.k]=c;place();return}fly++;c.toBlob(b=>{const u=q.pics[q.k]=URL.createObjectURL(b),i=new Image(),done=()=>{for(const e of document.images){if(e.getAttribute('src')===q.hold)e.src=u;if(e.want===q.hold){e.want='';e.src=u}}fly--;pump()};i.src=u;(i.decode?i.decode():Promise.resolve()).then(done,done)},/^((map|range)[WT]$|tile|c(power|encounter|monster)|pl)/.test(q.k)?'image/jpeg':'image/png',.93)}
/* what is on the screen is cut first, the rest in the pauses */
async function pump(){if(run)return;run=1;await 0;let t=performance.now();while(queue.length&&fly<8){const S=new Set();for(const e of document.images){S.add(e.getAttribute('src'));if(e.want)S.add(e.want)}let i=queue.findIndex(q=>S.has(q.hold));const now=i>=0;if(!now){if(fly>3)break;i=0;await new Promise(r=>setTimeout(r,12))}const q=queue.splice(i,1)[0];try{await cut(q,now)}catch(e){console.log('HBP '+q.k+' '+e.message)}if(performance.now()-t>24){await new Promise(r=>setTimeout(r));t=performance.now()}}run=0}
root.HBP={place,canvas,url,sheet,mix,grain,stat,idle:()=>!run&&!fly&&!queue.length,free:()=>!run&&fly<3&&!queue.length};
grain().toBlob(b=>document.documentElement.style.setProperty('--grain','url('+URL.createObjectURL(b)+')'));
})(typeof window!=='undefined'?window:globalThis);
