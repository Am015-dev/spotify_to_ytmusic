// PURPOSE: the new "zeil" street, WAY part: goal line, distance + arrow, each action taught once at the thing itself, one clear use per action, pacing by place, arrival at the door
// FLAG: streetnew (?street=new; off by default = nothing here runs)
// TEST: qa/street-way.js (three robots, 10 runs each)
/* ---------- WAY-NEW (STREET-PLAN.md, 28 Dec). The street's clock waves are replaced by BEATS at places on the road; a fight holds the camera until it is won.
   One use per action:  JUMP the barrier | KNIFE a runner (one stab) | STEP out of a gunman's line | GUARD the shield man's blow (opens him) | BOMB a group | DASH through the charge (opens him).
   Numbers changed (old -> new, why):
   - runner hp 4.2 -> 10, a stab kills (was 3 damage), he crouches 120 away (was 210), the knife carries Kai up to 90 to him (was 0): shooting a runner is slower than he runs, the knife is the answer
   - shield man: lowers his shield by himself after 4 s -> never, turns in 1 s -> .35 s, walks 60 -> 110, strikes every 8 s -> 1.8 s, hp 5 -> 8: a blocked blow is what opens him (3 s)
   - guard: held at most .4 s -> 1.5 s: a player who raises it at the warning is still guarded when the blow lands
   - runner's crouch .75 s -> .75 to 1.4 s, by chance; things by the wall no longer stop shots (a gunman's shot died in mid-air)
   - gunman's line is fixed when he aims (it followed Kai until the shot)
   - bomb: kills every runner and gunman in its ring (its 8 damage would leave them standing): three gunmen in a group are its target
   - big man's front plate lets 55% through -> 10%; charge starts from 300 (was 140); a charge that ran into the edge no longer opens him: only a dash through it does (2.4 s)
   - dash: untouchable .13 s -> the whole dash (.24 s): "through" has to work every time
   - runners, shield man and big man come into Kai's line; his shots and knife find the foe's line: depth is for ONE thing, the gunman's shot
   - gunmen no longer call help; no random drops, no overdrive, no dropped hearts: what lies on the road was put there
   - gunman hp 2.7 -> 12, first shot .35 s after he is seen, reloads 3.1 s -> 1.3 s: he lives long enough to shoot, so stepping aside matters
   - boss hp 252 -> 90: he is the exam (guard, dash, jump), not a wall ---------- */
RET.streetnew=/[?&]street=new\b/.test(location.search);
(function(){
if(!RET.streetnew||!window.FOOT||!FOOT.S3||!FOOT.SH||!FOOT.GD||!FOOT.SB||!FOOT._in)return;
const F=FOOT,IN=F._in,I=IN.I,ST=F.STAGES.zeil,FL=470,abs=Math.abs,sgn=v=>v<0?-1:1,clamp=(v,a,b)=>v<a?a:v>b?b:v,FE=window.FOOT_ENEMIES;
const on=()=>F.S&&F.S.st===ST,END=ST.boss.x,PXM=34;   // PXM: road units in a metre (Kai is 64 = 1.8 m)
/* the road: x = where Kai is when it starts; e = foes [id, seconds later, from the left]; bar = a barrier to jump; pk = lies there from the start */
const BEATS=[{x:0,e:[['rusher',1.2]],easy:1},{x:820,bar:975},{x:1220,e:[['rusher',0],['rusher',1.1]],hold:1,win:[]},{x:1900,e:[['gunner',0]],hold:1},{x:2450,e:[['guard',0]],hold:1,win:['heal']},
  {x:2950,bar:3130},{x:3180,e:[['gunner',0],['gunner',.8]],hold:1,win:['bomb','bomb']},{x:3950,e:[['gunner',0],['gunner',.2],['gunner',.4]],pack:1,hold:1},{x:4650,e:[['heavy',0]],hold:1,win:['w_hmg','heal']},{x:5080,e:[['shound',0]],hold:1,win:[]},
  {x:5350,e:[['guard',0],['rusher',2.5]],hold:1,win:['bomb','heal']},{x:5800,bar:5980},{x:6120,e:[['gunner',0],['gunner',.2],['gunner',.4],['rusher',2.5]],pack:1,hold:1},{x:6480,e:[['sninja',0]],hold:1,win:['heal']},{x:6750,e:[['heavy',0],['gunner',3]],hold:1,win:['heal']}];
/* win = what the last foe of a fight leaves behind: nothing else lies about */
F.WAY={BEATS,PXM,barX:BEATS.filter(b=>b.bar).map(b=>b.bar)};
RET.overdrive=false;F.SH.CALL0=1e9;F.SH.HPK.rusher=10/3;F.SH.HPK.gunner=4;F.SH.LUNGE=0;F.S3.GCD=.6;F.SH.FRONT=-.2;Object.assign(F.GD,{TIRED:1e9,TURN:.35,SPD:110,CD:1.8});FE.guard.hp=8;
F.S3.T.boss=F.S3.T.peakT=1e6;   // no clock: the boss comes when Kai stands at the end of the road
for(const id of ['rusher','gunner','heavy','guard','shound','sninja'])FE[id].dropP=0;
/* The shield man (owner 28 Dec: he went down to random presses): he opens only to a GUARD raised in his warning, DIP seconds after it starts, shown by his dip. A press at another moment jams the guard JAM s. Closed, nothing hurts him; one opening takes half of him. */
const DIP=[.25,.95],JAM=2.5,warn=e=>e._rm&&e._rm.ph==='hold'?F.S.time-e._rm.h0:e.state==='wind'&&!(e._rm&&F.S.time-e._rm.h0<1.9)?e.sT:-1;
{const h0=FE.guard.onHit;FE.guard.onHit=function(e,d,env,hit){if(e.state==='dead')return;if(e.open){if(e._floor>0&&e.hp<=e._floor){e.hp=e._floor;e.openT=0;}return;}
  if(hit&&hit.melee)env.P.x-=env.P.facing*40;h0.call(this,e,d,env,{x:e.x+e.facing*99});};}
{const p0=FE.guard.pose;FE.guard.pose=e=>e.open&&e.state!=='dead'?'hit':p0(e);}
IN.PROPD.jumpbar={hp:1e9,w:46,h:27,c:'#7a5a30',dr:[]};IN.PROPD.goal={hp:1e9,w:70,h:84,c:'#405060',dr:[]};
const pic=n=>{const q=window.FA&&FA._pic?FA._pic('foot/'+n+'.webp'):null;return q&&q.width?q:null;};
/* barrier = the owner's striped barrier, ONE long hurdle from the kerb to the front edge (SL = how far it leans), cut in NS slices by depth so Kai stands before it and not in it (front slices are drawn after him); goal = the owner's door */
const SL=150,NS=8;
const drawBar=p=>(c,K)=>{const S=F.S,W=S.way,q=window.WORLD&&WORLD.pic({k:'barrier'});if(!q)return true;if(!W.ov&&window.PEOPLE&&p.z>S.P.z)return true;const G=F.look,bd=G.band||0,H=40*K,y=G.my(FL),N=NS/2,w=q.width/N,k=p.sl%N,h2=p.sl/N|0;
  c.save();{const a=p.sl/NS,b=(p.sl+1)/NS,X=u=>p.x0-SL/2+SL*u,Y=u=>y-bd*u;c.fillStyle='rgba(2,2,8,.5)';c.beginPath();c.moveTo(X(a)-4,Y(a)+4);c.lineTo(X(b)-4,Y(b)+4);c.lineTo(X(b)+34,Y(b)+4);c.lineTo(X(a)+34,Y(a)+4);c.fill();}
  c.transform(SL/2/q.width,-bd/2/q.width,0,H/q.height,p.x0-SL/2+h2*SL/2,y-h2*bd/2-H);c.drawImage(q,k*w,0,Math.min(w+1,q.width-k*w),q.height,k*w,0,Math.min(w+1,q.width-k*w),q.height);c.restore();return true;};
/* the key: a gold ring, a shaft, two teeth */
function key(c,x,y,r){c.save();c.translate(x,y);c.lineWidth=r*.62;c.strokeStyle='#3a2204';c.lineCap='round';const p=()=>{c.beginPath();c.arc(-r*.9,0,r*.62,0,6.283);c.moveTo(-r*.25,0);c.lineTo(r*1.5,0);c.moveTo(r*1.4,0);c.lineTo(r*1.4,r*.6);c.moveTo(r*.85,0);c.lineTo(r*.85,r*.6);c.stroke();};p();c.lineWidth=r*.34;c.strokeStyle='#ffd23a';p();c.restore();}
/* the ledger he carries: a small green book with a lock, open when he has the key */
function book(c,x,y,r,open){c.save();c.translate(x,y);c.lineJoin='round';c.lineWidth=r*.16;c.strokeStyle='#120d08';const B=(a,b,w,h,f)=>{c.fillStyle=f;c.beginPath();c.rect(a*r,b*r,w*r,h*r);c.fill();c.stroke();};if(open){B(-1.5,-.9,3,1.9,'#2f6a4a');B(-1.35,-1,1.35,1.8,'#fff3cf');B(0,-1,1.35,1.8,'#fff3cf');c.strokeStyle='#a8895a';c.beginPath();for(let i=0;i<4;i++)for(const s of[-1.15,.2]){c.moveTo(s*r,(-.65+i*.35)*r);c.lineTo((s+.95)*r,(-.65+i*.35)*r);}c.stroke();}
  else{B(-.85,-1.1,1.7,2.2,'#2f6a4a');B(-.85,-1.1,.32,2.2,'#1f4a34');B(.35,-.3,.75,.65,'#ffd23a');c.strokeStyle='#ffd23a';c.beginPath();c.arc(.72*r,-.32*r,.24*r,Math.PI,0);c.stroke();}c.restore();}
const drawGoal=p=>(c,K,at)=>{const q=pic('sc-door');if(!q)return false;const S=F.S,W=S.way;at(c,p.x,FL,K);c.drawImage(q,p.x-42,FL-84,84,84);
  if(W&&S.win>0){const u=clamp((S.time-(W.exit||S.time))/.7,0,1),w=21*u;const g=c.createLinearGradient(0,FL-56,0,FL);g.addColorStop(0,'#7a4a22');g.addColorStop(.7,'#e8a552');g.addColorStop(.71,'#5a3a22');g.addColorStop(1,'#a8743c');c.fillStyle='#1a1008';c.fillRect(p.x-w-2,FL-58,2*w+4,58);c.fillStyle=g;c.fillRect(p.x-w,FL-56,2*w,56);c.fillStyle='#fff3c8';c.fillRect(p.x-w*.5,FL-53,w,3);c.fillStyle='#2e1d12';c.fillRect(p.x-w*.35,FL-22,w*.7,14);c.fillStyle='rgba(255,214,130,.28)';c.beginPath();c.moveTo(p.x-w,FL);c.lineTo(p.x+w,FL);c.lineTo(p.x+w*1.5,FL+24);c.lineTo(p.x-w*2.4,FL+24);c.fill();if(!W.key&&u>.6)key(c,p.x,FL-31+Math.sin(S.time*5)*2,8);}
  c.fillStyle='#0b0c14';c.fillRect(p.x-34,FL-74,68,15);c.strokeStyle='#b29cff';c.lineWidth=1.2;c.strokeRect(p.x-33,FL-73,66,13);c.font='900 12px monospace';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#d6c9ff';c.fillText('STATION',p.x,FL-66);
  c.restore();return true;};
const prop=(S,k,x,z,dr)=>{const d=IN.PROPD[k],p={x,y:FL-2,k,hp:d.hp,mhp:d.hp,w:d.w,h:d.h,c:d.c,i:0,fl:0,z,pass:true,dr:[],_wn:1};p.draw=dr(p);S.pr.push(p);return p;};
const vwOf=()=>(IN.L()||{}).vw||960;
function init(S){const W=S.way={done:{},next:0,bar:[],q:[],stuck:0,say:0,fr:0,log:{open:0,block:0,stab:0,bombs:0,bars:0,t:[]}};
  for(const w of S.s3.waves)w.left=[];
  S.pr=S.pr.filter(p=>p.k!=='barrier'&&!F.WAY.barX.some(x=>abs(x-p.x)<105)&&p.x<END+vwOf()/2-190);
  for(const p of S.pr)if(!solid(p)){p.cover=false;p.pass=true;p.y=FL-2;}   // scenery: no cover, no target for the automatic fire
  for(const x of F.WAY.barX){if(x<S.P.x)continue;W.bar.push({x0:x,x,w:76,h:27});for(let i=0;i<NS;i++){const z=1-(i+.5)/NS,p=prop(S,'jumpbar',x-(z-.5)*SL,z,drawBar);p._fs=1;p.sl=i;p.x0=x;}}
  W.goal=prop(S,'goal',END+vwOf()/2-50,.05,drawGoal);W.goal.y=FL-3;
  S.pk=[];
  if(S.bres)W.next=BEATS.length;else if(S.cp){W.next=BEATS.findIndex(b=>b.x>=S.P.x);S.P.bombs=S.cp.bombs;W.done.walk=W.done.shoot=1;}else S.P.bombs=0;}
function foe(S,W,id,left,b){const vw=F.ROOM||vwOf();W.packing=b.pack;const e=F.env.spawn(id,left?S.camX-40:S.camX+vw+40,null);W.packing=0;if(!e)return null;e._b=b;if(b.easy)e.hp=e.max=e.maxHp=e.mhp=3;if(b.pack&&id==='gunner')e._pack=1;return e;}
const learnt=(W,k)=>{W.done[k]=1;};
const solid=p=>p.k==='barrel'||p.k==='gold',h0=ST.hook.step;
ST.hook.step=function(S,dt,env){const pr=S.pr;if(S.way)S.pr=pr.filter(solid);   // things by the wall do not stop a shot in the middle of the road
  let r;try{r=h0.apply(this,arguments);}finally{if(S.way)S.pr=pr;}if(!S.s3)return r;const W=S.way||(init(S),S.way),P=S.P,vw=F.ROOM||vwOf();
  S.s3.lastHeal=S.time;S.s3.bh=1;
  const free=()=>!S.E.some(e=>!e.dead&&!e.boss)&&!W.q.length;
  /* the next beat: only when the last fight is over, so there is always one thing at a time */
  const b=BEATS[W.next];
  if(b&&P.x>=b.x&&(b.bar||free())){W.next++;W.log.t.push([W.next-1,+S.time.toFixed(1)]);
    if(b.e){for(const [i,[id,t,left]] of (F.ROOM&&b.more?b.e.concat(b.more):b.e).entries())W.q.push({id,at:S.time+t,left,b,how:F.FG&&F.ROOM&&b.how&&b.how[i]});if(b.hold)W.lock={cam:Math.min(vw<500?Math.max(S.camX,P.x-vw*.2):S.camX+(F.ROOM?0:vw*.06),END-vw/2)};}}
  else if(b&&P.x>=b.x&&!W.lock)W.lock={cam:S.camX};   // nobody runs past a fight
  if(W.q.length&&!S.bossOn)for(const q of W.q.slice())if(S.time>=q.at+(F.ROOM&&q.b.x===0?2.6:0)&&!(F.ROOM&&(S.E.filter(e=>!e.dead).length>=(q.b.pack&&q.id==='gunner'?3:F.RM.max())||!/^(booth|top|land)$/.test(q.how)&&S.kills&&S.time-S._rmD<1))){W.q.splice(W.q.indexOf(q),1);const e=foe(S,W,q.id,q.left,q.b);if(e&&q.how)F.FG.place(e,q.how,q.b);}
  // who hides in the kiosk or stands on the container or the landing is there already: a second's wait let Kai run up to him, and he was outside the picture
  {const l=S.E.filter(e=>!e.dead&&e.seen)[0];if(l)W.lastX=l.x;}
  if(W.lock&&free()){W.lock=null;W.go=S.time;const w=BEATS[W.next-1]&&BEATS[W.next-1].win;if(w&&!S.bossOn){W.won=S.time;const x=clamp(W.lastX||P.x+120,P.x+70,Math.max(P.x+70,Math.min(S.camX+vw-90,W.goal.x-320)));w.forEach((k,i)=>S.pk.push({k,x:x+i*115,y:FL-16,vy:0,t:0,on:true,fix:1,z:P.z}));IN.sfx('up');}}
  S.fever=0;   // no bar without a use
  for(const p of S.pk)p.x=Math.min(p.x,W.goal.x-170);   // nothing lies where he cannot go
  if(!S.win&&W.goal)P.x=Math.min(P.x,W.goal.x-120);   // the boss stands between him and the door
  if(vw<500&&W.lock&&(W.q.length||S.E.some(e=>!e.dead&&!e.seen)))P.x=Math.min(P.x,Math.max(W.lock.cam+vw*.3,P.x-5));   // narrow phone: he waits on the left while they walk in
  /* barrier: nobody walks through it */
  const y=P.y;for(const q of W.bar){q.x=q.x0-(P.z-.5)*SL;const m=q.w/2+13,d=P.x-q.x;if(q.side==null)q.side=sgn(d);
    if(y<=FL-q.h+4&&abs(d)<m)q.over=1;
    if(y>FL-q.h+4&&abs(d)<m){if(q.over){q.side=P.facing;q.over=0;}P.x=q.x+q.side*m;if(q.side<0&&P.vx>5){W.stuck+=dt;}}
    else if(abs(d)>=m){q.over=0;if(q.side<0&&d>0){learnt(W,'jump');W.log.bars++;W.stuck=0;}q.side=sgn(d);}}
  if(W.stuck>4&&!W.lock&&free()){W.stuck=1;S.behind={until:S.time+1};W.q.push({id:'rusher',at:S.time+1,left:1,b:{}});}   // leaning on a barrier: a runner comes from behind
  /* lines: runners, shield men and big men step into Kai's line; his shots drift into the line of the foe they fly at */
  for(const e of S.E){if(e.dead||e.boss||F.ROOM&&e._rm&&e._rm.ph!=='free'||F.FG&&F.ROOM&&e.id==='guard'&&e.state==='wind'||/^(gunner|shound|sninja)$/.test(e.id)||e.z==null||abs(e.x-P.x)>320)continue;e.z+=clamp(Math.min(1,P.z+(F.ROOM?F.RM.SIDE*clamp((300-abs(e.x-P.x))/120,0,1):0))-e.z,-2.5*dt,2.5*dt);if(e._cirZ!=null)e._cirZ=e.z;}
  for(const s of S.pb)if(!s._n){s._n=1;const v=sgn(s.vx);for(const e of S.E)if(!e.dead&&(e.x-P.x)*v>0&&(s.x-e.x)*v>0){s.x=e.x-v*4;if(e.z!=null)s.z=e.z;if(e.id==='shound')s.y=e.y-18;}}   // point blank the muzzle was behind him: no shot ever hit, the fight never ended
  for(const s of S.pb){let t=null,bd=1e9;for(const e of S.E){const dx=(e.x-s.x)*sgn(s.vx);if(!e.dead&&IN.hittable(e)&&dx>-10&&dx<bd){bd=dx;t=e;}}if(!t)for(const q of S.pr){const dx=(q.x-s.x)*sgn(s.vx);if(solid(q)&&q.hp>0&&dx>-10&&dx<Math.min(bd,420)){bd=dx;t=q;}}
    if(t&&t.z!=null){const k=Math.min(1,dt*abs(s.vx)/Math.max(30,bd-60));s.z+=(t.z-s.z)*k;if(t.id==='shound')s.y+=(t.y-18-s.y)*k;}}
  for(const p of S.pk)if(abs(p.x-P.x)<90)p.z=P.z;
  /* guard holds as long as the key does (1.5 s at most; before the shield man until his blow has come: who raised it when the line said so stood bare again when it landed) */
  const g=S.gd;if(g){g.cap=1;if(!g.on)g._h=null;else{if(g._h==null)g._h=S.time;if(I.guard&&(S.time-g._h<1.5||F.ROOM&&S.E.some(e=>e.id==='guard'&&!e.dead&&!e.open&&(e._rm&&e._rm.ph==='hold'||/^(wind|bash)$/.test(e.state)))))g.t0=Math.max(g.t0,S.time-.3);}}
  if(g){if(g.on&&!W.gon){const e=S.E.find(q=>!q.dead&&q.id==='guard'&&q.seen&&!q._hid&&!q.open&&abs(q.x-P.x)<400);if(e){const h=warn(e);if(h>=DIP[0]&&h<DIP[1])e._par=1;else{g.on=0;g.cd=JAM;}}}W.gon=g.on;}
  /* the knife carries him to the foe in front of him (up to 90) */
  if(P.mel>(W.pm||0)+1e-6){W.kn=S.E.filter(e=>!e.dead&&!e.boss&&IN.hittable(e)&&(e.x-P.x)*P.facing>0&&abs(e.x-P.x)<125).sort((a,b)=>abs(a.x-P.x)-abs(b.x-P.x))[0]||null;}W.pm=P.mel;
  if(W.kn&&P.mel>0&&!W.kn.dead){const d=(W.kn.x-P.x)*P.facing-30;if(d>0)P.x+=P.facing*Math.min(d,700*dt);}
  for(const e of S.E){if(e.dead)continue;
    if(e.id==='rusher'){if(e.state==='crouch'){if(!e._cj){e._cj=1;e.sT-=Math.random()*.4;}}else e._cj=0;}   // runners do not strike in step
    if(e.id==='gunner'&&e.seen&&!e._gs){e._gs=1;e.cd=.35;e.grace=0;}   // his first shot is not wasted off the picture
    if((e.id==='guard'||e.id==='rusher')&&(e.state==='bash'||e.state==='lunge')&&!(P.dash>0)){const n=e.id==='guard'?62:16;if(e._gx==null)e._gx=sgn(e.x-P.x);if((e.x-P.x)*e._gx<n)e.x=P.x+e._gx*n;}else e._gx=null;   // a blow stops at Kai: it does not slide through him unharmed (runners hung on him forever), it never bares the shield man's back
    if(e.id==='guard'&&e.open&&S.time>e.openT){e.open=0;e.cd=.6;}
    if(e.id==='guard'){const h=warn(e);e._dip=h>=DIP[0]&&h<DIP[1];if(e.open||e.state==='rest')e._par=0;}
    if(e.id==='guard'&&e.open){e.state='rest';e.sT=0;e.tele=0;}
    if(e.id==='heavy'){const far=Math.min(300,vw*.52),d=abs(P.x-e.x),s=sgn(P.x-e.x);
      if(e.state==='stun'&&!e._thru){e.state='walk';e.sT=0;e.cd=1.4;}   // the edge of the picture does not open him
      if(e.state!=='stun')e._thru=0;
      if(e.seen&&e.state==='walk'&&d<far&&e.x!==e._x0)e.x+=clamp((d<far-20?-s:0)*120*dt,-9,9);
      if(e.state==='charge'){if(e._s==null)e._s=s;if(s!==e._s){e._s=s;if(P.dash>0||P.dashIF>0){e._thru=1;e.state='stun';e.stun=2.4;e.sT=0;e.facing=s;e._run=.3;W.log.open++;learnt(W,'dash');IN.hitstop(70);IN.sfx('big');}}}else e._s=null;}}
  for(const e of S.E)if(e._run>0&&!e.dead){e._run-=dt;e.x-=e.facing*300*dt;}   // he stumbles on past Kai, so there is room to shoot
  for(const e of S.E)if((e.state==='open'||e.dead)&&(e.id==='shound'||e.id==='sninja'))learnt(W,e.id);
  if(S.zmiss)learnt(W,'step');if(W.next>11)learnt(W,'split');if(S.kills)learnt(W,'shoot');
  if(P.x>400)learnt(W,'walk');
  /* the exam */
  if(S.boss&&S.boss._sb&&!S.boss._w){S.boss._w=1;S.boss.bname='THE DOORMAN';S.boss.hp=S.boss.max=S.boss.maxHp=S.boss.mhp=90;}
  /* arrival: the big man is down, the door is open: walk in */
  if(S.win>0&&!W.key){W.exit=W.exit||S.time;if(P.x>W.goal.x-46||S.time-W.exit>12){W.key=S.time;S.win=2.4;IN.sfx('up');}else S.win=1.8;}
  return r;};
/* a fight holds the camera here, not with foot.js's S.lock: on a portrait phone that lock pins Kai at one place (menus/tidy.js) and a dash goes nowhere */
const bk0=F.look.back;F.look.back=function(S){const w=bk0.apply(this,arguments);return on()&&S.way&&S.way.lock?S.way.lock.cam:w;};
const gh0=F.guardHit;F.guardHit=function(n,fromX,src){const r=gh0.apply(this,arguments),S=F.S;if(on()&&src==='mel:guard'&&S.way){const e=S.E.filter(q=>!q.dead&&q.id==='guard').sort((a,b)=>abs(a.x-S.P.x)-abs(b.x-S.P.x))[0];
    if(e&&!e.open&&e._par){e._par=0;e.open=1;e.openT=S.time+3;e._floor=e.hp-FE.guard.hp/2;S.gd.m=1;S.way.log.block++;learnt(S.way,'guard');IN.hitstop(70);IN.sfx('big');return r||1;}}return r;};
const hf0=F.hitFeel;F.hitFeel=function(e,d,src){if(hf0)hf0.apply(this,arguments);const S=F.S;if(!on()||!S.way||!src)return;if(!src.melee&&src.pierce&&d>=7&&(e.id==='rusher'||e.id==='gunner'))e.hp=0;if(e.open&&e.id==='guard'||e.state==='stun'&&e.id==='heavy')S.way.hn=(S.way.hn|0)+1;if(S.way.hn>5)learnt(S.way,'hit');if(src.melee&&e.id==='rusher'){e.hp=0;S.way.log.stab++;learnt(S.way,'knife');}};
const bo0=F.post;F.post=function(S,dt){if(bo0)bo0.apply(this,arguments);if(!on()||!S.way)return;const P=S.P,W=S.way;S.note.t=0;
  for(const e of S.E)if(e.id==='gunner'&&!e.dead){if(e.tele>0){if(e._lz==null)e._lz=P.z;if(!(F.ROOM&&e._rm))e.z+=clamp(e._lz-e.z,-5*dt,5*dt);e._la=S.time;}else if(!(S.time-e._la<.7))e._lz=null;}   // his line is fixed the moment he aims
  if(P.dash>0)P.dashIF=Math.max(P.dashIF,.02);
  if(S.bombsL.length){W.bk=S.kills;W.bt=S.time;}else if(W.bt&&S.time-W.bt<.2&&S.kills-W.bk>=2){W.bt=0;W.log.bombs++;learnt(W,'bomb');}};
/* old tips say other things: silent here; the hand on the stick stays until he walks */
const ho=IN.hintOn,go=IN.ghost;IN.hintOn=function(){return !on()&&ho.apply(this,arguments);};
IN.ghost=function(){go.apply(this,arguments);const L=IN.L();if(on()&&F.S.moved>=60&&L&&L.ghost)L.ghost.hidden=true;};
/* ===== what is drawn: the way (always the same place), the opening line, one word at the thing itself ===== */
const KEY={cover:'↑ ↓',shoot:'J',jump:'SPACE',knife:'L',step:'↑ ↓',guard:'I',bomb:'G',dash:'SHIFT',walk:'→'},BTN={shoot:'fire',jump:'jump',knife:'melee',guard:'guard',bomb:'bomb',dash:'dash'};
const LINE='YOUR LEDGER PROVES THE CITY\u2019S DEBTS ARE FAKE. IT IS LOCKED. THE KEY IS IN THE STATION.';
/* no word about a foe who is not in the picture */
const inPic=e=>!(window.AVST&&AVST.live&&AVST.on)||AVST.on(e);
/* the one thing to say now: [action, words, the thing it is about]. The words always stand in one place, under the way at the top: never over a figure or a thing; the thing itself gets a small arrow */
function lesson(S,W){const P=S.P,D=W.done,L=S.E.filter(e=>!e.dead&&e.seen&&inPic(e)),near=(id,d)=>L.filter(e=>e.id===id&&abs(e.x-P.x)<d).sort((a,b)=>abs(a.x-P.x)-abs(b.x-P.x))[0];let e;
  if(!D.hit&&(e=L.find(q=>q.id==='guard'&&q.open||q.id==='heavy'&&q.state==='stun')))return ['hit','HE IS OPEN: SHOOT',e];
  if(F.FG&&F.ROOM&&(e=L.find(q=>q._rm&&HOLDW[q.id]&&(q._rm.ph==='hold'||q._rm.ph==='free'&&!q.open&&(q.tele>0||/^(wind|crouch|set|charge)$/.test(q.state))))))return e.id==='guard'?guardWord(e):[...HOLDW[e.id],e,left(e)];   // each announced blow says its answer and lights its button, not only the first
  if(F.FG&&F.ROOM&&(e=L.find(q=>q.id==='gunner'&&q._fx!=null&&(q.tele>0||q.state==='pop'))))return ['step','STEP OUT OF HIS LINE',e,left(e)];   // from a roof or landing: every time
  if(!D.guard&&(e=L.find(q=>q.id==='guard'&&q.state==='wind')))return guardWord(e);
  if(!D.dash&&(e=L.find(q=>q.id==='heavy'&&(q.state==='wind'||q.state==='charge'))))return ['dash','DASH THROUGH HIM',e];
  if(!D.shound&&(e=L.find(q=>q.id==='shound')))return ['jump','JUMP OVER THE DOG',e];
  if(!D.sninja&&(e=L.find(q=>q.id==='sninja')))return ['step','HE BLOCKS SHOTS. STEP ASIDE, THEN HIT',e];
  if(!D.bomb&&P.bombs>0&&L.filter(q=>q._pack).length>=3)return ['bomb','BOMB THE GROUP',L.filter(q=>q._pack)[1]];
  if(F.FG&&!D.van&&S.kills&&(e=L.find(q=>q.id==='gunner'))&&W.next===4&&P.x<F.FG.VAN.x)return ['cover','GET BEHIND THE VAN. STEP OUT TO SHOOT',e];
  if(F.FG&&!D.split&&L.filter(q=>q._rm&&q._rm.split).length>1)return ['guard','ONE FROM EACH SIDE: GUARD, THEN PUNCH',L[0]];
  if(!D.step&&(e=L.find(q=>q.id==='gunner'&&(q.tele>0||q.state==='pop'))))return ['step','STEP OUT OF HIS LINE',e];
  if(!D.knife&&W.next>2&&(e=near('rusher',135)))return ['knife','PUNCH HIM',e];
  if(!D.jump&&W.bar.some(b=>b.x>P.x&&b.x-P.x<300))return ['jump','JUMP OVER THE BARRIER',null];
  if(!D.shoot&&(e=near('rusher',120)))return ['knife','PUNCH HIM',e];   // at arm's length nobody is told to shoot
  if(!D.shoot&&(e=L[0])&&!(F.autoOn&&F.autoOn()))return ['shoot','SHOOT HIM',e];
  if(!D.walk&&S.time>.4)return ['walk',window.AVST&&AVST.live?'RUN DOWN THE STREET':'GO RIGHT',null];
  return null;}
/* his line and the lit button say exactly when the guard counts: before that WAIT, never a light that punishes who follows it */
function guardWord(e){const h=warn(e);return h<DIP[0]?['','WAIT FOR IT',e]:h<DIP[1]&&!e._par?['guard','GUARD NOW',e,clamp((DIP[1]-h)/(DIP[1]-DIP[0]),0,1)]:e._par?['guard','HOLD YOUR GUARD',e]:['','TOO LATE: GET AWAY',e];}
const HOLDW={rusher:['knife','PUNCH HIM'],guard:['guard','GUARD HIS BLOW'],heavy:['dash','DASH THROUGH HIM'],shound:['jump','JUMP OVER THE DOG'],sninja:['step','STEP ASIDE, THEN HIT']};
/* how much of the warning is left, 1 to 0: the bar in the word runs out at the blow. .8 s threat (room.js HOLD), then his own wind-up, whose length is seen the first time */
const WU={guard:.8,rusher:.5,heavy:.8,shound:.6,sninja:.5,gunner:.6},left=e=>{const m=e._rm||{},h=m.ph==='hold';if(e.tele>0)WU[e.id]=Math.max(WU[e.id]||0,e.tele);const g=e._fx!=null||!m.h0?0:.8,T=g+(WU[e.id]||.6);return m.lv=h?clamp((T-(F.S.time-m.h0))/T,0,1):e.tele>0?clamp(e.tele/T,0,1):m.lv==null?1:m.lv;};
const ANS={swing:['guard','GUARD HIS FIST'],charge:['dash','DASH THROUGH HIM'],pound:['jump','JUMP HIS SHOCK WAVE']};
/* the boss: his own words lay over each other above his head; the same answers, one at a time, in the one place */
function bossWord(S){const SB=F.SB,e=SB.on;if(!e||e.dead||S.boss!==e)return null;if(e.state==='sb_tel'){const a=ANS[e.atk];return [a[0],a[1],e,clamp(e.sbT/1.1,0,1)];}if(e.state==='stun')return ['hit','HE IS OPEN: SHOOT',e,clamp(1-e.sT/e.stun,0,1)];const f=SB.fx[SB.fx.length-1];return f&&!/!$/.test(f.t)?['','THAT HURT. '+f.t.replace(/^.*: /,'')+' NEXT TIME',null]:null;}
const NAME={heal:'HEART',bomb:'BOMBS',w_hmg:'FAST GUN',w_shot:'SHOTGUN'};
/* WHEN: a ring closes round the lit button and meets its edge at the blow. Out of his line, behind the van: the stick is lit, with an arrow up and an arrow down */
function ring(L,k,v){let r=L.ringEl;if(!r){r=L.ringEl=document.createElement('div');r.style.cssText='position:absolute;pointer-events:none;border-radius:50%;box-sizing:border-box;border:5px solid #fff;z-index:9';r.setAttribute('aria-hidden','true');L.root.appendChild(r);const a=L.armEl=document.createElement('div');a.style.cssText='position:absolute;pointer-events:none;border-radius:50%;box-shadow:0 0 0 4px #fff,0 0 22px #fff;color:#fff;font:900 30px/1 monospace;display:flex;flex-direction:column;justify-content:space-between;align-items:center;padding:4px 0;box-sizing:border-box;text-shadow:0 0 6px #000,0 0 3px #000;z-index:9';a.innerHTML='<b>\u25B2</b><b>\u25BC</b>';a.setAttribute('aria-hidden','true');L.root.appendChild(a);}
  const over=(d,b,g)=>{const show=!!b&&!b.hidden&&b.offsetWidth>0;d.style.display=show?d===r?'block':'flex':'none';if(show){d.style.left=b.offsetLeft-g+'px';d.style.top=b.offsetTop-g+'px';d.style.width=b.offsetWidth+2*g+'px';d.style.height=b.offsetHeight+2*g+'px';}};
  const side=k==='step'&&v!=null,b=k&&v!=null&&k!=='hit'&&BTN[k]?L.btn[BTN[k]]:null;over(r,b||(side?L.stick:null),4+28*(v||0));if(b||side){r.style.borderColor=v<.3?'#ff5a46':'#fff';r.style.opacity=.55+.45*(1-v);}
  over(L.armEl,k==='step'||k==='cover'?L.stick:null,0);if(k==='step'||k==='cover'){const S=F.S,g=k==='step'&&S.E.find(e=>!e.dead&&e.id==='gunner'&&e._lz!=null),z=S.P.z,up=k==='cover'||(g&&Math.abs(z-g._lz)>.06?z<g._lz:z>.45),a=L.armEl.children;a[0].style.opacity=up?1:.15;a[1].style.opacity=up?.15:1;}}   // only the side with room is lit; once he has started that way it stays
function lamp(k,v){const L=IN.L();if(!L||!L.touch)return;ring(L,k,v);for(const n in L.btn){const s=L.btn[n].style,v=k&&BTN[k]===n?'0 0 0 4px #fff, 0 0 22px #fff':'';if(s.boxShadow!==v)s.boxShadow=v;}}
function wayDraw(c,o){const S=F.S,W=S&&S.way,L=IN.L();if(!W||!L)return;const u=o.u,vw=o.vw,P=S.P,cam=S.camX,touch=L.touch,t=S.time;
  const m=S.win>0?null:bossWord(S)||(S.bossOn?null:lesson(S,W));lamp(m&&!S.end?m[0]:null,m&&m[3]);if(S.end)return;
  c.save();c.textAlign='center';c.textBaseline='alphabetic';
  if(touch&&L.btn.bomb){const v=P.bombs?'':'.35';if(L.btn.bomb.style.opacity!==v)L.btn.bomb.style.opacity=v;}   // no bomb: the button looks empty
  const three=window.AVST&&AVST.live?AVST.pt:null;   // the 3D street has its own places on the picture
  const headY=(x,y,z,h)=>{if(three)return three(x,h*1.9/64,z==null?1:z)[1];const k=o.K*(RET.footmove?.85+.15*z:.9+.1*z);return o.my(y)-(1-z)*o.band-h*k*1.04;};
  const down=(x,y,r,col)=>{c.fillStyle=col;c.strokeStyle='rgba(5,3,12,.92)';c.lineWidth=4*u;c.lineJoin='round';c.beginPath();c.moveTo(x-r,y-r);c.lineTo(x+r,y-r);c.lineTo(x,y+r*.6);c.closePath();c.stroke();c.fill();};
  /* the hearts panel in plain signs: hearts, gun, bombs (dots and x0 told nobody anything) */
  const hb=L.hud&&L.hud.hud||[],pn=hb[0]||{x:0,y:0,w:0,h:0};if(pn.w){const x=cam+pn.x+9*u,y=o.t0+pn.y+8*u,w=pn.w-18*u,h=pn.h-16*u,s=Math.min(19*u,w/P.max);c.fillStyle='#0a0714';c.fillRect(x,y,w,h);
    for(let i=0;i<P.max;i++){const a=x+s*(i+.5),b=y+10*u,r=s*.4;c.fillStyle=i<P.hp?'#ff4060':'#ffffff26';c.beginPath();c.moveTo(a,b+r);c.bezierCurveTo(a-r*2,b-r*.4,a-r*.8,b-r*1.5,a,b-r*.45);c.bezierCurveTo(a+r*.8,b-r*1.5,a+r*2,b-r*.4,a,b+r);c.fill();}
    c.textAlign='left';c.font='900 '+17*u+'px monospace';c.fillStyle='#fff';const n={pistol:'PISTOL',hmg:'FAST GUN',shot:'SHOTGUN',rocket:'ROCKETS'}[P.w]||P.w.toUpperCase();c.fillText(n+(P.w==='pistol'?'':' '+P.ammo),x+2*u,y+39*u,w-2*u);c.fillStyle=P.bombs?'#ffd23a':'#ffffff66';c.fillText('BOMBS '+P.bombs+(P.bombs&&!touch?' [G]':''),x+2*u,y+60*u,w-2*u);}
  /* the way: STATION DOOR, metres, arrow; under it the road with its places as dots */
  const l=pn.x+pn.w+12*u,wide=vw-l>430*u,x0=cam+(wide?Math.max(l,vw/2-170*u):l),x1=cam+(wide?Math.min(vw-150*u,vw/2+210*u):vw-10*u),y0=o.t0+(wide?12:62)*u,w=x1-x0,big=wide?1.3:1,h=36*u*big;
  const gx=W.goal.x-30,PL=window.WORLD?WORLD.PLACES:[],left=Math.max(0,Math.ceil((gx-P.x)/PXM)),hold=!!(W.lock||S.lock)&&!(S.win>0),open=!hold&&t-(W.go||0)<2.5;
  c.fillStyle='rgba(5,3,12,.86)';c.fillRect(x0,y0,w,h);const bx=x0+10*u,bw=w-20*u,by=y0+h-8*u;c.fillStyle='#ffffff2a';c.fillRect(bx,by-2*u,bw,4*u);c.fillStyle='#ffd23a';c.fillRect(bx,by-2*u,bw*clamp(P.x/gx,0,1),4*u);
  for(const q of PL.slice(1)){c.fillStyle=P.x>q.x?'#ffd23a':'#6d6a80';c.beginPath();c.arc(bx+bw*q.x/gx,by,4.5*u,0,6.283);c.fill();}key(c,x1-9*u,by-1*u,6*u);
  c.font='900 '+15*u*big+'px monospace';c.textAlign='left';c.fillStyle='#fff';c.fillText(W.key?'KEY FOUND':S.win>0?'DOOR OPEN':S.bossOn?'BEAT THE DOORMAN':'STATION DOOR '+left+' m',x0+8*u,y0+20*u*big,w-60*u);
  if(!W.key&&(!S.bossOn||S.win>0)){const ax=x1-26*u+(open?Math.sin(t*10)*5*u:0),ay=y0+14*u*big;c.globalAlpha=hold?.3:1;c.fillStyle='#ffd23a';c.beginPath();c.moveTo(ax-9*u,ay-4*u);c.lineTo(ax+2*u,ay-4*u);c.lineTo(ax+2*u,ay-10*u);c.lineTo(ax+15*u,ay);c.lineTo(ax+2*u,ay+10*u);c.lineTo(ax+2*u,ay+4*u);c.lineTo(ax-9*u,ay+4*u);c.fill();c.globalAlpha=1;}
  /* lines: the task, the one word, or what the fight brought and which place comes next */
  let y=y0+h+6*u;if(!wide||SL2().bar)y=Math.max(y,o.t0+((L.mode==='port'&&o.hudW!=null?o.hudW:o.hudB)||0)+4*u);   // phone: the word keeps its place, the guard meter stands under it
  const mw=Math.min(vw-20*u,Math.max(w,600*u)),mid=wide&&!SL2().bar?Math.max((x0+x1)/2,cam+l+mw/2):cam+vw/2;
  const row=(s,col,f,v)=>{c.font='900 '+f+'px monospace';c.textAlign='center';const ls=[''];for(const q of s.split(' ')){const n=ls[ls.length-1]?ls[ls.length-1]+' '+q:q;if(c.measureText(n).width<=mw-20*u)ls[ls.length-1]=n;else ls.push(q);}const tw=Math.max(...ls.map(a=>c.measureText(a).width))+24*u,H=ls.length*f*1.2+12*u;
    c.fillStyle='rgba(5,3,12,.86)';c.fillRect(mid-tw/2,y,tw,H);if(v!=null){c.fillStyle=col;c.fillRect(mid-tw/2,y+H-5*u,tw*v,5*u);}c.fillStyle=col;ls.forEach((a,i)=>c.fillText(a,mid,y+4*u+f*(.95+i*1.2)));y+=H+4*u;return tw;};
  const f=(touch&&vw<600?17:21)*u,s=t<5.5&&!S.bres?LINE:W.key?'YOU HAVE THE KEY. OPEN THE LEDGER.':S.win>0?'THE DOOR IS OPEN. TAKE THE KEY.':'';if(s&&three&&!wide&&touch&&AVST.shot&&L.touch){   // near camera on the phone: Kai's head fills the top, so the story stands at the lower left above the stick, one sentence at a time, two words a line
    const se=s.match(/[^.]+\./g)||[s],n=se.map(a=>a.trim().split(' ').length),all=n.reduce((a,b)=>a+b),k=(t%5.5)/5.5*all,q=se[n.findIndex((_,i)=>k<n.slice(0,i+1).reduce((a,b)=>a+b))].trim().split(' '),ls=[];for(let i=0;i<q.length;i+=2)ls.push(q.slice(i,i+2).join(' '));
    const sb=o.t0+Math.min((L.stick.offsetTop-(L.box.y-L.oy))/L.sc,L.cv.height/(L.dpr||1)/L.sc+6*u),x=cam+10*u,h2=f*1.25;c.font='900 '+f+'px monospace';c.textAlign='left';ls.forEach((a,i)=>{const y2=sb-10*u-(ls.length-i)*h2;c.fillStyle='rgba(5,3,12,.82)';c.fillRect(x,y2,c.measureText(a).width+12*u,h2+.5);c.fillStyle='#fff';c.fillText(a,x+6*u,y2+f*.98);});
  }else if(s){const yb=y,tw=row(s,'#fff',f);if((t<5.5||W.key)&&mid+tw/2+50*u<cam+vw)book(c,mid+tw/2+(W.key?34:22)*u,yb+21*u,17*u,!!W.key);}
  if(m){const [k,q,e,v]=m,word=touch||!KEY[k]?q:q+' ['+KEY[k]+']';row(word,k==='hit'?'#7dff8a':k&&v<.3?'#ff7a66':'#fff',f,v);W.word=word;if(e&&!window.PEOPLE)down(e.x,headY(e.x,e.y,e.z==null?1:e.z,e.h)-18*u,10*u,'#fff');}
  else{W.word='';if(!s&&W.won&&t-W.won<3&&!S.E.some(e=>!e.dead&&!e._hid)){const n=PL.find(q=>q.x>P.x),b=BEATS[W.next-1],g=b&&b.win&&b.win.length?'YOU WON: '+b.win.map(q=>NAME[q]).filter((a,i,q)=>q.indexOf(a)===i).join(' + ')+'. ':'ROAD CLEAR. ';row(g+(n?'NEXT: '+n.n+(wide?' '+Math.ceil((n.x-P.x)/PXM)+' m':''):'NEXT: THE DOOR'),'#ffd23a',f);}}
  /* he holds it up */
  if(W.key&&!three){const a=ease1((t-W.key)/.4),x=P.x-82*u,y=headY(P.x,P.y,P.z,P.h)+58*u-26*u*a;c.save();c.translate(x,y);c.globalAlpha=.8*a;c.strokeStyle='#ffe9a0';c.lineWidth=3*u;for(let i=0;i<10;i++){c.rotate(.628);c.beginPath();c.moveTo(30*u,0);c.lineTo((40+6*Math.sin(t*8+i))*u,0);c.stroke();}c.restore();key(c,x,y,15*u);}
  /* the goal itself: an arrow over the door when it is open */
  if(!W.key&&S.win>0){const g=three&&three(W.goal.x,3.5,.05),y=(g?g[1]:headY(W.goal.x,FL,.05,84))-6*u+Math.sin(t*6)*5*u;down(g?g[0]:W.goal.x,y,15*u,'#ffd23a');}
  c.restore();}
const SL2=()=>F.look,ease1=v=>1-(1-clamp(v,0,1))**2;
const d0=F.SB.draw;F.SB.draw=function(c,o){if(!on())return d0.apply(this,arguments);const S=F.S,SB=F.SB,gap=S.time-(SB.t0==null?0:SB.t0)>.3,dt=clamp(S.time-(SB.t0==null?S.time:SB.t0),0,.1);SB.t0=S.time;for(const f of SB.fx)f.l-=dt;SB.fx=SB.fx.filter(f=>f.l>0);SB.flash=gap?0:Math.max(0,SB.flash-dt);if(SB.flash>0){c.save();c.globalAlpha=SB.flash;c.fillStyle='#ff1030';c.fillRect(S.camX-900,o.t0-40,o.vw+1800,2000);c.restore();}wayDraw(c,o);};
/* over the figures: the near half of a barrier, and the leap it asks for */
NR.on('footStart',()=>{if(!window.PEOPLE||PEOPLE._way)return;PEOPLE._way=1;const ov=PEOPLE.over;PEOPLE.over=function(c,K,at){const S=F.S,W=S.way;if(W&&on()){W.ov=1;for(const p of S.pr)if(p.k==='jumpbar'&&p.z>S.P.z)p.draw(c,K,at);W.ov=0;
  const b=W.bar.find(q=>q.x>S.P.x-10&&q.x-S.P.x<420);if(b&&!S.E.some(e=>!e.dead)){const y=F.look.my(FL)-(1-S.P.z)*(F.look.band||0),r=Math.min(84*K*.8,vwOf()*.2),h=62*K;c.save();c.strokeStyle='#fff';c.fillStyle='#fff';c.lineWidth=2*K;c.setLineDash([5*K,7*K]);c.lineCap='round';c.globalAlpha=.6;c.beginPath();c.moveTo(b.x-r,y-14*K);c.quadraticCurveTo(b.x,y-2*h,b.x+r,y-14*K);c.stroke();c.setLineDash([]);c.beginPath();c.moveTo(b.x+r+3*K,y-3*K);c.lineTo(b.x+r-10*K,y-15*K);c.lineTo(b.x+r+7*K,y-19*K);c.fill();c.restore();}}
  return ov.apply(this,arguments);};});   // people-new.js comes after this file
NR.on('footEnd',()=>lamp(null));NR.on('footStart',()=>{if(on()&&RET.belt&&F.S.P.z==null)F.S.P.z=.6;   // the depth the first step gives him anyway: without it he was drawn at the front edge and slid 1.7 m sideways
  const L=IN.L();if(L&&L.btn.melee&&on())L.btn.melee.textContent='PUNCH';});   // the owner's drawings are punches: every stranger said so
})();
