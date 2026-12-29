// PURPOSE: new flight view (?shot=1): weapons, levels and upgrades change how fast a foe breaks
// FLAG: guns (?guns=0 = the rules before; without ?shot=1 nothing here runs)
// TEST: qa/guns.cjs
/* ---------- guns.js. Owner: "Weapons and upgrade not doing anything". Measured with qa/guns.cjs, 29 Dec: every weapon at every level and every upgrade broke a drone in 1.88 s, a turret in 3.72 s, a gunship in 6.02 s,
   because a foe could not lose its hull faster than its shortest life on the screen (visible.js), whatever hit it; and a foe that had been there longer than that fell at once, whatever hit it.
   1. Now what my ship CARRIES sets the pace S: weapon level, level found in the flight (RUN), kind of weapon against small and large foes (C), and every shot or power that perks and pick-ups add to the plain guns.
      The shortest life is divided by S, and under fire a hull drains at most S / (Q x shortest life) a second. S = 1 is the plain ship: as strong as before. EMP, ram and dash go past it as before, DROP now too (its card promises a blast).
   2. Only the plain nose shots hit it, not the weapon: NOSE of the pace. So a weapon has to land.
   3. Weapons that did 2 to 8 damage a second beside 32 of the nose guns do K times as much, so that they can break a hull by themselves; blades and storm cells reach the front row (g.js, wpx.js).
   4. Bosses: a stronger ship breaks them up to BOSS faster. ---------- */
if(RET.guns===undefined)RET.guns=!/[?&]guns=0/.test(location.search);
const GUNS=window.GUNS={get on(){return!!RET.guns&&!!(window.PFAR&&PFAR())&&!(G&&G.tut);},NOSE:.85,Q:.3,RUN:.22,LV:1.35,PERK:.35,BOSS:1.4,x:1,av:0,
  C:{pulse:[1,1],laser:[.95,1.25],swarm:[1.1,.9],beat:[.9,1.35],arc:[1.25,.85],orbit:[1.5,1.25],disc:[1.15,1],mine:[1.3,1.3],frost:[1,1.05],flame:[1.45,1.2],wave:[1.05,1],shell:[1.25,.9],drone:[1.05,1.05],well:[1.2,1],rail:[.9,1.5],storm:[1.3,1.1]},   // against small, against large (r 20 and more)
  K:{swarm:3,arc:4,orbit:5,disc:4,mine:3.6,frost:3,flame:4,wave:3,drone:5,well:5,rail:6,storm:5},
  lv(id){return Math.pow(WPX_POWER(WP.lvOf(id),id),this.LV)*(1+this.RUN*(WP.runOf(id)-1));},
  perk(){return Math.pow(clamp(this.x,1,5),this.PERK);},
  s(e){const w=e.gw1,on=w&&G.t-e.gt1<.9&&this.C[w];return(on?this.lv(w)*this.C[w][e.r>=20?1:0]*(WP.eqIds().length>1?1.12:1):this.NOSE)*this.perk();},
  str(){let s=0;for(const id of WP.eqIds())s=Math.max(s,this.lv(id));return(s||1)*this.perk();},
  mark(e,w){if(this.C[w]&&(e.gw1===w||!(G.t-e.gt1<.9)||this.lv(w)*this.C[w][e.r>=20?1:0]>=this.s(e)/this.perk())){e.gw1=w;e.gt1=G.t;}},
  free(e){return e.type==='boss'||e.rk||G.empT>0||G.t-(e.dk==null?-9:e.dk)<VIS.dk;},
  /* x: damage a second my ship fires beside its weapons, against the two plain guns alone (side guns, drones, double shots, TEMPO, stronger shots ...) */
  count(dt){let d=0;for(const b of G.pb){if(b.gn)continue;b.gn=1;if(!b.wid&&b.vx>-1)d+=b.dm*(b.pf?SH.sharp:1);}const sp=SH.gridStep()*BT.spb,n0=(SH.ship==='hv'?14:2*SH.dmk())/sp;this.av+=(d/Math.max(dt,1e-3)-this.av)*Math.min(1,dt/1.2);this.x=this.av/n0;}};
{const life=VIS.life;VIS.life=function(e){const l=life.call(this,e);return GUNS.on&&l>0?l/GUNS.s(e):l;};
  HOOK['DMG.hit'](h0=>function(d,b,e){const v=h0.apply(this,arguments);if(!GUNS.on||!b||!e||e.type==='boss'||!b.wid)return v;GUNS.mark(e,b.wid);return v*(GUNS.K[b.wid]||1);});
  const hu=WP.hurtE;WP.hurtE=function(e,dm,w){if(GUNS.on&&w&&e.type!=='boss'){GUNS.mark(e,w);dm*=GUNS.K[w]||1;}return hu.call(this,e,dm,w);};
  HOOK['DMG.pass'](p0=>function(dt){if(GUNS.on){GUNS.count(dt);for(const e of G.en){if(e.dead||e.gr||e.hq==null||GUNS.free(e))continue;const q=Math.min(e.hq,e.max),l=q-e.hp,T=VIS.life(e);if(!(T>0))continue;
    const c=e.max/(T*GUNS.Q);e.gb=Math.min(c*.12,(e.gb==null?c*.12:e.gb)+c*dt);if(l>e.gb)e.hp=q-e.gb;e.gb-=Math.max(0,q-e.hp);}}return p0.call(this,dt);});
  const cap=B2X.cap;B2X.cap=function(e){return cap.call(this,e)*(GUNS.on?clamp(1+(GUNS.str()-1)*.6,1,GUNS.BOSS):1);};
  const bl=PW.blast;PW.blast=function(){if(GUNS.on)for(const e of G.en)if(e.type!=='boss')e.dk=G.t;return bl.apply(this,arguments);};
  NR.on('runStart',()=>{GUNS.x=1;GUNS.av=0;});}
