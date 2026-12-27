/* Crown City as a comic (?look=3d, fetched by look3d.js): giant monsters, the game's own drawings cut out and stood up, in a city of ink-lined blocks that break.
   Drawing only: it reads G and what the table already announces (fx3D -> popLabel) and never writes a rule.
   It puts itself in place of the drawing half of three3d.js: V3 (camera, monsters, name tags, hops) stays the one interface the rest of the page uses,
   only what is drawn, where the seats are and how the camera is framed is new. Anything that throws hands the screen back to the old arena (giveBack).
   Units: a monster is about 4 high; x right, z to the player; one city block = PITCH. */
(function(){'use strict';
const T=THREE,PI=Math.PI,INK='#1a1320',PITCH=5.2,PLAZA=4.3,PLINTH=.62,FIGH=4.1,FIGW=4.7;
const calm=matchMedia('(prefers-reduced-motion:reduce)');
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t);
let sd=77;const rnd=()=>{sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
/* setSeed() of the rules replaces Math.random itself: everything drawn runs with its own dice, so the seeded game is the same with and without this file */
const apart=fn=>function(){const r=Math.random;Math.random=rnd;try{return fn.apply(this,arguments)}finally{Math.random=r}};
const canvas=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d',{willReadFrequently:true}),w,h);return c};
const tex=c=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=V3.maxAniso||4;return t};
const A=window.ARENA3D={on:false,hits:0,broken:0};
let scene,figs,W=0,H=0,occ=null,seatsN=0,city=null,time=0;

// ---------- comic shading: three flat steps of light, the shadows printed in dots ----------
const steps=new T.DataTexture(new Uint8Array([120,185,255]),3,1,T.RedFormat);steps.needsUpdate=true;
const dotSize={value:7};
function comic(o,dots){const m=new T.MeshToonMaterial(Object.assign({gradientMap:steps},o));
  if(dots!==0)m.onBeforeCompile=s=>{s.uniforms.uDot=dotSize;s.fragmentShader='uniform float uDot;\n'+s.fragmentShader.replace('#include <opaque_fragment>',
    `{float lit=dot(reflectedLight.directDiffuse,vec3(1.))/(dot(diffuseColor.rgb,vec3(1.))+.001);float sh=1.-smoothstep(.12,.5,lit);
      vec2 q=mat2(.707,-.707,.707,.707)*gl_FragCoord.xy/uDot;float d=length(fract(q)-.5);outgoingLight*=1.-.2*sh*(1.-smoothstep(.27,.36,d));}
    #include <opaque_fragment>`)};return m}

// ---------- the sheet every building is cut from ----------
const TILE={flats:0,strip:1,shop:2,roof:3,glass:4,brick:5,cinema:6,plain:7,billA:8,billB:9,billC:10,deck:11};
function sheet(){const S=256,x4=4;return tex(canvas(S*x4,S*x4,(x)=>{x.fillStyle='#fff';x.fillRect(0,0,S*x4,S*x4);
  const at=(i,fn)=>{x.save();x.beginPath();x.rect(i%4*S,(i/4|0)*S,S,S);x.clip();x.translate(i%4*S,(i/4|0)*S);x.lineJoin='round';x.strokeStyle=INK;fn();x.lineWidth=11;x.strokeStyle=INK;x.strokeRect(0,0,S,S);x.restore()};
  const win=(l,t,w,h,lit)=>{x.fillStyle=lit?'#ffe98a':'#4a6fa8';x.fillRect(l,t,w,h);x.fillStyle=lit?'#fffbe0':'#8fc4ec';x.beginPath();x.moveTo(l,t);x.lineTo(l+w*.62,t);x.lineTo(l,t+h*.75);x.fill();x.lineWidth=7;x.strokeRect(l,t,w,h)};
  const bill=(bg,fg,t,f)=>{x.fillStyle=bg;x.fillRect(0,0,S,S);x.fillStyle='rgba(255,255,255,.28)';for(let k=0;k<12;k++){x.beginPath();x.moveTo(S/2,S/2);x.arc(S/2,S/2,260,k*PI/6,k*PI/6+PI/12);x.fill()}
    x.font=`${f}px Bangers,Impact,sans-serif`;x.textAlign='center';x.textBaseline='middle';x.lineWidth=20;x.save();x.translate(S/2,S/2);x.scale(1,1.9);x.strokeText(t,0,4);x.fillStyle=fg;x.fillText(t,0,4);x.restore();x.lineWidth=16;x.strokeRect(0,0,S,S)};
  at(0,()=>{for(let r=0;r<4;r++)for(let c=0;c<3;c++)win(26+c*76,18+r*63,50,38,(r*5+c*3)%4===0)});
  at(1,()=>{for(let c=0;c<4;c++){x.fillStyle='rgba(26,19,32,.16)';x.fillRect(c*64+50,0,14,S);for(let r=0;r<3;r++)win(12+c*64,10+r*85,30,60,(r+c*2)%5===0)}});
  at(2,()=>{x.fillStyle='#4a6fa8';x.fillRect(18,96,140,112);x.fillStyle='#ffe98a';x.fillRect(26,104,124,96);x.lineWidth=8;x.strokeRect(18,96,140,112);x.fillStyle='#6b3f5c';x.fillRect(180,100,56,156);x.strokeRect(180,100,56,156);
    for(let k=0;k<8;k++){x.fillStyle=k%2?'#fff':'#ff4f6e';x.beginPath();x.moveTo(k*32,40);x.lineTo(k*32+32,40);x.lineTo(k*32+32,84);x.arc(k*32+16,84,16,0,PI);x.fill()}x.lineWidth=7;x.beginPath();x.moveTo(0,40);x.lineTo(S,40);x.stroke();for(let k=0;k<8;k++){x.beginPath();x.arc(k*32+16,84,16,0,PI);x.stroke()}});
  at(3,()=>{x.fillStyle='#f3ecf7';x.fillRect(0,0,S,S);x.lineWidth=12;x.strokeStyle='rgba(26,19,32,.55)';x.strokeRect(24,24,S-48,S-48);x.fillStyle='rgba(26,19,32,.13)';for(let k=0;k<30;k++)x.fillRect(40+k*37%170,42+k*61%170,14,6)});
  at(4,()=>{x.fillStyle='#bfe9ff';x.fillRect(0,0,S,S);x.fillStyle='#8accf0';for(let r=0;r<5;r++)for(let c=0;c<4;c++)if((r+c)%2)x.fillRect(c*64,r*52,64,52);x.fillStyle='rgba(255,255,255,.6)';x.beginPath();x.moveTo(0,190);x.lineTo(190,0);x.lineTo(250,0);x.lineTo(0,250);x.fill();x.lineWidth=6;for(let c=0;c<=4;c++){x.beginPath();x.moveTo(c*64,0);x.lineTo(c*64,S);x.stroke()}for(let r=0;r<=5;r++){x.beginPath();x.moveTo(0,r*51.2);x.lineTo(S,r*51.2);x.stroke()}});
  at(5,()=>{x.fillStyle='rgba(26,19,32,.13)';for(let r=0;r<16;r++)for(let c=0;c<5;c++)if((r*3+c*7)%4===0)x.fillRect(c*54+(r%2)*20,r*16,34,8);for(let r=0;r<3;r++)for(let c=0;c<2;c++){win(36+c*108,18+r*84,74,48,(r+c)%3===0);x.fillStyle='#fff';x.fillRect(28+c*108,66+r*84,90,10);x.lineWidth=4;x.strokeRect(28+c*108,66+r*84,90,10)}});
  at(6,()=>{x.fillStyle='#ffd23f';x.fillRect(0,0,S,S);x.fillStyle='#e63946';x.fillRect(14,14,S-28,S-28);x.fillStyle='#fff6d8';for(let k=0;k<9;k++){x.beginPath();x.arc(14+k*28.5,8,6,0,7);x.arc(14+k*28.5,S-8,6,0,7);x.fill()}x.font='92px Bangers,Impact,sans-serif';x.textAlign='center';x.textBaseline='middle';x.save();x.translate(S/2,S/2);x.scale(1,1.9);x.lineWidth=14;x.strokeText('CINE',0,4);x.fillText('CINE',0,4);x.restore()});
  at(7,()=>{});at(8,()=>bill('#ff4f8b','#fff36b','SMASH',96));at(9,()=>bill('#36c6d9','#fff','ZAP!',118));at(10,()=>bill('#ffb01f','#e63946','NOODLES',74));
  at(11,()=>{x.fillStyle='#d79a5b';x.fillRect(0,0,S,S);x.lineWidth=7;for(let k=0;k<=6;k++){x.beginPath();x.moveTo(0,k*42.6);x.lineTo(S,k*42.6);x.stroke()}});
}))}
/* boxes, cones and drums glued into one drawing, and a second, slightly larger one turned inside out: the ink line around it */
function Kit(){this.p=[];this.n=[];this.u=[];this.c=[];this.q=[]}
const _c=new T.Color();
Kit.prototype={
  tri(a,b,c,n,uv,col){this.p.push(...a,...b,...c);for(let i=0;i<3;i++){this.n.push(...n);this.c.push(col.r,col.g,col.b)}this.u.push(...uv)},
  quad(a,b,c,d,n,t,col){const o=.012,l=t%4/4+o/4,r=(t%4+1)/4-o/4,tp=1-(t/4|0)/4-o/4,bt=1-((t/4|0)+1)/4+o/4;this.tri(a,b,c,n,[l,bt,r,bt,r,tp],col);this.tri(a,c,d,n,[l,bt,r,tp,l,tp],col)},
  /* o: side, top = tiles; col, tcol = colours; ink = width of the line */
  box(x,y,z,w,h,d,o){o=o||{};const sd=o.side==null?7:o.side,tp=o.top==null?7:o.top,c=_c.set(o.col||'#fff').clone(),tc=_c.set(o.tcol||o.col||'#fff').clone(),X0=x-w/2,X1=x+w/2,Y1=y+h,Z0=z-d/2,Z1=z+d/2;
    this.quad([X0,y,Z1],[X1,y,Z1],[X1,Y1,Z1],[X0,Y1,Z1],[0,0,1],o.front==null?sd:o.front,c);this.quad([X1,y,Z1],[X1,y,Z0],[X1,Y1,Z0],[X1,Y1,Z1],[1,0,0],sd,c);this.quad([X0,y,Z0],[X0,y,Z1],[X0,Y1,Z1],[X0,Y1,Z0],[-1,0,0],sd,c);
    this.quad([X0,Y1,Z1],[X1,Y1,Z1],[X1,Y1,Z0],[X0,Y1,Z0],[0,1,0],tp,tc);const e=o.ink==null?.035:o.ink;if(e)this.hull(X0-e,X1+e,y-e,Y1+e,Z0-e,Z1+e);return this},
  hull(a,b,c,d,e,f){const v=[[a,c,f],[b,c,f],[b,d,f],[a,d,f],[a,c,e],[b,c,e],[b,d,e],[a,d,e]];[[0,1,2,3],[1,5,6,2],[4,0,3,7],[3,2,6,7],[5,4,7,6]].forEach(k=>this.q.push(...v[k[0]],...v[k[1]],...v[k[2]],...v[k[0]],...v[k[2]],...v[k[3]]))},
  drum(x,y,z,r0,r1,h,col,n){n=n||10;const c=_c.set(col).clone(),e=.035,uv=[.8,.56,.95,.56,.95,.7],ring=(r,y,k)=>[x+Math.cos(k/n*2*PI)*r,y,z+Math.sin(k/n*2*PI)*r];
    for(let k=0;k<n;k++){const m=(k+.5)/n*2*PI,N=[Math.cos(m),(r0-r1)/h*.7,Math.sin(m)],a=ring(r0,y,k+1),b=ring(r0,y,k),t=ring(r1,y+h,k),s=ring(r1,y+h,k+1);this.tri(a,b,t,N,uv,c);if(r1>.01){this.tri(a,t,s,N,uv,c);this.tri(s,t,[x,y+h,z],[0,1,0],uv,c)}
      const A=ring(r0+e,y-e,k+1),B=ring(r0+e,y-e,k),C=ring(r1+e,y+h+e,k),D=ring(r1+e,y+h+e,k+1);this.q.push(...A,...B,...C,...A,...C,...D,...D,...C,x,y+h+e,z)}return this},
  geo(){const g=new T.BufferGeometry();[['position',this.p,3],['normal',this.n,3],['uv',this.u,2],['color',this.c,3]].forEach(([k,a,s])=>g.setAttribute(k,new T.Float32BufferAttribute(a,s)));const h=new T.BufferGeometry();h.setAttribute('position',new T.Float32BufferAttribute(this.q,3));return {g,h}}};
const KINDS=[   // the houses, low to high; each stands on a lot of about 1.75
  {h:1.0,k:k=>k.box(0,0,0,1.6,.86,1.5,{side:TILE.brick,front:TILE.shop,top:TILE.roof}).box(-.4,.86,-.35,.4,.22,.4,{col:'#c9bfd6'})},
  {h:1.1,k:k=>k.box(0,0,0,1.7,.72,1.6,{side:TILE.flats,front:TILE.shop,top:TILE.roof}).box(.1,.72,.1,1.3,.5,.12,{side:TILE.plain,front:TILE.billC})},
  {h:1.9,k:k=>k.box(0,0,0,1.5,1.75,1.5,{side:TILE.flats,top:TILE.roof}).drum(.3,1.95,-.2,.27,.27,.42,'#d98a4e').drum(.3,2.37,-.2,.33,0,.22,'#a8573d')},
  {h:1.6,k:k=>k.box(0,0,0,1.7,1.35,1.45,{side:TILE.brick,top:TILE.roof}).box(-.35,1.35,-.2,.5,.3,.5,{}).box(.35,1.35,.1,.4,.18,.4,{})},
  {h:2.2,k:k=>k.box(0,0,0,1.65,1.2,1.5,{side:TILE.plain,front:TILE.cinema,top:TILE.roof}).box(-.35,1.2,-.2,.7,.9,.7,{side:TILE.strip,top:TILE.roof})},
  {h:3.4,k:k=>k.box(0,0,0,1.65,1.7,1.65,{side:TILE.strip,top:TILE.roof}).box(0,1.7,0,1.25,1.2,1.25,{side:TILE.strip,top:TILE.roof}).box(0,2.9,0,.7,.55,.7,{side:TILE.flats,top:TILE.roof}).drum(0,3.45,0,.05,.02,.7,'#e63946',5)},
  {h:4.2,k:k=>k.box(0,0,0,1.45,3.0,1.45,{side:TILE.glass,top:TILE.roof}).box(0,3.0,0,1.1,.5,1.1,{side:TILE.glass,top:TILE.roof}).drum(0,3.5,0,.05,.02,.6,'#e63946',5)}];
const TINT=['#ffe3a1','#ffc2ab','#bfe8dc','#ffd6e4','#fff4e0','#ccd3fb','#f7ebba','#e2cdf2','#cdeaf8'];   // pale on purpose: the monsters are the strong colours

// ---------- the city: near lots stand one by one (they can break), the far town is only there ----------
let mCity,mInk,mFar,ground,plaza,seatDecals,harbour;
const _m=new T.Matrix4(),_q=new T.Quaternion(),_e=new T.Euler(),_p=new T.Vector3(),_s=new T.Vector3(),_v=new T.Vector3();
const mat=(x,y,z,rx,ry,rz,sx,sy,sz)=>_m.compose(_p.set(x,y,z),_q.setFromEuler(_e.set(rx,ry,rz,'YXZ')),_s.set(sx,sy==null?sx:sy,sz==null?sx:sz));
function crowdOf(geo,n,far){const a=new T.InstancedMesh(geo.g,far?mFar:mCity,n);a.castShadow=!far;a.receiveShadow=!far;a.frustumCulled=false;const list=[a];if(!far){const b=new T.InstancedMesh(geo.h,mInk,n);b.frustumCulled=false;list.push(b)}
  return {list,n,set(i,m){list.forEach(x=>{x.setMatrixAt(i,m);x.instanceMatrix.needsUpdate=true})},tint(i,c){a.setColorAt(i,_c.set(c));if(a.instanceColor)a.instanceColor.needsUpdate=true},add(to){list.forEach(x=>to.add(x))},free(){list.forEach(x=>{x.removeFromParent();x.dispose()});geo.g.dispose();geo.h.dispose()}}}
/* seats: I stand front left, next to my dice, the rivals follow clockwise; the harbour of a big table lies back right */
const SEATS={1:[[-6,2]],2:[[-6.1,1.2],[6.1,1.2]],3:[[-5.6,3.1],[-7,-3.3],[6.2,.4]],4:[[-5.6,3.2],[-7.1,-3.3],[7.1,-3.3],[5.6,3.2]],5:[[-5.9,3.4],[-8.6,-.8],[-5,-4.4],[6.4,-1.2],[5.9,3.6]],6:[[-5.6,3.6],[-9,.4],[-5.4,-3.8],[5.2,-4.6],[8.8,.6],[5.6,3.8]]};
const BAY=[10.8,-5.4];
const seatsOf=n=>SEATS[clamp(n,1,6)].map(([x,z])=>[z<-2&&!phOn()&&n<5?x*1.2:x,z]);   // a wide screen has room: the back row stands further out
function seatAt(k,n){const me=G&&G.pl?Math.max(0,G.pl.findIndex(p=>p.human)):0,L=seatsOf(n),s=L[((k-me)%n+n)%n]||L[0];return s}
function buildTown(n){if(city)city.parts.forEach(p=>p.free());sd=4100+n;const seats=seatsOf(n),big=n>=5;if(big)seats.push(BAY);
  const near=[],far=[],trees=[],cars=[];
  for(let j=-7;j<=5;j++)for(let i=-9;i<=9;i++){const bx=i*PITCH,bz=j*PITCH,isNear=j>=-2&&Math.abs(i)<=(j<3?3:1);if(j>3&&!isNear)continue;if(!isNear){if(Math.abs(bx)>14-bz*1.35)continue;const k=2+Math.floor(rnd()*5);far.push({x:bx,z:bz,k,ry:Math.floor(rnd()*4)*PI/2,s:1.5+rnd()*.3,sy:.95+rnd()*.7,c:TINT[rnd()*TINT.length|0]});continue}
    for(const [ox,oz] of [[-.98,-.98],[.98,-.98],[-.98,.98],[.98,.98]]){const x=bx+ox,z=bz+oz,c=Math.hypot(x,z*1.05);if(c<PLAZA+.95)continue;const ds=Math.min(...seats.map(s=>Math.hypot(x-s[0],z-s[1])));
      if(ds<2.35||big&&Math.hypot((x-BAY[0])/1.25,z-BAY[1])<3.1){if(ds>1.9&&rnd()<.5&&!big)trees.push([x+rnd()*.6-.3,z+rnd()*.6-.3]);continue}
      const hides=seats.some(s=>z>s[1]&&z-s[1]<4.6&&Math.abs(x-s[0])<2.9)||Math.abs(x)<4&&z>0;   // nothing tall between the player and a monster
      let hi=hides?1.15:z>3?1.2:z>-4?2.3:4.3;if(rnd()<.14){for(let t=0;t<3;t++)trees.push([x+rnd()*1.4-.7,z+rnd()*1.4-.7]);continue}
      const pool=[0,0,0,1,2,2,3,3,3,4,5,5,6].filter(q=>KINDS[q].h<=hi&&(hi<3||KINDS[q].h>1.5));near.push({x,z,k:pool[rnd()*pool.length|0],ry:0,sy:.88+rnd()*.26,c:TINT[(rnd()*TINT.length)|0],st:0,t:0})}}
  for(let k=0;k<26;k++){const v=rnd()<.5,l=(Math.floor(rnd()*6)-3+.5)*PITCH+(rnd()<.5?-.32:.32),o=rnd()*30-15,x=v?l:o,z=v?clamp(o*.6,-9,8):l;if(Math.hypot(x,z)<PLAZA+.7||seats.some(s=>Math.hypot(x-s[0],z-s[1])<2)||big&&Math.hypot(x-BAY[0],z-BAY[1])<3.6||cars.some(c=>Math.hypot(c.x-x,c.z-z)<1.2))continue;cars.push({x,z,ry:v?PI/2:0,c:['#ffd23f','#e63946','#36c6d9','#fff','#b57bff'][k%5]})}
  const parts=[];KINDS.forEach((K,q)=>{for(const [L,f] of [[near,0],[far,1]]){const mine=L.filter(b=>b.k===q);if(!mine.length)continue;const c=crowdOf(K.k(new Kit()).geo(),mine.length,f);mine.forEach((b,i)=>{b.im=c;b.i=i;if(f)c.set(i,mat(b.x,0,b.z,0,b.ry,0,b.s,b.s*b.sy,b.s));c.tint(i,b.c)});c.add(scene);parts.push(c)}});
  const tk=new Kit();tk.drum(0,0,0,.07,.06,.4,'#8a5636',5).drum(0,.35,0,.42,.3,.42,'#58b368',7).drum(0,.72,0,.32,.02,.5,'#7dd181',7);const tr=crowdOf(tk.geo(),Math.max(1,trees.length));trees.forEach(([x,z],i)=>tr.set(i,mat(x,0,z,0,i,0,.62+rnd()*.3)));if(!trees.length)tr.set(0,mat(0,-9,0,0,0,0,.01));tr.add(scene);parts.push(tr);
  const ck=new Kit();ck.box(0,.07,0,.92,.24,.46,{ink:.025}).box(-.04,.31,0,.5,.2,.38,{side:TILE.glass,ink:.025});const cr=crowdOf(ck.geo(),Math.max(1,cars.length));cars.forEach((c,i)=>{cr.tint(i,c.c)});cr.add(scene);parts.push(cr);
  const rk=new Kit();rk.box(-.42,0,.1,.75,.32,.6,{col:'#cdbfd8',ink:.04}).box(.35,0,-.2,.6,.5,.5,{col:'#b3a3c4',ink:.04}).box(.4,0,.45,.45,.2,.45,{col:'#e4d9ea',ink:.04}).box(-.2,.3,-.35,.4,.3,.35,{col:'#a898bb',ink:.04}).box(-.6,0,-.55,.3,.9,.12,{side:TILE.brick,ink:.04});const ru=crowdOf(rk.geo(),near.length);near.forEach((b,i)=>ru.set(i,mat(b.x,-9,b.z,0,0,0,.01)));ru.add(scene);parts.push(ru);
  city={near,cars,cr,ru,parts,wave:null};near.forEach(place);cars.forEach((c,i)=>cr.set(i,mat(c.x,0,c.z,0,c.ry,0,1)));seatsN=n;A.lots=near.length;
  harbour.visible=big;for(let k=0;k<seatDecals.count;k++){const s=seats[k];seatDecals.setMatrixAt(k,s&&s!==BAY?mat(s[0],.035,s[1],0,k*1.3,0,4.9,1,4.9):mat(0,-9,0,0,0,0,.01))}seatDecals.instanceMatrix.needsUpdate=true}
/* one house: 0 whole, 1 falling, 2 rubble, 3 going up again */
function place(b,i){const u=b.st===0?0:b.st===1?b.t:b.st===2?1:1-b.t,f=u*u,sink=f*KINDS[b.k].h*.86*b.sy,sh=b.st===1&&u<.9?Math.sin(u*46)*.05*(1-u):0;
  b.im.set(b.i,mat(b.x+sh,-sink,b.z,(b.tz||0)*f,b.ry,(b.tx||0)*f,1,b.sy,1));city.ru.set(i,u>.25?mat(b.x,0,b.z+.1,0,b.x*7%6,0,1.02*Math.min(1,(u-.25)*2.2)):mat(b.x,-9,b.z,0,0,0,.01))}
function smash(x,z,n,dx,dz){const L=city.near.map((b,i)=>({b,i,d:Math.hypot(b.x-x-dx*1.6,b.z-z-dz*1.6)})).filter(o=>o.b.st===0||o.b.st===3).sort((a,b)=>a.d-b.d).slice(0,n);
  L.forEach((o,k)=>{const b=o.b;b.st=1;b.t=calm.matches?1:-k*.16;b.tx=(b.x>x?-1:1)*(.18+rnd()*.2);b.tz=(rnd()-.4)*.3;A.broken++;if(!calm.matches){const h=KINDS[b.k].h*b.sy;setTimeout(()=>{rubble(b.x,h*.6,b.z,9);for(let q=0;q<5;q++)puff(b.x+rnd()*1.6-.8,.3+rnd()*.5,b.z+.6+rnd()*.5,1.3+rnd()*.7);if(!k)shout(b.x,h+.5,b.z)},k*160+90)}});
  const down=city.near.filter(b=>b.st===2);if(down.length>city.near.length*.45){const b=down[0];b.st=3;b.t=0}}   // a city that is half in ruins starts to build again

// ---------- streets, the plaza of Downtown, broken ground under every monster ----------
function buildGround(){const S=512;const t=tex(canvas(S,S,(x)=>{const st=S*1.45/PITCH/2;x.fillStyle='#6d5c93';x.fillRect(0,0,S,S);x.fillStyle='#f0d9ea';x.strokeStyle=INK;x.lineWidth=9;x.beginPath();x.roundRect(st,st,S-2*st,S-2*st,26);x.fill();x.stroke();x.fillStyle='#ffeccd';x.beginPath();x.roundRect(st+20,st+20,S-2*st-40,S-2*st-40,16);x.fill();
    x.fillStyle='#fff3b0';for(let k=0;k<6;k++){const o=st+24+k*(S-2*st-48)/6;x.fillRect(o,-4,30,8);x.fillRect(o,S-4,30,8);x.fillRect(-4,o,8,30);x.fillRect(S-4,o,8,30)}
    x.fillStyle='#fff';for(const a of [st+2,S-st-26])for(let k=0;k<4;k++){const o=k*17-st+12;[[a,o],[a,o+S]].forEach(([p,q])=>{x.fillRect(p,q,24,8);x.fillRect(q,p,8,24)})}}));
  t.wrapS=t.wrapT=T.RepeatWrapping;const R=27;t.repeat.set(R,R);ground=new T.Mesh(new T.PlaneGeometry(PITCH*R,PITCH*R),comic({map:t}));ground.rotation.x=-PI/2;ground.receiveShadow=true;scene.add(ground);
  const P=1024,pt=tex(canvas(P,P,(x)=>{x.translate(P/2,P/2);x.fillStyle=INK;x.beginPath();x.arc(0,0,P/2-2,0,7);x.fill();x.fillStyle='#e63946';x.beginPath();x.arc(0,0,P/2-14,0,7);x.fill();
    x.fillStyle='#ffd23f';x.beginPath();x.arc(0,0,P/2-92,0,7);x.fill();x.save();x.clip();x.fillStyle='#ffb01f';for(let k=0;k<16;k++){x.beginPath();x.moveTo(0,0);x.arc(0,0,P,k*PI/8,k*PI/8+PI/16);x.fill()}x.restore();x.strokeStyle=INK;x.lineWidth=9;x.beginPath();x.arc(0,0,P/2-92,0,7);x.stroke();
    x.font='76px Bangers,Impact,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.lineWidth=12;x.lineJoin='round';const ring=(s,mid,step,r)=>[...s].forEach((c,k)=>{x.save();x.rotate(mid-(k-(s.length-1)/2)*step);x.translate(0,r);x.strokeText(c,0,0);x.fillText(c,0,0);x.restore()});ring('DOWNTOWN',0,.125,P/2-52);
    for(let k=0;k<20;k++){const a=.62+k*(2*PI-1.24)/19;x.save();x.rotate(a);x.fillStyle='#ffe98a';x.beginPath();x.arc(0,P/2-52,13,0,7);x.lineWidth=6;x.stroke();x.fill();x.restore()}}));
  plaza=new T.Group();const pm=new T.Mesh(new T.CircleGeometry(PLAZA,56),comic({map:pt,transparent:true,alphaTest:.5}));pm.rotation.x=-PI/2;pm.position.y=.04;pm.receiveShadow=true;plaza.add(pm);
  const k=new Kit(),N=28;for(let i=0;i<N;i++){const a=(i+.5)/N*2*PI,b=PI/N,c=_c.set(i%2?'#fff6df':'#e63946').clone(),r=2.55,p=(q,y)=>[Math.sin(a+q)*r,y,Math.cos(a+q)*r],uv=[.8,.56,.95,.56,.95,.7],n=[Math.sin(a),0,Math.cos(a)];k.tri(p(-b,0),p(b,0),p(b,PLINTH),n,uv,c);k.tri(p(-b,0),p(b,PLINTH),p(-b,PLINTH),n,uv,c);k.tri(p(-b,PLINTH),p(b,PLINTH),[0,PLINTH,0],[0,1,0],uv,_c.set('#ffd23f').clone())}
  const o=new Kit().drum(0,0,0,2.56,2.56,PLINTH-.02,'#fff',28),g=k.geo().g;const pl=new T.Mesh(g,mCity);pl.castShadow=pl.receiveShadow=true;plaza.add(pl,new T.Mesh(o.geo().h,mInk));scene.add(plaza);
  const crack=tex(canvas(256,256,(x)=>{x.translate(128,128);x.fillStyle='rgba(120,92,140,.95)';x.strokeStyle=INK;x.lineWidth=5;x.lineJoin='round';x.beginPath();for(let q=0;q<22;q++){const a=q/22*2*PI,r=q%2?74:100+q*7%16;x.lineTo(Math.cos(a)*r,Math.sin(a)*r)}x.closePath();x.fill();x.stroke();x.lineWidth=5;for(let q=0;q<11;q++){const a=q/11*2*PI+.2;x.beginPath();x.moveTo(Math.cos(a)*30,Math.sin(a)*30);x.lineTo(Math.cos(a+.12)*62,Math.sin(a+.12)*62);x.lineTo(Math.cos(a-.04)*(98+q%3*12),Math.sin(a-.04)*(98+q%3*12));x.stroke()}}));
  const pg=new T.PlaneGeometry(1,1);pg.rotateX(-PI/2);seatDecals=new T.InstancedMesh(pg,comic({map:crack,transparent:true,depthWrite:false}),7);seatDecals.receiveShadow=true;seatDecals.frustumCulled=false;seatDecals.renderOrder=1;scene.add(seatDecals);
  harbour=new T.Group();const wt=tex(canvas(512,384,(x,w,h)=>{x.fillStyle='#f0d9ea';x.fillRect(0,0,w,h);x.lineWidth=10;x.strokeStyle=INK;x.fillStyle='#36b6d9';x.beginPath();x.roundRect(16,16,w-32,h-32,40);x.fill();x.stroke();x.strokeStyle='#c9f4ff';x.lineWidth=8;x.lineCap='round';for(let q=0;q<16;q++){const a=44+q*97%390,b=50+q*61%290;x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+14,b-12,a+28,b);x.quadraticCurveTo(a+42,b+12,a+56,b);x.stroke()}x.font='62px Bangers,Impact,sans-serif';x.textAlign='center';x.lineWidth=12;x.strokeStyle=INK;x.lineJoin='round';x.fillStyle='#fff';x.strokeText('HARBOR',w/2,h-34);x.fillText('HARBOR',w/2,h-34)}));
  const hw=new T.Mesh(new T.PlaneGeometry(7.4,5.6),comic({map:wt}));hw.rotation.x=-PI/2;hw.position.y=.03;hw.receiveShadow=true;const hk=new Kit().box(0,0,-.2,3.7,.5,2.6,{side:TILE.deck,top:TILE.deck}).geo(),hp=new T.Mesh(hk.g,mCity);hp.castShadow=hp.receiveShadow=true;harbour.add(hw,hp,new T.Mesh(hk.h,mInk));harbour.position.set(BAY[0],0,BAY[1]);scene.add(harbour)}

// ---------- the monsters: the drawing itself, cut out with an ink line, raised like a relief and glued on thick card ----------
const LOOKS={0:-1,5:1,7:1},pics={};   // these drawings look to one side: they are mirrored so that they face Downtown
function drawing(m){const f=CCMedia.avatar(m)||CCMedia.cutout(m),i=new Image();if(f){i.src=f;return i}const v=82;
  i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="640" viewBox="-82 -86 164 164">${monArt(m).replace(/<image[^>]*>/g,'')}</svg>`);return i}
function cutOut(m,img){const k=420/Math.max(img.naturalWidth,img.naturalHeight),w=Math.round(img.naturalWidth*k),h=Math.round(img.naturalHeight*k),P=14,CW=w+P*2,CH=h+P*2;let x0=CW,x1=0,y0=CH,y1=0;
  const raw=canvas(CW,CH,(x)=>{if(m===4&&CCMedia.avatar(4)){x.fillStyle='#2f4f80';x.fillRect(P+w*.27,P+h*.72,w*.15,h*.2);x.fillRect(P+w*.55,P+h*.72,w*.15,h*.2)}/* its legs were lost when the picture was cut: hips behind it */x.drawImage(img,P,P,w,h);
    const d=x.getImageData(0,0,CW,CH),a=d.data;for(let y=0;y<CH;y++)for(let q=0;q<CW;q++){const i=(y*CW+q)*4+3;if(a[i]>135){a[i]=255;x0=Math.min(x0,q);x1=Math.max(x1,q);y0=Math.min(y0,y);y1=Math.max(y1,y)}else a[i]=0}x.putImageData(d,0,0)});
  const flat=c=>canvas(CW,CH,(x)=>{x.drawImage(raw,0,0);x.globalCompositeOperation='source-in';x.fillStyle=c;x.fillRect(0,0,CW,CH)}),grow=(x,c,r)=>{const s=flat(c);for(let q=0;q<20;q++)x.drawImage(s,Math.cos(q*PI/10)*r,Math.sin(q*PI/10)*r)};
  const c=canvas(CW,CH,(x)=>{grow(x,'#fff8e8',10);grow(x,INK,6);x.drawImage(raw,0,0)});return {c,w:CW,h:CH,x0:x0-10,x1:x1+10,foot:y1+4,top:y0-10}}
function relief(o){const GW=56,GH=Math.round(GW*o.h/o.w),s=canvas(GW,GH,(x)=>x.drawImage(o.c,0,0,GW,GH)).getContext('2d').getImageData(0,0,GW,GH).data,N=GW*GH,d=new Float32Array(N);
  for(let k=0;k<N;k++)d[k]=s[k*4+3]>90?99:0;const nb=(k,a,x,y,ok)=>{if(d[k])d[k]=Math.min(d[k],ok?d[a]+1:1)};
  for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){const k=y*GW+x;nb(k,k-1,x,y,x>0);nb(k,k-GW,x,y,y>0)}for(let y=GH-1;y>=0;y--)for(let x=GW-1;x>=0;x--){const k=y*GW+x;nb(k,k+1,x,y,x<GW-1);nb(k,k+GW,x,y,y<GH-1)}
  const p=[],u=[],c=[],ix=[],id=[],X=x=>(x/(GW-1)-.5)*o.w,Y=y=>o.foot-y/(GH-1)*o.h;for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){const k=y*GW+x;let v=0,q=0;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const l=k+a+b*GW;if(x+a>=0&&x+a<GW&&y+b>=0&&y+b<GH){v+=d[l];q++}}
    id[k]=p.length/3;p.push(X(x),Y(y),Math.pow(Math.min(1,v/q/9),.55)*46);u.push(x/(GW-1),1-y/(GH-1));c.push(1,1,1)}
  const some=(x,y)=>x>=0&&y>=0&&x<GW&&y<GH&&d[y*GW+x]>0;for(let y=0;y<GH-1;y++)for(let x=0;x<GW-1;x++){if(!(some(x,y)||some(x+1,y)||some(x,y+1)||some(x+1,y+1)))continue;const a=id[y*GW+x],b=a+1,e=a+GW,f=e+1;ix.push(a,e,b,b,e,f)}
  for(let l=5;l>0;l--){const k=p.length/3,z=-l*7,m=.1;p.push(X(0),Y(GH-1),z,X(GW-1),Y(GH-1),z,X(GW-1),Y(0),z,X(0),Y(0),z);u.push(0,0,1,0,1,1,0,1);for(let q=0;q<4;q++)c.push(m,m*.85,m*1.05);ix.push(k,k+1,k+2,k,k+2,k+3)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();return g}
/* the shape of three3d.js' monster (g, fig, mats, anim) so that hops, taps and name tags go on as they are; what it moves in fig is not drawn, the pose is mine (pose) */
function standUp(m){const g=new T.Group(),body=new T.Group(),k=1/MS;g.add(body);body.scale.setScalar(k);const o={g,fig:new T.Group(),anim:{},mats:[],phase:rnd()*6,m,body,h:FIGH,base:k,look:LOOKS[m]||0,hit:null,go:null,off:new T.Vector3(),tilt:0};
  const done=()=>{const P=pics[m];if(!P||!o.g)return;const s=Math.min(FIGH/(P.foot-P.top),FIGW/(P.x1-P.x0));o.h=(P.foot-P.top)*s;o.mesh=new T.Mesh(P.g,comic({map:P.t,vertexColors:true,alphaTest:.5,side:T.DoubleSide},0));o.mesh.castShadow=true;o.sc=s;o.mesh.position.x=-(P.x0+P.x1-P.w)/2*s;const n=new T.Group();n.add(o.mesh);o.flip=n;body.add(n);V3.busy=true};
  if(pics[m])done();else{const i=drawing(m);const ok=apart(()=>{if(!pics[m]){const c=cutOut(m,i);pics[m]=Object.assign(c,{t:tex(c.c),g:relief(c)});c.c=null}done()});i.onload=()=>{try{ok()}catch(e){giveBack(e)}}}
  return o}

// ---------- the flat things that fly: one drawing call for hearts, batteries, stars, claw marks, clouds ----------
const FX={cloud:0,burst:1,claw:2,heart:3,bolt:4,star:5,crash:6,spark:7,half:8},FN=170;let fxm,fxa,fxt,parts=[],bits=[],bitM;
function fxSheet(){const S=256,c=canvas(S*4,S*4,(x)=>{const at=(i,fn)=>{x.save();x.translate(i%4*S+S/2,(i/4|0)*S+S/2);x.lineJoin='round';x.lineCap='round';x.strokeStyle=INK;fn();x.restore()};
    const star=(n,r0,r1,j)=>{x.beginPath();for(let k=0;k<n*2;k++){const a=k*PI/n-PI/2,r=(k%2?r0:r1)*(j&&!(k%4)?.82:1);x.lineTo(Math.cos(a)*r,Math.sin(a)*r)}x.closePath()};
    at(0,()=>{const C=[[-50,20,46],[50,22,44],[0,-26,56],[-28,42,40],[30,44,40]];x.fillStyle=INK;C.forEach(([a,b,r])=>{x.beginPath();x.arc(a,b,r+10,0,7);x.fill()});x.fillStyle='#d9cbe6';C.forEach(([a,b,r])=>{x.beginPath();x.arc(a,b,r,0,7);x.fill()});x.fillStyle='#fffaf0';C.forEach(([a,b,r])=>{x.beginPath();x.arc(a-6,b-9,r*.84,0,7);x.fill()})});
    at(1,()=>{star(11,66,122,1);x.fillStyle='#ffd23f';x.lineWidth=12;x.stroke();x.fill();star(11,44,84,1);x.fillStyle='#fff8d8';x.fill()});
    at(2,()=>{for(const k of [-1,0,1]){const P=()=>{x.beginPath();x.moveTo(k*58+36,-108+Math.abs(k)*16);x.quadraticCurveTo(k*58-34,0,k*58-30,112-Math.abs(k)*18);x.quadraticCurveTo(k*58+22,4,k*58+36,-108+Math.abs(k)*16)};P();x.lineWidth=26;x.stroke();x.fillStyle='#ff3048';x.lineWidth=10;x.strokeStyle='#fff';x.stroke();x.strokeStyle=INK;x.fill()}});
    at(5,()=>{star(5,50,112);x.lineWidth=14;x.stroke();x.fillStyle='#ffd23f';x.fill()});
    const heart=()=>{x.beginPath();x.moveTo(0,96);x.bezierCurveTo(-130,0,-90,-110,0,-50);x.bezierCurveTo(90,-110,130,0,0,96)};at(3,()=>{heart();x.lineWidth=14;x.stroke();x.fillStyle='#ff3b5c';x.fill()});
    at(4,()=>{x.beginPath();[[24,-112],[-64,16],[-8,16],[-28,112],[66,-26],[8,-26]].forEach(p=>x.lineTo(...p));x.closePath();x.lineWidth=16;x.stroke();x.fillStyle='#ffd23f';x.fill()});
    at(6,()=>{star(12,86,124,1);x.fillStyle='#e63946';x.lineWidth=10;x.stroke();x.fill();x.rotate(-.14);x.font='94px Bangers,Impact,sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=18;x.strokeText('KRAK!',0,6);x.fillStyle='#fff36b';x.fillText('KRAK!',0,6)});
    at(7,()=>{star(4,22,110);x.lineWidth=12;x.stroke();x.fillStyle='#fff';x.fill()});
    at(8,()=>{x.save();x.beginPath();[[-130,-130],[-6,-130],[16,-50],[-16,-10],[14,30],[-8,130],[-130,130]].forEach(p=>x.lineTo(...p));x.clip();heart();x.lineWidth=14;x.stroke();x.fillStyle='#ff3b5c';x.fill();x.restore();x.beginPath();[[10,-46],[-16,-10],[14,30],[-4,92]].forEach(p=>x.lineTo(...p));x.lineWidth=9;x.stroke()})});
  fxt=tex(c);[['heart',3],['energy',4],['star',5]].forEach(([f,i])=>{const im=new Image();im.onload=()=>{const x=c.getContext('2d'),k=Math.min(236/im.naturalWidth,236/im.naturalHeight),w=im.naturalWidth*k,h=im.naturalHeight*k;x.clearRect(i%4*S,(i/4|0)*S,S,S);x.drawImage(im,i%4*S+(S-w)/2,(i/4|0)*S+(S-h)/2,w,h);fxt.needsUpdate=true};im.src='media/icon-'+f+'.webp'})}
function buildFx(){fxSheet();const g=new T.InstancedBufferGeometry(),q=new T.PlaneGeometry(1,1);g.index=q.index;g.setAttribute('position',q.attributes.position);g.setAttribute('uv',q.attributes.uv);fxa=[4,4].map(n=>{const a=new T.InstancedBufferAttribute(new Float32Array(FN*n),n);a.setUsage(T.DynamicDrawUsage);return a});g.setAttribute('aP',fxa[0]);g.setAttribute('aQ',fxa[1]);g.instanceCount=0;
  fxm=new T.Mesh(g,new T.ShaderMaterial({uniforms:{t:{value:fxt}},transparent:true,depthWrite:false,vertexShader:`attribute vec4 aP,aQ;varying vec2 vU;varying float vA;void main(){vec4 m=modelViewMatrix*vec4(aP.xyz,1.);m.xyz*=1.-aQ.w/length(m.xyz);float s=sin(aQ.x),c=cos(aQ.x);m.xy+=mat2(c,s,-s,c)*position.xy*aP.w;vU=vec2((mod(aQ.y,4.)+uv.x)/4.,1.-(floor(aQ.y/4.)+1.-uv.y)/4.);vA=aQ.z;gl_Position=projectionMatrix*m;}`,
    fragmentShader:`uniform sampler2D t;varying vec2 vU;varying float vA;void main(){vec4 c=texture2D(t,vU);gl_FragColor=vec4(c.rgb,c.a*vA);if(gl_FragColor.a<.02)discard;\n#include <colorspace_fragment>\n}`}));fxm.frustumCulled=false;fxm.renderOrder=20;scene.add(fxm);
  const k=new Kit().box(0,-.5,0,1,1,1,{ink:.13}).geo();bitM=crowdOf(k,60);bitM.list[0].castShadow=false;for(let i=0;i<60;i++)bitM.set(i,mat(0,-9,0,0,0,0,.01));bitM.add(scene)}
const fly=o=>{if(parts.length<FN)parts.push(Object.assign({t:-(o.wait||0),life:1,s0:1,s1:1,r:0,vr:0,pull:1,a:1},o))};
const puff=(x,y,z,s)=>fly({k:FX.cloud,solid:1,p:[x,y,z],v:[rnd()-.5,1.1+rnd()*.8,.3],life:.7+rnd()*.35,s0:s*.4,s1:s,r:rnd()*6,vr:rnd()-.5,pull:.6});
const shout=(x,y,z)=>fly({k:FX.crash,p:[x,y,z],v:[0,.5,0],life:.95,s0:1.2,s1:2.5,pop:1,pull:3});
function rubble(x,y,z,n){for(let i=0;i<n;i++){const a=rnd()*2*PI,s=1.4+rnd()*2.2;if(bits.length>=60)bits.shift();bits.push({p:[x,y*(.4+rnd()*.7),z],v:[Math.cos(a)*s,3+rnd()*3.4,Math.sin(a)*s+.8],s:.13+rnd()*.24,r:rnd()*6,w:rnd()*9-4,t:0,c:['#ff8f6b','#ffcf5c','#e4d9ea','#b3a3c4'][i%4]})}bits.forEach((b,i)=>bitM.tint(i,b.c))}
function flying(dt){const P=fxa[0].array,Q=fxa[1].array;let n=0;for(let i=parts.length-1;i>=0;i--){const q=parts[i];q.t+=dt;if(q.t>=q.life){parts.splice(i,1);if(q.end)q.end()}}
  parts.forEach(q=>{if(q.t<0)return;const u=q.t/q.life;let x,y,z,a=q.a;if(q.to){const e=u*u*(3-2*u),d=q.to();x=lerp(q.p[0],d[0],e);y=lerp(q.p[1],d[1],e)+Math.sin(u*PI)*q.arc;z=lerp(q.p[2],d[2],e)}else{x=q.p[0]+q.v[0]*q.t;y=q.p[1]+q.v[1]*q.t-(q.g||0)*q.t*q.t/2;z=q.p[2]+q.v[2]*q.t;if(!q.solid)a*=Math.min(1,(1-u)*3)}
    const g=q.pop?1-Math.pow(1-Math.min(1,u*5),3):u,s=lerp(q.s0,q.s1,g)*(q.to?1-.45*Math.max(0,u-.8)/.2:q.solid&&u>.5?ease((1-u)*2):1);P.set([x,y,z,s],n*4);Q.set([q.r+q.vr*q.t,q.k,a,q.pull],n*4);n++});
  fxm.geometry.instanceCount=n;fxa.forEach(a=>a.needsUpdate=true);
  bits.forEach((b,i)=>{b.t+=dt;b.v[1]-=11*dt;for(let k=0;k<3;k++)b.p[k]+=b.v[k]*dt;b.r+=b.w*dt;if(b.p[1]<b.s*.5){b.p[1]=b.s*.5;b.v[1]*=-.35;b.v[0]*=.6;b.v[2]*=.6;b.w*=.5}bitM.set(i,b.t>2.4?mat(0,-9,0,0,0,0,.01):mat(b.p[0],b.p[1],b.p[2],b.r,b.r*.7,0,b.s*Math.min(1,(2.4-b.t)*2)))});if(bits.length&&bits.every(b=>b.t>2.4))bits=[];
  return parts.length||bits.length}

// ---------- on the ground: whose turn (gold), whom these claws would hit (red), the wave of a stomp ----------
let marks,crown,beam,waves=[];
function buildSigns(){const S=256,t=tex(canvas(S*2,S*2,(x)=>{const at=(i,fn)=>{x.save();x.translate(i%2*S+S/2,(i>>1)*S+S/2);x.lineJoin='round';fn();x.restore()},ring=(r,w,c)=>{x.lineWidth=w;x.strokeStyle=c;x.beginPath();x.arc(0,0,r,0,7);x.stroke()};
    at(0,()=>{ring(98,26,INK);ring(98,14,'#fff')});
    at(1,()=>{x.fillStyle='rgba(255,210,63,.42)';x.beginPath();x.arc(0,0,92,0,7);x.fill();ring(98,40,INK);ring(98,27,'#ffd23f');ring(104,6,'#fff8c8')});
    at(2,()=>{x.fillStyle='rgba(230,30,60,.4)';x.beginPath();x.arc(0,0,92,0,7);x.fill();ring(96,40,INK);x.setLineDash([42,18]);ring(96,27,'#ff3048');x.setLineDash([])});
    at(3,()=>{ring(104,28,INK);ring(104,16,'#fffbe0')})}));
  const g=new T.PlaneGeometry(1,1);g.rotateX(-PI/2);const uv=new T.InstancedBufferAttribute(new Float32Array(20),1);g.setAttribute('aK',uv);const m=new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false});
  m.onBeforeCompile=s=>{s.vertexShader='attribute float aK;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvMapUv=vec2((mod(aK,2.)+uv.x)/2.,1.-(floor(aK/2.)+1.-uv.y)/2.);')};
  marks=new T.InstancedMesh(g,m,20);marks.setColorAt(0,_c.set('#fff'));marks.frustumCulled=false;marks.renderOrder=3;scene.add(marks);
  const k=new Kit().drum(0,0,0,.8,.86,.36,'#ffc21f',14);for(let i=0;i<7;i++){const a=i/7*2*PI;k.drum(Math.cos(a)*.7,.3,Math.sin(a)*.7,.24,.03,.72,'#ffd84a',5).drum(Math.cos(a)*.7,.94,Math.sin(a)*.7,.11,.11,.17,i%2?'#ff4f8b':'#36c6d9',6)}const c=k.geo();crown=new T.Group();const cm=new T.Mesh(c.g,comic({vertexColors:true,emissive:0x5a3a00},0));cm.castShadow=true;crown.add(cm,new T.Mesh(c.h,mInk));scene.add(crown);
  const bt=tex(canvas(8,128,(x,w,h)=>{const q=x.createLinearGradient(0,0,0,h);q.addColorStop(0,'rgba(255,236,150,0)');q.addColorStop(1,'rgba(255,226,110,.75)');x.fillStyle=q;x.fillRect(0,0,w,h)}));beam=new T.Mesh(new T.CylinderGeometry(3.3,2.5,6.4,32,1,true),new T.MeshBasicMaterial({map:bt,transparent:true,depthWrite:false,side:T.BackSide}));beam.position.y=PLINTH+3.2;beam.renderOrder=2;scene.add(beam)}
let aimed=[],aimT=0;
function aims(){aimT=time;aimed=[];if(!G||G.winner||G.phase!=='roll'||UI.intro||UI.choice||!G.dice.length)return;try{const s=scoreDice(cur(),G.dice);if(s.dmg&&s.targets)aimed=s.targets.map(q=>q.i)}catch(e){}}
function signs(dt){if(time-aimT>.25||time<aimT)aims();let n=0;const put=(x,y,z,s,k,c)=>{if(n>=20)return;marks.setMatrixAt(n,mat(x,y,z,0,0,0,s,1,s));marks.setColorAt(n,_c.set(c));marks.geometry.attributes.aK.array[n++]=k},beat=calm.matches?0:Math.sin(time*4.5);
  if(G)V3.mons.forEach((o,k)=>{const p=G.pl[k];if(!p||!p.alive||o.hop!==undefined)return;const q=o.g.position,act=k===G.active&&!G.winner,aim=aimed.includes(k),y=q.y+.05;put(q.x,y,q.z,aim?4.5+beat*.16:act?4.6+beat*.14:3.7,aim?2:act?1:0,aim||act?'#fff':MONS[p.m].c)});
  for(let i=waves.length-1;i>=0;i--){const w=waves[i];w.t+=dt/.55;if(w.t>=1){waves.splice(i,1);continue}put(w.x,.09,w.z,2+(1-Math.pow(1-w.t,2))*w.r*2,3,'#fff')}
  marks.count=n;marks.instanceMatrix.needsUpdate=marks.instanceColor.needsUpdate=marks.geometry.attributes.aK.needsUpdate=true;
  const h=G&&G.city>=0?V3.mons[G.city]:null,landed=h&&h.hop===undefined;crown.visible=!!G;if(h){const top=h.g.position.y+(h.h*h.size0+.1)*(landed?1:.96);crown.position.set(h.g.position.x+h.off.x,top+h.off.y+(landed&&!calm.matches?beat*.05:0),h.g.position.z+h.off.z-.75);crown.scale.setScalar(phOn()?.86:.72);crown.rotation.set(.22,Math.sin(time*.8)*.35,0)}else{crown.position.set(0,1.5+beat*.14,0);crown.scale.setScalar(1.7);crown.rotation.set(.2,calm.matches?0:time*.7,0)}
  beam.visible=!!G;beam.material.opacity=h?.62+beat*.05:.95}

// ---------- what happens: every number the table announces is also a deed ----------
let queue=[],oldLabel,lastDice=null;
const inc=(k,h)=>()=>{const o=V3.mons[k];return o?[o.g.position.x+o.off.x,o.g.position.y+h,o.g.position.z+.4]:[0,2,0]};
const rate=()=>window.BF&&BF.fast?2:1;
/* where a gift comes from: on a PC the tray with my dice; on the phone the die itself flies already (board.js), so here it rises out of the city */
function source(k,i){const o=V3.mons[k].g.position,e=document.getElementById('dicewrap');if(!phOn()&&e){const r=e.getBoundingClientRect(),b=V3.r.domElement.getBoundingClientRect();if(r.width>40)lastDice=[(r.left+r.width*(.2+.6*rnd())-b.left)/b.width*2-1,1-(r.top+20-b.top)/b.height*2];if(lastDice){const v=_v.set(lastDice[0],lastDice[1],.5).unproject(V3.cam).sub(V3.cam.position).normalize(),d=V3.cam.position.distanceTo(o)*.72;return [V3.cam.position.x+v.x*d,V3.cam.position.y+v.y*d,V3.cam.position.z+v.z*d]}}
  const a=i*2.4+rnd(),r=3+rnd()*1.4;return [o.x+Math.cos(a)*r,.4,o.z+Math.sin(a)*r]}
function deed(k,text,c){const o=V3.mons[k];if(!o)return;const n=clamp(parseInt(String(text).replace(/\D/g,''))||1,1,8);
  if(c==='hurt'){queue.push({k,n,text,c});return true}
  const K=c==='heal'?FX.heart:c==='energy'?FX.bolt:c==='star'?FX.star:-1;if(K<0||calm.matches)return;const fromCity=c==='star'&&G.city===k;
  for(let i=0;i<Math.max(2,Math.min(6,n));i++)fly({k:K,p:fromCity?[Math.sin(i*2)*3.6,.4,Math.cos(i*2)*3.6]:source(k,i),to:inc(k,2.2),arc:2.2+rnd(),life:.62/rate(),wait:i*.07/rate(),s0:phOn()?1.2:.9,s1:phOn()?1.6:1.2,r:rnd()*.5-.25,vr:0,pull:2,end:i?null:()=>{for(let q=0;q<4;q++){const a=q*1.6+.5;fly({k:FX.spark,p:inc(k,2.2)(),v:[Math.cos(a)*3,Math.sin(a)*3,0],life:.35,s0:.8,s1:.2,pull:2})}}})}
function strike(b,from){const o=V3.mons[b.k];if(!o)return;const p=o.g.position,f=from&&from!==o?from.g.position:null,dx=f?p.x-f.x:0,dz=f?p.z-f.z:0,l=Math.hypot(dx,dz)||1,x=p.x,y=p.y+2.1,z=p.z;A.hits++;
  o.hit={t:0,x:dx/l,z:dz/l,n:b.n};fly({k:FX.burst,p:[x,y,z],v:[0,0,0],life:.42,s0:2,s1:4.6+b.n*.25,r:rnd(),pop:1,pull:-.4});if(f)fly({k:FX.claw,p:[x,y,z+.3],v:[0,-.4,0],life:.44,s0:2.2,s1:3.7+b.n*.2,r:dx<0?.35:-.55,pop:1,pull:2.4});
  if(!calm.matches)for(let i=0;i<Math.min(5,b.n);i++)fly({k:FX.half,p:[x,y+.6,z],v:[(rnd()-.5)*5,4.5+rnd()*2,1],g:12,life:.95,s0:.85,s1:.7,r:rnd()*6,vr:4,pull:2.6});
  if(inCity(b.k)){if(!calm.matches){rubble(x+dx/l*2,.8,z+dz/l*2,6)}}else smash(x,z,clamp(b.n,1,3),dx/l,dz/l);oldLabel(new T.Vector3(x,p.y+4.4,z),b.text,b.c)}
/* the blow: one rival = a leap into him; several at once = up into the air and down on the city; no attacker (cards, curses) = the hit alone */
function blows(){if(!queue.length)return;const Q=queue;queue=[];const a=window.BF&&BF.cap?BF.cap.a:G.active,at=V3.mons[a],L=Q.filter(b=>b.k!==a),claws=at&&G.pl[a].alive&&!calm.matches&&L.length;
  if(!claws){Q.forEach(b=>strike(b,L.includes(b)?at:null));return}Q.filter(b=>b.k===a).forEach(b=>strike(b));const r=rate();
  if(L.length>1)at.go={t:0,dur:.95/r,hit:.42,x:0,z:0,y:2.6,fn:()=>{waves.push({t:0,x:at.g.position.x,z:at.g.position.z,r:11});city.wave={t:0,x:at.g.position.x,z:at.g.position.z};for(let i=0;i<8;i++)puff(at.g.position.x+Math.cos(i*.8)*2.4,.5,at.g.position.z+Math.sin(i*.8)*2.4,1.3);L.forEach(b=>strike(b,at))}};
  else{const p=V3.mons[L[0].k].g.position,q=at.g.position,dx=p.x-q.x,dz=p.z-q.z,l=Math.hypot(dx,dz)||1,s=Math.max(0,l-2.5)/l;if(at.go&&at.go.fn){at.go.fn();}at.go={t:0,dur:.85/r,hit:.4,x:dx*s,z:dz*s+.5,y:p.y-q.y>0?1.1+p.y-q.y:1.1,fn:()=>strike(L[0],at)}}}
function pose(o,k,dt){const p=G.pl[k];if(!p||!o.flip)return;let busy=0;const act=k===G.active&&!G.winner,q=o.g.position,still=calm.matches;let x=0,y=0,z=0,rz=0,sx=1,sy=1,tilt=0;o.off.set(0,0,0);
  if(o.go){const g=o.go;g.t+=dt/g.dur;const u=g.t;busy=1;if(u>=g.hit&&g.fn){const f=g.fn;g.fn=null;f()}if(u>=1)o.go=null;else{let f,h;if(u<.16){f=-.1*Math.sin(u/.16*PI/2);h=0;sy=1-.14*Math.sin(u/.16*PI/2);sx=2-sy}else if(u<g.hit){const v=(u-.16)/(g.hit-.16);f=lerp(-.1,1,v*v);h=Math.sin(v*PI*(g.x||g.z?.9:.62));tilt=.3*v}else if(u<.58){f=1;h=0;const v=(u-g.hit)/(.58-g.hit);sy=1-.2*Math.sin(v*PI);sx=2-sy;tilt=.3*(1-v)}else{const v=(u-.58)/.42;f=1-ease(v);h=Math.sin(v*PI)*.5}
      x=g.x*f;z=g.z*f;y=Math.max(0,h*g.y);rz=-Math.sign(g.x)*(u<.16?-.12:u<.58?.24:0)}}
  if(o.hit){const h=o.hit;h.t+=dt/.62;busy=1;if(h.t>=1)o.hit=null;else if(!still){const e=Math.sin(Math.min(1,h.t*1.6)*PI*.5)*(1-ease(h.t));x+=h.x*1.5*e;z+=h.z*1.2*e;rz+=-(h.x||.5)*.42*e;tilt-=.25*e}}
  const flash=o.hit?1-o.hit.t:0;o.mesh.material.emissive.setRGB(flash*.75,flash*.05,flash*.08);
  if(o.land>0&&!still){const s=Math.sin(o.land*PI)*.16;sy-=s;sx+=s}
  if(!still&&o.ko===undefined){const b=Math.sin(time*2.2+o.phase);sy*=1+b*.012+(act&&!o.go?Math.abs(Math.sin(time*3.2))*.035:0);rz+=Math.sin(time*1.4+o.phase)*.012}
  const want=G.city===k?1.12:1;o.size0=o.size0===undefined?want:o.size0+(want-o.size0)*Math.min(1,dt*6);
  let lean=-camTilt*.52+tilt;const grey=o.ko!==undefined;if(grey){const e=ease(clamp(o.ko,0,1));lean=lerp(lean,-1.38,e);y+=.25*e;if(!o.fell&&o.ko>.55){o.fell=1;if(!still){for(let i=0;i<7;i++)puff(q.x+rnd()*3-1.5,.4,q.z-1+rnd(),1.6);smash(q.x,q.z,2,0,-1)}}}else o.fell=0;
  o.mesh.material.color.set(grey?'#8f879c':'#fff');const side=o.go&&Math.abs(o.go.x)>1?Math.sign(o.go.x):q.x<-1?1:q.x>1?-1:o.look||1;o.flip.scale.x=o.look?side*o.look:1;const s=o.size0;
  o.off.set(x,y,z);o.body.position.set(x/MS,y/MS,z/MS);o.body.rotation.set(lean,0,rz,'YXZ');o.body.scale.set(s*sx/MS,s*sy/MS,s/MS);o.mesh.scale.setScalar(o.sc);o.g.rotation.y=clamp(-q.x*.022,-.2,.2);o.g.scale.setScalar(MS);return busy}

// ---------- the camera: one frame for the whole game, set once from what the dice tray leaves free ----------
let camTilt=.62;const camAt=new T.Vector3(),camTo=new T.Vector3();
function frame3(){const c=V3.r.domElement,el=c.parentElement;W=Math.max(1,el.clientWidth);H=Math.max(1,el.clientHeight);const ph=phOn(),land=W>H*1.15&&ph,n=G&&G.pl?G.pl.length:4;
  const b=clamp(occ||H*(ph?land?.98:.31:.65),H*.3,H),l=ph?4:Math.min(250,W*.16),t=ph?6:Math.min(64,H*.07),rw=W-2*l,rh=b-t-(ph?36:4),cam=V3.cam;camTilt=(ph&&!land?37:33)*PI/180;
  cam.fov=24;cam.aspect=rw/rh;cam.clearViewOffset();const pts=[],S=seatsOf(n).concat(n>=5?[BAY]:[]);S.forEach(([x,z])=>[-2.45,2.45].forEach(d=>pts.push([x+d,0,z+.9],[x+d,FIGH*.94,z-1.1])));pts.push([0,PLINTH+FIGH*1.12+(ph?1:1.5),-1],[-3,0,PLAZA],[3,0,PLAZA]);if(!ph)S.forEach(([x,z])=>pts.push([x,FIGH+1.3,z-1]));
  const dir=_v.set(0,Math.sin(camTilt),Math.cos(camTilt)).clone();let mid=[0,1.6,0],d=30;
  for(let k=0;k<12;k++){camTo.set(...mid);camAt.copy(camTo).addScaledVector(dir,d);cam.position.copy(camAt);cam.lookAt(camTo);cam.updateMatrixWorld();cam.updateProjectionMatrix();let x0=9,x1=-9,y0=9,y1=-9;pts.forEach(p=>{const v=new T.Vector3(...p).project(cam);x0=Math.min(x0,v.x);x1=Math.max(x1,v.x);y0=Math.min(y0,v.y);y1=Math.max(y1,v.y)});const hh=Math.tan(cam.fov*PI/360)*d;mid[0]+=(x0+x1)/2*hh*cam.aspect;const up=(y0+y1)/2*hh;mid[1]+=up*Math.cos(camTilt);mid[2]-=up*Math.sin(camTilt);d*=Math.max((x1-x0)/2/.985,(y1-y0)/2/.985)}
  if(n<5)camAt.x=camTo.x=0;cam.setViewOffset(rw,rh,-l,-t,W,H);cam.near=1;cam.far=170;cam.updateProjectionMatrix();scene.fog.near=d+7;scene.fog.far=d+46;const sun=V3.sun3;sun.position.set(-9,17,9);sun.target.position.set(0,0,0);V3.busy=true}
function watchTray(){if(!G||G.phase!=='roll'||!G.dice.length||UI.choice||UI.intro)return;const c=V3.r.domElement.getBoundingClientRect(),y=phOcc()-c.top;if(y>H*.28&&Math.abs(y-(occ||0))>12){occ=y;frame3()}}

/* the name sign sits right on the head of its own monster (over the crown for the one Downtown), so nobody reads it as the neighbour's */
function names(){const L=document.getElementById('tags').children;for(let k=0;k<L.length;k++){const o=V3.mons[k],e=L[k];if(!o||o.size0===undefined||phOn())continue;const q=o.g.position,v=_v.set(q.x,q.y+(o.ko!==undefined?1.6:o.h*o.size0+(G.city===k?1.05:.25)),q.z-1).project(V3.cam),w=e.offsetWidth/2+4;
  e.style.transform=`translate(-50%,-100%) translate(${clamp((v.x+1)/2*W,w,W-w).toFixed(1)}px,${clamp((1-v.y)/2*H,e.offsetHeight+4,H-4).toFixed(1)}px)`}}

// ---------- taking the stage, and handing it back ----------
const keep={};let oldScene,look=0;
function giveBack(e){if(!A.on)return;A.on=false;console.warn('comic city off, back to the old arena:',e);Object.keys(keep).forEach(k=>put(k,keep[k]));V3.scene=oldScene;const r=V3.r;r.toneMapping=T.ACESFilmicToneMapping;V3.gid=null;V3.mons=[];free();try{setQuality(V3.q);window.LOOK3D.late();render()}catch(x){console.error(x)}}
const put=(k,f)=>{switch(k){case 'buildMonster':buildMonster=f;break;case 'targetOf':targetOf=f;break;case 'fitCamera':fitCamera=f;break;case 'setQuality':setQuality=f;break;case 'renderFrame':renderFrame=f;break;case 'animWorld':animWorld=f;break;case 'popLabel':popLabel=f;break;case 'spawn':spawn=f;break;case 'loop3D':loop3D=f;break;case 'sync3D':sync3D=f}};
function free(){if(scene)scene.traverse(o=>{if(o.geometry)o.geometry.dispose();[].concat(o.material||[]).forEach(m=>{if(m.map)m.map.dispose();m.dispose()});if(o.isInstancedMesh)o.dispose()});if(fxt)fxt.dispose()}
const safe=fn=>function(){try{return fn.apply(this,arguments)}catch(e){giveBack(e)}};
const drop=root=>root.traverse(o=>{if(o.geometry)o.geometry.dispose();[].concat(o.material||[]).forEach(m=>{for(const k in m)if(m[k]&&m[k].isTexture)m[k].dispose();m.dispose()})});
function takeOver(){const r=V3.r;oldScene=V3.scene;Object.assign(keep,{buildMonster,targetOf,fitCamera,setQuality,renderFrame,animWorld,popLabel,spawn,loop3D,sync3D});oldLabel=popLabel;
  scene=new T.Scene();scene.background=new T.Color('#c9a5e8');scene.fog=new T.Fog('#c9a5e8',40,90);figs=new T.Group();scene.add(figs);const add=figs.add;figs.add=function(o){if(o&&o.geometry&&o.geometry.type==='PlaneGeometry')return this;return add.apply(this,arguments)};figs.fog=scene.fog;   // the painted table skins of the old plaza (paint.js) have no place in this city
  scene.add(new T.HemisphereLight(0xfff4ff,0xb79ad6,1.55));const sun=V3.sun3=new T.DirectionalLight(0xfff0cf,2.15);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-17,right:17,top:13,bottom:-13,near:2,far:46});sun.shadow.bias=-.0006;sun.shadow.normalBias=.04;scene.add(sun,sun.target);
  mCity=comic({map:sheet(),vertexColors:true});mFar=new T.MeshLambertMaterial({map:mCity.map,vertexColors:true});mInk=new T.MeshBasicMaterial({color:INK,side:T.BackSide});buildGround();buildFx();buildSigns();
  r.toneMapping=T.NoToneMapping;V3.scene=figs;if(V3.P)disposePost();V3.post=false;V3.parts.forEach(q=>q.s.removeFromParent());V3.parts=[];V3.mons=[];V3.gid=null;drop(oldScene);
  put('buildMonster',m=>standUp(m));
  put('targetOf',(p,k)=>{if(G.city===p.i)return new T.Vector3(0,PLINTH,0);if(G.bay===p.i)return new T.Vector3(BAY[0],.5,BAY[1]);const s=seatAt(k,G.pl.length);return new T.Vector3(s[0],.04,s[1])});
  put('fitCamera',safe(()=>frame3()));
  put('setQuality',q=>{if(!['high','medium','low'].includes(q))q='high';V3.q=q;const d=devicePixelRatio||1,f=phOn()?Math.min(d,1.5):1,w=q==='high'?Math.min(2,d):q==='medium'?Math.min(1.5,d):f;r.setPixelRatio(Math.max(f,window.PerfHUD?PerfHUD.pixelRatio(w):w));dotSize.value=3.6*r.getPixelRatio();r.shadowMap.enabled=q!=='low';const ms=phOn()?1024:2048;sun.shadow.mapSize.set(ms,ms);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}scene.traverse(o=>{if(o.material)o.material.needsUpdate=true});resize3D()});
  put('spawn',(kind,at,n)=>{if(!G)return;if(n===7&&kind==='puff'){if(calm.matches)return;/* a monster lands */for(let i=0;i<7;i++)puff(at.x+Math.cos(i*.9)*2,at.y,at.z+Math.sin(i*.9)*1.6+.4,1.4);waves.push({t:0,x:at.x,z:at.z,r:4.5});city.wave={t:0,x:at.x,z:at.z}}else if(n===1&&!calm.matches)fly({k:FX.star,p:[at.x+rnd()*5-2.5,at.y+3+rnd()*3,at.z+1],v:[rnd()-.5,2,0],g:5,life:1.8,wait:rnd()*1.4,s0:.5,s1:.95,r:rnd()*6,vr:2,pull:2})});
  put('popLabel',safe((v,text,c)=>{let k=-1,b=9;V3.mons.forEach((o,i)=>{const p=o.g.position,d=Math.hypot(p.x-v.x,p.z-v.z);if(d<b){b=d;k=i}});if(k>=0&&b<.6&&G&&deed(k,text,c))return;oldLabel(v,text,c)}));
  put('animWorld',safe((dt)=>{time+=dt;V3.shake=0;const n=G&&G.pl?G.pl.length:4;if(n!==seatsN){buildTown(n);frame3();if(G)V3.mons.forEach((o,k)=>{o.g.position.copy(targetOf(G.pl[k],k))})}
    let busy=0;if(G&&V3.mons.length===G.pl.length){if(G.gid!==A.gid){A.gid=G.gid;let back=0;city.near.forEach((b,i)=>{if(b.st){b.st=0;b.t=0;place(b,i);back=1}});parts=[];bits=[];queue=[]}blows();V3.mons.forEach((o,k)=>{busy|=pose(o,k,dt)})}
    city.near.forEach((b,i)=>{if(b.st!==1&&b.st!==3)return;b.t=Math.min(1,b.t+dt/(b.st===1?.62:1.1));if(b.t>=0)place(b,i);if(b.t>=1){b.st=b.st===1?2:0;b.t=0;place(b,i)}busy=1});
    if(city.wave){const w=city.wave;w.t+=dt/.8;busy=1;city.cars.forEach((c,i)=>{const d=Math.hypot(c.x-w.x,c.z-w.z)/16,u=clamp((w.t-d*.5)*2.4,0,1);city.cr.set(i,mat(c.x,Math.sin(u*PI)*.55*(1-d),c.z,0,c.ry,Math.sin(u*PI*2)*.25,1))});if(w.t>=1)city.wave=null}
    if(flying(dt))busy=1;if(waves.length)busy=1;signs(dt);if(++look%25===0)watchTray();A.busy=busy}));
  put('renderFrame',safe(cam=>{if(!V3.on||document.hidden)return;if(A.busy)V3.busy=true;cam.position.copy(camAt);cam.lookAt(camTo);cam.updateMatrixWorld();r.info.autoReset=false;r.info.reset();r.setRenderTarget(null);r.render(scene,cam);A.calls=r.info.render.calls;A.tris=r.info.render.triangles}));
  put('loop3D',apart(function(){keep.loop3D();if(A.on&&V3.on&&G)names()}));put('sync3D',apart(keep.sync3D));
  A.on=true;buildTown(G&&G.pl?G.pl.length:4);setQuality(V3.q);render();
  addEventListener('pagehide',free)}   // three.js sends everything to the card again if the page comes back
A.smash=smash;A.sim={occ:()=>occ};
(document.fonts&&document.fonts.load?document.fonts.load('40px Bangers').catch(()=>{}):Promise.resolve()).then(()=>{if(!V3.on)return;try{apart(takeOver)()}catch(e){A.on=true;giveBack(e)}});
})();
