// PURPOSE: power-aware enemy scale, round 1
// FLAG: scale (?scale=0)
// TEST: scale-test.js
/* ---------- power-aware scale (flag RET.scale; ?scale=0 = the old numbers exactly). BALANCE.md "Power scale". ----------
   The player's power score counts what the Garage sells that upsCalc (dir.js) did not: permanent weapon levels, the fusion, plus shop and garage perks (UPS.u).
   Enemy hull points grow with the power ABOVE what the stage expects, up to a ceiling; a weapon level adds less damage per shot than it used to (LV10 = 1.8x LV1, not 2.5x+). Bosses are not scaled (their armour sets the fight). */
if(RET.scale===undefined)RET.scale=!/[?&]scale=0/.test(location.search);   // power-aware scale: enemy hull follows the player's power, weapon level growth is diminishing
const SC=window.SC={get on(){return!!RET.scale;},k:.6,ref:4,lvTop:.8,
  e0:.25,e1:.055,
  wu(){let u=0;try{for(const id of WP.eqIds())u+=.1*(WP.lvOf(id)-1);if(WP.fu())u+=.3;}catch(e){}return u;},
  power(){return(UPS.u||0)+this.wu();},
  exp(){const n=ST.on?Math.min(40,ST.n):Math.min(40,6*(G.pos+5*G.loop)+2);return this.e0+this.e1*n;},
  over(){return Math.max(0,this.power()-this.exp());},
  f(){return this.on?1-Math.exp(-this.over()/this.ref):0;},   // 0 at the expected power, .6 for a mid garage, .9 for a maxed one
  hpK(){return 1+this.k*this.f();},
  proj:['pulse','laser','swarm','disc','frost','wave','shell','drone'],      // the weapons whose shots go through WP.shots (g.js): their damage per shot follows lvW; blades, arc, mines, rail, flame, wells, storms and the beat cannon keep their old growth
  scaled(id){return this.on&&this.proj.includes(id);},
  lvW(L){return 1+(this.on?this.lvTop:1.5)*(L-1)/9;},                  // the number the Garage card shows: x power of a weapon level
  // what a volley of the weapon grows to by itself (more shots, a little more each, see WP.fire1 / WPX.fire), against level 1
  raw:{pulse:L=>(L>=10?8:L>=6?6:4)/4*(.82+.012*(L-1))/.82,laser:L=>(L>=8?2:L>=4?4/3:1)*(1+.02*(L-1)),swarm:L=>(L>=6?2:1)*(.85+.015*(L-1))/.85,disc:L=>(L>=6?.8:1)*(.95+.02*(L-1))/.95,
    frost:L=>(.7+.02*L+(L>=10?.7:0))/.72,wave:L=>L>=10?1.5:1,shell:()=>1,drone:L=>(L>=6?2:1)*(L>=10?1.16:1)},
  wk(id){if(!this.scaled(id))return 1;const L=WP.lvOf(id);return this.lvW(L)/this.raw[id](L);},
  // the weapons that do not shoot (and the beat cannon): what a level brings by itself on three foes (more foes, more hits, size), measured with qa/weapons-table.js; lk makes the rest up to the power on the card. The well was strong at level 10 and almost nothing at level 1: its level 10 stays, the first levels are raised and the middle ones lowered to the line
  rawD:Object.fromEntries(Object.entries({beat:[1,1.02,1.04,1.95,1.99,2.02,2.06,2.08,2.12,2.16],arc:[1,1.01,1.02,1.02,1.03,1.57,1.59,1.6,1.61,1.65],orbit:[1,1.02,1.53,1.56,1.58,1.61,1.63,1.66,2.25,2.28],mine:[1,1.08,1.11,1.17,1.32,1.5,1.66,1.76,1.8,1.84],
    flame:[1,1.04,1.09,1.13,1.17,1.22,1.26,1.3,1.35,1.39],well:[.543,.744,.989,1.04,1.09,2.2,2.2,2.35,2.5,2.5],rail:[1,1.03,1.05,1.09,1.12,1.83,1.88,1.92,1.97,2.02],storm:[1,1,1,1,1,1.93,1.93,1.93,1.93,1.93]}).map(([k,v])=>[k,L=>v[L-1]])),
  lk(id,L){return this.on&&this.rawD[id]?WPX_POWER(L,id)/this.rawD[id](L):1;}};   // 28 Dec: a level gives the weapon the power its card shows (lvW), all shots together. Before, a growth the guns never had was divided out and every level made them weaker (proof/flight-weapons/TABLE.md)
window.__scale={SC,en:(t,o)=>en(t,o||{}),spawnBoss:o=>spawnBoss(o),UPS,upsCalc};

/* hardest tiers (story): a higher stage level and tougher hulls than the old table, no mercy, the first shot of an enemy one beat sooner (SC.firstShot).
   Normal and Easy keep their numbers; the DMG caps, the on-screen floor, ebCap and BCAP are untouched. */
SC.hard={hard:{lv:.5,hp:1.2},vhard:{lv:.9,hp:1.3},legend:{lv:1.2,hp:1.45}};
SC.firstShot=()=>SC.on&&HARDS.includes(SET.diff)&&SET.diff!=='hard'?1:2;
if(RET.scale){Object.assign(TUNE.dm,SC.hard);
  const mh=RET.mercyHull,ml=RET.mercyLvl;RET.mercyHull=n=>HARDS.includes(SET.diff)&&SET.diff!=='hard'?0:mh.call(RET,n);RET.mercyLvl=n=>HARDS.includes(SET.diff)&&SET.diff!=='hard'?0:ml.call(RET,n);}
