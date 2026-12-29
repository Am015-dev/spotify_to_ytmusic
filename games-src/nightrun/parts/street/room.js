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
const R=F.RM={WIDE:22.5*M,FAR:15.3*M,COME:3,THREAT:.8,RANGE:8*M,THROW:1.35,SLOW:.3,OFF_:{guard:104,heavy:112},REST:.45,
  RING:{rusher:5,guard:4.9,heavy:4.9,shound:5.4,sninja:5,gunner:5.6},STEP:.95,   // metres to his ring; each further man stands STEP behind
  EYE:3.95,OFF:.97,SIDE:.09,OUT:6,FAN:[-6.2,-.2,4.6,-11]};   // the eye stands EYE metres behind him and OFF to his right; each man walks on his own ray of that fan (degrees), so nobody hides behind Kai or another man
// a phone held upright has room for the attacker and one more beside Kai; the group for the bomb stands behind, all three fit
R.max=()=>{const L=F._in.L();return L&&L.mode==='port'?2:3;};R.FAN2=[-6.2,2.2,4.6,-11];R.FAN3=[-6.2,-1.7,4.6,-11];
F.BRAKE=Q.get('brake')==='1'?[.18,.18]:0;   // ?brake=1: seconds to stop from a run and to turn round in it (foot.js brakes). Off: play-judge is red with it (proof/move/OPEN.md 1). Good robots arriving of 160: .15 to stop 139, .18: 149, off 144
const Pz=()=>F.S.P.z==null?.6:F.S.P.z;
// his lane (0 = houses, 1 = front, 4.2 m wide) from his ray and his distance
const NEAR={rusher:2.7,guard:2.6,heavy:4.3,shound:4.2,sninja:3.4},SLOWV=95,HOLD=.8,REEL=2.8*M,CREEP=1.95*M,first=m=>m.tag&&!m.nr&&R.max()<3,FG=()=>F.FG&&F.ROOM;   // REEL: the shield man goes back that far after his blow, blocked or not, so he stands beside Kai in the picture and not behind him; CREEP: so near he comes behind the shield before he winds up, and stands (only a Kai who backs away more than .35 m is followed); first = his first blow out of the garage, on a phone: he shows it from 3.6 m, where one sees all of him, and comes on faster
  // the dog does not leap before all of it stands in the picture: it backs off until it does (1.5 s longer at most)
  // fights.js: he walks up slowly, stands and shows the blow for .8 s with a sound, only then his own ai strikes
const lane=(m,d)=>{const l=clamp(Pz()+(Math.tan((m.pack?R.FAN3:R.max()>2?R.FAN:R.FAN2)[Math.min(3,m.r||0)]*Math.PI/180)*(d/M+R.EYE)+R.OFF)/4.2,0,1);return R.max()<3&&Pz()<.3&&l<Pz()+.1?Pz()+.3:l;};   // a phone, Kai himself at the houses: no room on that side, they stood behind his back

// with room he can shoot longer before they are there: more of them, not nearer ones [beat, foe, seconds later]
const MORE=[[2,'rusher',.5],[2,'rusher',1.6],[4,'rusher',1.2],[6,'rusher',1.4],[10,'rusher',1],[10,'rusher',3.4],[13,'rusher',1.5]];for(const[i,id,t]of MORE)F.WAY.BEATS[i].more=(F.WAY.BEATS[i].more||[]).concat([[id,t]]);
const alive=()=>Q.get('room')==='1'||!(window.FILMV&&FILMV.why||window.AVST&&AVST.why);
const on=()=>!!F.ROOM&&F.S&&F.S.st===ST;
// the clock waits for the first picture of the street (15 s at most): on a slow machine the first man came while it was still dark
let t0=0;F.waitPic=S=>S.time===0&&!S.sim&&S.st===ST&&!!window.AVST&&AVST.want()&&!AVST.live&&performance.now()-t0<15000;
const GR=F.GD.REACH;NR.on('footStart',()=>{t0=performance.now();F.ROOM=F.S.st===ST&&alive()?R.WIDE:0;F.GD.REACH=F.ROOM?130:GR;});NR.on('footEnd',()=>{F.ROOM=0;});
/* a new foe stands down the street in front of him (or behind him: the edge arrow shows it) */
const ringOf=(id,pack,r)=>(pack?4.1+r*.5:R.RING[id]+r*R.STEP)*M;
const sp0=F.env.spawn;F.env.spawn=function(id,x){const e=sp0.apply(this,arguments);if(!e||!on()||e.boss||!R.RING[id])return e;const S=F.S,P=S.P,s=x<P.x?-1:1,used=S.E.filter(q=>q!==e&&!q.dead&&q._rm&&q._rm.s===s);
  e.x=s>0?Math.min(P.x+R.FAR,S.camX+F.ROOM-e.w):Math.max(P.x-R.FAR*.55,S.camX+e.w);
  const pack=id==='gunner'&&S.way&&S.way.packing,r=used.length;e._rm={ph:'come',r,s,pack,ring:ringOf(id,pack,r),t:0,v:0,rx:0,rt:0,w:0};e.z=e.hz=lane(e._rm,near(e));return e;};
const ATK=/^(crouch|lunge|wind|bash|charge|dash|pounce|set|pop)$/,busy=e=>e.tele>0||ATK.test(e.state),fixed=e=>busy(e)||e.open||/^(open|stun|rest|rec|bite)$/.test(e.state)||e._opn>F.S.time;
const near=e=>abs(e.x-F.S.P.x),hid=e=>!!(window.AVST&&AVST.on)&&!AVST.on(e,.8);
/* whose turn: nobody new while one is out; then the one who waited longest */
function turn(S){if(S._rmT===S.time)return;S._rmT=S.time;for(const s of[-1,1])S.E.filter(e=>!e.dead&&e._rm&&e._fx==null&&e._rm.s===s).sort((a,b)=>a._rm.r-b._rm.r).forEach((e,i)=>{const m=e._rm;m.r=i;m.ring=ringOf(e.id,m.pack,i)*(m.nr?.74:1);});   // one is down: the others move up one place, nobody crosses
  const L=S.E.filter(e=>!e.dead&&!e.boss&&e._rm&&e.id!=='gunner'),out=L.find(e=>/^(near|hold|free)$/.test(e._rm.ph)&&!(e._rm.split&&S.time-e._rm.f0>1.1+(F.BRAKE?F.BRAKE[0]:0)&&L.some(q=>q._rm.split&&q._rm.ph==='wait'))),wait=L.filter(e=>e._rm.ph==='wait');
  if(out){const m=out._rm;if(m.ph!=='free')return;if(busy(out))m.did=1;else if(m.s0*(out.x-S.P.x)<-20&&!fixed(out)){m.ph='round';m.did=0;m.t=0;}   // he ran past Kai: he walks round him, back to where one sees him
    else if(FG()&&m.did&&!fixed(out)&&!m.split){m.nr=1;m.ph='wait';m.w=S.time;m.did=0;S._rmN=S.time+R.REST;}   // after each blow he goes back to his place: so every blow is announced
    else if(m.did&&!fixed(out)&&wait.length&&S.time-m.f0>R.OUT){m.ph='wait';m.w=S.time;m.did=0;S._rmN=S.time+R.REST;}return;}
  if(!wait.length||S.time<(S._rmN||0))return;const e=wait.sort((a,b)=>(near(a)<2.4*M?-1:0)-(near(b)<2.4*M?-1:0)||a._rm.r-b._rm.r||a._rm.w-b._rm.w)[0],o=S.E.find(q=>q!==e&&!q.dead&&q._rm&&q._rm.s===e._rm.s&&!q._rm.r);if(o){o._rm.r=e._rm.r;e._rm.r=0;}e._rm.ph=FG()?'near':'free';e._rm.t=0;e._rm.did=0;e._rm.f0=S.time;e._rm.s0=e.x<S.P.x?-1:1;if(!e._rm.f1||!FG())e.seenAt2=S.time;e._rm.f1=1;e.cd=Math.min(e.cd||0,.3);}   // seenAt2: he tires from here on, not while he waits
for(const id in R.RING){const d=FE[id];if(!d||d._room)continue;d._room=1;const a0=d.ai;d.ai=function(e,dt,env){const m=e._rm,S=F.S;if(!on()||!m||e.dead||e.state==='dead')return a0.apply(this,arguments);
  const P=S.P,dx=e.x-P.x,s=m.s=m.ph==='round'?m.s0:sgn(dx)||1;turn(S);
  if(!m.in){m.in=1;const x=e.x;a0.apply(this,arguments);e.x=x;}   // his own ai sets him up once
  if(m.ph==='free'||id==='gunner'&&m.ph==='shoot'){if(id!=='gunner'){if(id==='shound'&&e.state==='set'&&e.sT>.35&&(m.ow=(m.ow||0)+dt)<1.5&&hid(e)){e.x+=s*110*dt;a0.call(this,e,0,env);return;}if(e.state!=='set')m.ow=0;a0.apply(this,arguments);return;}
    const x=e.x;e.seenAt2=S.time;a0.apply(this,arguments);const want=P.x+s*(m.ring+m.rx);e.x=x;if(!busy(e)){if(e.cd>0)e.cd+=dt*R.SLOW;sway(e,m,dt);const v=clamp((want-x)*2,-90,90);if(abs(want-x)>8){e.x+=v*dt;e.vx=v;}else e.vx=0;}else e.vx=0;return;}
  if(FG()&&!m.f1){e.seenAt2=S.time;e.tired=false;}   // false, not undefined: hittable() asks for exactly that, so a dog that had not struck yet was shot at 6 m and its fight lasted a second
  e.sT+=dt;e.y=FL;e.tele=0;e.facing=dx<0?1:-1;m.t+=dt;let v=0;const d=abs(dx);
  if(m.ph==='come'){if(!m.v)m.v=clamp((d-m.ring)/R.COME,120,270);v=-s*m.v;if(d<=m.ring){m.ph='threat';m.t=0;e._thr=S.time+R.THREAT;}}
  else if(m.ph==='threat'){if(m.t>=R.THREAT){m.ph=id==='gunner'?'shoot':'wait';m.w=S.time;m.t=0;}}
  else if(m.ph==='hid'){if(m.t>=F.FG.HID||d<3.8*M)F.FG.burst(e,m);}
  else if(m.ph==='near'){const to=(id==='guard'&&first(m)?3.6:NEAR[id])*M,vm=d<to?170:SLOWV,h=S.time-(m.nt||0)<.2?S.time-m.nt:dt;if(m.t<=dt*1.5)m.nx=e.x;m.nt=S.time;m.nx+=clamp((P.x+s*to-m.nx)*4,-vm,vm)*h;e.x=m.nx;e.vx=-s*vm;   // he walks into the fire: hits shake him, they do not hold him off for ever
    if(abs(d-to)<14||m.t>4){m.ph='hold';m.t=0;m.h0=S.time;e._thr=S.time+HOLD;if(window.FTX)FTX.play('threat');}return;}
  else if(m.ph==='hold'){const out=id==='shound'&&S.time-m.h0<HOLD+1.5&&hid(e);if(out)v=s*110;if(id==='guard'&&FG()){const vm=first(m)?170:95,h=S.time-(m.nt||0)<.2?S.time-m.nt:dt;m.nt=S.time;m.nx+=clamp((P.x+s*CREEP-m.nx)*7,-vm,vm)*h;e.x=m.nx;e.vx=0;}   /* he closes in while the word is up already, so that he stands through his whole wind-up */
    if(S.time-m.h0>=HOLD&&!out){m.ph='free';m.f0=S.time;if(id==='guard'){e.state='wind';e.sT=0;e.facing=-s;e.cd=0;}}}
  else if(m.ph==='round'){v=s*250;if(dx*s>0&&d>=m.ring*.8||m.t>3){m.ph='wait';m.w=S.time;}}
  else{sway(e,m,dt);const w=P.x+s*(m.ring+m.rx)-e.x;v=clamp(w*1.6,d<3.6*M?-230:-120,d<3.6*M?230:120);if(abs(w)<6)v=0;}
  const lo=S.camX+e.w/2,hi=S.camX+F.ROOM-e.w/2;e.x=clamp(e.x+v*dt,Math.min(lo,e.x),Math.max(hi,e.x));e.vx=v;};}
function sway(e,m,dt){m.rt-=dt;if(m.rt<=0){m.rt=rnd(1,2);m.rx=rnd(-.35,.35)*M;}}
const ps=F.post;F.post=function(S,dt){if(ps)ps.apply(this,arguments);if(F.ROOM&&!alive())F.ROOM=0;if(!on())return;const P=S.P;if(S.kills!==S._rmK){S._rmK=S.kills;S._rmD=S.time;}
  for(const e of S.E){const m=e._rm;if(m&&!e.dead&&m.ph!=='free'){const z0=m.cz==null?e.z:m.cz,rd=m.ph==='round'&&abs(e.x-P.x)<2.6*M,z=rd?(Pz()>.5?Pz()-.5:Pz()+.5):lane(m,near(e)),k=(rd?1.1:.55)*dt;e.z=m.cz=z0+clamp(z-z0,-k,k);}else if(m){m.cz=e.z;const d=e.x-P.x,g=e.id==='guard'&&FG(),back=g&&(e.open||e.state==='rest'),o=back?REEL:R.OFF_[e.id]||62;if(!e.dead&&!busy(e)&&abs(d)<o&&!(back&&!e.open&&e.sT<.35))e.x+=sgn(d)*Math.min(o-abs(d),(back?e.open?300:120:170)*dt);   // who has rammed Kai stands in it for a moment, then steps back

      if(g&&!e.dead&&e.state==='wind'&&abs(d)>CREEP+.35*M)e.x-=sgn(d)*90*dt;}   // between blows nobody stands inside Kai
    
    if(e.boss&&!e.dead&&/^(in|walk)$/.test(e.state)&&abs(e.x-P.x)>5.2*M)e.x+=sgn(P.x-e.x)*130*dt;}   // the doorman crosses the same 14 m on his feet, not in 8 s
  for(const b of S.pb){if(b._x0==null){b._x0=b.x;if(b.kind==='bul'&&F.FG)b.life=Math.max(b.life,R.RANGE/Math.max(1,abs(b.vx))+.05);}   // the ball died of its age at 6 m
    if(/^(bul|pel)$/.test(b.kind)&&abs(b.x-b._x0)>R.RANGE){b.life=0;b.spent=1;}}   // a pistol ball carries 8 m
  for(const b of S.bombsL)if(!b._rt){b._rt=1;b.vx*=R.THROW;}   // the bomb reaches the group, which stands at 4 to 5 m now
  // a gunman shoots from where he stands to where Kai stood when he took aim: one straight line across the lanes
  for(const b of S.eb){if(b.src!=='gunner'||b.ground)continue;if(!b._ln){let g=null;for(const e of S.E)if(e.id==='gunner'&&!e.dead&&abs(e.x-b.x)<90&&(!g||abs(e.x-b.x)<abs(g.x-b.x)))g=e;const z0=g?g.z:b.z,z1=g&&g._lz!=null?g._lz:Pz();b._ln={x:b.x,z:z0,k:(z1-z0)/Math.max(60,abs(P.x-b.x))};}
    b.z=b._ln.z+b._ln.k*abs(b.x-b._ln.x);b.sz=b._ln.k*4.2*M*sgn(b.vx);}};
})();
