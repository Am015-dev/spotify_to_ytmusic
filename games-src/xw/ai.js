var AIW={off:2.6,def:.8,tough:.4};// planning weights (tuned with the gauntlet)
// ---------- computer pilots ----------
// Planning is simultaneous and dials are secret, so the AI never reads enemy dials: it samples plausible enemy
// maneuvers (a determinisation per sample, re-drawn each time) and scores each of its own maneuvers against them.
const LV={easy:{samples:3,noise:3.5,look:0},normal:{samples:6,noise:.6,look:0},hard:{samples:14,noise:0,look:1},
  asleep:{samples:1,noise:30,look:0},dizzy:{samples:1,noise:13,look:0},novice:{samples:2,noise:7,look:0},ace:{samples:26,noise:0,look:1}};// these three only in the journey, for its Easy and Hard
const LVSTEP=['asleep','dizzy','novice','easy','normal','hard','ace'],STYLE={bold:.6,balanced:1,cautious:1.4};// STYLE: how much a journey rival fears return fire
// a journey rival's skill: Medium is the stop's own level, Easy three steps under it, Hard the best planner at every stop (one step moves the win rate by 8 points only); one more down for the easier try
function journeyLvl(base,level,easier){const top=LVSTEP.length-1,i=level==='hard'?top:LVSTEP.indexOf(base)-(level==='easy'?3:0);return LVSTEP[Math.max(0,Math.min(top,i-(easier?1:0)))]}
const globalPS=s=>psOf(s);
// expected damage of an attack with n attack dice into m defense dice, optionally with focus on either side
function expDmg(n,m,af,df){const ah=n*(.5+(af?.25:0)),de=m*(.375+(df?.25:0));return Math.max(0,ah-de)+(ah>0?.08*n:0)}
function threatTo(att,atkPose,def,defPose){const r=arcReach(atkPose,B(att),defPose,B(def),att.arc);if(!r)return 0;const rg=rangeOf(r.d);if(rg>3)return 0;
  const n=att.atk+(rg===1?1:0),m=def.agi+(rg===3?1:0);return expDmg(n,m,true,true)}
function remaining(s){return s.hull-hullDmg(s)+s.sh}
// plausible maneuvers an enemy might fly: weighted toward white/green mid speeds, and away from edges
function enemyGuess(e,k){if(e.token||e.aft)return Array(k).fill(finalPose(e,B(e),dialOf(e)[0]));const d=dialOf(e).map((m,i)=>({m,i}));const w=d.map(o=>{let x=o.m.c==='r'?(e.stress?0:.35):o.m.c==='g'?1.3:1;x*=o.m.s===2||o.m.s===3?1.4:1;const p=finalPose(e,B(e),o.m);if(offBoard(p,B(e)))x*=.02;return x});
  const out=[];for(let j=0;j<k;j++){let r=rnd(1000)/1000*w.reduce((a,b)=>a+b,0);let pick=d[0];for(let i=0;i<d.length;i++){r-=w[i];if(r<=0){pick=d[i];break}}out.push(finalPose(e,B(e),pick.m))}return out}
function scorePose(s,p,m,enemyPoses,friends,lv){let sc=0;const b=B(s);
  if(offBoard(p,b))return G.ms&&msFleeOK(s,p)?1000:-1000;
  if(G.rocks.some(o=>polyOverlap(corners(p,b),rockPoly(o))))sc-=9;
  else{const tp=tplPoints(s,b,m,6);if(G.rocks.some(o=>{const R=rockPoly(o);return tp.some(q=>polyPointDist(q,R)<=TPL_W/2)}))sc-=4.5}
  for(const f of friends)if(polyOverlap(corners(p,b),corners(f.p,B(f.s))))sc-=f.now?7:4;// wingmen still sitting where we'll end, or ending there first
  if(m.c==='r')sc-=s.stress?8:1.6;if(m.c==='g'&&s.stress)sc+=1.8;if('KLHV'.includes(m.t)&&!s.stress)sc+=.4;
  const ed=Math.min(p.x,p.y,MATX-p.x,MAT-p.y),lim=b/2+50;if(ed<lim)sc-=(lim-ed)/12;// big bases need more room from the edge
  let off=0,def=0,near=1e9;
  for(const [e,poses] of enemyPoses){let o=0,d=0;for(const ep of poses){o+=threatTo(s,p,e,ep)*(1+1.4/Math.max(1,remaining(e)));d+=threatTo(e,ep,s,p);near=Math.min(near,len(sub(ep,p)))}off+=o/poses.length;def+=d/poses.length}
  // reward shots, fear return fire less than we value our own; flanking (a shot with no return fire) is the ideal
  sc+=off*AIW.off-def*(AIW.def*(lv.fear||1)+(remaining(s)<=2?.8:0))*(1-AIW.tough*Math.min(1,remaining(s)/6));if(off>.3&&def<.15)sc+=1.2;
  if(near>330&&(near<1e8||!(MX()&&MX().alone)))sc-=(near-330)/60;if(lv.chase)sc-=Math.min(near,600)*lv.chase;// first-game rival: always closes on you, so the fight never drifts apart
  if(G.ms)sc+=msGoal(s,p,m);if(lv.noise)sc+=(rnd(1000)/1000-.5)*lv.noise*2;return sc}
// a computer ship may start turned up to 45 degrees: it takes the facing with the fewest opening moves into a rock
function aiTurnStart(s){const h0=s.h,hits=h=>{const at=Object.assign({},s,{h});return dialOf(s).filter(m=>{const p=finalPose(at,B(s),m);return offBoard(p,B(s))||G.rocks.some(o=>{const R=rockPoly(o);return polyOverlap(corners(p,B(s)),R)||tplPoints(at,B(s),m,6).some(q=>polyPointDist(q,R)<=TPL_W/2)})}).length};
  let best=h0,bv=hits(h0);for(const d of [15,-15,30,-30,45,-45]){const h=h0+d*Math.PI/180;const P=corners({x:s.x,y:s.y,h},B(s)),y0=s.side===0?RANGE:MAT-RANGE;if(!G.close&&P.some(c=>s.side===0?c.y>y0||c.y<0:c.y<y0||c.y>MAT))continue;if(G.ships.some(o=>o!==s&&polyOverlap(P,corners(o,B(o)))))continue;const v=hits(h)+Math.abs(d)/60;if(v<bv-1){bv=v;best=h}}s.h=normA(best)}
function aiPlan(k){const psOf=s=>hasUp(s,'u_lull')?0:globalPS(s);const lv=Object.assign({fear:STYLE[G.players[k].style]},LV[G.players[k].lvl]||LV.normal);for(const s of alive())if(s.side===k&&s.huge&&!s.aft&&!s.body)hugePlan(s);const mine=alive().filter(s=>s.side===k&&!s.token&&!s.huge).sort((a,b)=>psOf(a)-psOf(b));if(!mine.length)return;
  const enemyAll=(SEAM?G.ships.filter(o=>o.alive&&!o.thing&&o.side!==k):enemiesOf(mine[0])).map(e=>[e,enemyGuess(e,lv.samples)]);const friends=[];
  for(const s of mine){const enemyPoses=SEAM?enemyAll.filter(([e])=>sameTable(e,s)):enemyAll,at0=hkFold('planFrom',s,s),opts=dialOf(s).map((m,i)=>({m,i,p:finalPose(at0,B(s),m)})).filter(o=>dialOK(s,o.m));let best=null,bv=-1e9;
    // wingmen that move after this ship are still at their start positions when it arrives
    const avoid=friends.concat(mine.filter(f=>f!==s&&f.dial==null&&psOf(f)>=psOf(s)).map(f=>({s:f,p:{x:f.x,y:f.y,h:f.h},now:true})));
    for(const o of opts){let v=scorePose(s,o.p,exColor(s,o.m),enemyPoses,avoid,lv);
      if(s.stuck>=3&&v>-500){v+=rnd(1000)/1000*8;if(enemiesOf(s).some(e=>polyOverlap(corners(o.p,B(s)),corners(e,B(e)))))v-=8}// wedged against an enemy round after round: try something else
      if(lv.look&&v>-500){// hard: also look one round further ahead: can this pose still reach a shot next round?
        let nx=-1e9;for(const m2 of dialOf(s)){if(exColor(s,m2).c==='r'&&(s.stress||exColor(s,o.m).c==='r'))continue;const p2=finalPose(o.p,B(s),m2);if(offBoard(p2,B(s)))continue;let t=0;for(const [e,ps] of enemyPoses)t+=threatTo(s,p2,e,ps[0]);nx=Math.max(nx,t)}v+=Math.max(0,nx)*.7}
      if(v>bv){bv=v;best=o}}
    s.dial=best.i;friends.push({s,p:best.p})}}
// an opponent choosing a non-red maneuver for a stressed ship picks the one that is worst for it
function aiPickForcedWhite(s,wh){const enemyPoses=enemiesOf(s).map(e=>[e,[{x:e.x,y:e.y,h:e.h}]]);let worst=wh[0],wv=1e9;
  for(const o of wh){const v=scorePose(s,finalPose(s,B(s),o.x),exColor(s,o.x),enemyPoses,[],{noise:0});if(v<wv){wv=v;worst=o}}return worst}
// where an enemy will be: its revealed spotter-read dial if it has not moved yet, else where it is
function aiPose(side,e){if(!e.moved){const sp=alive().find(o=>o.side===side&&o.flags.peek&&o.flags.peek.id===e.id);if(sp)return finalPose(e,B(e),dialOf(e)[sp.flags.peek.m])}return {x:e.x,y:e.y,h:e.h}}
// the action-step choice; acts restricts it (free actions), otherwise every legal action
// a barrel roll may stop at any millimetre; the computer weighs five stops per side
function aiOpts(s,a){const st=s.base==='L'?10:5;return (a.opts||[]).map((o,i)=>[o,i]).filter(([o])=>o.sh==null||o.sh%st===0)}
function aiAction(s,acts){acts=acts||actionsFor(s);if(!acts.length)return ['skip'];if(MX()){const h=acts.find(a=>/^M_/.test(a.a)&&a.ai!=null&&a.ai!==false);if(h)return [h.a,h.ai===true?h.opts?0:undefined:h.ai]}const lv=LV[G.players[s.side].lvl]||LV.normal;
  if(lv===LV.easy&&rnd(3)===0){const a=acts[rnd(acts.length)];return [a.a,a.targets?a.targets[0]:a.opts?0:undefined]}
  const here={x:s.x,y:s.y,h:s.h};const EP=e=>aiPose(s.side,e);const shots=(MX()?hkFold('foes',enemiesOf(s),s).filter(e=>!e.thing||msTargetWorth(s,e)>1):enemiesOf(s)).filter(e=>{const r=arcReach(s,B(s),EP(e),B(e),s.arc);return r&&rangeOf(r.d)<=3});
  const threats=enemiesOf(s).filter(e=>threatTo(e,EP(e),s,here)>0);
  // a barrel roll or boost that turns no-shot into a shot, or dodges out of danger
  const moveActs=acts.filter(a=>a.a==='BR'||a.a==='BO'||a.a==='EH'||a.a==='DD').map(a=>a.a==='DD'?Object.assign({},a,{opts:a.opts.map(o=>({p:finalPose(s,B(s),o.m)}))}):a);let bestMove=null,bm=0;
  const base=enemiesOf(s).reduce((t,e)=>t+threatTo(s,here,e,EP(e))*2-threatTo(e,EP(e),s,here)*1.5,0);
  for(const a of moveActs)aiOpts(s,a).forEach(([o,i])=>{const p=o.p;let gain=0;for(const e of enemiesOf(s)){gain+=threatTo(s,p,e,EP(e))*2-threatTo(e,EP(e),s,p)*1.5}
    const pen=o.bk?1:a.a==='DD'?(onBar(s,'BO')?.6:1.6):(a.a==='EH'&&!onBar(s,'BR')?.6:0);if(gain-base-pen>bm+.3){bm=gain-base-pen;bestMove=[a.a,i]}});
  if(bestMove&&(!shots.length||bm>1.2))return bestMove;{const h=acts.find(a=>a.ai!=null&&a.ai!==false);if(h)return [h.a,h.ai===true?undefined:h.ai]}
  const has=k=>acts.find(a=>a.a===k);
  if(has('PR')&&enemiesOf(envoy()).some(e=>threatTo(e,EP(e),envoy(),envoy())>0))return ['PR'];
  if(has('SK')&&!shots.length)return ['SK'];if(has('RL')&&!shots.length&&!threats.length)return ['RL'];const special=acts.find(a=>['PA','EX','SL'].includes(a.a));if(special&&special.a==='EX'&&shots.length)return ['EX'];if(special&&special.a==='SL')return ['SL',special.targets[0]];if(special&&special.a==='PA'&&!shots.length)return ['PA'];
  {const mn=acts.find(a=>['PM','PN','PC'].includes(a.a));if(mn&&enemiesOf(s).some(e=>within(e,s,2)))return [mn.a]}
  // a slam costs the attack: only when nobody is in the arc, to a clearly better place
  if(has('SA')&&!shots.length){const EP2=enemiesOf(s).map(e=>[e,[EP(e)]]),v=(p,m)=>scorePose(s,p,m,EP2,[],{noise:0});let bs=null,bv=v(here,{c:'w',t:'S',s:1,d:0})+1;has('SA').opts.forEach((o,i)=>{const x=v(finalPose(s,B(s),o.m),exColor(s,o.m));if(x>bv){bv=x;bs=i}});if(bs!=null)return ['SA',bs]}
  const sab=acts.find(a=>a.a==='SB');if(sab&&!shots.length)return ['SB',sab.targets[0]];
  if(shots.length&&has('MK')&&(!threats.length||!has('F')))return ['MK'];// deadshot beats focus when nothing shoots back
  if(threats.length&&!shots.length&&has('JK'))return ['JK'];
  if(pilotHas(s,'vika')&&has('E')&&shots.some(e=>!within(e,s,1)))return ['E'];// her evade token is a hit at range 2-3
  if(shots.length&&has('F'))return ['F'];
  if(has('TL')){const w=s.ups.some(u=>UPGRADES[u.id]&&UPGRADES[u.id].wpn&&UPGRADES[u.id].wpn.need==='TL'&&!u.gone);const t=has('TL').targets.map(ship).sort((a,b)=>remaining(a)-remaining(b));if(w||(!shots.length&&!threats.length))return ['TL',t[0].id]}
  if(has('CL')&&!shots.length&&threats.length)return ['CL'];
  if(threats.length&&has('E'))return ['E'];if(has('F'))return ['F'];if(has('E'))return ['E'];if(has('TL'))return ['TL',has('TL').targets[0]];
  const other=acts.find(a=>!['BR','BO','EH','DD','PM','PN','PC','SA','SB','PA','EX','BN'].includes(a.a)&&!ACTS[a.a]&&!a.targets&&!a.opts);if(other)return [other.a];return ['skip']}
// a free action someone offers this ship; null declines
function aiFree(s,acts,why){if(why==='tarn'){// after attacking: only move if it gets clearly safer or lines up a better position
    const here={x:s.x,y:s.y,h:s.h};const v=p=>enemiesOf(s).reduce((t,e)=>t-threatTo(e,e,s,p),0);let best=null,bv=v(here)+.2;
    for(const a of acts)aiOpts(s,a).forEach(([o,i])=>{const x=v(o.p||finalPose(s,B(s),o.m));if(x>bv){bv=x;best=[a.a,i]}});return best}
  const c=aiAction(s,acts);return c[0]==='skip'?null:c}
// which friend gets something: prefer one that has a shot and hasn't fired, then one without focus
function aiPickFriend(fr){const sc=o=>(enemiesOf(o).some(e=>{const r=arcReach(o,B(o),e,B(e),o.arc);return r&&rangeOf(r.d)<=3})?2:0)+(o.fired?0:1)+(o.focus?0:1)+(o.stress?-5:0);return fr.slice().sort((a,b)=>sc(b)-sc(a))[0]||null}
function aiPickFocus(fr){return aiPickFriend(fr)}
function aiPickPS(fr){if(!fr.length)return null;const shot=o=>enemiesOf(o).some(e=>{const r=arcReach(o,B(o),e,B(e),o.arc);return r&&rangeOf(r.d)<=3});return fr.slice().sort((a,b)=>(shot(b)-shot(a))||(psOf(a)-psOf(b)))[0]}
function aiLockPick(f,ts){const t=ts.map(ship);const inArc=o=>{const r=arcReach(f,B(f),o,B(o),f.arc);return r&&rangeOf(r.d)<=3};return t.sort((a,b)=>(inArc(b)-inArc(a))||(remaining(a)-remaining(b)))[0]}
function aiJan(j,s,d){return j.alive&&!j.stress}// an extra attack die is worth her stress token
// stand guard when an enemy could shoot both the guardian and a friend beside it, and the guardian can take it
// decloak towards the best place for the dial already set; stay hidden only while no enemy is near
function aiDecloak(s,o){if(!enemiesOf(s).some(e=>within(e,s,3)))return null;const m=exColor(s,dialOf(s)[s.dial]),EP=enemiesOf(s).map(e=>[e,[{x:e.x,y:e.y,h:e.h}]]);
  return o.map(x=>({x,v:scorePose(s,finalPose(x.p,B(s),m),m,EP,[],{noise:0})-(G.rocks.some(r=>tplPoints(x.p,B(s),m,6).some(q=>polyPointDist(q,rockPoly(r))<=TPL_W/2))?5:0)})).sort((a,b)=>b.v-a.v)[0].x}
function aiSwap(s,fr){const f=fr.slice().sort((a,b)=>psOf(b)-psOf(a))[0];return f&&psOf(f)>psOf(s)&&f.fired===false&&s.atk>f.atk?f:null}
function aiLate(s){return weaponsFor(s).some(w=>w.targets.some(t=>remaining(ship(t.id))<=2))}
// a ship under fire with no shot of its own wants the evade token
function aiFerro(s){return !weaponsFor(s).length&&enemiesOf(s).some(e=>threatTo(e,e,s,s)>0)}
function aiPrey(s,d){return remaining(d)<=3}// stress is worth it when the extra die may finish the target
function aiOrrin(y,s){return y.stress===0}// take a friend's stress only while unstressed
function aiBrakk(d,c,faceup){const D=DAMAGE[c];if(hullDmg(d)+(faceup&&D.k==='direct'?2:1)>=d.hull)return true;return faceup&&critRank(c)>=2}// save it for a nasty crit or a killing blow
function critRank(c){return ({direct:5,cockpit:4,noatk:4,faceup:3,weak2:3,noact2:3,loose:2,shaken:1,stunned2:1,blinded:3,weak:3,engine:2,frame:2,fire:2,noact:2,wounded:2,breach:2,stunned:1}[DAMAGE[c].k]||1)}
function aiMaarek(three){let b=0;three.forEach((c,i)=>{if(critRank(c)>critRank(three[b]))b=i});return b}
// dice the computer rerolls: blanks, and focus results it can't turn into anything
function aiRerollAtk(s,pool,max){const A=G.atk,d=ship(A.d);const canF=(s.focus>0&&!pilotHas(d,'hex'))||(s.flags.dead&&!A.used.includes('dead'));
  const bad=i=>A.dice[i]==='blank'||(A.dice[i]==='focus'&&!canF);return pool.filter(bad).sort((a,b)=>(A.dice[a]==='blank'?0:1)-(A.dice[b]==='blank'?0:1)).slice(0,max)}
function aiRerollDef(d,pool,max){const A=G.atk;if(max>1)return pool.filter(i=>A.def[i]==='blank'||A.def[i]==='focus'&&!d.focus).slice(0,max);const b=pool.find(i=>A.def[i]==='blank');if(b!=null)return [b];const f=pool.find(i=>A.def[i]==='focus');if(f!=null&&!d.focus)return [f];return []}
function aiSlipDie(pool){const A=G.atk;const c=pool.find(i=>A.dice[i]==='crit');if(c!=null)return [c];const h=pool.find(i=>A.dice[i]==='hit');return [h!=null?h:pool[0]]}
function aiTarget(s){if(G.ms){const c=scanTargets(s);if(c.length&&!(MX()&&MX().rather&&MX().rather(s)))return ['scan',c[0]]}let ws=weaponsFor(s);if(s.dmg.some(x=>x.up&&DAMAGE[x.c].k==='blinded'))ws=ws.filter(w=>w.k==='P');// blinded: no discard-to-fire or lock-spending weapon, the primary clears the card
  let best=null,bv=0;
  for(const w of ws)for(const t of w.targets){const d=ship(t.id);const sd=shotDice(s,w,t,d);
    let v=expDmg(sd.atk,sd.def,s.focus>0||s.tl===d.id,d.focus>0)+(d.evade?-.5:0);if(G.ms&&d.reinf)v=Math.max(.05,v-.9*hkFold('reinforce',1,d));if(v>=remaining(d))v+=3;v*=(1+d.cost/60)*(G.ms?msTargetWorth(s,d):1);if(w.k!=='P')v-=.4;{const f=w.ui!=null&&UPGRADES[s.ups[w.ui].id].wpn.soft;if(f)v*=typeof f==='function'?f(s,d):.5}// keep one-shot weapons for good shots
    if(v>bv){bv=v;best=[w.k,t.id]}}
  // the feedback rig: when it kills, or when there is nothing to shoot and the ship can take it
  {const f=feedTargets(s).map(ship).sort((a,b)=>remaining(a)-remaining(b))[0];if(f&&remaining(s)>1&&(remaining(f)<=1||!best&&remaining(s)>3))return ['feedback',f.id]}
  return best||['skip']}
function aiAmod(){const A=G.atk,s=ship(A.a);const mods=atkMods();const has=k=>mods.find(m=>m.k===k);{const h=mods.find(m=>m.ai);if(h)return h.k}if(has('dust'))return 'dust';
  {const h=cnt(A.dice,'hit')+cnt(A.dice,'crit')+(has('focus')?cnt(A.dice,'focus'):has('calc')?1:0);if(has('corr')&&h<2&&!has('tl'))return 'corr'}
  for(const k of ['horace','wailer','joren','krell','iveth','hunter','lone','dorn'])if(has(k)&&aiRerollAtk(s,rerollPool(k),rerollMax(k)).length)return k;
  if(has('jax')&&cnt(A.dice,'hit')+cnt(A.dice,'crit')<A.dice.length/3)return 'jax';
  if(has('tl')&&aiRerollAtk(s,rerollPool('tl'),99).length)return 'tl';
  if(has('omend')&&cnt(A.dice,'hit')+cnt(A.dice,'crit')<A.dice.length)return 'omend';
  if(has('wired')&&!has('focus')&&!has('rafe'))return 'wired';
  for(const k of ['rafe','harrow','vika','halden','ansel','gutter','hired','h2c','b2h','b2f','rook','f2c','dead'])if(has(k))return k;
  if(has('guide')&&!has('focus'))return 'guide';if(has('esme')&&!has('focus'))return 'esme';if(has('calc')&&cnt(A.dice,'focus')===1)return 'calc';if(has('focus'))return 'focus';return 'done'}
function aiDmod(){const A=G.atk,d=ship(A.d);const mods=defMods();const r=preview(A);if(r.hits+r.crits===0)return 'done';{const h=mods.find(m=>m.ai);if(h)return h.k}
  if(mods.find(m=>m.k==='rafe'))return 'rafe';if(mods.find(m=>m.k==='wired')&&!d.focus)return 'wired';for(const k of ['instr','ibtd','lone','dorn','ophel'])if(mods.find(m=>m.k===k)&&aiRerollDef(d,defPool(k)).length)return k;if(mods.find(m=>m.k==='dust'))return 'dust';if(mods.find(m=>m.k==='reflex'))return 'reflex';if(mods.find(m=>m.k==='kael'))return 'kael';
  const incoming=r.hits+r.crits;
  if(mods.find(m=>m.k==='focus')&&(d.fired||incoming>=1))return 'focus';if(mods.find(m=>m.k==='evade'))return 'evade';return 'done'}
function aiStep(){if(!G||G.winner||UI.paused)return;if(typeof NET!=='undefined'&&NET.on&&NET.role==='client')return;const k=sideToAct();if(k<0||isHuman(k))return;
  if(G.phase==='plan'){aiPlan(k);if(SIDES().every(planDone))beginActivation();else refresh();return}
  const s=ship(G.cur);
  if(G.phase==='action'){const [a,arg]=aiAction(s);if(!doAction(s,a,arg))doAction(s,'skip')}
  else if(G.phase==='target'){const [w,t]=aiTarget(s);declare(s,w,t)}
  else if(G.phase==='amod'){const k2=aiAmod();if(k2==='done')atkDone();else applyAtkMod(k2)}
  else if(G.phase==='dmod'){const k2=aiDmod();if(k2==='done')defDone();else applyDefMod(k2)}
  else if(G.phase==='damod'){const ms=exDAMods();const A=G.atk;const m=ms.find(m=>m.ai)||ms.find(m=>m.k==='jam')||ms.find(m=>m.k==='echo'&&cnt(A.dice,'crit')+cnt(A.dice,'hit')>=2)||ms.find(m=>m.k==='slip'&&cnt(A.dice,'crit')+cnt(A.dice,'hit')>=2);if(m)applyDAMod(m.k);else damodDone()}
  else if(G.phase==='ask'){resolveAsk(G.q.opts[G.q.opts.length-1].k)}}
function schedule(){if(!G||G.winner||UI.pending||UI.paused||typeof GXR!=='undefined'&&GXR.isOpen())return;const k=sideToAct();if(k<0||isHuman(k))return;UI.pending=true;
  setTimeout(()=>{UI.pending=false;aiStep()},ANIM?(G.phase==='amod'||G.phase==='dmod'?AIDELAY*.7:AIDELAY):0)}
