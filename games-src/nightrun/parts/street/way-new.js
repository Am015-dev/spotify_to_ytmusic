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
const BEATS=[{x:0,e:[['rusher',1.2]],easy:1},{x:820,bar:975},{x:1220,e:[['rusher',0],['rusher',1.1]],hold:1},{x:1900,e:[['gunner',0]],hold:1},{x:2450,e:[['guard',0]],hold:1},
  {x:2950,bar:3130},{x:3180,e:[['gunner',0],['gunner',.8]],hold:1},{x:3950,e:[['gunner',0],['gunner',.2],['gunner',.4]],pack:1,hold:1},{x:4650,e:[['heavy',0]],hold:1},
  {x:5350,e:[['guard',0],['rusher',2.5]],hold:1},{x:5800,bar:5980},{x:6120,e:[['gunner',0],['gunner',.2],['gunner',.4],['rusher',2.5]],pack:1,hold:1},{x:6750,e:[['heavy',0],['gunner',3]],hold:1}];
const PK=[[2750,'heal'],[3600,'bomb'],[3680,'bomb'],[5000,'w_hmg'],[5120,'heal'],[5700,'bomb'],[7120,'heal']];
F.WAY={BEATS,PK,PXM,barX:BEATS.filter(b=>b.bar).map(b=>b.bar)};
RET.overdrive=false;F.SH.CALL0=1e9;F.SH.HPK.rusher=10/3;F.SH.HPK.gunner=4;F.SH.LUNGE=0;F.S3.GCD=.6;F.SH.FRONT=-.2;Object.assign(F.GD,{TIRED:1e9,TURN:.35,SPD:110,CD:1.8});FE.guard.hp=8;
F.S3.T.boss=F.S3.T.peakT=1e6;   // no clock: the boss comes when Kai stands at the end of the road
for(const id of ['rusher','gunner','heavy','guard'])FE[id].dropP=0;
{const p0=FE.guard.pose;FE.guard.pose=e=>e.open&&e.state!=='dead'?'hit':p0(e);}
IN.PROPD.jumpbar={hp:1e9,w:46,h:27,c:'#7a5a30',dr:[]};IN.PROPD.goal={hp:1e9,w:70,h:84,c:'#405060',dr:[]};
const pic=n=>{const q=window.FA&&FA._pic?FA._pic('foot/'+n+'.webp'):null;return q&&q.width?q:null;};
/* barrier = WORLD's striped barrier, a low slanted row across the whole road (SL = how far it slants); without WORLD the lower crate of the owner's stack; goal = the owner's door */
const SL=150;
const drawBar=p=>(c,K,at)=>{const b=window.WORLD&&WORLD.pic({k:'barrier'}),q=b||pic('sc-crate');if(!q)return false;at(c,p.x,FL,K);const H=b?34:27,sy=b?0:q.height*.46,w=H*q.width/(q.height-sy);if(window.FA&&FA.shadow){c.save();c.translate(p.x,FL);FA.shadow(c,w*1.2,1);c.restore();}c.drawImage(q,0,sy,q.width,q.height-sy,p.x-w/2,FL-H,w,H);c.restore();return true;};
const drawGoal=p=>(c,K,at)=>{const q=pic('sc-door');if(!q)return false;at(c,p.x,FL,K);c.drawImage(q,p.x-42,FL-84,84,84);c.restore();return true;};
const prop=(S,k,x,z,dr)=>{const d=IN.PROPD[k],p={x,y:FL-2,k,hp:d.hp,mhp:d.hp,w:d.w,h:d.h,c:d.c,i:0,fl:0,z,pass:true,dr:[],_wn:1};p.draw=dr(p);S.pr.push(p);return p;};
const vwOf=()=>(IN.L()||{}).vw||960;
function init(S){const W=S.way={done:{},next:0,bar:[],q:[],stuck:0,say:0,fr:0,log:{open:0,block:0,stab:0,bombs:0,bars:0,t:[]}};
  for(const w of S.s3.waves)w.left=[];
  S.pr=S.pr.filter(p=>p.k!=='barrier'&&!F.WAY.barX.some(x=>abs(x-p.x)<105)&&p.x<END+vwOf()/2-190);
  for(const p of S.pr)if(!solid(p)){p.cover=false;p.pass=true;p.y=FL-2;}   // scenery: no cover, no target for the automatic fire
  for(const x of F.WAY.barX){if(x<S.P.x)continue;W.bar.push({x0:x,x,w:46,h:27});for(const z of [0,.33,.67,1])prop(S,'jumpbar',x-(z-.5)*SL,z,drawBar);}
  W.goal=prop(S,'goal',END+vwOf()/2-50,.05,drawGoal);W.goal.y=FL-3;
  S.pk=PK.filter(p=>p[0]>S.P.x).map(([x,k])=>({k,x,y:FL-16,vy:0,t:0,on:true,fix:1,z:.5}));
  if(S.bres)W.next=BEATS.length;else S.P.bombs=0;}
function foe(S,W,id,left,b){const vw=vwOf(),e=F.env.spawn(id,left?S.camX-40:S.camX+vw+40,null);if(!e)return null;e._b=b;if(b.easy)e.hp=e.max=e.maxHp=e.mhp=3;if(b.pack&&id==='gunner')e._pack=1;return e;}
const learnt=(W,k)=>{W.done[k]=1;};
const solid=p=>p.k==='barrel'||p.k==='gold',h0=ST.hook.step;
ST.hook.step=function(S,dt,env){const pr=S.pr;if(S.way)S.pr=pr.filter(solid);   // things by the wall do not stop a shot in the middle of the road
  let r;try{r=h0.apply(this,arguments);}finally{if(S.way)S.pr=pr;}if(!S.s3)return r;const W=S.way||(init(S),S.way),P=S.P,vw=vwOf();
  S.s3.lastHeal=S.time;S.s3.bh=1;
  const free=()=>!S.E.some(e=>!e.dead&&!e.boss)&&!W.q.length;
  /* the next beat: only when the last fight is over, so there is always one thing at a time */
  const b=BEATS[W.next];
  if(b&&P.x>=b.x&&(b.bar||free())){W.next++;W.log.t.push([W.next-1,+S.time.toFixed(1)]);
    if(b.e){for(const [id,t,left] of b.e)W.q.push({id,at:S.time+t,left,b});if(b.hold)W.lock={cam:Math.min(vw<500?Math.max(S.camX,P.x-vw*.2):S.camX+vw*.06,END-vw/2)};}}
  else if(b&&P.x>=b.x&&!W.lock)W.lock={cam:S.camX};   // nobody runs past a fight
  if(W.q.length&&!S.bossOn)for(const q of W.q.slice())if(S.time>=q.at){W.q.splice(W.q.indexOf(q),1);foe(S,W,q.id,q.left,q.b);}
  if(W.lock&&free()){W.lock=null;W.go=S.time;}
  if(vw<500&&W.lock&&(W.q.length||S.E.some(e=>!e.dead&&!e.seen)))P.x=Math.min(P.x,Math.max(W.lock.cam+vw*.3,P.x-5));   // narrow phone: he waits on the left while they walk in
  /* barrier: nobody walks through it */
  const y=P.y;for(const q of W.bar){q.x=q.x0-(P.z-.5)*SL;const m=q.w/2+13,d=P.x-q.x;if(q.side==null)q.side=sgn(d);
    if(y<=FL-q.h+4&&abs(d)<m)q.over=1;
    if(y>FL-q.h+4&&abs(d)<m){if(q.over){q.side=P.facing;q.over=0;}P.x=q.x+q.side*m;if(q.side<0&&P.vx>5){W.stuck+=dt;}}
    else if(abs(d)>=m){q.over=0;if(q.side<0&&d>0){learnt(W,'jump');W.log.bars++;W.stuck=0;}q.side=sgn(d);}}
  if(W.stuck>4&&!W.lock&&free()){W.stuck=1;S.behind={until:S.time+1};W.q.push({id:'rusher',at:S.time+1,left:1,b:{}});}   // leaning on a barrier: a runner comes from behind
  /* lines: runners, shield men and big men step into Kai's line; his shots drift into the line of the foe they fly at */
  for(const e of S.E){if(e.dead||e.boss||e.id==='gunner'||e.z==null||abs(e.x-P.x)>320)continue;e.z+=clamp(P.z-e.z,-2.5*dt,2.5*dt);if(e._cirZ!=null)e._cirZ=e.z;}
  for(const s of S.pb){let t=null,bd=1e9;for(const e of S.E){const dx=(e.x-s.x)*sgn(s.vx);if(!e.dead&&IN.hittable(e)&&dx>-10&&dx<bd){bd=dx;t=e;}}if(!t)for(const q of S.pr){const dx=(q.x-s.x)*sgn(s.vx);if(solid(q)&&q.hp>0&&dx>-10&&dx<Math.min(bd,420)){bd=dx;t=q;}}
    if(t&&t.z!=null)s.z+=(t.z-s.z)*Math.min(1,dt*abs(s.vx)/Math.max(30,bd-60));}
  for(const p of S.pk)if(abs(p.x-P.x)<90)p.z=P.z;
  /* guard holds as long as the key does (1.5 s at most) */
  const g=S.gd;if(g){g.cap=1;if(!g.on)g._h=null;else{if(g._h==null)g._h=S.time;if(I.guard&&S.time-g._h<1.5)g.t0=Math.max(g.t0,S.time-.3);}}
  /* the knife carries him to the foe in front of him (up to 90) */
  if(P.mel>(W.pm||0)+1e-6){W.kn=S.E.filter(e=>!e.dead&&!e.boss&&IN.hittable(e)&&(e.x-P.x)*P.facing>0&&abs(e.x-P.x)<125).sort((a,b)=>abs(a.x-P.x)-abs(b.x-P.x))[0]||null;}W.pm=P.mel;
  if(W.kn&&P.mel>0&&!W.kn.dead){const d=(W.kn.x-P.x)*P.facing-30;if(d>0)P.x+=P.facing*Math.min(d,700*dt);}
  for(const e of S.E){if(e.dead)continue;
    if(e.id==='rusher'){if(e.state==='crouch'){if(!e._cj){e._cj=1;e.sT-=Math.random()*.4;}}else e._cj=0;}   // runners do not strike in step
    if(e.id==='gunner'&&e.seen&&!e._gs){e._gs=1;e.cd=.35;e.grace=0;}   // his first shot is not wasted off the picture
    if((e.id==='guard'||e.id==='rusher')&&(e.state==='bash'||e.state==='lunge')&&!(P.dash>0)){const n=e.id==='guard'?44:16;if(e._gx==null)e._gx=sgn(e.x-P.x);if((e.x-P.x)*e._gx<n)e.x=P.x+e._gx*n;}else e._gx=null;   // a blow stops at Kai: it does not slide through him unharmed (runners hung on him forever), it never bares the shield man's back
    if(e.id==='guard'&&e.open&&S.time>e.openT){e.open=0;e.cd=.6;}
    if(e.id==='guard'&&e.open){e.state='rest';e.sT=0;e.tele=0;}
    if(e.id==='heavy'){const far=Math.min(300,vw*.52),d=abs(P.x-e.x),s=sgn(P.x-e.x);
      if(e.state==='stun'&&!e._thru){e.state='walk';e.sT=0;e.cd=1.4;}   // the edge of the picture does not open him
      if(e.state!=='stun')e._thru=0;
      if(e.seen&&e.state==='walk'&&d<far&&e.x!==e._x0)e.x+=clamp((d<far-20?-s:0)*120*dt,-9,9);
      if(e.state==='charge'){if(e._s==null)e._s=s;if(s!==e._s){e._s=s;if(P.dash>0||P.dashIF>0){e._thru=1;e.state='stun';e.stun=2.4;e.sT=0;e.facing=s;e._run=.3;W.log.open++;learnt(W,'dash');IN.hitstop(70);IN.sfx('big');}}}else e._s=null;}}
  for(const e of S.E)if(e._run>0&&!e.dead){e._run-=dt;e.x-=e.facing*300*dt;}   // he stumbles on past Kai, so there is room to shoot
  if(S.zmiss)learnt(W,'step');if(S.kills)learnt(W,'shoot');
  if(P.x>400)learnt(W,'walk');
  /* the exam */
  if(S.boss&&S.boss._sb&&!S.boss._w){S.boss._w=1;S.boss.hp=S.boss.max=S.boss.maxHp=S.boss.mhp=90;}
  /* arrival: the big man is down, the door is open: walk in */
  if(S.win>0&&!W.key){W.exit=W.exit||S.time;if(P.x>W.goal.x-46||S.time-W.exit>12){W.key=S.time;S.win=2.4;IN.sfx('up');}else S.win=1.8;}
  return r;};
/* a fight holds the camera here, not with foot.js's S.lock: on a portrait phone that lock pins Kai at one place (menus/tidy.js) and a dash goes nowhere */
const bk0=F.look.back;F.look.back=function(S){const w=bk0.apply(this,arguments);return on()&&S.way&&S.way.lock?S.way.lock.cam:w;};
const gh0=F.guardHit;F.guardHit=function(n,fromX,src){const r=gh0.apply(this,arguments),S=F.S;if(r&&on()&&src==='mel:guard'&&S.way){const e=S.E.filter(q=>!q.dead&&q.id==='guard').sort((a,b)=>abs(a.x-S.P.x)-abs(b.x-S.P.x))[0];
    if(e&&!e.open){e.open=1;e.openT=S.time+3;S.gd.m=1;S.way.log.block++;learnt(S.way,'guard');IN.hitstop(70);IN.sfx('big');}}return r;};
const hf0=F.hitFeel;F.hitFeel=function(e,d,src){if(hf0)hf0.apply(this,arguments);const S=F.S;if(!on()||!S.way||!src)return;if(!src.melee&&src.pierce&&d>=7&&(e.id==='rusher'||e.id==='gunner'))e.hp=0;if(e.open&&e.id==='guard'||e.state==='stun'&&e.id==='heavy')S.way.hn=(S.way.hn|0)+1;if(S.way.hn>5)learnt(S.way,'hit');if(src.melee&&e.id==='rusher'){e.hp=0;S.way.log.stab++;learnt(S.way,'knife');}};
const bo0=F.post;F.post=function(S,dt){if(bo0)bo0.apply(this,arguments);if(!on()||!S.way)return;const P=S.P,W=S.way;S.note.t=0;
  for(const e of S.E)if(e.id==='gunner'&&!e.dead){if(e.tele>0){if(e._lz==null)e._lz=P.z;e.z+=clamp(e._lz-e.z,-5*dt,5*dt);}else e._lz=null;}   // his line is fixed the moment he aims
  if(P.dash>0)P.dashIF=Math.max(P.dashIF,.02);
  if(S.bombsL.length){W.bk=S.kills;W.bt=S.time;}else if(W.bt&&S.time-W.bt<.2&&S.kills-W.bk>=2){W.bt=0;W.log.bombs++;learnt(W,'bomb');}};
/* old tips say other things: silent here; the hand on the stick stays until he walks */
const ho=IN.hintOn,go=IN.ghost;IN.hintOn=function(){return !on()&&ho.apply(this,arguments);};
IN.ghost=function(){go.apply(this,arguments);const L=IN.L();if(on()&&F.S.moved>=60&&L&&L.ghost)L.ghost.hidden=true;};
/* ===== what is drawn: the way (always the same place), the opening line, one word at the thing itself ===== */
const KEY={shoot:'J',jump:'SPACE',knife:'L',step:'↑ ↓',guard:'I',bomb:'G',dash:'SHIFT',walk:'→'},BTN={shoot:'fire',jump:'jump',knife:'melee',guard:'guard',bomb:'bomb',dash:'dash'};
const LINE='YOU ARE THE COURIER. THE KEY TO THE LEDGER IS BEHIND THE STATION DOOR. GET IT.';
function txt(c,t,x,y,px,col){c.font='900 '+px+'px monospace';c.lineJoin='round';c.lineWidth=px*.2;c.strokeStyle='rgba(5,3,12,.92)';c.strokeText(t,x,y);c.fillStyle=col;c.fillText(t,x,y);}
/* the one thing to say now: [action, word, x, foot height, depth, height over the feet] */
function lesson(S,W){const P=S.P,D=W.done,L=S.E.filter(e=>!e.dead&&e.seen),near=(id,d)=>L.filter(e=>e.id===id&&abs(e.x-P.x)<d).sort((a,b)=>abs(a.x-P.x)-abs(b.x-P.x))[0],A=(k,w,e)=>[k,w,e.x,e.y,e.z,e.h];let e;
  if(!D.hit&&(e=L.find(q=>q.id==='guard'&&q.open||q.id==='heavy'&&q.state==='stun')))return A('hit','HIT HIM',e);
  if(!D.guard&&(e=L.find(q=>q.id==='guard'&&q.state==='wind')))return A('guard','GUARD',e);
  if(!D.dash&&(e=L.find(q=>q.id==='heavy'&&(q.state==='wind'||q.state==='charge'))))return A('dash','DASH THROUGH',e);
  if(!D.bomb&&P.bombs>0&&L.filter(q=>q._pack).length>=3){e=L.filter(q=>q._pack)[1];return A('bomb','BOMB',e);}
  if(!D.step&&(e=L.find(q=>q.id==='gunner'&&(q.tele>0||q.state==='pop'))))return A('step','STEP ASIDE',{x:P.x,y:P.y,z:P.z,h:P.h});
  if(!D.knife&&W.next>2&&(e=near('rusher',135)))return A('knife','PUNCH',e);
  const q=W.bar.find(b=>b.x>P.x&&b.x-P.x<240);if(!D.jump&&q)return ['jump','JUMP',q.x,FL,P.z,q.h];
  if(!D.shoot&&(e=L[0])&&!(F.autoOn&&F.autoOn()))return A('shoot','SHOOT',e);
  if(!D.walk&&S.time>.4)return A('walk','GO',{x:P.x,y:P.y,z:P.z,h:P.h});
  return null;}
function lamp(k){const L=IN.L();if(!L||!L.touch)return;for(const n in L.btn){const s=L.btn[n].style,v=k&&BTN[k]===n?'0 0 0 4px #fff, 0 0 22px #fff':'';if(s.boxShadow!==v)s.boxShadow=v;}}
function wayDraw(c,o){const S=F.S,W=S&&S.way,L=IN.L();if(!W||!L)return;const u=o.u,vw=o.vw,P=S.P,cam=S.camX,touch=L.touch,t=S.time;
  const m=lesson(S,W);lamp(m&&!S.end?m[0]:null);if(S.end)return;
  c.save();c.textAlign='center';c.textBaseline='alphabetic';
  const headY=(x,y,z,h)=>{const k=o.K*(RET.footmove?.85+.15*z:.9+.1*z);return o.my(y)-(1-z)*o.band-h*k*1.04;};
  if(m){const [k,w,x,y,z,h]=m,px=Math.max(22,touch?22:26)*u,s=touch||!KEY[k]?w:w+' ['+KEY[k]+']';c.font='900 '+px+'px monospace';const tw=c.measureText(s).width/2+8*u;
    txt(c,s,clamp(x,cam+tw,cam+vw-tw),Math.max(o.t0+Math.max(150*u,(o.hudB||0)+26*u),headY(x,y,z==null?1:z,h)-(window.PEOPLE&&/guard|dash|hit|knife|bomb/.test(k)?24*o.K+6*u:12*u))+Math.sin(t*7)*3*u,px,'#fff');W.word=s;}else W.word='';
  if(!window.PEOPLE)for(const e of S.E)if(!e.dead&&(e.id==='guard'&&e.open||e.id==='heavy'&&e.state==='stun'))txt(c,'OPEN',e.x,Math.max(o.t0+140*u,headY(e.x,e.y,e.z==null?1:e.z,e.h)-10*u),22*u,'#7dff8a');
  /* the way: DOOR, metres, arrow, bar */
  const hb=L.hud&&L.hud.hud||[],pn=hb[0]||{x:0,y:0,w:0,h:0},l=pn.x+pn.w+12*u,wide=vw-l>430*u,x0=cam+(wide?Math.max(l,vw/2-150*u):l),x1=cam+(wide?Math.min(vw-150*u,vw/2+190*u):vw-10*u),y0=o.t0+(wide?12:62)*u,w=x1-x0,big=wide?1.3:1,h=36*u*big;
  const gx=W.goal.x-30,left=Math.max(0,Math.ceil((gx-P.x)/PXM)),hold=!!(W.lock||S.lock)&&!(S.win>0),open=!hold&&t-(W.go||0)<2.5;
  c.fillStyle='rgba(5,3,12,.8)';c.fillRect(x0,y0,w,h);c.fillStyle='#ffffff2a';c.fillRect(x0+6*u,y0+h-9*u,w-12*u,4*u);c.fillStyle='#ffd23a';c.fillRect(x0+6*u,y0+h-9*u,(w-12*u)*clamp(P.x/gx,0,1),4*u);
  c.font='900 '+15*u*big+'px monospace';c.textAlign='left';c.fillStyle='#fff';c.fillText(W.key?'KEY FOUND':S.win>0?'DOOR OPEN':S.bossOn?'BEAT HIM':'STATION DOOR '+left+' m',x0+8*u,y0+20*u*big);
  if(!W.key&&(!S.bossOn||S.win>0)){const ax=x1-26*u+(open?Math.sin(t*10)*5*u:0),ay=y0+14*u*big;c.globalAlpha=hold?.3:1;c.fillStyle='#ffd23a';c.beginPath();c.moveTo(ax-9*u,ay-4*u);c.lineTo(ax+2*u,ay-4*u);c.lineTo(ax+2*u,ay-10*u);c.lineTo(ax+15*u,ay);c.lineTo(ax+2*u,ay+10*u);c.lineTo(ax+2*u,ay+4*u);c.lineTo(ax-9*u,ay+4*u);c.fill();c.globalAlpha=1;}
  /* the goal itself: an arrow over the door as soon as one sees it */
  if(!W.key&&W.goal.x<cam+vw+30&&W.goal.x>cam){const y=headY(W.goal.x,FL,.05,84)-16*u+Math.sin(t*6)*5*u,x=W.goal.x;c.fillStyle='#ffd23a';c.strokeStyle='rgba(5,3,12,.92)';c.lineWidth=4*u;c.lineJoin='round';c.beginPath();for(const [a,b] of [[-7,-30],[7,-30],[7,-14],[17,-14],[0,4],[-17,-14],[-7,-14]])c.lineTo(x+a*u,y+b*u);c.closePath();c.stroke();c.fill();}
  /* one line: the start, the open door, the key */
  const s=t<4.5&&!S.bres?LINE:W.key?'YOU HAVE THE KEY.':S.win>0?'THE DOOR IS OPEN. WALK IN.':'';
  if(s){const f=(touch&&vw<600?17:20)*u,mw=Math.min(vw-24*u,560*u);c.font='900 '+f+'px monospace';c.textAlign='center';const ls=[''];for(const q of s.split(' ')){const n=ls[ls.length-1]?ls[ls.length-1]+' '+q:q;if(c.measureText(n).width<=mw-20*u)ls[ls.length-1]=n;else ls.push(q);}
    const bh=ls.length*f*1.25+14*u,by=Math.max(o.t0+112*u,y0+h+8*u);c.fillStyle='rgba(5,3,12,.86)';c.fillRect(cam+vw/2-mw/2,by,mw,bh);c.fillStyle='#fff';ls.forEach((q,i)=>c.fillText(q,cam+vw/2,by+7*u+f*(1+i*1.25)));}
  c.restore();}
const d0=F.SB.draw;F.SB.draw=function(c,o){d0.apply(this,arguments);if(on())wayDraw(c,o);};
NR.on('footEnd',()=>lamp(null));NR.on('footStart',()=>{const L=IN.L();if(L&&L.btn.melee&&on())L.btn.melee.textContent='PUNCH';});   // the owner's drawings are punches: every stranger said so
})();
