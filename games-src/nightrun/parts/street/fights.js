// PURPOSE: FIGHTS on the 3D street: every section has its own place to fight, its own side they come from and its own best answer; foes, weapons and rules stay
// FLAG: fights (on with room.js; ?fights=0 = every fight from the front, as before)
// TEST: qa/fights.cjs, qa/hunt-foot.cjs, games-src/orch/play-judge.cjs (foot), qa/street-way.js with Q='look=new&sky=avenue&room=1' (balance)
/* ---------- FIGHTS (29 Dec, judges: "every fight looks alike"). Loaded after room.js and world-new.js. 62 road units = 1 m.
   1 SHOPS      a runner breaks through the glass of a lit kiosk at the side             -> PUNCH him
   2 GARAGE     a van stands on the lane: gunman behind it                               -> stand behind the van, step out while he reloads; then the shield man out of the garage door
   3 SITE       a gunman on top of a container, his partner below; a group at the barrel -> step out of his line; shoot the barrel or bomb
   4 MARKET     stalls make the lane narrow: the big man; then the light goes out: dog   -> dash; jump at the red eyes
   5 CROSSING   two come together and split to both sides                                -> guard the shield, punch the runner
   6 STATION    down the station's stair: ninja; gunman on its landing behind the big man (go under him and he jumps down)
   7 DOOR       the doorman, the street dark behind him
   Drawn beside the lane: e._sd = metres towards the houses, e._up = metres above the road. The rules see such a man at the lane's edge (z 0). ---------- */
(function(){
if(RET.fights===undefined)RET.fights=!/[?&]fights=0\b/.test(location.search);
if(!RET.fights||!window.FOOT||!FOOT.RM||!FOOT.WAY)return;
const F=FOOT,M=62,IN=F._in,B=F.WAY.BEATS,FE=window.FOOT_ENEMIES,ST=F.STAGES.zeil,abs=Math.abs,sgn=v=>v<0?-1:1,clamp=(v,a,b)=>v<a?a:v>b?b:v,ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x);};
const on=()=>!!F.ROOM&&F.S&&F.S.st===ST&&F.S.way,snd=n=>{if(window.FTX&&FTX.play)FTX.play(n);};
/* what stands there (street-set.js builds it): x in road units, len and heights in metres */
const FG=F.FG={VAN:{x:2085,half:155,z:.44},BOOTH:{2:{x:1760,len:3.4,glass:1},4:{x:2790,len:3.6}},BOX:{x:3640,len:5,h:2.1},STAIR:{x:6815,run:2.4,h:1.4,len:5.6},STALLS:[4700,4945,5190],SIREN:5730,DARK:9,HID:.6};
B[2].how=['booth'];B[4].how=['booth'];B[6].how=['top'];B[10].how=['split','split'];B[10].e[1][1]=.3;B[13].how=['stair'];B[14].how=[0,'land'];B[14].e[0][1]=2.5;B[14].e[1][1]=.1;   // the gunman first, so one sees him before one stands under him
for(const s of WORLD.SOLID){if(s[0]===3600)s[0]=3385;if(s[0]===4420)s[0]=4225;if(s[0]===7150)s[0]=7240;}   // the barrels: beside the container, beside the group, clear of the stair
ST.cps=WORLD.PLACES.slice(1).map(p=>p.x);ST.cpHeart=0;   // who goes down starts at the last section he reached
for(const id of['rusher','guard']){const d=FE[id],c0=d.canHit;d.canHit=e=>!e._hid&&(!c0||c0(e));}
/* his gun goes level at the man in front of him, whichever lane he is in: it pointed at a barrel's foot and every ball went into the road */
const ax=F.aimX;if(ax)F.aimX=function(P,a,a0){return a===a0&&on()&&F.S.E.some(e=>IN.hittable(e)&&(e.x-P.x)*P.facing>0&&abs(e.x-P.x)<F.RM.RANGE)?a0:ax.apply(this,arguments);};
const stairUp=x=>FG.STAIR.h*clamp((x-FG.STAIR.x)/(FG.STAIR.run*M),0,1);
/* way-new.js has made a foe: where does he start? */
FG.place=(e,how,b)=>{const m=e._rm;if(!m||!how)return;const S=F.S;
  if(how==='booth'){const q=FG.BOOTH[B.indexOf(b)];e.x=q.x;e._hid=1;e._sd=1.7;e.z=m.cz=0;m.ph='hid';m.t=0;m.tag=B.indexOf(b);snd('threat');}
  else if(how==='top'||how==='land'){e._fx=how==='top'?FG.BOX.x:FG.STAIR.x+(FG.STAIR.run+2.8)*M;e.x=e._fx;e._sd=.55;e._up=how==='top'?FG.BOX.h:FG.STAIR.h;m.ph='threat';m.t=-1.2;}
  else if(how==='stair'){e.x=FG.STAIR.x+(FG.STAIR.run+2.4)*M;e._st=1;}
  else if(how==='split')m.split=S.E.some(q=>q!==e&&!q.dead&&q._rm&&q._rm.split===-1)?1:-1;};
/* the glass or the shutter goes */
FG.burst=(e,m)=>{const S=F.S;(S.gone=S.gone||{})[m.tag]=1;e._hid=0;m.b0=S.time;m.ph='come';m.t=0;snd(FG.BOOTH[m.tag].glass?'glass':'impact');if(window.AVST&&AVST.smash)AVST.smash(FG.BOOTH[m.tag].x/M,!!FG.BOOTH[m.tag].glass);};
const tall=()=>{const L=IN.L();return L&&L.mode==='port';},right=e=>e._sr=F.S.P.z<(e._sr?.62:.42),leftZ=(e,two)=>!two&&right(e)?F.S.P.z+.32:clamp(.06+.045*(5-abs(e.x-F.S.P.x)/M),.05,.17)+Math.max(0,F.S.P.z-.6);   // Kai himself near the houses: no room there, they come on his other side. Else the lane on the houses' side in which one sees a man left of Kai, not behind him: only on a phone held upright
const inVan=(x,g=0)=>abs(x-FG.VAN.x)<FG.VAN.half+g;
const ps=F.post;F.post=function(S,dt){ps.apply(this,arguments);if(!on())return;const P=S.P,V=FG.VAN,W=S.way;
  /* the station: he waits at the foot of the stair until the man is down. He ran on to the door, and the man stood inside him or behind his back */
  if(W.next<=13||S.E.some(e=>!e.dead&&e._st))P.x=Math.min(P.x,FG.STAIR.x);
  {const g=S.E.find(e=>!e.dead&&e._fx!=null&&e._up<2&&e._rm&&e._rm.ph==='threat');if(g)P.x=Math.min(P.x,Math.max(S._gx||0,g._fx-4.2*M));S._gx=P.x;}   // the gunman on the landing shows himself first (2 s): Kai ran past under him while he stood outside the picture
  /* the van: nobody walks through it, no shot goes through it. Who runs against it slides round it */
  if(inVan(P.x,14)&&P.z<V.z){const side=S._vx==null?P.x:S._vx;if(!inVan(side,14)){P.x=V.x+sgn(side-V.x)*(V.half+14);if(abs(P.vx)>20&&(P.vx>0)===(P.x<V.x))P.z=Math.min(V.z,P.z+1.6*dt);}else P.z=V.z;}S._vx=P.x;
  for(const e of S.E)if(!e.dead&&!e._sd&&inVan(e.x,30)&&e.z<V.z+.1)e.z=Math.min(V.z+.1,e.z+3*dt);
  const stop=(b,mine)=>{if(b.life>0&&inVan(b.x)&&b.z!=null&&b.z<V.z){b.life=0;if(!mine){S.vanHit=(S.vanHit|0)+1;W.done.van=1;}}};
  for(const b of S.eb)stop(b);for(const b of S.pb)stop(b,1);
  for(const e of S.E){const m=e._rm;if(!m)continue;
    if(e.dead){if(e._up&&e._fall==null)e._fall=e._up;continue;}
    if(e._fx!=null&&e._jd==null&&abs(e._fx-P.x)<3.2*M)e._jd=S.time;   // Kai comes under him: he jumps down
    if(e._jd!=null&&e._fx!=null){const u=clamp((S.time-e._jd)/.45,0,1);if(e._u0==null)e._u0=e._up;e._up=e._u0*(1-u*u);e._sd=.55*(1-u);e.x=e._fx;e.z=m.cz=0;if(u>=1){e._fx=null;e._up=e._sd=0;m.ph='threat';m.t=0;e._thr=S.time+.8;}}
    else if(e._fx!=null){e.x=e._fx;e.vx=0;e.z=m.cz=0;}
    else if(e._st){e._up=stairUp(e.x);e._sd=.45*ss(0,.5,e._up);if(e._up>0)e.z=m.cz=0;else if(e.x<FG.STAIR.x-20){e._st=0;e._sd=e._up=0;}}
    else if(m.b0!=null&&e._sd>0)e._sd=1.7*(1-ss(0,1,S.time-m.b0));
    const gd=e.id==='guard'&&!e._hid&&(e.state==='wind'||/^(near|hold)$/.test(m.ph)||!m.split&&/^(come|threat|wait)$/.test(m.ph));
    if(gd){const z=Math.min(1,P.z+(m.ph==='wait'&&m.nr?.28:F.RM.SIDE)),w=e.state==='wind',z0=S.time-(m.gt??-9)<.2?m.gz:e.z;e._left=false;m.gt=S.time;e.z=m.cz=m.gz=w&&abs(z-z0)<.12?z0:z0+clamp(z-z0,-.5*dt,.5*dt);}   // the shield man is in Kai's own lane, a little to his free side, before he winds up: he was thrown up to 1.8 m across the road in the blow itself. While he winds up he stands, unless Kai leaves the lane
    else if(m.tag&&!e._hid){e._left=tall()&&!m.nr&&m.ph!=='free';if(e._left){const z=leftZ(e);e.z=m.cz=e.z+clamp(z-e.z,-1.4*dt,1.4*dt);}}   // who broke out at the side stays on that side until his first blow
    if(e.id==='shound'&&tall()){e._left=m.ph!=='round';if(e._left&&m.ph!=='free')e.z=m.cz=e.z+clamp(leftZ(e)+.10-e.z,-1.4*dt,1.4*dt);}   // it leaps from the houses' side: it waits there too, else it crosses behind Kai in the dark just before the leap
    if(m.split&&m.ph!=='free'&&!gd)e._left=m.split<0,e.z=m.cz=clamp(e.z+clamp((m.split<0?tall()?leftZ(e,1):.42:.98)-e.z,-1.4*dt,1.4*dt),0,1);}
  if(P.hurtT>(S._ph||0)&&/mel:guard/.test(String((S.hlog||[]).slice(-1)[0])))S._rm0=S.time;S._ph=P.hurtT;if(S.time-(S._rm0??-9)<.25)P.cd=Math.max(P.cd,.03);   // rammed: he does not shoot in the picture in which the shield throws him back
  /* a shot from above comes down to where he stands, his own goes up */
  for(const b of S.eb)if(b.src==='gunner'){if(b._g===undefined){b._g=S.E.find(e=>!e.dead&&e._fx!=null&&abs(e.x-b.x)<90)||null;b._d=Math.max(60,abs(b.x-P.x));b._gx=b.x;}
    if(b._g){const k=1-clamp(abs(b.x-b._gx)/b._d,0,1);b._up=b._g._up*k;b._sd=b._g._sd*k;}}
  for(const b of S.pb){if(b._t===undefined){b._t=S.E.filter(e=>!e.dead&&e._up&&(e.x-b.x)*b.vx>0).sort((p,q)=>abs(p.x-b.x)-abs(q.x-b.x))[0]||null;if(b._t&&S.E.some(e=>!e.dead&&!e._up&&(e.x-b.x)*b.vx>0&&abs(e.x-b.x)<abs(b._t.x-b.x)))b._t=null;b._gx=b.x;}
    if(b._t){const k=clamp(abs(b.x-b._gx)/Math.max(60,abs(b._t.x-b._gx)),0,1);b._up=b._t._up*k;b._sd=(b._t._sd||0)*k;}}
  /* the market's light goes out for the dog, and half of the street's behind the doorman */
  const want=S.win>0?0:S.bossOn?.45:W.next-1===FG.DARK&&W.lock?1:0,d0=S.dark||0;if(want===1&&!S._out){S._out=1;snd('lights');}S.dark=d0+clamp(want-d0,-dt*.8,dt*3);};
})();
