// PURPOSE: wave foes act: fast swoop in, weave and reposition, slide toward the ship's lane, dodge shots, lead their aim, fire tell-then-burst, charge when close
// FLAG: alive (?alive=0 = the old hold/sine/sit movers and beat shots)
// TEST: qa/alive-test.js
/* ---------- alive.js (E1, owner 22 Oct 2026, 2/100: "the bullets are so slow; the enemies are sleeping. NOT FUN!").
   Rides on waves.js (and slice.js on stages 1-3): WV/SL still decide WHO enters WHEN, the caps (<= 6 threats) and the exits (no fly-through).
   This layer only takes over HOW a wave foe moves and shoots while it is on the field (wv.st 'in'/'on', not leaving):
   - entry: ease-out swoop on a curve, 0.4-0.7 s (was a straight 300 px/s glide);
   - on the field: weave around an anchor that glides to a new spot every 0.9-1.5 s and slides toward the ship's lane (each foe keeps its own offset);
     a player shot coming down its lane makes it sidestep (cooldown, so it can still be hit);
   - shots: a 0.35 s tell (the hull glow e.arm), then a burst of 2-3 fans that bracket the ship: where it is heading (lead from its velocity), then where it is, bullets 1.25x faster;
   - charge: drones / chargers / flankers within 300 px (chargers also every few seconds) show a red aim line for 0.35 s, then ram the predicted spot,
     brake before the left edge and swoop back (one at a time on stage 1, two from stage 2).
   Player decision it sharpens: keep moving vs. stay in a lane to aim; a foe that reads you must be beaten by changing direction after its tell. ---------- */
if(RET.alive===undefined)RET.alive=!/[?&]alive=0/.test(location.search);
const AL=window.AL={
  BK:1.25,TELL:.35,rams:0,CHR:460,CD:{1:.6,2:.5,3:.45},
  /* type -> [burst shots, spread (rad), base speed (before x1.25), cooldown s, weave x, weave y, entry s] */
  K:{drone:[2,.16,170,2.1,34,58,.45],flank:[2,.16,170,2.1,34,58,.45],swarm:[1,0,160,3,36,62,.4],charger:[1,0,180,3.2,28,50,.45],
     turret:[3,.2,175,2.3,10,30,.7],gunship:[3,.12,200,2.6,16,34,.65],shielder:[2,0,170,2.8,14,30,.6],mine:[0,0,0,9,18,30,.6]},
  pv:{x:0,y:0,vx:0,vy:0},
  on(){return!!RET.alive&&WV.on()&&!(G.boss&&G.boss.mini)&&!G.lab&&!G.tut;},
  k(e){return this.K[e.type]||this.K.drone;},
  nch(){let n=0;for(const e of WV.st.foes)if(e.al&&(e.al.ph==='tell'||e.al.ph==='charge')&&!e.dead&&e.hp>0)n++;return n;},
  leaving(e){return!e.wv||e.wv.st==='out'||(e.sl&&e.sl.out);},
  maxX(){return window.HB&&HB.on()?HB.maxX(22):W-50;},
  /* FAR (new view ?shot=1, &dist=0 = off; owner, 29 Dec: "enemies way too close"): a foe comes out of the haze in FIN s instead of .5, the group keeps the shape of its table and sways as one body,
     a ram is told .7 s ahead and flies at half the speed, because the field is now 125 m deep in the picture */
  FAR:!!(window.AVENUE&&AVENUE.DEEP),FIN:4.6,TOUGH:1.6,
  init(e,i){const k=this.k(e),v=e.wv;
    e.al={ph:'in',t:0,x0:e.x,y0:e.y,ax:v.sx,ay:v.sy,tx:v.sx,ty:v.sy,dur:k[6]+GR()*.25,arc:(GR()<.5?-1:1)*(40+GR()*50),
      ofs:((i%5)-2)*H*.11,rp:.9+GR()*.6,cd:.6+GR()*1.2,fs:0,ft:0,fn:0,dg:0,dgc:0,cc:1.2+GR()*1.5,w:GR()*6.28};
    if(this.FAR&&v.sx>e.x-700){const a=e.al;this.slot(e);a.ax=v.sx;a.ay=a.y0=v.sy;a.arc=0;a.dur=this.FIN+(i%3)*.25;if((e.r||14)<26&&!e.ldr&&!e.bty){e.hp=Math.ceil(e.hp*this.TOUGH);e.max=e.hp;if(e.hq!=null)e.hq=e.hp;}   // it is under fire on its long way in: tough enough to arrive
      e.x=a.x0=W+150;}},
  /* FAR: two rows one can read: the front row 50 m before me, the back row 80 m, standing in the gaps of the front. A foe takes the free place nearest to that of its table; a big one stands in the back */
  ROW:[[545,[95,270,445]],[725,[182,357,40,500]]],
  slot(e){const v=e.wv,L=[],big=(e.r||14)>=26,T=WV.st.foes.filter(o=>o!==e&&o.wv&&!o.dead&&o.hp>0&&o.al&&!this.leaving(o));let best=1e9,b=[v.sx,v.sy];
    this.ROW.forEach(([x,ys],k)=>{if(!(big&&!k))for(const y of big?[120,420]:ys)L.push([x,y]);});
    for(const[x,y]of L){let c=Math.abs(x-v.sx)*.5+Math.abs(y-v.sy);for(const o of T){const dx=Math.abs(o.wv.sx-x),dy=Math.abs(o.wv.sy-y),w=big||(o.r||14)>=26?240:145;if(dx<120&&dy<w)c+=3000;else if(dy<(big||(o.r||14)>=26?225:60))c+=big||(o.r||14)>=26?1200:300;}
      for(const o of G.en)if(o.carC&&!o.dead&&Math.abs(x-725)<120)c+=3000;if(c<best){best=c;b=[x,y];}}
    v.sx=b[0];v.sy=b[1];},
  /* one foe's gun: tell, then the burst (FAR: it also fires on its way in) */
  gun(e,a,k,dt){
        if(a.fs===0&&k[0]){a.cd-=dt;if(a.cd<=0&&e.x<W-30&&e.x>P.x+90&&Math.hypot(e.x-P.x,e.y-P.y)>140){a.fs=1;a.ft=this.TELL;}}
        if(a.fs===1){e.arm=true;a.ft-=dt;if(a.ft<=0){a.fs=2;a.fn=k[0];a.ft=0;}}
        if(a.fs===2){e.arm=false;a.ft-=dt;if(a.ft<=0){this.fire(e,a.fn);a.fn--;a.ft=.12;if(a.fn<=0){a.fs=0;a.cd=k[3]*(.85+GR()*.3)*(this.CD[ST.n]||.6)*(this.FAR?.8:1);}}}
        if(a.fs===0)e.arm=false;},
  /* where the ship will be in s seconds (clamped to the field) */
  lead(s){const p=this.pv;return{x:clamp(P.x+p.vx*s,20,W*.6),y:clamp(P.y+p.vy*s,24,H-24)};},
  fire(e,i){const k=this.k(e),sp=k[2]+12*(diff()-1),d=Math.hypot(P.x-e.x,P.y-e.y),q=this.lead(i%2?0:Math.min(1.1,d/(sp*this.BK))),a=Math.atan2(q.y-e.y,q.x-e.x);   // odd shots of a burst go where the ship IS: a bracket, not one line to sidestep
    const n=k[1]?3:1;eb.src=e;for(let j=0;j<n;j++)eb(e.x-18,e.y,a+(j-(n-1)/2)*k[1],sp,e.el?'#ffd23d':e.type==='turret'||e.type==='gunship'?'#ffa02d':undefined);eb.src=null;},
  tick(dt){if(!this.on()||!running||G.dead||ST.over||!dt)return;
    const p=this.pv;if(p.t){p.vx+=((P.x-p.x)/dt-p.vx)*Math.min(1,dt*6);p.vy+=((P.y-p.y)/dt-p.vy)*Math.min(1,dt*6);}p.x=P.x;p.y=P.y;p.t=1;
    const mx=this.maxX();let i=0;
    for(const e of WV.st.foes){if(e.dead||e.hp<=0||!e.wv)continue;i++;
      if(this.leaving(e)){if(e.al){e.al.ph='out';e.aimL=0;}if(e.sl&&e.sl.out)e.wv.sx+=110*dt;continue;}   // slice's slow drift out: brisker
      if(!e.al)this.init(e,i);const a=e.al,k=this.k(e);a.t+=dt;
      e.bf=99;   // the beat shots of b.js are replaced by the tell + burst below
      if(a.ph==='in'){const u=Math.min(1,a.t/a.dur),s=this.FAR?u*(1.6-.6*u):1-Math.pow(1-u,3),dx=a.ax-a.x0,dy=a.ay-a.y0,l=Math.hypot(dx,dy)||1,o=Math.sin(Math.PI*u)*a.arc;
        e.x=a.x0+dx*s-dy/l*o;e.y=a.y0+dy*s+dx/l*o;if(u>=1){a.ph='on';a.t=0;e.wv.st='on';e.wv.t=0;}e.by=e.y;if(this.FAR&&u>.5)this.gun(e,a,k,dt);continue;}
      e.wv.st='on';e.aimL=0;
      if(a.ph==='on'){
        a.rp-=dt;if(a.rp<=0){a.rp=.9+GR()*.6;a.tx=clamp(e.wv.sx+(this.FAR?0:(GR()-.5)*W*.16),W*.5,this.FAR?W-50:mx);}   // a new spot every ~1.2 s
        a.ty=this.FAR?e.wv.sy+(P.y-H/2)*.12:clamp(P.y+a.ofs+(e.wv.sy-H/2)*.35,40,H-40);                                      // its own offset around the ship's lane
        const ms=(e.type==='turret'?70:e.type==='gunship'?90:150)*dt;a.ax+=clamp(a.tx-a.ax,-ms*1.6,ms*1.6);a.ay+=clamp(a.ty-a.ay,-ms,ms);
        if(a.dgc>0)a.dgc-=dt;else if(e.type!=='turret'&&e.type!=='gunship')for(const b of G.pb){if(b.x<e.x&&b.x>e.x-230&&Math.abs(b.y-e.y)<(e.r||14)+12){a.dg=(b.y<e.y?1:-1)*(this.FAR?60:240);a.dgc=1.1;break;}}
        if(a.dg){a.ay=clamp(a.ay+a.dg*dt,40,H-40);a.dg*=Math.pow(.02,dt);if(Math.abs(a.dg)<20)a.dg=0;}
        if(this.FAR){e.x=a.ax+Math.sin(G.t*1.7)*18;e.y=clamp(a.ay+Math.sin(G.t*2.1)*42,30,H-30);}else{e.x=a.ax+Math.sin(G.t*2.9+a.w)*k[4];e.y=clamp(a.ay+Math.sin(G.t*2.3+a.w*1.3)*k[5],30,H-30);}
        /* fire: tell (hull glow) then the burst */
        this.gun(e,a,k,dt);
        /* charge: close drones / flankers, chargers on their own clock */
        const rammer=e.type==='charger'||e.type==='drone'||e.type==='flank'||e.type==='swarm';a.cc-=dt;
        if(rammer&&this.nch()<(ST.n>=2?2:(this.ch1||1))&&a.fs===0&&a.cc<=0&&e.x>P.x+80&&(Math.hypot(e.x-P.x,e.y-P.y)<this.CHR||e.type==='charger')){a.ph='tell';a.t=0;a.fs=0;e.arm=false;}}
      else if(a.ph==='tell'){const q=this.lead(.45);a.gx=q.x;a.gy=q.y;e.aimL=0;e.x+=(GR()-.5)*3;   // a shiver and the red aim line
        if(a.t>=(this.FAR?.7:this.TELL)){a.ph='charge';a.t=0;const dx=a.gx-e.x,dy=a.gy-e.y,l=Math.hypot(dx,dy)||1,v=(e.type==='charger'?820:720)*(this.FAR?.75:1);a.vx=dx/l*v;a.vy=dy/l*v;a.left=Math.min(l+60,this.FAR?560:380);}}
      else if(a.ph==='charge'){e.aimL=0;if(Math.hypot(P.x-e.x,P.y-e.y)<(e.r||14)+16&&!(P.inv>0)){const h0=P.hp;hurt(2);if(P.hp<h0)AL.rams++;}   // a ram that lands costs 2 hull (b.js' body hit is 1)
        if(a.t<.15){const dx=P.x-e.x,dy=P.y-e.y,l=Math.hypot(dx,dy)||1,v=Math.hypot(a.vx,a.vy);a.vx+=(dx/l*v-a.vx)*dt*6;a.vy+=(dy/l*v-a.vy)*dt*6;}const s=Math.hypot(a.vx,a.vy)*dt;e.x+=a.vx*dt;e.y=clamp(e.y+a.vy*dt,24,H-24);a.left-=s;
        if(a.left<=0||e.x<60||a.t>(this.FAR?1.6:.8)){a.ph='back';a.t=0;a.x0=e.x;a.y0=e.y;a.ax=clamp(e.wv.sx,W*.5,mx);a.ay=this.FAR?e.wv.sy:clamp(P.y+a.ofs,40,H-40);a.dur=this.FAR?1.7:.6;a.arc=(GR()<.5?-1:1)*50;a.cc=1.4+GR()*1.4;}}
      else if(a.ph==='back'){const u=Math.min(1,a.t/a.dur),s=1-Math.pow(1-u,3),dx=a.ax-a.x0,dy=a.ay-a.y0,l=Math.hypot(dx,dy)||1,o=Math.sin(Math.PI*u)*a.arc;
        e.x=a.x0+dx*s-dy/l*o;e.y=a.y0+dy*s+dx/l*o;if(u>=1){a.ph='on';a.t=0;a.tx=a.ax;}}
      e.by=e.y;}}};
if(RET.alive){   // off: no wrapper at all, the old game runs untouched
  /* enemy bullets 1.25x faster (not the boss's patterns) */
  { const e0=eb;eb=function(x,y,a,sp){const s=eb.src;if(AL.on()&&running&&!(s&&s.type==='boss'))sp*=AL.BK;e0.src=s;const n=G.eb.length;try{return e0.apply(this,[x,y,a,sp].concat([].slice.call(arguments,4)));}finally{e0.src=null;
        if(AL.FAR&&(AL.on()&&s||window.FRM&&FRM.on())&&!(s&&s.type==='boss'))for(let i=n;i<G.eb.length;i++){const b=G.eb[i],k=(b.x-P.x-50)/1.25/Math.max(1,-b.vx);if(b.vx<0&&k<1){const q=Math.max(k,.45);b.vx*=q;b.vy*=q;}}}}; }   // FAR: no shot reaches me sooner than 1.25 s after one could see it
  /* the charge tell: a red dashed line to the spot it will ram (draw.js' own charger line stays off: e.aimL=0) */
  { const d0=drawEnemy;drawEnemy=function(e,t){const r=d0.apply(this,arguments);const a=e.al;
      if(a&&a.ph==='tell'&&a.gx!=null){ctx.save();ctx.strokeStyle='#ff3040';ctx.globalAlpha=.75;ctx.lineWidth=2;ctx.setLineDash([7,6]);ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.lineTo(a.gx,a.gy);ctx.stroke();ctx.restore();}
      return r;}; }
  DRAW.marks.push(()=>{for(const e of G.en){const a=e.al;if(a&&a.ph==='tell'&&a.gx!=null){ctx.save();ctx.strokeStyle='#ff3040';ctx.globalAlpha=.75;ctx.lineWidth=2;ctx.setLineDash([7,6]);ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.lineTo(a.gx,a.gy);ctx.stroke();ctx.restore();}}});   // deep view: the line a ram will take
  NR.on('runStart',()=>{AL.pv={x:P.x,y:P.y,vx:0,vy:0};AL.rams=0;});
  NR.on('tick',dt=>AL.tick(dt));
}
/* FAR: pick-ups come one at a time: the next one waits, nothing is lost. Gems, the gold of the bounty and the power-up before the gun keep their own rules */
if(AL.FAR){const Q=[];NR.on('runStart',()=>{Q.length=0;});
  NR.on('tick',()=>{if(!running||G.lab||G.tut||!G.pk)return;const free=p=>p.t==='shard'||p.bty||p.slp;let one=G.pk.find(p=>p.t!=='shard'&&(free(p)||p._on)&&!p.dead);
    if(one&&free(one))for(const p of G.pk)if(p._on&&p.x>P.x+200&&!p.dead){p._on=0;}   // one that keeps its own rules has come: the other goes back into the queue
    for(const p of G.pk)if(!free(p)&&!p._on&&!p.dead){if(!one){one=p;p._on=1;p.vx=Math.min(p.vx,-110);}else{Q.push(p);p._q=1;}}
    if(G.pk.some(p=>p._q))G.pk=G.pk.filter(p=>!p._q);
    if(!one&&Q.length&&!G.pk.some(p=>p.t!=='shard')){const p=Q.shift();p._q=0;p._on=1;p.dead=0;p.x=W-40;p.vx=-130;p.vy=0;p.y=clamp(p.y,80,H-80);G.pk.push(p);}});}
/* The deep field (?shot=1): my ship stays in the front third, always before the front row (545). Owner, 29 Dec 05:01: he flew forward as "fly in close" told him, four foes stood behind his ship and could not be shot */
window.PFAR=()=>!!(window.AVENUE&&AVENUE.DEEP);
window.PMAXX=()=>PFAR()?330:W-60;
