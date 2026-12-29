// PURPOSE: ROOM on the 3D street: foes come from 14 m, stop at 5 m, threaten, then come one at a time; the others keep 4 to 7 m; Kai's pistol carries 8 m
// FLAG: room (on with ?street=new&sky=avenue as long as the 3D street lives; ?room=0 = as before, ?room=1 = also without a graphics card, for the robots)
// TEST: games-src/orch/play-judge.cjs (foot), qa/street-way.js with Q='look=new&sky=avenue&room=1' (balance)
/* ---------- ROOM (owner, 29 Dec: "enemies way too close"). Cause: the rules lived in the old flat view. On a phone that view is 6 m of road: foes were made at its edge, clamped into it,
   and stood at arm's length 0.8 s later, although the 3D camera looks down the whole street. Now the rules have 21 m (F.ROOM, foot.js viewW) and every foe has a way:
     come (3 s, from 14.5 m to his ring) -> threat (he stands and shows his weapon) -> wait (sways on his ring until it is his turn) -> free (his own ai, unchanged) -> back to wait when another waits longer.
   One man at a time may leave the ring. Gunmen never leave it: they shoot from it. 62 road units = 1 m of the picture. ---------- */
(function(){
if(!RET.streetnew||!window.FOOT||!FOOT.WAY||!FOOT._in)return;
const Q=new URLSearchParams(location.search);if(RET.room===undefined)RET.room=Q.get('room')!=='0'&&(Q.get('sky')==='avenue'||Q.get('room')==='1');if(!RET.room)return;
const F=FOOT,ST=F.STAGES.zeil,FE=window.FOOT_ENEMIES,M=62,FL=470,abs=Math.abs,sgn=v=>v<0?-1:1,clamp=(v,a,b)=>v<a?a:v>b?b:v,rnd=(a,b)=>a+Math.random()*(b-a);
const R=F.RM={WIDE:21*M,FAR:14.5*M,COME:3,THREAT:.8,RANGE:8*M,REST:.45,
  RING:{rusher:5,guard:4.9,heavy:4.9,shound:5.4,sninja:5,gunner:6.6},STEP:.95,   // metres to his ring; each further man stands STEP behind
  LANE:[.62,.12,.95,.36,.78]};
const alive=()=>Q.get('room')==='1'||!(window.FILMV&&FILMV.why||window.AVST&&AVST.why);
const on=()=>!!F.ROOM&&F.S&&F.S.st===ST;
NR.on('footStart',()=>{F.ROOM=F.S.st===ST&&alive()?R.WIDE:0;});NR.on('footEnd',()=>{F.ROOM=0;});
/* a new foe stands down the street in front of him (or behind him: the edge arrow shows it) */
const sp0=F.env.spawn;F.env.spawn=function(id,x){const e=sp0.apply(this,arguments);if(!e||!on()||e.boss||!R.RING[id])return e;const S=F.S,P=S.P,s=x<P.x?-1:1,used=S.E.filter(q=>q!==e&&!q.dead&&q._rm&&q._rm.s===s).map(q=>q._rm.i);let i=0;while(used.includes(i))i++;
  e.x=s>0?Math.min(P.x+R.FAR,S.camX+F.ROOM-e.w):Math.max(P.x-R.FAR*.55,S.camX+e.w);
  const pack=id==='gunner'&&S.way&&S.way.packing,ring=(pack?4.1+i*.55:R.RING[id]+i*R.STEP)*M;e._rm={ph:'come',i,s,ring,z:R.LANE[i%5],t:0,x0:e.x,v:0,rx:0,rt:0,w:0};e.z=e.hz=e._rm.z;return e;};
const ATK=/^(crouch|lunge|wind|bash|charge|dash|pounce|set|pop)$/,busy=e=>e.tele>0||ATK.test(e.state),fixed=e=>busy(e)||e.open||/^(open|stun|rest|rec|bite)$/.test(e.state)||e._opn>F.S.time;
const near=e=>abs(e.x-F.S.P.x);
/* whose turn: nobody new while one is out; then the one who waited longest */
function turn(S){if(S._rmT===S.time)return;S._rmT=S.time;const L=S.E.filter(e=>!e.dead&&!e.boss&&e._rm&&e.id!=='gunner'),out=L.find(e=>e._rm.ph==='free'),wait=L.filter(e=>e._rm.ph==='wait');
  if(out){const m=out._rm;if(busy(out))m.did=1;else if(m.did&&!fixed(out)&&wait.length){m.ph='wait';m.w=S.time;m.did=0;S._rmN=S.time+R.REST;}return;}
  if(!wait.length||S.time<(S._rmN||0))return;const e=wait.sort((a,b)=>(near(a)<2.4*M?-1:0)-(near(b)<2.4*M?-1:0)||a._rm.w-b._rm.w)[0];e._rm.ph='free';e._rm.did=0;e.seenAt2=S.time;e.cd=Math.min(e.cd||0,.3);}   // seenAt2: he tires from here on, not while he waits
for(const id in R.RING){const d=FE[id];if(!d||d._room)continue;d._room=1;const a0=d.ai;d.ai=function(e,dt,env){const m=e._rm,S=F.S;if(!on()||!m||e.dead||e.state==='dead')return a0.apply(this,arguments);
  const P=S.P,dx=e.x-P.x,s=m.s=sgn(dx)||1;turn(S);
  if(!m.in){m.in=1;const x=e.x;a0.apply(this,arguments);e.x=x;}   // his own ai sets him up once
  if(m.ph==='free'||id==='gunner'&&m.ph==='shoot'){if(id!=='gunner'){a0.apply(this,arguments);return;}
    const x=e.x;e.seenAt2=S.time;a0.apply(this,arguments);e.z=m.z=clamp(e.z,0,1);const want=P.x+s*(m.ring+m.rx);e.x=x;if(!busy(e)){sway(e,m,dt);const v=clamp((want-x)*2,-90,90);if(abs(want-x)>8){e.x+=v*dt;e.vx=v;}else e.vx=0;}else e.vx=0;return;}
  e.sT+=dt;e.y=FL;e.tele=0;e.facing=-s;m.t+=dt;let v=0;const d=abs(dx);
  if(m.ph==='come'){if(!m.v)m.v=clamp((d-m.ring)/R.COME,120,270);v=-s*m.v;if(d<=m.ring){m.ph='threat';m.t=0;e._thr=S.time+R.THREAT;}}
  else if(m.ph==='threat'){if(m.t>=R.THREAT){m.ph=id==='gunner'?'shoot':'wait';m.w=S.time;m.t=0;}}
  else{sway(e,m,dt);const w=P.x+s*(m.ring+m.rx)-e.x;v=clamp(w*1.6,d<3.6*M?-230:-120,d<3.6*M?230:120);if(abs(w)<6)v=0;}
  const lo=S.camX+e.w/2,hi=S.camX+F.ROOM-e.w/2;e.x=clamp(e.x+v*dt,Math.min(lo,e.x),Math.max(hi,e.x));e.vx=v;e.z+=clamp(m.z+(m.zz||0)-e.z,-.42*dt,.42*dt);};}
function sway(e,m,dt){m.rt-=dt;if(m.rt<=0){m.rt=rnd(1,2);m.rx=rnd(-.35,.35)*M;m.zz=rnd(-.09,.09);}}
const ps=F.post;F.post=function(S,dt){if(ps)ps.apply(this,arguments);if(F.ROOM&&!alive())F.ROOM=0;if(!on())return;const P=S.P;
  for(const e of S.E){const m=e._rm;if(m&&!e.dead&&m.ph!=='free'){const z=clamp(m.z+(m.zz||0),0,1);if(id0(e)&&e.tele>0)continue;m.cz=(m.cz==null?e.z:m.cz)+clamp(z-(m.cz==null?e.z:m.cz),-.42*dt,.42*dt);e.z=m.cz;}else if(m)m.cz=e.z;
    if(e.boss&&!e.dead&&/^(in|walk)$/.test(e.state)&&abs(e.x-P.x)>5.2*M)e.x+=sgn(P.x-e.x)*130*dt;}   // the doorman crosses the same 14 m on his feet, not in 8 s
  for(const b of S.pb){if(b._x0==null)b._x0=b.x;if(/^(bul|pel)$/.test(b.kind)&&abs(b.x-b._x0)>R.RANGE){b.life=0;b.spent=1;}}};   // a pistol ball carries 8 m
const id0=e=>e.id==='gunner';
})();
