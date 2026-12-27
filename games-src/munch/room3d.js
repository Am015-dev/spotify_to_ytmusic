/* The room of Doorkick Dungeon in 3D (?look=3d; loaded by look3d.js as models/room3d.js = three + cast3d.js + this file, joined by build.py).
   Drawing only: it reads G (or the event on show, PB.cur) after every render and never touches a rule. Sums, cards, dice, questions and buttons stay the page's own,
   flat and on top. One calm camera that looks down the corridor at the door: it only fits the room into the free part of the table.
   Every scene is short, blocks nothing and ends at once on a tap. Reduced motion: the pictures simply change. Units: the door is 2 wide; x across, z towards us. */
(function(){'use strict';
if(window.GXL3&&!GXL3.may())return;
const T=THREE,C3=CAST3D,css=document.createElement('style'),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=(s=>()=>(s=s*16807%2147483647)/2147483647)(77);
const calm=()=>!BF.motion(),phone=()=>document.documentElement.classList.contains('ph'),$1=s=>document.querySelector(s);
css.textContent=`.l3 .felt{isolation:isolate}#room3{position:absolute;inset:0;width:100%;height:100%;z-index:-1;border-radius:inherit;pointer-events:none}
.l3 .bfdoor .bfdi{visibility:hidden}.l3 .bfdoor,.l3 .bfdoor.small{filter:none!important;box-shadow:none!important;background:none!important}.l3 .bf-kicking,.l3 .bf-kicking *,.l3 .bf-shake{animation:none!important}.l3 .bf-kicking .bfkick{opacity:0}
.l3 .bfdoor .bfkick{align-self:end;margin-bottom:9%;-webkit-text-stroke:0}
.l3 .bfbig,.l3.bf-rev .arena>.sline,.l3 .p2st.l3off{visibility:hidden}.l3 .p2st.l3off *{pointer-events:none}
html.l3:not(.l3pic).rd .arena .row.mons .card.stg{position:relative;display:block!important;min-height:0!important;height:auto!important;padding:3px!important}
html.l3:not(.l3pic).rd .arena .row.mons .card.stg .aw{position:absolute!important;inset:3px 3px auto 3px!important;height:34px!important;min-height:0!important;background:none!important;border:0!important;box-shadow:none!important;overflow:visible!important;z-index:2}
html.l3:not(.l3pic).rd .arena .row.mons .card.stg .aw:before,html.l3:not(.l3pic).rd .arena .row.mons .card.stg .aw:after,html.l3:not(.l3pic).rd .arena .row.mons .card.stg .aw>img,html.l3:not(.l3pic).rd .arena .row.mons .card.stg .kind{display:none!important}
html.l3:not(.l3pic).rd .arena .row.mons .card.stg .cn{min-height:34px!important;display:grid!important;place-items:center;padding:3px 46px!important}
html.l3:not(.l3pic).rd .arena .row.mons .card.stg .cx{margin:3px 0 0!important}
html.l3:not(.l3pic).rd .arena .row.mons .card.stg .aw .tag{left:2px!important;top:0!important;font-size:19px!important}html.l3:not(.l3pic).rd .arena .row.mons .card.stg .aw .gold{right:2px!important;top:4px!important;bottom:auto!important;left:auto!important}
html.l3:not(.l3pic).rd.ph .felt:has(>.arena>.vs)>.arena{justify-content:flex-end!important}
html.l3:not(.l3pic).rd.ph .arena:has(>.vs)>.row.mons[style*="--n:1"] .card.stg{--w:min(100%,372px)!important;width:min(100%,372px)!important}html.l3:not(.l3pic).rd.ph .felt:has(>.arena>.vs)>.arena{grid-column:1/-1!important;padding:0 6px!important}html.l3:not(.l3pic).rd.ph .felt:has(>.arena>.vs)>.pile{display:none!important}
html.l3.rd.ph .arena>.sline{display:flex!important;flex-direction:row!important;flex-wrap:nowrap!important;justify-content:center!important;align-items:center!important;gap:6px!important}html.l3.rd.ph .arena>.sline .sd{margin:0!important;font-size:13px!important;line-height:1.05!important;flex:none!important;width:86px;padding:5px 3px!important;white-space:normal!important;text-align:center}html.l3.rd.ph .arena>.sline .sl1{min-width:0;padding:0 7px!important}html.l3.rd.ph .arena>.sline .sl1 i{font-size:12px!important;letter-spacing:0!important}
html.l3.rd.ph .arena:has(>.vs):has(>.rollbox)>.row{display:none!important}html.l3.rd.ph .arena:has(>.vs)>.rollbox{position:static!important;translate:none!important;display:flex!important;flex-direction:row!important;width:100%!important;max-width:372px!important;min-height:92px;padding:8px 14px!important;gap:22px!important;align-self:center}
html.l3.rd:not(.ph) .arena:has(>.vs)>.rollbox{position:static!important;translate:none!important;grid-area:btn!important;justify-self:start!important;align-self:center!important}html.l3.rd .arena .p2st:has(.rollbox){margin-top:auto!important}
html.l3.rd .arena>.outcome~.row{display:none!important}html.l3.rd .arena:has(>.outcome){align-items:center!important;justify-content:flex-start!important;flex-direction:column!important}html.l3.rd .arena>.outcome{flex:0 0 auto!important}html.l3.l3-run .arena .score.hero{visibility:hidden}html.l3.l3-wait .arena>:is(.outcome,.rollbox){visibility:hidden}
html.l3.rd:not(.ph) .arena:has(>.vs){grid-template-columns:minmax(0,1.9fr) auto minmax(0,.55fr)!important}html.l3.rd:not(.ph) .arena .row.mons .card.stg{--w:360px!important;width:360px!important}html.l3.rd:not(.ph) .arena .row.mons:not([style*="--n:1"]) .card.stg{--w:300px!important;width:300px!important}
html.l3.rd:not(.ph) .arena:has(>.vs) .score.hero{position:absolute!important;left:var(--hx,20%);top:var(--hy,30%);translate:-50% calc(-100% + var(--hh,0px));padding-bottom:var(--hh,0px)!important;min-width:var(--hw,0px);height:auto!important;z-index:3}html.l3.rd:not(.ph) .arena .score.hero .hsav{display:none!important}
html.l3side.l3side.rd.ph .arena>.row.mons{width:100%!important;max-width:none!important;justify-content:flex-end!important}html.l3side.l3side.rd.ph .arena:has(>.vs)>.row.mons[style*="--n:1"] .card.stg{--w:224px!important;width:224px!important;margin:0 0 0 auto!important}html.l3side.l3side.rd.ph .arena .row.mons .card.stg .aw .tag{transform:scale(.7);transform-origin:0 0}html.l3side.rd.ph .felt:has(>.arena>.vs) .arena>.sline{top:2px!important}html.l3side.l3side.rd.ph .arena .row.mons .card.stg .xr{display:none!important}
html.l3side.l3side.rd.ph .arena .row.mons .card.stg .cn{padding:2px 42px 2px 40px!important;min-height:36px!important;font-size:16px!important;line-height:1.05!important}html.l3side.l3side.rd.ph .arena .row.mons .card.stg .cx{padding:3px 5px!important}
html.l3.rd.ph .dung:not(.slim):not(.none){height:48px;grid-template-columns:62px minmax(0,1fr)}html.l3.rd.ph .dung:not(.slim):not(.none) .dpic{height:44px}html.l3.rd.ph .dung:not(.slim):not(.none) .dtx b{font-size:15px}html.l3.rd.ph .dung:not(.slim):not(.none) .dtx span{font-size:14px;-webkit-line-clamp:1}
.l3.ph .bfdoor .bfkick{align-self:center;margin:0}
html.l3.rd:not(.ph) .arena>.bfstage:has(>.row>.card:only-child){translate:21% 0}html.l3.rd:not(.ph) .felt:has(.bfstage>.row)>.arena{position:relative;z-index:4}html.l3.rd:not(.ph) .felt:has(.bfstage>.row) :is(.arena,.bfstage,.bfstage>.row){pointer-events:none}html.l3.rd:not(.ph) .bfstage>.row>.card{pointer-events:auto}html.l3.rd:not(.ph) .bfstage:has(>.row>.card:only-child)>.bfcap:first-child{grid-column:3;grid-row:1;justify-self:start;translate:0 -56px}html.l3.rd:not(.ph) .bfstage:has(>.row>.card:only-child)>.bfcap.sm{grid-row:1}
html.l3.rd.ph-p:not(.l3mine) .felt:has(>.arena>.bfstage>.row>.card:only-child)>.pile{display:none!important}html.l3.rd.ph-p:not(.l3mine) .felt:has(>.arena>.bfstage>.row>.card:only-child)>.arena{grid-column:1/-1!important;padding:0 6px!important}html.l3.rd.ph-p:not(.l3mine) .bfstage:has(>.row>.card:only-child){width:100%!important;display:grid!important;grid-template-columns:minmax(0,1fr) auto!important;align-items:center}html.l3.rd.ph-p:not(.l3mine) .bfstage>.row:has(>.card:only-child){grid-column:2;grid-row:1;width:216px!important}html.l3.rd.ph-p:not(.l3mine) .bfstage>.row:has(>.card:only-child)+.bfcap.sm{grid-column:1;grid-row:1;align-self:start;justify-self:start;max-width:132px}
html.l3.rd.ph-p.l3mine .bfstage>.row:has(>.card:only-child),html.l3.rd.ph-p:not(.l3mine) .bfstage>.row>.card:only-child .aw{display:none!important}html.l3.rd.ph-p.l3mine .bfstage:has(>.row>.card:only-child){align-content:end!important}
.bfrev.l3rev{pointer-events:auto;grid-template-columns:auto minmax(0,136px);grid-template-rows:1fr auto auto;justify-content:center;align-content:end;gap:10px;padding:0 8px 12px;background:linear-gradient(transparent calc(var(--fb) - 26px),rgba(10,5,3,.9) var(--fb))}html.rd.ph .bfrev.l3rev :is(.bfburst,.bfd3,.bfwho){display:none!important}
.bfrev.l3rev .bfrc{grid-area:1/1/4/2;align-self:end}.bfrev.l3rev :is(.bfban,.bfsub,.bfgo){grid-column:2;text-align:center}html.rd.ph .bfrev.l3rev .bfban{align-self:end;font-size:22px!important;line-height:1.1}
@media (min-width:1500px){html.l3.rd:not(.ph) .arena .row.mons:not([style*="--n:1"]){align-self:start!important}}html.l3.rd:not(.ph) .arena:has(>.vs)>:is(.row.mons,.rollbox){position:relative!important;z-index:4}html.l3.rd:not(.ph) .arena:has(>.vs)>.rollbox{inset:auto!important}
html.l3:not(.l3pic).rd:not(.ph) .arena .row.mons .card.stg.l3lv .cn{padding-right:98px!important}html.l3:not(.l3pic).rd:not(.ph) .arena .row.mons[style*="--n:1"] .card.stg.l3lv .cn{padding-right:118px!important}html.l3side.l3side.rd.ph .arena .row.mons .card.stg.l3lv .cn{padding-top:36px!important}
@media (max-width:1699px){html.l3.rd:not(.ph) .bfstage:has(>.row>.card:only-child)>.bfcap.sm{max-width:112px}}
.l3 .felt:before,.l3 .felt:after{display:none!important}`;document.head.appendChild(css);

/* ---------- pictures for the set: stone, planks, flagstones, drawn in the brown ink of the cards ---------- */
function drawn(w,h,f){const c=C3.canvas(w,h);f(c.getContext('2d'),w,h);const t=C3.tex(c);t.wrapS=t.wrapT=T.RepeatWrapping;return t}
const shade=(c,k)=>'#'+[1,3,5].map(i=>Math.round(clamp(parseInt(c.substr(i,2),16)*k,0,255)).toString(16).padStart(2,'0')).join('');
function stoneAt(x,a,b,w,h,col){const g=5,p=()=>(rnd()-.5)*5;x.beginPath();x.moveTo(a+g+p(),b+g+4);x.quadraticCurveTo(a+w/2,b+g+p()*.6,a+w-g+p(),b+g+4);x.quadraticCurveTo(a+w-g+p()*.6,b+h/2,a+w-g+p(),b+h-g);x.quadraticCurveTo(a+w/2,b+h-g+p()*.6,a+g+p(),b+h-g);x.quadraticCurveTo(a+g+p()*.6,b+h/2,a+g+p(),b+g+4);x.closePath();
  const q=x.createLinearGradient(a,b,a,b+h);q.addColorStop(0,shade(col,1.18));q.addColorStop(.35,col);q.addColorStop(1,shade(col,.72));x.fillStyle=q;x.fill();x.lineWidth=3.4;x.strokeStyle='#1c0f0a';x.stroke();
  x.save();x.clip();x.strokeStyle='rgba(255,222,170,.28)';x.lineWidth=3;x.beginPath();x.moveTo(a+g+7,b+h-15);x.lineTo(a+g+7,b+g+9);x.lineTo(a+w-16,b+g+9);x.stroke();x.strokeStyle='rgba(28,15,10,.4)';x.lineWidth=1.8;
  for(let i=0;i<3;i++){const u=a+14+rnd()*(w-28),v=b+14+rnd()*(h-26);x.beginPath();x.moveTo(u,v);x.lineTo(u+5+rnd()*9,v+(rnd()-.5)*7);x.lineTo(u+12+rnd()*12,v+(rnd()-.5)*9);x.stroke()}x.restore()}
const wallPic=()=>drawn(1024,1024,(x,W,H)=>{x.fillStyle='#1c120d';x.fillRect(0,0,W,H);const cols=['#544a44','#5c5049','#4b4441','#574c45','#453f3d'];for(let r=0;r<10;r++){const h=H/10,off=r%2?64:0;let a=-off;while(a<W){const w=96+Math.floor(rnd()*3)*20,e=a+w>W-60?W-a+off*0:w;stoneAt(x,a,r*h,e,h,cols[Math.floor(rnd()*5)]);a+=e}}});
const floorPic=()=>drawn(1024,1024,(x,W,H)=>{x.fillStyle='#1a100b';x.fillRect(0,0,W,H);const cols=['#6b6056','#73675a','#61574f','#786a5b'];for(let r=0;r<6;r++)for(let i=0,a=0;a<W-10;i++){const w=i==4||a+230>W-90?W-a:140+rnd()*90;stoneAt(x,a,r*H/6,w,H/6,cols[Math.floor(rnd()*4)]);a+=w}});
const woodPic=()=>drawn(512,512,(x,W,H)=>{for(let i=0;i<5;i++){const a=i*W/5,w=W/5,c=['#9a5e2c','#a9692f','#8e5426','#a3642f','#955a2a'][i],q=x.createLinearGradient(a,0,a+w,0);q.addColorStop(0,shade(c,1.2));q.addColorStop(.3,c);q.addColorStop(1,shade(c,.62));x.fillStyle=q;x.fillRect(a,0,w,H);x.strokeStyle='rgba(52,24,8,.62)';x.lineWidth=2.2;for(let k=0;k<6;k++){let u=a+10+rnd()*(w-20);x.beginPath();x.moveTo(u,rnd()*H*.4);for(let v=60;v<H;v+=60)x.lineTo(u+=(rnd()-.5)*9,v);x.stroke()}x.fillStyle='rgba(52,24,8,.7)';x.beginPath();x.ellipse(a+w*.5,rnd()*H,6,10,0,0,7);x.fill();x.fillStyle='#1c0f0a';x.fillRect(a-2.5,0,5,H)}});
const blockPic=()=>drawn(256,256,(x)=>{x.fillStyle='#1c120d';x.fillRect(0,0,256,256);x.save();x.translate(-2,-2);x.scale(1.016,1.016);stoneAt(x,0,0,256,256,'#c8b9a4');x.restore()});
const rugPic=()=>drawn(256,512,(x,W,H)=>{x.fillStyle='#8e2320';x.fillRect(0,0,W,H);x.fillStyle='#1c0f0a';x.fillRect(0,0,6,H);x.fillRect(W-6,0,6,H);x.fillStyle='#d9a23a';x.fillRect(6,0,16,H);x.fillRect(W-22,0,16,H);x.fillStyle='#1c0f0a';x.fillRect(22,0,4,H);x.fillRect(W-26,0,4,H);for(let i=0;i<2;i++){x.save();x.translate(W/2,H*(i+.5)/2);x.fillStyle='#a93630';x.strokeStyle='#5a1210';x.lineWidth=5;x.beginPath();x.moveTo(0,-104);x.lineTo(78,0);x.lineTo(0,104);x.lineTo(-78,0);x.closePath();x.fill();x.stroke();x.fillStyle='#d9a23a';x.beginPath();x.moveTo(0,-34);x.lineTo(26,0);x.lineTo(0,34);x.lineTo(-26,0);x.closePath();x.fill();x.restore()}x.strokeStyle='rgba(28,8,6,.22)';x.lineWidth=2;for(let y=4;y<H;y+=9){x.beginPath();x.moveTo(26,y);x.lineTo(W-26,y);x.stroke()}});
const firePic=()=>drawn(128,192,(x)=>{const drop=(k,c,st)=>{x.beginPath();x.moveTo(64,182-(1-k)*20);x.bezierCurveTo(64-62*k,178-(1-k)*20,64-44*k,110,64-8*k,186-176*k);x.bezierCurveTo(64+10*k,196-120*k,64+66*k,120,64+36*k,166-(1-k)*18);x.bezierCurveTo(64+26*k,182-(1-k)*20,64+12*k,182-(1-k)*20,64,182-(1-k)*20);x.closePath();x.fillStyle=c;x.fill();if(st){x.lineWidth=5;x.strokeStyle='#5a1a08';x.stroke()}};drop(1,'#f0641e',1);drop(.72,'#ffb02e');drop(.42,'#fff0a8')});
const deepPic=()=>drawn(512,400,(x,W,H)=>{x.fillStyle='#120b08';x.fillRect(0,0,W,H);['#231811','#33251a','#463524','#5a5a2c','#8a9c3e','#c9d66a'].forEach((c,i)=>{const k=1-i*.155,w=165*k,b=H-28-i*13,t=b-330*k;x.fillStyle=c;x.strokeStyle='#1c0f0a';x.lineWidth=7*k+1;x.beginPath();x.moveTo(W/2-w,b);x.lineTo(W/2-w,t+w);x.arc(W/2,t+w,w,Math.PI,0);x.lineTo(W/2+w,b);x.closePath();x.fill();x.stroke()});x.fillStyle='rgba(18,11,8,.8)';[[-26,0],[4,0]].forEach(([a])=>{x.beginPath();x.ellipse(W/2+a+11,H-150,4,7,0,0,7);x.fill()})});
function burstPic(word){return drawn(512,512,(x,W)=>{x.translate(256,256);const star=(r0,r1,c)=>{x.fillStyle=c;x.beginPath();for(let i=0;i<28;i++){const r=i%2?r0:r1*(i%4?.92:1),a=i*Math.PI/14;x.lineTo(Math.cos(a)*r,Math.sin(a)*r)}x.closePath();x.fill()};star(150,250,'#1c0f0a');star(142,232,'#e8571a');star(112,186,'#ffd25a');x.rotate(-.12);x.font='900 104px Cinzel,Georgia,serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=20;x.lineJoin='round';x.strokeStyle='#1c0f0a';x.strokeText(word,0,4);x.fillStyle='#fff3d0';x.fillText(word,0,4)})}
const glowPic=(a,b)=>drawn(128,128,(x)=>{const g=x.createRadialGradient(64,64,2,64,64,63);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(0,0,128,128)});

/* ---------- glue: many boxes in one mesh ---------- */
function Heap(){this.p=[];this.n=[];this.u=[];this.c=[];this.i=[]}
Heap.prototype.add=function(g,m,col,k){const G1=g.index?g:g,P=G1.attributes.position,N=G1.attributes.normal,U=G1.attributes.uv,at=this.p.length/3,v=new T.Vector3(),nm=new T.Matrix3().getNormalMatrix(m),q=new T.Color(col);for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(m);this.p.push(v.x,v.y,v.z);v.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();this.n.push(v.x,v.y,v.z);this.u.push(U.getX(i)*(k||1),U.getY(i)*(k||1));this.c.push(q.r,q.g,q.b)}const I=G1.index;if(I)for(let i=0;i<I.count;i++)this.i.push(at+I.getX(i));else for(let i=0;i<P.count;i++)this.i.push(at+i);return this};
Heap.prototype.box=function(w,h,d,x,y,z,col,o){o=o||{};const g=new T.BoxGeometry(w,h,d),m=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(o.rx||0,o.ry||0,o.rz||0)),new T.Vector3(1,1,1));this.add(g,m,col,o.k);g.dispose();return this};
Heap.prototype.mesh=function(mat){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.u,2));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setIndex(this.i);return new T.Mesh(g,mat)};

/* ---------- R: everything that lives while the room is open ---------- */
let R=null,dead=false;const STATS={calls:0,tris:0,ms:0,draws:0};
const DW=1,DH=1.62;   // half the door's width, the height where its arch begins
function open(){
  const cv=document.createElement('canvas');cv.id='room3';cv.setAttribute('aria-hidden','true');let r;
  try{r=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'})}catch(e){dead=true;return null}
  cv.addEventListener('webglcontextlost',e=>{if(!R||R.cv!==cv)return;e.preventDefault();dead=true;if(window.GXL3)GXL3.lost();close();if(G)render()});
  cv.removeAttribute('data-engine');r.outputColorSpace=T.SRGBColorSpace;r.setClearColor(0x120a07);
  const S=new T.Scene();S.fog=new T.Fog(0x160c08,13,24);
  R={r,cv,S,cam:new T.PerspectiveCamera(30,2,.5,60),view:null,tw:[],hero:null,help:null,mons:[],chests:[],door:0,mode:'',key:'',kick:null,out:'',busy:0,t:0,raf:0,last:0,mats:{},trash:[],awake:performance.now()};
  const M=R.mats,L=o=>new T.MeshLambertMaterial(Object.assign({vertexColors:true},o));
  M.wall=L({map:wallPic()});M.floor=L({map:floorPic()});M.wood=L({map:woodPic()});M.plain=L({});M.block=L({map:blockPic()});M.rug=L({map:rugPic()});M.fire=new T.MeshBasicMaterial({map:firePic(),transparent:true,depthWrite:false,fog:false});M.glow=new T.MeshBasicMaterial({map:glowPic('rgba(255,190,90,.85)','rgba(255,120,30,0)'),transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false});
  M.gold=new T.MeshLambertMaterial({color:0xf2b632,emissive:0x6b3f06});M.puff=new T.MeshLambertMaterial({color:0xd8c3a2,emissive:0x5a4a38,transparent:true,opacity:.86});M.bam=new T.SpriteMaterial({map:burstPic('BAM!'),transparent:true,depthTest:false,fog:false});M.bonk=new T.SpriteMaterial({map:burstPic('BONK!'),transparent:true,depthTest:false,fog:false});
  S.add(new T.HemisphereLight(0xfff0dc,0x6a5040,1.7));const key=new T.DirectionalLight(0xffdcae,1.5);key.position.set(-2,5,7);S.add(key);
  R.fire=[-1,1].map(s=>{const l=new T.PointLight(0xffa552,7,8,1.7);l.position.set(s*2.15,2.35,.75);S.add(l);return l});
  R.inner=new T.PointLight(0x9be05a,0,7,1.4);R.inner.position.set(0,1.4,-1.2);S.add(R.inner);
  buildDoor();buildDust();return R}
function close(){if(!R)return;const q=R;R=null;cancelAnimationFrame(q.raf);clearTimeout(q.idle);document.documentElement.classList.remove('l3','l3side','l3pic','l3mine','l3-wait','l3-run');wipe(q.S);Object.values(q.mats).forEach(m=>{if(m.map)m.map.dispose();m.dispose()});q.trash.forEach(x=>x.dispose());C3.release();q.r.dispose();try{q.r.forceContextLoss()}catch(e){}q.cv.remove();bfHold(0)}
function wipe(o){o.traverse(b=>{if(b.isMesh&&b.geometry)b.geometry.dispose()})}

/* the hall: floor, walls, beams, barrels; as wide as the table asks for */
function buildHall(hw){if(R.hall){R.S.remove(R.hall);wipe(R.hall)}const H=R.hall=new T.Group(),M=R.mats;R.hw=hw;
  const plane=(w,h,mat,uw,uh,f)=>{const g=new T.PlaneGeometry(w,h),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*uw,u.getY(i)*uh);const c=new Float32Array(g.attributes.position.count*3).fill(1);g.setAttribute('color',new T.BufferAttribute(c,3));const m=new T.Mesh(g,mat);f(m);H.add(m);return m};
  plane(hw*2,12,M.floor,hw*2/4.4,12/4.4,m=>{m.rotation.x=-Math.PI/2;m.position.z=6});
  const sh=new T.Shape(),hole=new T.Path();sh.moveTo(-hw,0);sh.lineTo(hw,0);sh.lineTo(hw,6.6);sh.lineTo(-hw,6.6);hole.moveTo(-DW,0);hole.lineTo(-DW,DH);hole.absarc(0,DH,DW,Math.PI,0,true);hole.lineTo(DW,0);sh.holes.push(hole);
  const wg=new T.ShapeGeometry(sh,18),wu=wg.attributes.uv;for(let i=0;i<wu.count;i++)wu.setXY(i,wu.getX(i)/4.2+.5,wu.getY(i)/4.2);wg.setAttribute('color',new T.BufferAttribute(new Float32Array(wu.count*3).fill(.86),3));H.add(new T.Mesh(wg,M.wall));
  [-1,1].forEach(s=>plane(12,6.6,M.wall,12/4.2,6.6/4.2,m=>{m.rotation.y=-s*Math.PI/2;m.position.set(s*hw,3.3,6)}));
  const st=new Heap();   // arch of real stones round the door, a pillar on each side of the hall
  for(let i=0;i<4;i++)[-1,1].forEach(s=>st.box(.42+(i%2)*.08,.39,.42,s*(DW+.2+(i%2)*.03),.2+i*.405,.06,i%2?'#d9c6a8':'#c2ae92',{}));
  for(let i=0;i<9;i++){const a=Math.PI*(i+.5)/9;st.box(.44,.42+(i===4?.16:0),.44+(i===4?.12:0),Math.cos(a)*(DW+.22),DH+Math.sin(a)*(DW+.22+(i===4?.05:0)),.06,i%2?'#cdb99b':'#e0cdae',{rz:a-Math.PI/2})}
  st.box(DW*2+.3,.1,.7,0,.05,.12,'#b8a58a',{});[-1,1].forEach(s=>[2.4,7].forEach(z=>{for(let i=0;i<9;i++)st.box(.62+(i?0:.16),.6,.62+(i?0:.16),s*(hw-.25),.3+i*.6,z,i%2?'#8f8272':'#9c8e7c')}));
  H.add(st.mesh(M.block));plane(1.9,11,M.rug,1,2.9,m=>{m.rotation.x=-Math.PI/2;m.position.set(0,.006,6.15)});
  const wd=new Heap();for(let i=0;i<4;i++)wd.box(hw*2,.34,.4,0,4.5,1.2+i*2.6,'#7d5a3a',{k:.8});H.add(wd.mesh(M.wood));
  /* barrels and crates by the walls */
  const bl=new Heap(),bg=new T.LatheGeometry([[.24,0],[.31,.2],[.33,.38],[.31,.56],[.24,.76],[.2,.72],[0,.72]].map(p=>new T.Vector2(p[0],p[1])),14),hp=new T.CylinderGeometry(.325,.325,.05,14,1,true),at=(g,x,y,z,ry,col,k)=>bl.add(g,new T.Matrix4().makeRotationY(ry).setPosition(x,y,z),col,k);
  [[-3.1,.5,0],[-2.95,1.2,1],[3.2,.55,2]].forEach(([x,z,r])=>{at(bg,x,0,z,r,'#c9a37c',1);[.2,.56].forEach(y=>at(hp,x,y,z,r,'#2c2622',.05))});bg.dispose();hp.dispose();bl.box(.66,.6,.6,-3.75,.3,.62,'#b98d62',{ry:.25,k:.5});bl.box(.5,.46,.46,3.85,.23,.7,'#b98d62',{ry:-.3,k:.5});H.add(bl.mesh(M.wood));
  /* torches */
  const tr=new Heap();[-1,1].forEach(s=>{tr.box(.1,.6,.1,s*2.15,1.95,.32,'#5a3a22',{rx:.35});tr.box(.2,.12,.2,s*2.15,2.24,.43,'#2f2a28',{rx:.35})});H.add(tr.mesh(M.plain));
  R.flames=[-1,1].map(s=>{const f=new T.Group(),a=new T.Mesh(new T.PlaneGeometry(1.7,1.7),M.glow),b=new T.Mesh(new T.PlaneGeometry(.36,.54),M.fire);b.position.set(0,.13,.03);f.add(a,b);f.position.set(s*2.15,2.42,.46);H.add(f);return f});
  R.S.add(H)}
/* the door itself hangs on its left hinge; behind it a small dark room that glows when it opens */
function buildDoor(){const M=R.mats,g=R.leaf=new T.Group(),sh=new T.Shape();sh.moveTo(0,.06);sh.lineTo(DW*2-.02,.06);sh.lineTo(DW*2-.02,DH);sh.absarc(DW-.01,DH,DW-.01,0,Math.PI,false);sh.lineTo(0,.06);
  const e=new T.ExtrudeGeometry(sh,{depth:.13,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:1,curveSegments:14}),u=e.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)/2,u.getY(i)/2.6);e.setAttribute('color',new T.BufferAttribute(new Float32Array(u.count*3).fill(1),3));g.add(new T.Mesh(e,M.wood));
  const h=new Heap(),ir='#4b4a52',li='#8d8f9a';[.5,1.62].forEach(y=>{h.box(1.86,.2,.07,.96,y,.17,ir);h.box(1.86,.03,.075,.96,y+.08,.17,li);for(let i=0;i<5;i++)h.box(.075,.075,.06,.2+i*.38,y,.22,li,{rz:.78})});
  h.box(.62,.5,.06,DW,2.06,.17,ir);h.box(.46,.36,.07,DW,2.06,.175,'#140c0a');for(let i=0;i<3;i++)h.box(.05,.36,.1,DW-.14+i*.14,2.06,.19,li);g.add(h.mesh(M.plain));
  const ring=new T.Mesh(new T.TorusGeometry(.13,.032,7,18),M.gold);ring.position.set(1.68,1.06,.24);g.add(ring);g.position.set(-DW+.01,0,-.12);R.S.add(g);
  const back=new T.Mesh(new T.PlaneGeometry(4.4,3.4),new T.MeshBasicMaterial({map:deepPic(),fog:false}));back.position.set(0,1.05,-2.6);R.mats.back=back.material;R.S.add(back);
  const f=new T.Mesh(new T.PlaneGeometry(6,3.4),new T.MeshLambertMaterial({color:0x4a3a2c}));f.rotation.x=-Math.PI/2;f.position.set(0,-.005,-1.7);R.mats.under=f.material;R.S.add(f);
  R.bam=new T.Sprite(M.bam);R.bam.visible=false;R.bam.renderOrder=9;R.bonk=new T.Sprite(M.bonk);R.bonk.visible=false;R.bonk.renderOrder=9;R.S.add(R.bam,R.bonk);
  R.boot=new T.Group();R.boot.visible=false;R.S.add(R.boot);C3.puff('l2',DK_ART.l2).then(p=>{if(!p||!R)return;const m=new T.Mesh(p.geo,p.mat);m.position.y=-p.h/2;R.boot.add(m)})}
function setDoor(a){R.door=a;R.leaf.rotation.y=a*1.95;R.leaf.rotation.z=-.05*clamp(a,0,1);R.inner.intensity=26*clamp(a,0,1)}
/* dust and splinters: one pool */
function buildDust(){const n=26;R.dust=new T.InstancedMesh(new T.IcosahedronGeometry(1,2),R.mats.puff,n);R.chip=new T.InstancedMesh(new T.BoxGeometry(.34,.07,.05),new T.MeshLambertMaterial({color:0xa9692f}),14);R.mats.chip=R.chip.material;[R.dust,R.chip].forEach(m=>{m.frustumCulled=false;m.count=0;R.S.add(m)});R.bits=[];R.dust.renderOrder=3}
function poof(x,y,z,n,s,chips){if(calm())return;for(let i=0;i<n;i++){const a=Math.random()*6.3;R.bits.push({x,y,z,vx:Math.cos(a)*(.6+Math.random())*s,vy:.5+Math.random()*1.1*s,vz:Math.sin(a)*.5*s+.4,r:(.09+Math.random()*.14)*s,t:0,l:.55+Math.random()*.35})}for(let i=0;i<(chips||0);i++)R.bits.push({c:1,x:x+(Math.random()-.5)*1.4,y:y+Math.random()*1.2,z,vx:(Math.random()-.5)*4,vy:1.5+Math.random()*3,vz:2+Math.random()*3,r:1,t:0,l:.9,a:Math.random()*6});if(R.bits.length>40)R.bits.splice(0,R.bits.length-40)}
const m4=new T.Matrix4(),q4=new T.Quaternion(),e4=new T.Euler(),v4=new T.Vector3(),w4=new T.Vector3();
function moveBits(dt){let d=0,c=0;R.bits=R.bits.filter(b=>(b.t+=dt)<b.l);R.bits.forEach(b=>{b.x+=b.vx*dt;b.z+=b.vz*dt;b.y+=b.vy*dt;if(b.c){b.vy-=9*dt;b.y=Math.max(.05,b.y);e4.set(b.a+b.t*7,b.a,b.t*9);if(c<14)R.chip.setMatrixAt(c++,m4.compose(v4.set(b.x,b.y,b.z),q4.setFromEuler(e4),w4.setScalar(1)))}else{b.vx*=.96;b.vz*=.96;b.vy*=.95;const k=b.r*(.5+b.t/b.l*1.3)*(1-Math.pow(b.t/b.l,4));if(d<26)R.dust.setMatrixAt(d++,m4.compose(v4.set(b.x,b.y,b.z),q4.identity(),w4.setScalar(Math.max(.001,k))))}});R.dust.count=d;R.chip.count=c;R.dust.instanceMatrix.needsUpdate=R.chip.instanceMatrix.needsUpdate=true}

/* ---------- time: short moves in a list; a tap finishes them all ---------- */
const soft=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,out3=t=>1-Math.pow(1-t,3),back=t=>1+2.7*Math.pow(t-1,3)+1.7*Math.pow(t-1,2);
function go(wait,dur,f,end){if(calm()){f(1);if(end)end();return}R.tw.push({w:wait,d:dur,t:0,f,end})}
function skip(){if(!R||!R.tw.length)return false;for(let n=0;n<9&&R.tw.length;n++){const l=R.tw;R.tw=[];l.forEach(w=>{w.f(1);if(w.end)w.end()})}R.bits=[];R.bam.visible=R.bonk.visible=R.boot.visible=false;wake();return true}
function run(dt){const l=R.tw;R.tw=[];const keep=l.filter(w=>{w.t+=dt;const t=(w.t-w.w)/w.d;if(t<0)return true;w.f(Math.min(1,t));if(t>=1){if(w.end)w.end();return false}return true});R.tw=keep.concat(R.tw)}
function walk(A,x,z,wait,dur,end){const p=A.g.position,a=p.x,b=p.z;A.to=[x,z];go(wait,dur,t=>{const e=soft(t);p.x=a+(x-a)*e;p.z=b+(z-b)*e;const s=t*dur*7;A.tilt.position.y=t<1?Math.abs(Math.sin(s))*.13:0;A.tilt.rotation.z=t<1?Math.sin(s)*.07:0},end)}
function burst(sp,x,y,z,s,wait){go(wait,.5,t=>{sp.visible=t<1;sp.position.set(x,y,z);sp.scale.setScalar(s*(t<.25?back(t*4):1));sp.material.opacity=t>.7?(1-t)/.3:1})}
const put=(A,x,z,ry)=>{A.g.position.set(x,0,z);A.to=[x,z];A.g.rotation.y=ry||0;R.S.add(A.g);return A};
function drop(A){if(!A)return;A.gone=true;R.S.remove(A.g)}

/* ---------- what the room shows ---------- */
const now=()=>typeof PB!=='undefined'&&PB.cur&&PB.cur.o||G,HZ=1.55;let HX=-1.75;   // HX: my place left of the door; on a phone nearer to it while the two decks stand at the sides
const seatOf=S=>S.cb?S.cb.who:S.active,sized=c=>clamp(1.55+(c.lvl||1)*.045,1.55,2.35);
const monX=(n,i)=>n===1?phone()?.6:1.35:n===2?.7+i*1.25:.45+i*1.15;
function heroOf(S,s){const p=S.pl[s];if(!p)return;if(!R.hero||R.hero.seat!==s||R.hero.nm!==p.nm){const was=R.hero;const A=C3.hero(p,1.5);A.nm=p.nm;put(A,HX,HZ,.55);if(was){was.gone=true;const b=was;b.gone=true;R.S.remove(b.g);if(!calm()){A.g.position.x=-R.hw-.5;walk(A,HX,HZ,0,.55)}}R.hero=A}
  if(C3.dress(R.hero,p)&&R.mode&&!R.tw.length)hop(R.hero,.16)}
function hop(A,h){const s=A.tilt;go(0,.32,t=>{s.position.y=Math.sin(t*Math.PI)*h;s.rotation.z=0})}
function up(A){if(!A)return;A.tilt.rotation.set(0,0,0);A.tilt.position.set(0,0,0);A.tilt.scale.setScalar(1);A.g.visible=true}
function clearChests(){R.chests.forEach(c=>{R.S.remove(c);wipe(c)});R.chests=[]}
function chest(x,z,i,wait){const c=new T.Group(),M=R.mats,b=new Heap(),lid=new T.Group(),l=new Heap(),g='#f0b53a';b.box(.7,.36,.46,0,.18,0,'#ffffff',{k:.5});[-.24,.24].forEach(X=>b.box(.07,.38,.49,X,.19,0,g,{k:.05}));b.box(.72,.05,.48,0,.35,0,g,{k:.05});b.box(.14,.15,.05,0,.3,.25,'#ffd96a',{k:.05});
  for(let k=0;k<3;k++)l.box(.7,.1,[.46,.4,.26][k],0,.05+k*.075,.23,'#f2e6d8',{k:.5});[-.24,.24].forEach(X=>l.box(.07,.27,.48,X,.12,.23,g,{k:.05}));lid.add(l.mesh(M.wood));lid.position.set(0,.37,-.23);c.add(b.mesh(M.wood),lid);
  const h=new Heap();for(let k=0;k<9;k++)h.box(.13,.04,.13,(k%3-1)*.18,.36+(k%2)*.05,(Math.floor(k/3)-1)*.11,k===4?'#ff5a6a':k===7?'#63c8ff':'#ffcf45',{ry:k,rx:.3*(k%3-1)});c.add(h.mesh(M.plain));
  const gl=new T.Mesh(new T.PlaneGeometry(1.5,1.5),M.glow);gl.position.set(0,.62,.02);gl.scale.setScalar(.01);c.add(gl);const sh=new T.Mesh(new T.PlaneGeometry(1.2,.9),C3.basis().shade);sh.rotation.x=-Math.PI/2;sh.position.y=.013;c.add(sh);
  c.position.set(x,0,z);c.rotation.y=(i%2?-.25:.2);R.S.add(c);R.chests.push(c);c.visible=calm();
  go(wait,.42,t=>{c.visible=true;const y=t<.62?1-Math.pow(t/.62,2):Math.sin((t-.62)/.38*Math.PI)*.12;c.position.y=y*2.6},()=>poof(x,.05,z+.2,3,.6));
  go(wait+.45,.34,t=>{lid.rotation.x=-1.9*back(t);gl.scale.setScalar(Math.max(.01,out3(t)))})}
/* the kick: a short run-up, a boot, the door flies in */
function kickAnim(){const A=R.hero;if(!A)return;skip();up(A);const p=A.g.position;go(0,.2,t=>{p.x=HX-.25*soft(t);A.tilt.rotation.z=.16*t});go(.2,.3,t=>{const e=soft(t);p.x=HX-.25+1.05*e;p.z=HZ-.35*e;A.tilt.position.y=Math.sin(t*Math.PI)*.35;A.tilt.rotation.z=.16+.22*t});
  go(.24,.62,t=>{R.boot.visible=t<1;const e=clamp(t*2.4,0,1),o=clamp((t-.62)/.38,0,1);R.boot.position.set(-.75+.6*e-1.2*o,1.05+.12*e,.95-.55*e+.6*o);R.boot.rotation.set(0,.5,.5-.35*e);R.boot.scale.setScalar(1.15*(1-o*.7))})}
function fling(){R.bam.position.z=1;go(0,.55,t=>setDoor(t<.32?out3(t/.32)*1.08:1.08-.08*Math.sin((t-.32)/.68*Math.PI*1.5)));burst(R.bam,.55,2.1,.9,1.7,0);poof(0,.4,.3,12,1.2,12)}
function comeBack(w){const A=R.hero;if(A&&(Math.abs(A.g.position.x-HX)>.02||A.tilt.rotation.z)){const p=A.g.position,a=p.x,b=p.z,r=A.tilt.rotation.z;go(w,.3,t=>{p.x=a+(HX-a)*soft(t);p.z=b+(HZ-b)*soft(t);A.tilt.rotation.z=r*(1-t);A.tilt.position.y=Math.sin(t*Math.PI)*.12})}}
function enter(A,x,z,w){const g=A.g,s=g.position;s.set(0,0,-1.5);A.to=[x,z];g.rotation.y=0;g.visible=calm();go(w,.62,t=>{g.visible=true;const e=soft(t);s.x=x*e*e;s.z=-1.5+(z+1.5)*e;A.tilt.position.y=Math.abs(Math.sin(t*Math.PI*3))*.2;A.tilt.rotation.z=Math.sin(t*Math.PI*3)*.09},()=>{A.tilt.position.y=0;A.tilt.rotation.z=0});
  go(w+.62,.3,t=>{const q=Math.sin(t*Math.PI);A.tilt.scale.set(1+.07*q,1+.13*q,1);g.rotation.y=-.3*t})}
function pop(A,w){go(w||0,.28,t=>{A.tilt.scale.setScalar(Math.max(.01,1-t))},()=>{poof(A.g.position.x,.7,A.g.position.z,8,1);drop(A)})}

function sync(){const S=now();if(!S||!S.pl)return;const me=seatOf(S),cb=S.cb,key=S.gid+':'+S.turn,first=!R.key;
  if(R.gid!==S.gid){R.gid=S.gid;skip();drop(R.hero);R.hero=null;drop(R.help);R.help=null;R.mons.forEach(drop);R.mons=[];R.key='';R.out=''}
  const kick=R.kick;R.kick=null;HX=phone()?cb?-1.15:-1.42:-1.75;
  if(R.key!==key){R.key=key;if(!kick)skip();clearChests();R.chase=null;R.caught=''}
  heroOf(S,me);if(R.hero&&!kick&&!R.tw.length&&!S.out&&!R.caught)up(R.hero);
  const mons=cb?cb.mons:[],want=mons.map(m=>m.id+(m.like!=null?'~'+m.like:'')),had=R.mons.map(a=>a.id),O=S.out&&S.out.turn===S.turn&&!cb?S.out:null,ok=O?key+':'+O.who+S.ln:'';
  let w=0;
  if(kick){fling();comeBack(.3);w=.3}
  else if((mons.length||S.kicked!=null&&!O)&&!R.door&&!R.tw.length){if(calm()||!mons.length)setDoor(1);else{go(0,.3,t=>setDoor(out3(t)));w=.2}}
  if(!cb&&!O&&S.kicked==null){if(R.door&&!R.tw.length)go(0,.35,t=>setDoor(1-soft(t)));if(R.hero&&R.hero.tilt.rotation.x)up(R.hero)}
  if(!kick&&!O&&R.hero&&!R.tw.length&&!R.chase&&Math.abs(R.hero.g.position.x-HX)>.05)calm()||first?R.hero.g.position.set(HX,0,HZ):walk(R.hero,HX,HZ,0,.3);
  /* the end of a fight */
  /* the die has fallen: the chase ends as it says, while the page still tells what follows */
  const legs=cb&&cb.stage==='run'?(cb.runs||[]).filter(q=>q.w===cb.who):[],bad=legs.some(q=>q.ok===false);
  if(!R.caught&&R.mons.length&&legs.length&&(bad||legs.every(q=>q.ok))){R.caught=key;R.end=key;const t0=R.chase?R.chase.t:0;R.chase=null;away(bad,1.15,t0);R.busy=1;wake();return}
  if(R.caught&&cb&&cb.stage!=='run')R.caught='';
  if(R.caught){if(!cb&&!R.tw.length&&R.hero){up(R.hero);R.hero.g.position.set(HX,0,HZ);R.hero.g.rotation.y=.55}R.busy=1;wake();return}
  if(O&&R.end!==ok&&(R.mons.length||first)){R.end=ok;R.chase=null;finish(O,S)}
  else if(!O||cb){
    R.mons=R.mons.filter((A,i)=>{if(want.indexOf(A.id)>=0)return true;pop(A,0);return false});
    want.forEach((id,i)=>{const c=mdef(mons[i]);let A=R.mons.find(a=>a.id===id);const x=monX(want.length,i),h=sized(c)*(want.length>2?.8:want.length===1&&phone()?1.26:1);if(!A){A=C3.monster(c,h);A.id=id;put(A,x,1.05,-.3);R.mons.push(A);if(!first||kick)enter(A,x,1.05-(i%2)*.25,w+i*.22);A.enh=0}
      else if(A.to[0]!==x&&!R.chase)walk(A,x,1.05-(i%2)*.25,0,.35);
      const e=mons[i].enh.reduce((n,k)=>n+(cd(k).b||0),0);if(A.enh!==e){A.enh=e;const a=A.tilt.scale.x,b=clamp(1+e*.022,.62,1.3);A.big=b;go(R.tw.length?w+1:0,.4,t=>A.tilt.scale.setScalar(a+(b-a)*back(t)),()=>poof(A.to[0],.3,1.2,5,.8))}});
    R.mons.sort((a,b)=>want.indexOf(a.id)-want.indexOf(b.id));
    const hs=cb?cb.help:-1;if(R.help&&R.help.seat!==hs){const B=R.help;R.help=null;walk(B,-R.hw-1,1,0,.5,()=>drop(B))}
    if(hs>=0&&S.pl[hs]&&!R.help){const B=R.help=C3.hero(S.pl[hs],1.38);C3.dress(B,S.pl[hs]);const bx=phone()?-.4:-2.85,bz=phone()?.6:.95;put(B,calm()||first?bx:-R.hw-.6,bz,.6);if(!calm()&&!first){walk(B,bx,bz,.05,.7);if(R.hero)go(.75,.3,t=>{R.hero.tilt.position.y=Math.sin(t*Math.PI)*.15})}}
    R.chase=cb&&cb.stage==='run'&&R.mons.length?R.chase||{t:0}:null;
  }
  if(!cb&&!O&&R.help){drop(R.help);R.help=null}
  if(!cb&&!O&&R.mons.length&&!R.tw.length){R.mons.forEach(drop);R.mons=[]}
  R.busy=1;wake()}
/* won: a blow, the monster topples, the chests drop and open. Lost: once round the room, then away or bonk */
function finish(O,S){const A=R.hero,ms=R.mons;R.mons=[];const wait=on=>document.documentElement.classList.toggle('l3-wait',on);
  if(O.won){const p=A&&A.g.position;if(ms.length&&A){wait(true);up(A);const X=ms[0].to[0]-.75;go(0,.24,t=>{const e=soft(t);p.x=HX+(X-HX)*e;A.tilt.position.y=Math.sin(t*Math.PI)*.4;A.tilt.rotation.z=-.3*Math.sin(t*Math.PI)});burst(R.bam,X+.7,1.35,1.9,1.5,.2);go(.45,.4,t=>{p.x=X+(HX-X)*soft(t);A.tilt.position.y=Math.abs(Math.sin(t*6.3))*.12;A.tilt.rotation.z=0},()=>hop(A,.3));if(R.help)go(.2,.4,t=>{R.help&&(R.help.tilt.position.y=Math.sin(t*Math.PI)*.3)})}
    ms.forEach((m,i)=>{const s=m.g.position,a=m.tilt;go(.24+i*.08,.4,t=>{a.rotation.x=-1.5*t*t;a.rotation.z=.25*t;s.x=m.to[0]+.35*t;a.position.y=Math.sin(t*Math.PI)*.25},()=>{poof(s.x,.2,s.z,9,1.1);drop(m)})});
    const n=clamp(O.tr,0,5);go(.3,.01,()=>0,()=>wait(false));for(let i=0;i<n;i++)chest((i-(n-1)/2)*(phone()?.78:.98)+(phone()?.42:.75),1.35+(i%2)*.4,i,(ms.length?.5:0)+i*.13);return}
  const ran=O.runs.filter(r=>r.w===O.who),bad=ran.some(r=>!r.ok)||O.dead.indexOf(O.who)>=0;
  if(!A||!ms.length){ms.forEach(drop);return}
  if(!ran.length){ms.forEach(m=>pop(m));return}
  R.mons=ms;wait(true);away(bad,1.25,0,()=>wait(false))}
/* once more round the room for L seconds, then he is caught (bonk) or gone */
function away(bad,L,t0,end){const A=R.hero,ms=R.mons;R.mons=[];up(A);const D=L-1.25;
  const all=[A].concat(R.help?[R.help]:[]).concat(ms);go(0,L,t=>circle(t0+t*L,all,t0?1:clamp(t*4,0,1)),()=>{if(end)end();all.forEach(a=>{a.tilt.position.y=0;a.tilt.rotation.z=0})});
  if(bad){const m=ms[0];go(D+1.25,.26,t=>{A.g.position.set(-1.2,0,1.7);A.g.rotation.y=.55;m.g.position.set(1.2-1.75*soft(t),0,1.35);m.tilt.position.y=Math.sin(t*Math.PI)*.7;m.g.rotation.y=-.5});burst(R.bonk,-1.15,1.75,2.4,1.6,D+1.45);go(D+1.5,.3,t=>{A.tilt.rotation.z=1.45*out3(t);A.tilt.position.y=.3*out3(t)},()=>poof(-1.6,.1,1.9,6,.8));go(D+1.9,.5,t=>{ms.forEach((q,i)=>{q.g.position.x=(-.55+i)*(1-t)+monX(ms.length,i)*t;q.tilt.position.y=Math.abs(Math.sin(t*9))*.1})},()=>{if(R)R.mons=ms})}   // whoever caught him stands there until the next turn
  else{go(D+1.25,.42,t=>{A.g.rotation.y=-1.3;A.g.position.x=-1.9-(R.hw-1)*t*t;A.tilt.position.y=Math.abs(Math.sin(t*12))*.16},()=>{A.g.visible=false});ms.forEach((m,i)=>go(D+1.25,.5,t=>{const p=m.g.position;p.x+=(1.2+i-p.x)*.2;p.z+=(1-p.z)*.2;m.g.rotation.y=-.3;m.tilt.position.y=Math.abs(Math.sin(t*12))*.18}));
    go(D+2.2,.5,t=>{const p=A.g.position;A.g.visible=true;A.g.rotation.y=.55;p.set(-R.hw+(HX+R.hw)*soft(t),0,HZ);A.tilt.position.y=Math.abs(Math.sin(t*9))*.12});ms.forEach(m=>go(D+1.9,.5,t=>{m.g.position.z=1-2.6*soft(t);m.g.position.x*=1-.2*t},()=>drop(m)));go(D+2.35,.3,t=>setDoor(1-t))}}
/* round and round: heroes first, the monsters behind them */
function circle(t,all,k){all.forEach((A,i)=>{const heroes=all.filter(a=>a.kind==='h').length,lag=A.kind==='h'?i*.5:.95+(i-heroes)*.6+(heroes-1)*.5,a=Math.PI-t*5+lag,x=-Math.cos(a)*-2,z=1.5+Math.sin(a)*.75,p=A.g.position;p.x+=(x-p.x)*k;p.z+=(z-p.z)*k;const d=Math.atan2(2*Math.sin(a),-.75*Math.cos(a));A.g.rotation.y=A.kind==='h'?clamp(d,-1.25,1.25):clamp(d,-.6,.6);A.tilt.position.y=Math.abs(Math.sin(t*13+i))*.2;A.tilt.rotation.z=Math.sin(t*13+i)*.1})}

/* ---------- the camera: always from the same side and height; it only fits the room into the free part of the table ---------- */
const PITCH=.17,DIST=11;
function frame(){const f=$1('.felt'),cv=R.cv;if(!f)return null;const F=f.getBoundingClientRect(),W=Math.round(f.clientWidth),H=Math.round(f.clientHeight);if(W<40||H<40)return null;
  const rel=e=>{const r=e&&e.getBoundingClientRect();return r&&r.width?{l:r.left-F.left,t:r.top-F.top,r:r.right-F.left,b:r.bottom-F.top}:null};
  let a={l:0,t:H*.04,r:W,b:H*.95},bw=5.2,bh=2.95,mid=0;const ln=rel($1('.arena .sline')),cd1=rel($1('.arena .row.mons'))||rel($1('.arena:has(>.vs)>.rollbox')),door=rel($1('.arena .bfdoor')),head=rel($1('.arena>.outcome')),found=rel($1('.arena>.bfstage>.row>.card:only-child'));
  if(ln&&cd1){const n=document.querySelectorAll('.arena .row.mons .card.stg').length,x0=R.help?-3.4:-2.3,x1=n?monX(n,n-1)+(n>1?.85:1.05):2.9;
    if(document.documentElement.classList.contains('l3side')){const c=rel($1('.arena .row.mons .card.stg'));a={l:0,t:ln.b-8,r:c?c.l:W*.45,b:H-6};bw=3;bh=2.6;mid=-.02}   // phone: hero and monster stand left of the card
    else if(phone()){bw=6.9;bh=2.15;a.t=ln.b-14;a.b=cd1.t-3}
    else{const p=rel($1('.pile.pl')),q=rel($1('.dung'));a.l=Math.max(p?p.r:0,q?q.r+6:0);a.r=cd1.l-20;a.t=ln.b;a.b=H-70;bw=x1-x0;bh=2.75;mid=(x0+x1)/2;const m=rel($1('.rmats.l'));if(m&&m.t<a.b)a.b=Math.max(H*.7,m.t-52)}}
  else if(door){a.t=door.t;a.b=Math.min(door.b,H-4)}
  else if(phone()&&found){a.r=found.l;bw=3.3;bh=3;mid=-.2}
  else if(head){a.t=head.b;bh=phone()?2.3:2.9}
  const s=Math.min((a.r-a.l)/bw,Math.max(60,a.b-a.t)/bh);return {W,H,s,x:(a.l+a.r)/2-mid*s,y:a.b}}
function look(dt){const V=frame();if(!V)return false;const cv=R.cv,pr=phone()?(GFX.level==='low'?1.5:2):Math.min(2,Math.max(1,window.devicePixelRatio||1)),px=phone()?Math.min(pr,Math.max(1.5,window.devicePixelRatio||1)):pr;
  if(R.W!==V.W||R.H!==V.H||R.px!==px){R.W=V.W;R.H=V.H;R.px=px;R.r.setPixelRatio(px);R.r.setSize(V.W,V.H,false);R.view=null}
  const hw=clamp(V.W/V.s/2*.93,3.9,8.6);if(!R.hw||Math.abs(R.hw-hw)>1.1)buildHall(hw);
  const o=R.view,k=!o||calm()?1:1-Math.exp(-dt*7),v=R.view=o?{s:o.s+(V.s-o.s)*k,x:o.x+(V.x-o.x)*k,y:o.y+(V.y-o.y)*k}:{s:V.s,x:V.x,y:V.y};
  const c=R.cam;c.fov=2*Math.atan(V.H/v.s/2/DIST)*180/Math.PI;c.aspect=V.W/V.H;c.position.set(0,1.1+Math.sin(PITCH)*DIST,1.3+Math.cos(PITCH)*DIST);c.lookAt(0,1.1,1.3);c.clearViewOffset();c.updateProjectionMatrix();c.updateMatrixWorld();
  const p=v4.set(0,0,1.75).project(c);c.setViewOffset(V.W,V.H,(p.x+1)/2*V.W-v.x,(1-p.y)/2*V.H-v.y,V.W,V.H);
  const f=$1('.arena .score.hero');if(f&&!phone()&&R.hero){const q=v4.set(R.help?-2.3:HX,2.08,HZ).project(c),A=f.offsetParent&&f.offsetParent.getBoundingClientRect(),F=$1('.felt').getBoundingClientRect();if(A){f.style.setProperty('--hx',((q.x+1)/2*V.W+F.left-A.left).toFixed(0)+'px');f.style.setProperty('--hh',(v.s*1.75).toFixed(0)+'px');f.style.setProperty('--hw',(v.s*1.1).toFixed(0)+'px');f.style.setProperty('--hy',((1-q.y)/2*V.H+F.top-A.top+4).toFixed(0)+'px')}}
  return Math.abs(v.s-V.s)>.2||Math.abs(v.y-V.y)>.4||Math.abs(v.x-V.x)>.4}
function draw(ts){if(!R)return;R.raf=0;const dt=Math.min(.05,Math.max(0,(ts-R.last)/1000));R.last=ts;R.t+=dt;if(!R.cv.isConnected||document.hidden){return}
  const t0=performance.now();run(dt);if(!R)return;if(R.chase){R.chase.t+=dt;circle(R.chase.t,[R.hero,R.help].filter(Boolean).concat(R.mons),clamp(R.chase.t*3,0,1))}moveBits(dt);const mv=look(dt),t=R.t;
  if(!calm()){R.fire.forEach((l,i)=>{l.intensity=6.5+Math.sin(t*9+i*2)*.8+Math.sin(t*23+i)*.5});(R.flames||[]).forEach((f,i)=>{f.children[1].scale.set(1,1+Math.sin(t*11+i*2)*.16,1);f.children[1].rotation.z=Math.sin(t*7+i)*.1});if(!R.tw.length&&!R.chase){R.mons.forEach(m=>{const b=m.big||1;m.tilt.scale.set(b,b*(1+Math.sin(t*2.2+m.seed)*.018),b);m.g.rotation.y=-.3+Math.sin(t*.8+m.seed)*.1});if(R.hero)R.hero.tilt.scale.y=1+Math.sin(t*2.5)*.01}}
  if(R.hall){R.r.render(R.S,R.cam);if(window.GXL3)GXL3.frame();STATS.draws++}STATS.calls=R.r.info.render.calls;STATS.tris=R.r.info.render.triangles;STATS.ms=STATS.ms*.9+(performance.now()-t0)*.1;
  const live=mv||R.tw.length||R.chase||R.bits.length;if(live)wake();else if(!calm()&&GFX.level!=='low'&&performance.now()-R.awake<20000){clearTimeout(R.idle);R.idle=setTimeout(wake,45)}}
function wake(){if(R&&!R.raf)R.raf=requestAnimationFrame(draw)}

/* ---------- hooks: the page draws first, then the room looks ---------- */
const _render=render;render=function(){const x=_render.apply(this,arguments);try{after()}catch(e){UI.lastErr='room3d '+e;console.warn('room3d',e&&e.stack);dead=true;close()}return x};
/* phone fight: one monster stands beside its card. Two monsters, or words too long for the narrow card: the pictures stay on today's cards */
function place(f){const C=document.documentElement.classList,ms=phone()&&innerHeight>innerWidth?f.querySelectorAll('.arena>.row.mons .card.stg'):[],ln=f.querySelector('.arena>.sline'),seen=ms.length&&ln&&!f.querySelector('.arena>.rollbox');f.querySelectorAll('.arena .row.mons .card.stg').forEach(c=>c.classList.toggle('l3lv',/lv/i.test((c.querySelector('.gold')||{}).textContent)));C.toggle('l3side',seen&&ms.length===1);C.remove('l3pic');
  if(seen&&(ms.length>1||ms[0].offsetHeight>f.getBoundingClientRect().bottom-ln.getBoundingClientRect().bottom-4)){C.remove('l3side');C.add('l3pic');rdGrow()}}
function after(){if(dead)return;const f=G&&$1('.felt');if(!f){close();return}if(!R&&!open())return;document.documentElement.classList.add('l3');place(f);if(R.cv.parentNode!==f)f.appendChild(R.cv);if(!R.hall)look(0);document.documentElement.classList.toggle('l3mine',!calm()&&G.mode!=='ai'&&seatOf(now())===viewSeat());sync();document.documentElement.classList.toggle('l3-run',!!(R&&(R.chase||R.caught)));
  const st=$1('.arena .p2st'),card=st&&st.querySelector('.p2c [data-card]'),S=now();if(st)st.classList.toggle('l3off',!!card&&cd(+card.dataset.card).t==='monster'&&(!!S.cb||S.kicked===+card.dataset.card))}
const _rev=bfReveal;bfReveal=function(id,who){if(!R)return _rev(id,who);R.kick={id};const S=now(),mine=S&&who===viewSeat();if(!mine)return;bfHold(1);if(cd(id).t==='monster'){BF.ev={door0:0,door1:0,card:0};if(bfBossClip(id,who))return}UI.hold=Math.max(UI.hold||0,Date.now()+900);const mon=cd(id).t==='monster';if(!mon&&phone()&&innerHeight>innerWidth){BF.revClose=skip;go(.55,.01,()=>0,()=>setTimeout(()=>below(id,who)));return}
  let done=0;const end=()=>{if(!done){done=1;bfHold(0);BF.revClose=null}};BF.revClose=()=>{skip();end()};
  if(typeof sfx==='function')setTimeout(()=>sfx(mon?'roar':cd(id).t==='curse'?'curse':'click'),mon?380:200);go(mon?.95:.55,.01,()=>0,end)};
/* phone: the found card lies whole below the room, the open door stays in sight, and it waits for my tap as in the flat look */
function below(id,who){const f=$1('.felt');if(!R||!G||!f)return bfHold(0);bfRevealCard(id,who);const o=$1('#bfrev');if(!o)return;rdStage();o.classList.add('l3rev');o.style.setProperty('--fb',f.getBoundingClientRect().bottom+'px');const d=o.querySelector('.bfd3 img');if(d)d.dispatchEvent(new Event('animationend'))}
const _kick=bfKick;bfKick=function(){const was=BF.kicking,x=_kick.apply(this,arguments);if(R&&BF.kicking&&!was){kickAnim();wake()}return x};
addEventListener('pointerdown',()=>{if(R){R.awake=performance.now();if(!BF.kicking)skip();wake()}},true);addEventListener('keydown',()=>{if(R){R.awake=performance.now();wake()}},true);addEventListener('resize',()=>wake());document.addEventListener('visibilitychange',wake);
window.ROOM3={stats:()=>Object.assign({on:!!R,dead,geo:R?R.r.info.memory.geometries:0,tex:R?R.r.info.memory.textures:0,busy:R?R.tw.length:0},STATS),off:()=>{dead=true;close()},now:()=>R,wake:wake};
if(window.GXL3)GXL3.run(()=>{dead=true;close();if(G)render()},()=>!!R&&!!(R.tw.length||R.chase||R.bits.length||BF.kicking));
if(G)render();
})();
