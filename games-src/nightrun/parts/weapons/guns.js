// PURPOSE: new flight view (?shot=1): weapons, levels and upgrades change how fast a foe breaks
// FLAG: guns (?guns=0 = the rules before; without ?shot=1 nothing here runs)
// TEST: qa/guns.cjs
/* ---------- guns.js. Owner: "Weapons and upgrade not doing anything". Measured with qa/guns.cjs, 29 Dec: every weapon at every level and every upgrade broke a drone in 1.88 s, a turret in 3.72 s, a gunship in 6.02 s,
   because a foe could not lose its hull faster than its shortest life on the screen (visible.js), whatever hit it; and a foe that had been there longer than that fell at once, whatever hit it.
   1. Now what my ship CARRIES sets the pace S: weapon level, level found in the flight (RUN), kind of weapon against small and large foes (C), and every shot or power that perks and pick-ups add to the plain guns.
      The shortest life is divided by S, and under fire a hull drains at most S / (Q x shortest life) a second. S = 1 is the plain ship: as strong as before. EMP, ram and dash go past it as before, DROP now too (its card promises a blast).
   2. Only the plain nose shots hit it, not the weapon: NOSE of the pace. So a weapon has to land.
   3. Weapons that did 2 to 8 damage a second beside 32 of the nose guns do K times as much, so that they can break a hull by themselves; blades and storm cells reach the front row (g.js, wpx.js).
   4. Bosses: a stronger ship breaks them up to BOSS faster.
   5. A stronger ship is stronger, not safe. Foes that fall fast took their shots with them and never got to fire, so a strong ship was hit .08 times a minute in stage 3, the plain one 2.7. Now, the stronger I am: more of a shot's way counts after its shooter fell (KEEP), and when nobody has fired for LULL seconds the nearest foe that stands right does. The .4 s of loading, the speed and the number of shots stay.
   6. A slow weapon keeps its pace until its next blow (HOLD): with .9 s for all, most of a mine or a disc was lost and its levels gave 0 to 5 %.
   9. Stages 3 and 4 on Normal (and, since Hard was easier there, on Hard): every ship cleared stage 3 in 100 % (hull 7, about 4 hits, two of them repaired). There a foe fires after EARLY seconds of silence whatever I carry, the mercy hit is gone and repairs drop less (HEAL).
   7. Reach: near() is the first foe ahead; blades, well, storm, disc and mines go to it, ARC reaches the back row. FLAME alone stays short: strongest of all, but I have to fly close. ---------- */
if(RET.guns===undefined)RET.guns=!/[?&]guns=0/.test(location.search);
const GUNS=window.GUNS={get on(){return!!RET.guns&&!!(window.PFAR&&PFAR())&&!(G&&G.tut);},NOSE:.85,Q:.3,RUN:.22,LV:1.7,PERK:.52,BOSS:1.4,KEEP:.38,LULL:2.2,BASE:.5,EARLY:1.3,HEAL:.4,x:1,av:0,
  early(){return ST.on&&ST.n>=3&&ST.n<=4&&SET.diff!=='easy';},
  HOLD:{swarm:1.6,mine:2.6,disc:1.8,rail:1.8,well:1.8,shell:1.4,storm:1.2},
  C:{pulse:[1,1],laser:[.95,1.25],swarm:[1.1,.9],beat:[.9,1.35],arc:[1.25,.85],orbit:[1.5,1.25],disc:[1.15,1],mine:[1.3,1.3],frost:[1,1.05],flame:[1.45,1.2],wave:[1.05,1],shell:[1.25,.9],drone:[1.05,1.05],well:[1.2,1],rail:[.9,1.5],storm:[1.3,1.1]},   // against small, against large (r 20 and more)
  K:{swarm:3,arc:4,orbit:5,disc:4,mine:3.6,frost:3,flame:4,wave:3,drone:5,well:5,rail:6,storm:5},
  lv(id){return Math.pow(WPX_POWER(WP.lvOf(id),id),this.LV)*(1+this.RUN*(WP.runOf(id)-1));},
  perk(){return Math.pow(clamp(this.x,1,4),this.PERK)*Math.sqrt(1+tpDouble());},
  s(e){const w=e.gw1,on=w&&G.t-e.gt1<(this.HOLD[w]||.9)&&this.C[w];return(on?this.lv(w)*this.C[w][e.r>=20?1:0]*(WP.eqIds().length>1?1.12:1):this.NOSE)*this.perk();},
  str(){let s=0;for(const id of WP.eqIds())s=Math.max(s,this.lv(id));return(s||1)*this.perk();},
  press(){return this.early()?1:Math.max(clamp(this.str()-1,0,1),ST.on?this.BASE*clamp((ST.n-1)/6,0,1):0);},
  near(y){let b=null;for(const e of G.en)if(WP.tgt(e)&&e.type!=='boss'&&e.x>P.x+40&&(!b||e.x+Math.abs(e.y-y)<b.x+Math.abs(b.y-y)))b=e;return b;},
  mark(e,w){if(this.C[w]&&(e.gw1===w||!(G.t-e.gt1<(this.HOLD[e.gw1]||.9))||this.lv(w)*this.C[w][e.r>=20?1:0]>=this.s(e)/this.perk())){e.gw1=w;e.gt1=G.t;}},
  free(e){return e.type==='boss'||e.rk||G.empT>0||G.t-(e.dk==null?-9:e.dk)<VIS.dk;},
  /* x: damage a second my ship fires beside its weapons, against the two plain guns alone (side guns, drones, double shots, TEMPO, stronger shots ...) */
  /* 10. The rear gun: nobody ever comes from behind in the deep street, so it hit nothing, ever. It turns: its shots go to the foe that stands farthest BESIDE my line, where my own guns do not reach */
  tail(f,n,dm){let b=null;for(const e of G.en)if(WP.tgt(e)&&e.x>P.x+60&&(!b||Math.abs(e.y-P.y)>Math.abs(b.y-P.y)))b=e;AX.rgT=b&&{x:b.x,y:b.y};if(!b)return;const x=f.x-46,a=Math.atan2(b.y-f.y,b.x-x);for(let i=0;i<(n>1?3:1);i++){const w=a+[0,-.05,.05][i];G.pb.push({x,y:f.y,vx:Math.cos(w)*900,vy:Math.sin(w)*900,dm:i?dm*.7:dm,pf:0,rg:1});}},
  count(dt){let d=0;for(const b of G.pb){if(b.gn)continue;b.gn=1;if(!b.wid&&b.vx>-1)d+=b.dm*(b.pf?SH.sharp:1);}const sp=SH.gridStep()*BT.spb,n0=(SH.ship==='hv'?14:2*SH.dmk())/sp;this.av+=(d/Math.max(dt,1e-3)-this.av)*Math.min(1,dt/1.2);this.x=this.av/n0;}};
{const life=VIS.life;VIS.life=function(e){const l=life.call(this,e);return GUNS.on&&l>0?l/GUNS.s(e):l;};
  HOOK['DMG.hit'](h0=>function(d,b,e){const v=h0.apply(this,arguments);if(!GUNS.on||!b||!e||e.type==='boss'||!b.wid)return v;GUNS.mark(e,b.wid);if(b.px&&b.wid!=='pulse'||b.wid==='drone')e.dw=b.wid;return v*(GUNS.K[b.wid]||1);});
  const hu=WP.hurtE;WP.hurtE=function(e,dm,w){if(GUNS.on&&w&&e.type!=='boss'){GUNS.mark(e,w);dm*=GUNS.K[w]||1;e.dw=w;}   /* dw: for the picture (film.js), so that a blow without a shot is not taken for one of the nose guns */
   return hu.call(this,e,dm,w);};
  HOOK['DMG.pass'](p0=>function(dt){if(GUNS.on){GUNS.count(dt);for(const e of G.en){if(e.dead||e.gr||e.hq==null||GUNS.free(e))continue;const q=Math.min(e.hq,e.max),l=q-e.hp,T=VIS.life(e);if(!(T>0))continue;
    const c=e.max/(T*GUNS.Q);e.gb=Math.min(c*.12,(e.gb==null?c*.12:e.gb)+c*dt);if(l>e.gb)e.hp=q-e.gb;e.gb-=Math.max(0,q-e.hp);}}return p0.call(this,dt);});
  const cap=B2X.cap;B2X.cap=function(e){return cap.call(this,e)*(GUNS.on?clamp(1+(GUNS.str()-1)*.6,1,GUNS.BOSS):1);};
  /* 8. A rocket finds its foe: the game's own lock looks 300 units far and 40 degrees wide, so in the deep street rockets that part to the sides flew straight past everything. It pays the same price for aiming by itself (S2.ak, S2.park) */
  let st=null;const seek=function(b,dt,k){if(!GUNS.on||b.wid!=='swarm')return st.apply(this,arguments);b.ag=(b.ag||0)+dt;if(b.ag<.1)return;let e=b.tg;if(!e||e.dead||e.dying||e.hp<=0||!WP.tgt(e)||e.x<b.x-10)e=b.tg=G.en.filter(q=>WP.tgt(q)&&!q.gr&&q.x>b.x+20).sort((p,q)=>Math.hypot(p.x-b.x,p.y-b.y)-Math.hypot(q.x-b.x,q.y-b.y))[0];
    if(!e||b.ag<.3&&(e.x-b.x)/Math.hypot(b.vx,b.vy)>.36)return;   /* it parts as long as the way allows, then it turns in */
    if(!b.au){b.au=1;b.dm*=S2.ak()*S2.park();}const v=Math.hypot(b.vx,b.vy),c=Math.atan2(b.vy,b.vx);let w=Math.atan2(e.y-b.y,e.x-b.x)-c;w=Math.atan2(Math.sin(w),Math.cos(w));const t=dt*5*k,n=c+clamp(w,-t,t);b.tu=(b.tu||0)+Math.abs(n-c);b.vx=Math.cos(n)*v;b.vy=Math.sin(n)*v;};
  const bl=PW.blast;PW.blast=function(){if(GUNS.on)for(const e of G.en)if(e.type!=='boss')e.dk=G.t;return bl.apply(this,arguments);};
  const kp=VOL.keep;VOL.keep=()=>kp()+(GUNS.on?GUNS.KEEP*GUNS.press():0);
  NR.on('tick',()=>{if(!st){st=SH.steer;SH.steer=seek;}   /* here: fair.js and hard.js come later and would not ask */
    if(!VOL.on()||!GUNS.on||G.dead||VOL.q.length)return;const k=GUNS.press();if(k<.1||G.t-VOL.last<(GUNS.early()?GUNS.EARLY:GUNS.LULL/k))return;let b=null;for(const e of G.en)if(e.type!=='gate'&&e.type!=='mine'&&!(G.t<e.volT)&&VOL.sees(e)&&(!b||e.x<b.x))b=e;if(b)VOL.ask(b);});
  if(RET.guns&&VOL.yes){if(window.BITE)BITE.mcEarly=0;const sl=ST.setLevel;ST.setLevel=function(){const q=sl.apply(this,arguments);if(GUNS.early())this.heal*=GUNS.HEAL;return q;};}
  NR.on('runStart',()=>{GUNS.x=1;GUNS.av=0;AX.rgT=null;});
  if(RET.guns&&window.PFAR&&PFAR()){WPD.storm.tx='A storm cloud flies ahead and zaps foes.';WPD.mine.tx='Mines fly ahead and jump at a foe.';}   /* the cards said DROPPED BEHIND: so it was in the old view */
  {const d=TP_BY.kit_rg,t=d&&d.t;if(d)d.t=l=>GUNS.on||window.PFAR&&PFAR()&&RET.guns?'A tail gun fires at foes beside your line'+(l>1?' (level '+l+')':''):t(l);}}
