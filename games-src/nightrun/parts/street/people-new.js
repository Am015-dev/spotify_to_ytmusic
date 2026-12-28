// PURPOSE: PEOPLE of the new street (STREET-PLAN.md): who am I, who is an enemy, what is about to hit me, what did my press do. Draws only, the rules never read anything from here
// FLAG: ?street=new (without it this file does nothing); &people=0 = the new street with the old people (for the rule test)
// TEST: qa/people-shots.js (everybody beside me, six action strips)
/* Two colours carry the whole picture: GOLD is me (clothes trim, outline, shots, shield), RED is an enemy (outline, lights, shots, the floor he is about to hit). Yellow stars over a head = helpless, hit him.
   The owner's sheets stay underneath: his cyan lights change hue, a line runs round the figure. Hooks: parts/street/purefoot.js calls PEOPLE.frame / under / mine / theirs / over. */
(function(){
if(!/[?&]street=new/.test(location.search)||/[?&]people=0/.test(location.search)||!window.FOOT||!FOOT._in||!FOOT.look||typeof ART==='undefined')return;
const F=FOOT,IN=F._in,SL=F.look,FL=470,abs=Math.abs,clamp=(v,a,b)=>v<a?a:v>b?b:v,sgn=v=>v<0?-1:1,ease=u=>1-(1-u)*(1-u);
const GOLD='#ffc23d',CREAM='#fff1c4',RED='#ff2b3e';
/* ----- one coloured copy of each sheet, built the first time it is asked for ----- */
const WHO=/^(kai|knife|gunman|bruiser|shield|ninja|hound|flamer)\//,SK=new Map(),TODO=new Map(),an0=ART.anim,mk=(w,h)=>{const v=document.createElement('canvas');v.width=w;v.height=h;return v;};
function skin(key,im){const m=ART.ANIM.s[key],me=key[0]==='k'&&key[1]==='a',[n,,w,h]=m,W=im.width,H=im.height,a=mk(W,H),g=a.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);const D=g.getImageData(0,0,W,H),d=D.data;
 for(let i=0;i<d.length;i+=4){if(d[i+3]<8)continue;let r=d[i],G=d[i+1],b=d[i+2];const mx=Math.max(r,G,b),mn=Math.min(r,G,b),c=mx-mn;
  if(me){if(G>=r&&b>r&&c>10){const t=c*1.15;r=mx*1.2;G=mn+t*.5;b=mn*.6;}   // his teal jacket and trim become amber
   r=r*1.5+14;G=G*1.42+10;b=b*1.35+8;}
  else{if(c>60&&b>r+30&&G>r+10&&mx>95){r=mx*1.1;G=mn*.5;b=mn*.6+18;}   // cyan lights become red lights
   else if(!(r>G*1.35&&r>b*1.25)){const y=(r+G+b)/3;r=y+(r-y)*.45;G=y+(G-y)*.45;b=y+(b-y)*.45;}   // other clothes go quiet grey, so nobody wears mine
   r=r*1.55+22;G=G*1.45+18;b=b*1.55+24;}
  d[i]=r;d[i+1]=G;d[i+2]=b;}
 g.putImageData(D,0,0);const s=mk(W,H),q=s.getContext('2d');q.drawImage(a,0,0);q.globalCompositeOperation='source-in';q.fillStyle=me?CREAM:RED;q.fillRect(0,0,W,H);
 const o=mk(W,H),c=o.getContext('2d'),R=me?3.6:3.8;for(let j=0;j<n;j++){c.save();c.beginPath();c.rect(j*w,0,w,h);c.clip();for(let k=0;k<12;k++)c.drawImage(s,j*w,0,w,h,j*w+Math.cos(k*.5236)*R,Math.sin(k*.5236)*R,w,h);c.drawImage(a,j*w,0,w,h,j*w,0,w,h);c.restore();}
 return o;}
ART.anim=function(key){const im=an0.apply(this,arguments);if(raw||!im||!im.width||!WHO.test(key))return im;const o=SK.get(key);if(o)return o;if(key.startsWith('kai/')||TODO.has(key)){const q=skin(key,im);SK.set(key,q);TODO.delete(key);return q;}TODO.set(key,im);return null;};   // mine while the run loads; an enemy's sheets one per picture (frame), but the one asked for a second time is needed now: never an invisible enemy
/* ----- frame: a lower drawn jump (the head stays in the picture), what is new since the last picture ----- */
let raw=0,last=null,now=0,dt=0,FXL=[],COR=[],GH=[],bombs=[],P=null,K=1;
const add=o=>{o.t=now;FXL.push(o);if(FXL.length>40)FXL.shift();};
const danger=e=>e.boss&&e.sbT>0||e.tele>0&&(e._tm||0)>.2,open=e=>!e.dead&&(e.state==='stun'||e.state==='open'&&e.id!=='gunner'||e._opn>now||e.open&&now-(e._so||0)<1.6);
const REACH={rusher:290,heavy:570,guard:130,sninja:300,sflamer:230},HOT=/^(lunge|charge|bash|dash|pounce|spray|sb_go)$/;
const reach=e=>e.id==='bigheavy'?({swing:130,charge:360,pound:560}[e.atk]||570):e.id==='shound'?abs(F.S.P.x+e.facing*130-e.x):REACH[e.id]||900;
function frame(S){P=S.P;K=SL.k;if(last!==S){last=S;FXL=[];COR=[];GH=[];bombs=[];now=S.time;S._pn={};for(const w of['knife','gunman','bruiser','shield'])for(const a of ART.FM[w]._all)ART.anim(w+'/'+a);}
 for(const[k,im]of TODO){TODO.delete(k);SK.set(k,skin(k,im));break;}
 const gap=S.time-now>.3;dt=clamp(S.time-now,0,.1);now=S.time;const n=S._pn;if(gap){n.b=n.gr=null;n.mel=P.mel;FXL=[];for(const e of S.E)if(e._hf)e._hf.seen=1;}   // time went by without a picture: old hits are not news
 const room=(FL-SL.t0)-14-1.06*64*K-(1-(P.z==null?1:P.z))*SL.band;SL.d0=56;SL.s=clamp((Math.min(room,1.25*64*K)-K*56)/88,.12,K);
 {const H=1.25*64*K,M=Math.max(.6*64*K,Math.min(H,FL-SL.t0-(SL.hudB||0)-1.12*64*K-(1-(P.z==null?1:P.z))*SL.band));n.low=(FL-SL.my(Math.min(FL,P.y)))*(1-M/H);}   // the head stays under the hearts panel
 for(const e of S.E){if(e.dead){if(!e._pc){e._pc=1;if(!e.gone&&e.seen){COR.push({t:now,e,id:e.id,x:e.x+(e._sx||0),z:e.z,h:e.h,f:e.facing,dir:sgn(e.x-P.x),far:n.boom>now-.2?70:34,s:{h:e.h,x:e.x,y:FL,z:e.z,facing:e.facing}});if(COR.length>8)COR.shift();}}continue;}
  if(e.tele>0){if(!(e._lt>0))e._tm=0;e._tm=Math.max(e._tm,e.tele);}e._lt=e.tele;
  if(danger(e)||HOT.test(e.state)&&e.id!=='gunner'){if(!e._l0||e._l0.f!==e.facing&&!HOT.test(e.state))e._l0={x:e.x,z:e.z,f:e.facing,r:reach(e)};const l=e._l0;l.z2=e.id==='shound'?(e.state==='pounce'?e.pz:P.z):e.id==='sninja'&&e.dz!=null?e.dz:l.z;if(e.id==='sninja')l.z=l.z2;}else e._l0=null;
  if(e.open&&!e._so){e._so=now;add({k:'shard',x:e.x+e.facing*16,y:e.y-40,z:e.z,m:.6});}
  const h=e._hf;if(h&&!h.seen){h.seen=1;const real=(h.hp-e.hp)/h.d>.5,x=e.x+(e._sx||0)+h.dir*(real?18:-.4*e.w),y=e.fly?e.y:e.y-e.h*.58;if(real){e._kt=now;e._kd=h.dir;}add({k:real?'hit':'clang',x,y,z:e.z,dir:h.dir,big:h.mel,m:real?.26:.3});}}
 if(P.onGround===false&&n.gr)add({k:'puff',x:P.x,y:FL,z:P.z,m:.32});if(P.onGround&&!n.gr&&n.gr!=null)add({k:'puff',x:P.x,y:FL,z:P.z,m:.34,big:1});n.gr=!!P.onGround;
 const g=S.gd;if(g){const b=g.blocks+g.parries;if(n.b!=null&&b>n.b)add({k:'block',x:P.x+P.facing*46,y:P.y-40,z:P.z,dir:P.facing,big:g.parries>n.p,m:.36});if(g.parries>n.p)for(const e of S.E)if(e._opn>now){e._kt=now;e._kd=P.facing;}n.b=b;n.p=g.parries;}
 if(P.mel>(n.mel||0)+1e-6){n.mt=now;n.md=P.facing;}n.mel=P.mel;
 if(P.dash>0){if(!(n.gt>now-.035)){n.gt=now;GH.push({t:now,x:P.x,y:P.y,z:P.z,f:P.facing,fa:P._fa,f0:P._f0});}}GH=GH.filter(q=>now-q.t<.26);
 for(const b of bombs)if(S.bombsL.indexOf(b)<0){n.boom=now;add({k:'boom',x:b.x,y:Math.min(b.y,FL-20),z:b.z,m:.5});}bombs=S.bombsL.slice();
 for(const f of S.fx)if(f.pic==='fx-ft-blood-spark')f.pic='';   // teal and pink splash: nobody knew what it was
 else if(f.pic==='fx-ft-dust'){f.pic='';if(P.dash>0&&!(n.dt>now-.2)){n.dt=now;add({k:'puff',x:P.x-P.facing*10,y:FL,z:P.z,m:.32,big:1});}}
 FXL=FXL.filter(f=>now-f.t<f.m);COR=COR.filter(q=>now-q.t<lies(q));apart(S);}
/* nobody stands exactly on somebody: only the picture moves aside, whoever is striking stays where he really is */
function apart(S){const A=S.E.filter(e=>!e.dead&&!e.fly),busy=e=>e.id!=='gunner'&&(danger(e)||HOT.test(e.state));for(const e of A)e._tx=0;const near=(a,b)=>abs((a.z==null?1:a.z)-(b.z==null?1:b.z))<.35;
 for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){const a=A[i],b=A[j],m=(a.id===b.id&&a.id==='gunner'?.33:.23)*K*(a.h+b.h),d=b.x+b._tx-a.x-a._tx;if(near(a,b)&&abs(d)<m){const s=sgn(d),v=(m-abs(d))/2;if(!busy(a))a._tx-=s*v;if(!busy(b))b._tx+=s*v;}}
 for(const e of A){const d=e.x+e._tx-P.x,m=(e.boss||e.id==='heavy'||e.id==='guard'?.3:.24)*K*(e.h+P.h);if(!HOT.test(e.state)&&near(e,P)&&abs(d)<m)e._tx+=sgn(d)*(m-abs(d));const s=e._sx||0;e._sx=s+clamp(clamp(e._tx,-90,90)-s,-260*dt,260*dt);}}
const lies=q=>q.id==='bigheavy'?30:/heavy|guard/.test(q.id)?1.7:1.1;   // the beaten boss stays on the ground: his fall has four pictures, cut off at .45 s he stood there like a statue
const fit=c=>{const l=F.S._pn&&F.S._pn.low;if(l>0)c.translate(0,l/(K*(.9+.1*(P.z==null?1:P.z))));};
const hf0=F.hitFeel;F.hitFeel=function(e,d,src){if(hf0)hf0.apply(this,arguments);if(e&&!e.dead&&d>0)e._hf={hp:e.hp+d,d,dir:src&&src.vx?sgn(src.vx):sgn(e.x-F.S.P.x),mel:!!(src&&src.melee)};};
/* ----- a figure: no shadow of its own (under() puts it on the ground), pushed back when hit, my jump and guard as clear poses ----- */
const REST={rusher:['jump','knife/jump'],gunner:['shoot','gunman/shoot']};   // standing still: the knife man lurks low, the gunman holds his pistol up, so their shapes differ
const WIND={rusher:['melee','knife/melee'],heavy:['melee','bruiser/melee'],guard:['melee','shield/melee'],sninja:['dash','ninja/dash'],shound:['bite','hound/bite'],sflamer:['spray','flamer/spray']};
const dw0=IN.drawWho;let deep=0;
IN.drawWho=function(c,who,pose,x,y,h,flip,t){const e=ART.fE,a=arguments;if(deep||!e||!F.S)return dw0.apply(this,a);if(e.dead&&e._pc)return;   // the fallen are drawn by under(), longer than the engine keeps them
 const sf=FA.shadow;deep++;FA.shadow=null;c.save();try{
  if(e===P){if(P._gd&&!(P.hurtT>0)){P._xa='melee';P._fa='kai/melee';P._f0=t-9;P._pg=1;}else if(P._pg){P._pg=0;P._fa=null;}   // fists up behind the shield
   if(!P.onGround&&P.hp>0&&!(P.hurtT>0)){const u=clamp(P.vy/740,-1,1),f=P.facing;c.translate(x,y-h*.5);c.rotate(f*(u<0?.2:-.1));c.scale(1-.07*abs(u),1+.1*abs(u));c.translate(-x,-y+h*.5);}}
  else{const w=!e.dead&&(danger(e)?WIND[e.id]:pose==='idle'&&REST[e.id]);if(w){a[2]=w[0];e._fa=w[1];e._f0=t;}else if(e.id==='heavy'&&e.state==='charge')a[2]='melee';}
  if(e!==P&&e._kt>now-.22){const k=1-(now-e._kt)/.22;c.translate(e._kd*13*k,0);c.translate(x,y);c.rotate(e._kd*.16*k);c.translate(-x,-y);}
  if(e!==P&&(e.boss||e.id==='heavy'||e.id==='guard'))a[8]=e.def.c;   // shot at without a pause a big man was white all the time: "is that the same one?"
  dw0.apply(this,a);}finally{c.restore();deep--;FA.shadow=sf;}};
const GREY={};function dust(id){if(id in GREY)return GREY[id];const im=ART.img&&ART.img(id);if(!im||!im.width)return null;const v=mk(im.width,im.height),g=v.getContext('2d');g.drawImage(im,0,0);const D=g.getImageData(0,0,v.width,v.height),d=D.data;for(let i=0;i<d.length;i+=4){const m=Math.max(d[i],d[i+1],d[i+2]);d[i]=214;d[i+1]=206;d[i+2]=192;d[i+3]=Math.min(d[i+3],m*1.1);}g.putImageData(D,0,0);return GREY[id]=v;}   // the owner's dust is pink light on black: as grey dust nobody takes it for a flame
/* ----- under the figures: the floor that is about to be hit, a shadow for everybody, the fallen, my trail ----- */
const floorY=z=>FL-(1-(z==null?1:z))*SL.band;
function oval(c,x,y,rx,ry,f,s,w){c.beginPath();c.ellipse(x,y,rx,ry,0,0,6.283);if(f){c.fillStyle=f;c.fill();}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke();}}
function lane(c,e){const hot=HOT.test(e.state),p=hot?1:clamp(e.boss?1-e.sbT/1.1:1-e.tele/(e._tm||1),0,1),l0=e._l0,r=l0.r,y=floorY(l0.z),b=Math.max(13,SL.band*.15),both=e.atk==='pound'&&e.boss;
 for(const f of both?[-1,1]:[l0.f]){const thin=e.id==='gunner'?.35:1,S=F.S,vw=IN.L().vw,end=clamp(l0.x+f*r,S.camX-80,S.camX+vw+80),L=Math.max(20,abs(end-l0.x));c.save();c.translate(l0.x,y);c.transform(f,(floorY(l0.z2)-y)/L,0,1,0,0);
  const sl=b*.35*thin,B=b*thin,box=l=>{c.beginPath();c.moveTo(-sl,-B);c.lineTo(l-sl,-B);c.lineTo(l+sl,B);c.lineTo(sl,B);c.closePath();};
  box(L);c.fillStyle='rgba(255,30,50,.2)';c.fill();c.lineWidth=2.5;c.strokeStyle='rgba(255,70,80,.95)';c.stroke();box(L*p);c.fillStyle='rgba(255,30,50,'+(hot?.6:.42)+')';c.fill();
  c.clip();c.strokeStyle='rgba(255,235,225,.8)';c.lineWidth=4;c.lineJoin='miter';for(let q=34;q<L*p;q+=46){c.beginPath();c.moveTo(q-9,-B*.55);c.lineTo(q+3,0);c.lineTo(q-9,B*.55);c.stroke();}c.restore();}}
function under(c,k,at){const S=F.S;c.save();for(const e of S.E)if(!e.dead&&!e.hid&&e._l0)lane(c,e);
 for(const b of S.bombsL){const y=floorY(b.z);oval(c,b.x,y,20,6,'rgba(0,0,0,.55)');}
 for(const o of S.E.concat(P)){if(o.dead)continue;const y=floorY(o.z),up=clamp((FL-o.y)/144,0,1),w=(o===P?.36:.3*Math.max(1,o.w/34)+.1)*o.h*K*(1-.3*up),x=o.x+(o===P?0:o._sx||0);
  const g=c.createRadialGradient(0,0,0,0,0,w);g.addColorStop(0,'rgba(0,0,0,.92)');g.addColorStop(.6,'rgba(0,0,0,.62)');g.addColorStop(1,'rgba(0,0,0,0)');if(o===P)oval(c,x,y+1,w*1.1,w*.27,'rgba(255,190,70,.2)',GOLD,2.5);c.save();c.translate(x,y+1);c.scale(1,.24);c.fillStyle=g;c.fillRect(-w,-w,2*w,2*w);c.restore();}
 for(const q of COR){const u=now-q.t,s=q.s,m=ease(clamp(u/.4,0,1));SL.z=q.z;const x=q.x+q.dir*q.far*m,y=FL-Math.sin(Math.PI*clamp(u/.4,0,1))*(q.far>50?20:0);oval(c,x,floorY(q.z)+1,.42*q.h*K,.08*q.h*K,'rgba(0,0,0,.5)');at(c,x,y,k);c.globalAlpha*=clamp((lies(q)-u)/.4,0,1);s._pc=0;c.filter='brightness(.95) saturate(.5)';raw=1;ART.fE=s;const sf=FA.shadow;FA.shadow=null;deep++;try{dw0.call(IN,c,q.id,'die',x,y,q.h,q.f<0,Math.min(u,/heavy/.test(q.id)?1.2:.45),'#fff');}finally{raw=0;deep--;FA.shadow=sf;ART.fE=null;c.restore();}}
 for(const q of GH){const a=1-(now-q.t)/.26;SL.z=q.z;at(c,q.x,q.y,k);c.globalAlpha=.75*a;const s={h:P.h,facing:q.f,_xa:'dash',_fa:q.fa,_f0:q.f0},sf=FA.shadow;FA.shadow=null;ART.fE=s;deep++;try{dw0.call(IN,c,'kai','run-a',q.x,q.y,P.h,q.f<0,q.t,'#fff');}finally{deep--;FA.shadow=sf;ART.fE=null;c.restore();}}
 SL.z=null;c.restore();}
/* ----- shots: mine a long thin gold needle, theirs a thick red bolt with a tail ----- */
function mine(c,b){if(b.kind!=='bul'&&b.kind!=='pel'&&b.kind!=='b')return AH.ftBul(c,b);const L=b.kind==='pel'?13:24;c.save();c.translate(b.x,b.y);c.rotate(Math.atan2(b.vy,b.vx));
 const g=c.createLinearGradient(-L*1.6,0,L*.5,0);g.addColorStop(0,'rgba(255,190,50,0)');g.addColorStop(1,'#ffc23d');c.fillStyle=g;c.beginPath();c.moveTo(-L*1.6,0);c.lineTo(L*.2,-2.6);c.lineTo(L*.6,0);c.lineTo(L*.2,2.6);c.fill();c.fillStyle='#fffbe6';c.fillRect(-L*.3,-.9,L*.8,1.8);c.restore();}
function theirs(c,b){const by=(P.x-b.x)*sgn(b.vx);if(by<-120)return;c.save();if(by<-50)c.globalAlpha=(by+120)/70;c.translate(b.x,b.y);c.rotate(Math.atan2(b.vy,b.vx));   // a shot that has passed me is no news
 const g=c.createLinearGradient(-62,0,6,0);g.addColorStop(0,'rgba(255,30,50,0)');g.addColorStop(.75,'#ff2b3e');g.addColorStop(1,'#ff6a5a');c.fillStyle=g;c.beginPath();c.moveTo(-62,0);c.lineTo(2,-3.4);c.lineTo(9,0);c.lineTo(2,3.4);c.fill();c.fillStyle='#fff';c.fillRect(-12,-1.2,17,2.4);c.restore();}
/* ----- over the figures: the warning over a head, stars over the helpless, what my press did ----- */
function star(c,x,y,r,n,f,rot,inn){c.beginPath();for(let i=0;i<2*n;i++){const a=(rot||0)+i*Math.PI/n,q=i%2?r*(inn||.42):r;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q);}c.closePath();c.fillStyle=f;c.fill();}
function over(c,k,at){const S=F.S,n=S._pn;c.save();
 for(const e of S.E){if(e.dead||e.hid)continue;const x=e.x+(e._sx||0),top=e.h*1.06;SL.z=e.z;
  if(danger(e)&&!e.boss){const p=clamp((e._tm-e.tele)/.08,0,1);at(c,x,e.y,k);c.translate(x,e.y-top-11);c.scale(.4+.2*p,.4+.2*p);c.beginPath();c.moveTo(0,-13);c.lineTo(13,9);c.lineTo(-13,9);c.closePath();c.lineJoin='round';c.lineWidth=5;c.strokeStyle='#fff';c.stroke();c.fillStyle=RED;c.fill();c.fillStyle='#fff';c.fillRect(-1.7,-6,3.4,8);c.fillRect(-1.7,4,3.4,3.2);c.restore();
   if(e.id==='gunner'){at(c,x,e.y,k);const y=e.y-e.h*.66;c.strokeStyle='rgba(255,60,70,.85)';c.lineWidth=1.4;c.setLineDash([7,4]);c.beginPath();c.moveTo(x+e.facing*20,y);c.lineTo(x+(P.x-x)/k,y);c.stroke();c.setLineDash([]);c.restore();}}
  else if(open(e)){at(c,x,e.y,k);for(let i=0;i<3;i++){const a=now*5+i*2.094;star(c,x+Math.cos(a)*17,e.y-top-2+Math.sin(a)*5,6.5,5,'#1a1206',a);star(c,x+Math.cos(a)*17,e.y-top-2+Math.sin(a)*5,5,5,'#ffe14a',a);}c.restore();}}
 SL.z=P.z;
 if(P.dash>0){at(c,P.x,P.y,k);c.strokeStyle=CREAM;c.lineCap='round';for(let i=0;i<5;i++){c.globalAlpha=.85-.1*i;c.lineWidth=2.4-.3*i;const y=P.y-10-i*11,l=34+((i*37)%23);c.beginPath();c.moveTo(P.x-P.facing*(16+i%2*8),y);c.lineTo(P.x-P.facing*(16+l),y);c.stroke();}c.restore();}
 const kf=now-(n.mt==null?-9:n.mt);if(kf<.24&&P.hp>0){const f=n.md,u=clamp((kf-.02)/.1,0,1),a1=-1.35+2.15*ease(u);at(c,P.x,P.y,k);c.translate(P.x+f*4,P.y-42);c.scale(f,1);   // the KNIFE button: his sheets are two punches and a kick, so only the moon the blow cuts (a painted blade confused strangers)
   c.globalAlpha=1-clamp((kf-.13)/.11,0,1);c.beginPath();c.arc(4,0,35,-1.35,a1);c.arc(-3,-1,34.5,a1*.92,-1.28,true);c.closePath();const g=c.createLinearGradient(0,-34,0,30);g.addColorStop(0,'rgba(255,194,61,.1)');g.addColorStop(1,'#fffdf0');c.fillStyle=g;c.fill();c.restore();}
 if(P._gd){at(c,P.x,P.y,k);const x=P.x+P.facing*21,y=P.y-34;c.translate(x,y);c.scale(P.facing,1);const pt=()=>{c.beginPath();c.moveTo(-4,-29);c.quadraticCurveTo(11,-22,11,0);c.quadraticCurveTo(11,22,-4,29);c.quadraticCurveTo(3,0,-4,-29);c.closePath();};pt();c.fillStyle='rgba(255,205,90,.5)';c.fill();c.save();c.clip();c.globalAlpha=.8;if(ART.anim('fx-shield/glow'))ART.drawAnim(c,'fx-shield/glow',now,-14,0,74/389,false);c.restore();pt();c.lineWidth=3;c.strokeStyle=CREAM;c.stroke();c.restore();}
 for(const b of S.bombsL){SL.z=b.z;at(c,b.x,b.y,k);for(let i=1;i<6;i++){const q=b.t-i*.035;if(q<0)break;c.globalAlpha=.7-.12*i;oval(c,b.x-b.vx*i*.035/k,b.y-(b.vy*i*.035)*.55,2.4-.3*i,2.4-.3*i,GOLD);}c.globalAlpha=1;oval(c,b.x,b.y,5.6,5.6,'#20140a',GOLD,1.8);star(c,b.x+3,b.y-7,3.6+Math.sin(now*50),4,'#fff',now*9);c.restore();}
 for(const f of FXL){const u=(now-f.t)/f.m,a=1-u;SL.z=f.z;at(c,f.x,f.y,k);c.translate(f.x,f.y);
  if(f.k==='hit'){const r=(f.big?18:14)*(.6+.6*ease(u));c.globalAlpha=clamp(a*1.6,0,1);star(c,0,0,r,6,GOLD,.3+f.t);star(c,0,0,r*.6,6,'#fff',.3+f.t);c.strokeStyle=CREAM;c.lineWidth=2.4;for(let i=-1;i<2;i++){const q=i*.6;c.beginPath();c.moveTo(f.dir*Math.cos(q)*r*.9,Math.sin(q)*r*.9);c.lineTo(f.dir*Math.cos(q)*r*(1.2+u),Math.sin(q)*r*(1.2+u));c.stroke();}}
  else if(f.k==='clang'){c.globalAlpha=a;c.strokeStyle='#dfe9f5';c.lineWidth=3;c.beginPath();c.arc(f.dir*10,0,18+5*u,f.dir>0?2.2:-.94,f.dir>0?4.08:.94);c.stroke();c.lineWidth=2;for(let i=0;i<4;i++){const q=(f.dir>0?Math.PI:0)+(i-1.5)*.7;c.beginPath();c.moveTo(Math.cos(q)*(6+18*u),Math.sin(q)*(6+18*u));c.lineTo(Math.cos(q)*(12+26*u),Math.sin(q)*(12+26*u));c.stroke();}}
  else if(f.k==='block'){const r=f.big?24:18;c.globalAlpha=a;star(c,f.dir*6,0,r*.55*(.7+.5*u),8,'#fff',.2,.5);c.strokeStyle=GOLD;c.lineWidth=4*a+1;c.beginPath();c.arc(0,0,r*(.8+.9*u),f.dir>0?-1.1:2.04,f.dir>0?1.1:4.24);c.stroke();}
  else if(f.k==='puff'){c.globalAlpha=.75*a;const w=f.big?1.3:1;const q=dust('fx-ft-dust'),l=30*w*(.7+.5*u);if(q)for(const s of[-1,1]){c.save();c.translate(s*(12+20*u*w),-l*.26);c.scale(s,1);c.drawImage(q,-l/2,-l*.4,l,l*.7);c.restore();}}
  else if(f.k==='shard'){c.globalAlpha=a;for(let i=0;i<8;i++){const q=i*.785+.3;c.save();c.translate(Math.cos(q)*44*u,Math.sin(q)*34*u+40*u*u);c.rotate(q+u*6);c.fillStyle=i%2?'#fff':'#ff8a92';c.fillRect(-5,-3,10,6);c.restore();}}
  else if(f.k==='boom'){if(u<.3){c.globalAlpha=1-u*2.5;oval(c,0,0,54*(.4+2*u),46*(.4+2*u),'#fff6d0');}c.globalAlpha=1;const s=ART.ANIM.s['fx-boom-medium-fire/burst'];if(s&&ART.anim('fx-boom-medium-fire/burst'))ART.drawAnim(c,'fx-boom-medium-fire/burst',u*s[0]/s[1],0,-14,128/s[3],false);}
  c.restore();}
 SL.z=null;c.restore();}
/* a picture that fails must never stop the game */
const safe=f=>function(){try{return f.apply(this,arguments);}catch(x){if(!PEOPLE.err){PEOPLE.err=String(x&&x.stack||x).slice(0,400);console.warn('people: '+PEOPLE.err);}}};
const PEOPLE=window.PEOPLE={frame:safe(frame),fit:safe(fit),under:safe(under),mine:safe(mine),theirs:safe(theirs),over:safe(over),err:'',ms:0};
})();
