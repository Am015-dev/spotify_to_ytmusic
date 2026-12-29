// ---------- rules engine. State lives in G (plain JSON), transient interface state in UI. ----------
var ANIM=1, AIDELAY=600, DEFSEED=null, DEFEX=null, LVMIX=null, DEFSIZE=null;
const ROUND_CAP=100;// safety cap only: 1e has no round limit (tournaments use a clock) [#35]
let G=null;
const UI={choice:null,roll:null,pick:null,busy:false,info:true,sel:null,peek:null,pending:false,paused:false,hover:null,fx:[],banner:''};
// ---- seeded random numbers (mulberry32); all dice, shuffles and AI randomness go through rnd() ----
function rnd(n){let t=(G.rng=(G.rng+0x6D2B79F5)>>>0);t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return Math.floor(((t^t>>>14)>>>0)/4294967296*n)}
function setSeed(s){DEFSEED=s>>>0;if(G)G.rng=s>>>0}
// a new default game: a fresh seed from the system's entropy (never the page's Math.random, which a test run may have fixed), unless a seed is chosen on purpose: setSeed() or ?seed=N
function freshSeed(){if(DEFSEED!=null)return DEFSEED;const m=/[?&]seed=(\d+)/.exec((typeof location!=='undefined'&&location.search)||'');if(m)return m[1]>>>0;
  try{const a=new Uint32Array(2);crypto.getRandomValues(a);return (a[0]^Math.imul(a[1],2654435761)^Date.now())>>>0}catch(e){return (Date.now()*7919+((typeof performance!=='undefined'?performance.now():0)*1000|0))>>>0}}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
const ATK_FACES=['hit','hit','hit','crit','focus','focus','blank','blank'];// [R1]
const DEF_FACES=['evade','evade','evade','focus','focus','blank','blank','blank'];// [R2]
function lg(side,t){G.log.unshift({s:side,t});if(G.log.length>300)G.log.length=300;if(typeof announce==='function')announce(t)}
function mark(k){if(G)(G.fired=G.fired||{})[k]=(G.fired[k]||0)+1}
function fx(k,d){UI.fx.push(Object.assign({k,t:Date.now()},d||{}));if(UI.fx.length>60)UI.fx.shift()}
const ship=id=>G.ships.find(s=>s.id===id);
const alive=()=>G.ships.filter(s=>s.alive&&!s.thing);// a thing is a mission token that can be shot at (mission-kit.js): never in anybody's way
const pilots=k=>alive().filter(s=>s.side===k&&!s.token);
// team play: several players share a side, each owns some of its ships (s.own) and sets only their dials
const seatsOf=k=>(G.seats&&G.seats[k])||1;
const planSeat=k=>typeof netOwn==='function'&&netOwn()!=null?netOwn():Math.min(...pilots(k).filter(s=>s.dial==null).map(s=>s.own||0));
const planShips=k=>{const n=planSeat(k);return pilots(k).filter(s=>s.dial==null&&(s.own||0)===n)};
const enemiesOf=s=>G.ships.filter(o=>o.alive&&!o.thing&&o.side!==s.side&&sameTable(o,s));
const B=s=>s.bs||(s.base==='L'?GEO.large:GEO.small);
const sname=s=>s.name;
const sideName=k=>G.nm&&G.nm[k]||FACTIONS[G.fac[k]].n;// G.nm: a mission may name a side that is not one faction
const isHuman=k=>G.players[k].human;
const hasUp=(s,id)=>s.ups.some(u=>u.id===id&&!u.gone);
const crit=(s,k)=>s.dmg.some(x=>x.up&&DAMAGE[x.c].k===k);
const ab=s=>crit(s,'wounded')?null:s.ab||PILOTS[s.pilot].ab;// a wounded pilot's ability is ignored
const linkAb=(s,k)=>(hasUp(s,'t_link')||hasUp(s,'u_brain'))&&G.ships.some(o=>o!==s&&o.alive&&o.side===s.side&&hasUp(o,'t_link')&&ab(o)===k);// Shared Mind: the abilities of the other linked drones
const pilotHas=(s,k)=>ab(s)===k||linkAb(s,k);
const talentOn=(s,id)=>hasUp(s,id)&&!crit(s,'wounded');
const BAR=['F','E','TL','BR','BO','CL'];
const onBar=(s,a)=>SHIPS[s.type].acts.includes(a)||exExtraBar(s).includes(a);// action icons, including ones added by cards
const canAct=s=>s.alive&&(!s.stress||exCanActStressed(s));// stressed ships can't take actions, not even free ones
function hullDmg(s){if(s.fix)return s.hurt||0;if(!s.alive&&s.deadHull!=null)return s.deadHull;return s.dmg.reduce((a,x)=>a+(x.up&&DAMAGE[x.c].k==='direct'?2:1),0)}
function agility(s){return s.agi0?0:Math.max(0,s.agi-(crit(s,'frame')?1:0)+(s.flags.juke?1:0)+(s.cloak?2:0)+exAgility(s))}
function primary(s){return Math.max(0,s.atk-(crit(s,'weak')?1:0)+exPrimary(s))}
function psOf(s){if(G.step===2&&hasUp(s,'u_lull'))return 0;if(s.flags.psT!=null&&G.inCombat)return s.flags.psT;if(s.flags.numb)return 0;return s.dmg.some(x=>x.up&&DAMAGE[x.c].k==='cockpit'&&x.r<G.round)?0:s.ps+exPS(s)}
// ---- player choices: every optional human decision is a question in G.q, answered with performMove({act:'ask',k}).
// The continuation is kept in KONT (runtime only: games are saved only in the plan phase, when no question is open).
// The computer never gets a question: its code paths decide on the spot with the ai*() heuristics.
const KONT={};let KID=0;
function ask(side,key,title,text,opts,fn,extra){const id=++KID;KONT[id]=fn;G.q=Object.assign({side,key,title,text,opts,kid:id},extra||{});G.phase='ask';refresh();return 'ask'}
function resolveAsk(k){const q=G.q;if(!q)return;mark('ask:'+q.key);G.q=null;const fn=KONT[q.kid];delete KONT[q.kid];if(fn)fn(k)}
// free placement: a question whose answer may be any legal pose. q.opts keeps a short list of spots (bots, Auto-place, keyboard); q.free says what is placed and where.
// fn gets the pose {x,y,h}, or null when the player declines (none = label of that button).
function askPlace(side,key,title,text,free,spots,none,fn){return ask(side,key,title,text,spots.concat(none?[{k:'-',l:none}]:[]),a=>fn(a==='-'?null:typeof a==='string'?spots.find(o=>o.k===a).p:a),{free})}
// '' when the pose is legal for the open placement question, else the reason in plain words
function placeWhy(q,x,y,h){const F=q&&q.free;if(!F||![x,y,h].every(Number.isFinite))return 'Nothing to place';
  if(F.kind==='rock'){const o=Object.assign({},F.rock,{x,y,rot:h});return F.ms?msRockOK(o):rockWhy(o)}
  if(F.kind==='sat')return msSatWhy({x,y},F.r);if(F.kp)return KPUT.why({x,y,h});
  const free=F.roam&&!alive().some(o=>o.side!==F.roam-1&&!o.flags.unplaced&&baseDist({x,y,h},F.b,o,B(o))<=3*RANGE);// a pilot who may start anywhere beyond range 3 of the enemy
  const by=F.near&&(d=>d<=2*RANGE)(baseDist({x,y,h},F.b,ship(F.near),B(ship(F.near))));// a pilot who lets friends start near its own ship
  const P=corners({x,y,h},F.b),inZ=z=>P.every(c=>c.x>=z[0]-1e-6&&c.y>=z[1]-1e-6&&c.x<=z[2]+1e-6&&c.y<=z[3]+1e-6);
  const over=z=>F.b>60&&(z[1]<1||z[3]>MAT-1)&&inZ([0,0,MATX,MAT])&&P.some(c=>z[1]<1?c.y<3:c.y>MAT-3);// a turned large base may stick out of the band when it stands right at its own edge
  if(!F.zones.some(z=>inZ(z)||over(z))&&!((free||by)&&inZ([0,0,MATX,MAT])))return F.roam?'Too close to an enemy':'Drag it back into your start zone';
  if(alive().some(o=>o.id!==F.id&&!o.flags.unplaced&&polyOverlap(P,corners(o,B(o)))))return 'On top of another ship';
  const on=G.rocks.find(o=>polyOverlap(P,rockPoly(o)));return on?'On top of '+(on.wreck?'the wreck':'an asteroid'):''}
// questions whose yes gives something up: their "no" is the marked answer
const COSTLY=['thief','veil','manno','hesta','kellan','karan','cover','serra','swlead'];
function askShip(side,key,title,text,ids,none,fn){const opts=ids.map(id=>({k:id,l:ship(id).name,p:{x:ship(id).x,y:ship(id).y,h:ship(id).h},b:B(ship(id))}));if(none)opts.push(COSTLY.includes(key)?{k:'-',l:none,pri:1}:{k:'-',l:none});return ask(side,key,title,text,opts,a=>fn(a==='-'?null:ship(a)))}
function seqEach(list,f,k){let i=0;const nx=()=>{if(G.winner)return;if(i>=list.length)return k();f(list[i++],nx)};nx()}
// ---- setup [27]: initiative, alternating asteroid placement, deployment in pilot-skill order ----
function newGame(opts){if(typeof opts==='string'){const m=opts;opts={players:m==='ai'?[{human:false},{human:false}]:m==='hot'?[{human:true},{human:true}]:[{human:true},{human:false}]};if(typeof DEFSIZE!=='undefined'&&DEFSIZE){const z=SIZES.find(z=>z.k===DEFSIZE);if(z)opts.sizeK=z.k}}
  opts=opts||{};const seed=opts.seed!=null?opts.seed:DEFSEED!=null?DEFSEED:Math.floor(Math.random()*4294967296);
  for(const k in KONT)delete KONT[k];CST.length=0;
  G={v:2,seed,rng:seed>>>0,round:0,turn:0,phase:'setup',step:0,log:[],ships:[],rocks:[],deck:[],disc:[],winner:null,winText:'',
    fac:opts.fac||[0,1],players:(opts.players||[{human:true,lvl:'normal'},{human:false,lvl:'normal'}]).map(p=>Object.assign({human:false,lvl:'normal'},p)),
    ex:opts.ex||DEFEX||{},mission:opts.mission||'dogfight',init:0,bombs:[],nb:0,q:null,order:[],oi:0,cur:null,touch:[],moves:[],pts:(opts.fac||[0,1]).map(()=>0),stats:{},pendS:[],inCombat:false,bonus:null,again:false,close:!!opts.close};
  while(G.players.length<G.fac.length)G.players.push({human:false,lvl:'normal'});if(LVMIX)G.players.forEach((p,k)=>{p.lvl=LVMIX[k%LVMIX.length];p.human=false});
  if(G.mission!=='dogfight'){msInit(G.mission,opts.big);if(opts.cp)G.ms.cp=opts.cp}
  G.deck=shuffle(buildDamageDeck());
  const z=opts.sizeK&&SIZES.find(z=>z.k===opts.sizeK);G.epic=!!opts.epic||opts.sizeK==='epic';syncMat();const squads=opts.squads||(G.ms?msSquads(G.mission):z?[z.squad(G.fac[0],G.ex),z.squad(G.fac[1],G.ex)]:[defaultSquad(G.fac[0]),defaultSquad(G.fac[1])]);
  squads.forEach((sq,k)=>{G.pts[k]=squadCost(sq);sq.forEach((e,i)=>{addShip(k,e);if(opts.seats)G.ships[G.ships.length-1].own=i%opts.seats[k]})});
  hkEach('squads');deploySpots();
  UI.choice=null;UI.busy=false;UI.info=false;UI.sel=null;UI.fx=[];UI.banner='';
  lg(-1,`${SIDES().map(k=>`${sideName(k)} (${G.pts[k]} pts)`).join(' vs ')}.`);
  G.seats=opts.seats||null;
  if(G.ms){G.init=MX()?mxInit():opts.squads&&G.pts[0]!==G.pts[1]?(G.pts[0]<G.pts[1]?0:1):G.ms.A;lg(-1,`Mission: ${msInfo(G.ms.k).n}. ${sideName(G.init)} has initiative.`);return msSetup(()=>seqEach(alive(),(s,nx)=>hkSeq('deployed',nx,s),()=>startRound()))}
  G.choose=!!opts.choose;// a game set up at the table: the people also choose who has initiative and which edge is theirs (lessons, the first game and the story skip both)
  rollInitiative(()=>placeRocks(()=>pickEdge(()=>deploy(()=>seqEach(alive(),(s,nx)=>hkSeq('deployed',nx,s),()=>startRound())))))}
function addShip(side,e){const P=PILOTS[e.p],T=SHIPS[P.ship];const id='s'+(G.ships.length+1);
  const O=P.ov||{};const s={id,side,token:!!P.tk,pilot:e.p,type:P.ship,name:P.n,ps:P.ps,atk:O.atk!=null?O.atk:T.atk,agi:O.agi!=null?O.agi:T.agi,hull:O.hull||T.hull,sh:O.sh!=null?O.sh:T.sh,shMax:O.sh!=null?O.sh:T.sh,base:T.base||'S',arc:T.arc||'F',
    x:0,y:0,h:0,dmg:[],crits:[],stress:0,focus:0,evade:0,ion:0,tl:null,tl2:null,dial:null,alive:true,ups:keptUps(e.u||[]).map(u=>({id:u,gone:false,used:0})),doneR:[],
    flags:{},bumped:false,rockHit:false,fired:false,moved:false,cost:pilotCost(e)};if(e.tag)s.tag=e.tag;if(P.auto)s.auto=1;
  for(const u of s.ups){const U=UPGRADES[u.id];if(U&&U.onAdd)U.onAdd(s)}
  G.ships.push(s)}
// [R9] the lower squad total chooses who has initiative (the computer keeps it); on a tie the second-named side has it (core rulebook; no die roll)
function rollInitiative(k){if(G.pts[0]!==G.pts[1]){const low=G.init=G.pts[0]<G.pts[1]?0:1;
    if(G.choose&&isHuman(low))return ask(low,'init','Who has initiative?','On equal skill it moves and fires first.',[{k:'y',l:'We have initiative'},{k:'n',l:'They have initiative'}],a=>{if(a==='n')G.init=1-low;mark('init');lg(-1,`${sideName(low)} has the lower squad total and gives initiative to ${G.init===low?'itself':sideName(G.init)}.`);k()});
    lg(-1,`${sideName(G.init)} has the lower squad total and so has initiative.`);return k()}
  G.init=1;lg(-1,`The squads tie at ${G.pts[0]} points: ${sideName(1)} (the second-named side) has initiative.`);return k()}// the computer takes it: firing first on ties is worth more than moving first
// after the obstacles the side without initiative picks its edge. Both sides keep their place on the screen: taking the far edge turns the asteroid field half round, which is the same thing
function pickEdge(k){const pl=1-G.init;if(!G.choose||!G.rocks.length)return k();
  const far=()=>{for(const o of G.rocks){o.x=MATX-o.x;o.y=MAT-o.y;o.rot=normA(o.rot+Math.PI)}G.turned=true;mark('edge');lg(pl,`${sideName(pl)} takes the other edge: the asteroid field turns half round.`);k()};
  if(isHuman(pl))return ask(pl,'edge','Which edge is yours?','You start at the bottom. If many rocks lie near you, turn the field round.',[{k:'n',l:'Stay here'},{k:'y',l:'Turn it round'}],a=>a==='y'?far():k());
  const near=y0=>G.rocks.reduce((t,o)=>t+Math.max(0,MAT/2-Math.abs(o.y-y0)),0),me=pl?MAT:0;near(me)>near(MAT-me)?far():k()}
function rockShape(){const o={x:0,y:0,r:22+rnd(18),n:7+rnd(3),rot:rnd(628)/100,k:[]};for(let i=0;i<o.n;i++)o.k.push(.72+rnd(29)/100);return o}
function rockLegal(o){return !rockWhy(o)}
function rockWhy(o){const P=rockPoly(o);if(P.some(p=>Math.min(p.x,p.y,MATX-p.x,MAT-p.y)<=2*RANGE))return 'Too close to an edge';// [R7] beyond range 2 of every edge
  return G.rocks.some(q=>{const Q=rockPoly(q);let d=1e9;for(const p of P)d=Math.min(d,polyPointDist(p,Q));for(const p of Q)d=Math.min(d,polyPointDist(p,P));return d<=RANGE})?'Too close to another rock':''}// and beyond range 1 of each other [tournament rule]
function rockSpots(o,side){const out=[];const lo=2*RANGE+o.r+2,hi=MAT-lo;for(let j=0;j<5;j++)for(let i=0;i<5;i++){const x=lo+(hi-lo)*i/4,y=lo+(hi-lo)*(side===0?j:4-j)/4;
    if(rockLegal(Object.assign({},o,{x,y})))out.push({k:'r'+i+j,l:`${'ABCDE'[side===0?i:4-i]}${j+1}`,p:{x,y,h:o.rot},b:o.r*2})}return out}
function placeRocks(k){if(G.epic)return epicRocks(k);const w=!!G.ex.wreck,n=G.ex.noRocks?0:w?4:6;const shapes=[];for(let i=0;i<n;i++)shapes.push(w&&!i?wreckShape():rockShape());let i=0;
  const aiPlace=o=>{for(let t=0;t<4000;t++){o.x=2*RANGE+o.r+rnd(MAT-4*RANGE-2*o.r);o.y=2*RANGE+o.r+rnd(MAT-4*RANGE-2*o.r);if(rockLegal(o)&&!(G.close&&t<3600&&nearStart(o))){G.rocks.push(o);return}}};
  const next=()=>{if(i>=n)return k();const o=shapes[i],pl=(G.init+i)%2;if(G.ex.x13&&i%2)o.deb=1;/* with the second core box every other obstacle is a debris cloud */i++;// players alternate, the initiative player first
    if(isHuman(pl)){const sp=rockSpots(o,pl);if(sp.length)return askPlace(pl,'rock',o.wreck?`Place the wreck, 1 of ${n}`:`Place ${rockName(o)} ${i} of ${n}`,'Anywhere beyond range 2 of every edge and beyond range 1 of the other asteroids, turned any way.',{kind:'rock',rock:o,b:o.r*2},sp,null,p=>{o.x=p.x;o.y=p.y;o.rot=p.h;G.rocks.push(o);lg(pl,`${sideName(pl)} places ${aRock(o)}.`);next()})}
    aiPlace(o);next()};
  next()}
// first game: no computer-placed rock right in front of a ship's start
function nearStart(o){const P=rockPoly(o);return G.ships.some(s=>{const C=corners({x:s.x,y:DEPLOY_Y(s),h:s.side===0?Math.PI/2:-Math.PI/2},B(s)+120);return polyOverlap(P,C)})}
const CLOSE_MM=150;// first-game option (G.close): both squads start this far further in, so the dogfight begins in round 2
const DEPLOY_Y=s=>{const c=G&&G.close?CLOSE_MM:0;return s.side===0?RANGE-B(s)/2-5+c:MAT-RANGE+B(s)/2+5-c};// the whole base inside range 1 of its own edge (less the first-game push in)
function deploySpots(){if(G.epic)return epicSpots();for(const side of [0,1]){const mine=G.ships.filter(s=>s.side===side&&!s.docked),n=mine.length;
  mine.forEach((s,k)=>Object.assign(s,{x:MATX/2+(k-(n-1)/2)*Math.min(170,(MATX-160)/Math.max(1,n)),y:DEPLOY_Y(s),h:side===0?Math.PI/2:-Math.PI/2}))}}
function deploy(k0){const k=()=>k0();seqEach(G.ships.filter(s=>!s.docked),(s,nx)=>hkSeq('preDeploy',nx,s),()=>deploy2(k))}
function deploy2(k){const I=s=>s.side===G.init?0:1;const order=G.ships.filter(s=>!s.docked).sort((a,b)=>((a.flags.dps!=null?a.flags.dps:psOf(a))-(b.flags.dps!=null?b.flags.dps:psOf(b)))||(I(a)-I(b)));if(G.epic)epicOrder(order);const placed=[];// ascending pilot skill, initiative first on ties
  for(const s of order)if(isHuman(s.side))s.flags.unplaced=true;// still in the hangar: shown at a default spot, not yet on the mat
  seqEach(order,(s,nx9)=>{const nx=()=>hkSeq('placed',nx9,s,placed);if(s.huge)return placeHuge(s,placed,nx);if(!isHuman(s.side)){aiTurnStart(s);placed.push(s);return nx()}
    const b=B(s),spots=[],N=G.epic?30:8;for(let i=0;i<=N;i++){const x=b/2+4+(MATX-b-8)*i/N;const p={x,y:DEPLOY_Y(s),h:s.h};if(!placed.some(o=>o.side===s.side&&polyOverlap(corners(p,b),corners(o,B(o)))))spots.push({k:'x'+i,l:`Spot ${s.side===0?i+1:N+1-i}`,p,b})}
    if(!spots.length){s.flags.unplaced=false;placed.push(s);return nx()}
    const c0=G.close?CLOSE_MM:0,zone=s.side===0?[0,c0,MATX,RANGE+c0]:[0,MAT-RANGE-c0,MATX,MAT-c0];
    askPlace(s.side,'deploy',`Deploy ${s.name}`,`Place ${s.name} (pilot skill ${psOf(s)}) anywhere within range 1 of your edge, facing any way. Ships deploy from the lowest pilot skill up.`,{kind:'ship',id:s.id,b,zones:[zone],roam:hkAny('roam',s)?s.side+1:0,near:hkFold('near',null,s,placed)},spots.sort((a,b)=>+a.l.slice(5)-+b.l.slice(5)),null,p=>{Object.assign(s,{x:p.x,y:p.y,h:normA(p.h)});s.flags.unplaced=false;placed.push(s);nx()})},k)}
// ---- round flow ----
function startRound(){if(G.winner)return;G.round++;G.turn=G.round;G.phase='plan';G.step=1;G.touch=[];G.inCombat=false;
  if(G.ms)msRound();
  for(const s of alive()){s.dial=s.token||s.aft||s.auto?0:null;s.stuck=s.bumped?(s.stuck||0)+1:0;s.bumped=false;s.rockHit=false;s.fired=false;s.moved=false;s.acted=false;s.doneR=[];
    Object.assign(s.flags,{noAtk:false,juke:false,dead:false,bonus:0,rest:s.flags.restNext,restNext:false,late:false,echo:false,skipAct:false,adren:false,second:false,redline:false,redlining:false,gunned:false,gunnerFocus:false,captive:false,psT:null,peek:null,guard:false,bombed:false,ferro:false,ram:false,quick:false,flares:false,numb:false,cover:0,qdA:false,qdD:false,beta:false,brake:false,disarm:false,dust:false,miro:false,sweep:false,deb:0,debS:0})}
  msStep('plan','plan',()=>seqEach(alive(),(s,nx)=>hkSeq('startPlan',nx,s),startPlan))}
function startPlan(){G.phase='plan';lg(-1,`Round ${G.round}: set your maneuver dials.`);
  for(const k of SIDES())if(!isHuman(k)&&!(typeof NET!=='undefined'&&NET.on&&NET.role==='client'))aiPlan(k);
  if(SIDES().every(planDone)){refresh();beginActivationLater();return}
  refresh()}
function beginActivationLater(){if(!ANIM)beginActivation();else setTimeout(()=>{if(G&&G.phase==='plan'&&SIDES().every(planDone))beginActivation()},AIDELAY)}
function planDone(k){return alive().filter(s=>s.side===k).every(s=>s.dial!=null)}
function setDial(s,mi){s.dial=mi;if(SIDES().every(planDone))beginActivation();else refresh()}
function psOrder(asc){const I=iRank;return alive().filter(s=>!s.token&&!(asc&&s.auto)).sort((a,b)=>asc?(psOf(a)-psOf(b))||(I(a)-I(b)):(psOf(b)-psOf(a))||(I(a)-I(b)))}// [R3]
function beginActivation(){G.phase='activate';G.step=2;G.order=hugeLast(psOrder(true)).map(s=>s.id);G.oi=0;lg(-1,'All dials set. Ships move from lowest pilot skill up.');
  seqEach(alive(),(s,nx)=>hkSeq('startActivation',nx,s),()=>seqEach(alive().filter(s=>hasUp(s,'u_spot')),(s,nx)=>exIntel(s,nx),()=>seqEach(psOrder(true).filter(s=>s.cloak),exDecloak,()=>{G.phase='activate';msActivationOr(nextActivation)})))}// Spotter: start of the Activation phase [#14]
function nextActivation(){if(G.winner)return;if(G.oi<G.order.length&&hkAny('arrive',ship(G.order[G.oi])))return;
  while(G.oi<G.order.length&&!ship(G.order[G.oi]).alive)G.oi++;
  if(G.oi>=G.order.length){beginCombat();return}
  const s=ship(G.order[G.oi]);G.cur=s.id;G.phase='activate';if(s.huge)return hugeTurn(s);revealAndMove(s)}
function dialOf(s){return SHIPS[s.type].dial}
function msActivationOr(k){return G.ms?msActivation(k):k()}
const dialOK=(s,m)=>!(m.t==='S'&&m.s>0&&crit(s,'shaken'))&&(!G.ms||msDialOK(s,m));// a mission may forbid some maneuvers
// reveal: the "when you reveal" choices first (bombs, bank switch, Navigator, Adrenaline Rush), then the stressed-red check on the result [#2]
function revealAndMove(s){
  if(isIonized(s)){const m={s:1,t:'S',d:0,c:'w'};lg(s.side,`${sname(s)} is ionised and drifts straight 1.`);s.ion=0;s.flags.ionMove=true;proceedMove(s,m);return}
  else if(s.ion>0)s.ion=0;// a large ship with a single ion token shrugs it off at reveal [R15]
  for(const x of s.dmg)if(x.up&&DAMAGE[x.c].k==='shaken'){x.up=false;lg(s.side,`${sname(s)}'s pilot steadies: ${DAMAGE[x.c].n} goes facedown.`)}
  const M=MX();exReveal(s,M&&M.reveal?M.reveal(s,dialOf(s)[s.dial]):dialOf(s)[s.dial],m=>stressCheck(s,m,mm=>proceedMove(s,mm)))}
// [R4] a stressed ship that reveals a red maneuver flies a non-red one chosen by its opponent (asked when the opponent is human)
function stressCheck(s,m,k){if(!(s.stress>0&&exColor(s,m).c==='r')||hkAny('redStress',s))return k(m);
  const wh=dialOf(s).map((x,i)=>({x,i,e:exColor(s,x)})).filter(o=>o.e.c!=='r'&&dialOK(s,o.x));if(!wh.length)return k(m);
  const opp=rivalOf(s.side);const fin=o=>{mark('forced');lg(s.side,`${sname(s)} is stressed and can't fly the red ${mText(m)}; ${sideName(opp)} picks ${mText(o.x)} instead.`);k(o.x)};
  if(isHuman(opp))return ask(opp,'forced',`${s.name} is stressed`,`${s.name} revealed a red ${mText(m)} while stressed. Choose any non-red maneuver on its dial for it to fly instead.`,
    wh.map(o=>({k:''+o.i,l:mText(o.x)+(o.e.c==='g'?' (green)':''),p:finalPose(s,B(s),o.x),b:B(s)})),a=>fin(wh.find(o=>''+o.i===a)));
  fin(aiPickForcedWhite(s,wh))}
function proceedMove(s,m){const c0=m.c;m=exColor(s,m);if(m.c!==c0)mark(m.c==='r'?'engine':m.c==='w'&&s.flags.adren?'adrenwhite':hasUp(s,'u_nib')&&m.t==='S'?'nib':'assist');s.rev=m;G.phase='activate';executeMove(s,m,()=>afterMove(s,m))}
function mText(m){return m.s===0?'full stop':m.t==='S'?`straight ${m.s}`:m.t==='K'?`K-turn ${m.s}`:m.t==='V'?`reverse ${m.d?`bank ${m.d<0?'left':'right'}`:'straight'} ${m.s}`:`${m.t==='B'?'bank':m.t==='L'?'loop':m.t==='H'?'half roll':'turn'} ${m.d<0?'left':'right'} ${m.s}`}
// move with overlap back-up, obstacle and edge checks [R5][R6][R7]
function executeMove(s,m,done){const b=B(s),p0={x:s.x,y:s.y,h:s.h},L=m.s===0?0:tplLen(m),total=m.s===0?0:b+L;let q=total,fin=m.s===0?Object.assign({},p0):finalPose(p0,b,m),bumpedInto=null;
  const others=alive().filter(o=>o!==s);
  const overl=p=>others.find(o=>polyOverlap(corners(p,b),corners(o,B(o))));
  let hit=overl(fin);
  if(hit){while(q>0){q=Math.max(0,q-2);const p=poseAt(p0,b,m,q);const o=overl(p);if(!o){fin=Object.assign({},p);bumpedInto=hit;break}hit=o;if(q===0)break}if(q<=0){q=0;fin=Object.assign({},p0);bumpedInto=hit}}
  const path=[Object.assign({},p0)];for(let u=4;u<=Math.min(q,total)+1e-6;u+=Math.max(4,Math.min(q,total)/24))path.push(poseAt(p0,b,m,Math.min(u,q)));path.push(fin);// always at least start and end
  s.x=fin.x;s.y=fin.y;s.h=normA(fin.h);s.moved=true;G.moves.push({id:s.id,m,bump:!!bumpedInto});
  fx('move',{id:s.id,path,m,dur:ANIM?Math.min(1100,450+L*3):0});
  if(bumpedInto){s.bumped=true;G.touch.push([s.id,bumpedInto.id]);lg(s.side,`${sname(s)} bumps into ${sname(bumpedInto)} and skips its action.`);fx('bump',{id:s.id})}
  if(offBoard(s,b)){if(!(G.ms&&msFlee(s)))destroy(s,`${sname(s)} flies off the battlefield and is lost.`);done();return}
  // obstacles: the template or the final base overlapping a rock [R7]
  const tp=m.s===0?[]:tplPoints(p0,b,m,4),baseP=corners(s,b);const touched=[];
  for(const o of G.rocks){const R=rockPoly(o);const on=polyOverlap(baseP,R);const thru=!on&&tp.some(p=>polyPointDist(p,R)<=TPL_W/2);if(on||thru)touched.push({o,on,d:len(sub(o,p0))})}
  if(s.flags.sweep)touched.length=0;if(MX()&&MX().ignoreRock)for(let i=touched.length-1;i>=0;i--)if(MX().ignoreRock(s,touched[i].o))touched.splice(i,1);const lies=touched.some(x=>x.on);for(let i=touched.length-1;i>=0;i--)if(touched[i].o.deb&&!pilotHas(s,'mirel')){touched.splice(i,1);s.flags.deb=(s.flags.deb||0)+1;mark('debris');lg(s.side,`${sname(s)} flies into a debris cloud.`)}
  if(pilotHas(s,'mirel')&&touched.length){mark('mirel');if(touched.some(x=>x.on))s.flags.noAtk=true;touched.length=0;lg(s.side,`${sname(s)} threads the rocks unharmed.`)}// still no attack while it sits on one
  touched.sort((a,b)=>a.d-b.d);// resolve the asteroid nearest the start first; each touched asteroid rolls one die [R7]
  const jolt=()=>{if(((bumpedInto||touched.length||s.flags.deb)&&crit(s,'stunned')||(bumpedInto||lies)&&crit(s,'stunned2'))&&s.alive){lg(s.side,`${sname(s)}'s concussed pilot takes 1 damage from the jolt.`);return dealDamage(s,1,0,null,after)}after()};
  const after=()=>s.alive?exAfterMove(s,m,bumpedInto,tp,done):done();
  const rock=i=>{if(i>=touched.length||!s.alive)return jolt();const x=touched[i];s.rockHit=true;if(x.on)s.flags.noAtk=true;if(x.on&&!x.asked&&MX()&&MX().land){x.asked=1;return MX().land(s,x.o,safe=>{G.phase='activate';rock(safe?i+1:i)})}const f=hkFold('rockDie',ATK_FACES[rnd(8)],s);
    lg(s.side,`${sname(s)} ${x.on?'lands on':'flies through'} ${aRock(x.o)}: rolls ${f}.`);fx('rock',{id:s.id,f});
    if(f==='hit'||f==='crit')return dealDamage(s,f==='hit'?1:0,f==='crit'?1:0,null,()=>rock(i+1));rock(i+1)};
  rock(0)}
function afterMove(s,m){if(!s.alive){endActivation(s);return}
  const white=s.flags.ionMove;s.flags.ionMove=false;/* an ionised ship flies its forced straight 1 (no stress, no green effect) and still takes its action step */const green=m.c==='g'&&!white;
  if(s.flags.brake){s.flags.brake=false;addStress(s)}
  if(m.c==='r'&&!white){if(up(s,'u_cutcrew')){mark('cutcrew');gainFocus(s,1);lg(s.side,`${sname(s)}'s mechanic keeps the engines sweet: a focus token.`)}if(hkAny('lateStress',s)){s.flags.lateStress=true;lg(s.side,`${sname(s)} flies a red maneuver: the stress token comes after its action.`)}else{addStress(s);lg(s.side,`${sname(s)} flies a red maneuver and takes a stress token.`)}
    if(crit(s,'breach')){const f=ATK_FACES[rnd(8)];lg(s.side,`${sname(s)}'s hull breach strains: rolls ${f}.`);if(f==='hit')return dealDamage(s,1,0,null,()=>afterStrain(s,green))}}
  afterStrain(s,green)}
function afterStrain(s,green){if(!s.alive){endActivation(s);return}
  if(crit(s,'loose')&&s.rev&&s.rev.c==='w'){addStress(s);lg(s.side,`${sname(s)}'s loose fin rattles the ship: 1 stress.`)}
  debrisStress(s);
  if(green){if(s.stress>0){dropStress(s);lg(s.side,`${sname(s)} flies a green maneuver and clears a stress token.`)}
    if(hasUp(s,'u_tinker')&&s.sh<s.shMax){s.sh++;mark('tinker');lg(s.side,`${sname(s)}'s mech "Tinker" restores a shield.`);fx('shield',{id:s.id,n:0})}}
  flushStress(()=>{if(!s.alive)return endActivation(s);
    const nightjar=nx=>green&&pilotHas(s,'nightjar')?offerFree(s,a=>a.a==='F','nightjar',`${s.name}: free focus`,`After a green maneuver ${s.name} may take a free focus action (it then can't focus again this round).`,ok=>{if(ok)mark('nightjar');nx()}):nx();
    exFlip(s,green?{c:'g'}:s.rev||{c:'r'},()=>nightjar(()=>exLark(s,green,()=>exTally(s,green,()=>hkSeq('flown',()=>actionStep(s),s,s.rev,green)))))})}
function actionStep(s){if(!s.alive||s.flags.skipAct)return endActivation(s);
  const stressed=s.stress>0&&!exCanActStressed(s);
  if(s.bumped&&up(s,'t_ram')&&!s.flags.ram&&canAct(s)){s.flags.ram=true;return offerFree(s,()=>true,'ram','Battering Ram',`${s.name} bumped a ship: take 1 free action, then 1 stress token?`,ok=>{if(ok){mark('ram');addStress(s)}flushStress(()=>endActivation(s))})}
  if(hkAny('noAction',s)){endActivation(s);return}
  if(s.bumped||s.rockHit||stressed||!actionsFor(s).length){if(stressed&&!s.bumped&&!s.rockHit)lg(s.side,`${sname(s)} is stressed and can't take an action.`);endActivation(s);return}
  if(s.stress>0)mark('tamsin');G.phase='action';G.cur=s.id;refresh()}
// debris: 1 stress after the stress check, 1 die after the action step (a crit is 1 critical damage). The ship may still attack
function debrisStress(s){const n=(s.flags.deb||0)-(s.flags.debS||0);if(n>0){s.flags.debS=s.flags.deb;addStress(s,n);lg(s.side,`${sname(s)} takes ${n} stress from the debris.`)}}
function endActivation(s){if(s.huge&&hugeNext(s))return;if(s.flags.lateStress){s.flags.lateStress=false;if(s.alive){addStress(s);lg(s.side,`${sname(s)} takes its stress token.`);return flushStress(()=>endActivation(s))}}if(s.alive&&s.flags.deb){s.flags.deb--;s.flags.debS=Math.max(0,(s.flags.debS||0)-1);const f=hkFold('rockDie',ATK_FACES[rnd(8)],s);lg(s.side,`${sname(s)} shakes off the debris: rolls ${f}.`);if(f==='crit')return dealDamage(s,0,1,null,()=>endActivation(s));return endActivation(s)}
  s.acted=true;s.flags.redlining=false;G.phase='activate';G.oi++;refresh();nextActivationLater()}
function nextActivationLater(){if(!ANIM)nextActivation();else setTimeout(()=>{if(G)nextActivation()},Math.max(350,AIDELAY*.6))}
// ---- actions [R8]. A ship can't perform the same action twice in a round, free or not [#10]: s.doneR ----
function actionsFor(s){if(s.token)return [];const T=SHIPS[s.type],out=[];const done=a=>(s.doneR||[]).includes(a);
  const acts=crit(s,'noact')||crit(s,'noact2')?[]:T.acts.concat(exExtraBar(s)).filter((a,i,arr)=>arr.indexOf(a)===i&&!done(a));
  const only=crit(s,'noact2');
  if(!s.flags.redlining){// a Redline action must come from the action bar
    if(!only)s.ups.forEach((u,i)=>{const U=UPGRADES[u.id];if(U&&U.act&&!u.gone&&!(U.slot==='T'&&crit(s,'wounded'))&&!done(U.act))out.push({a:U.act,l:U.actL,d:U.t,up:i})});
    s.dmg.forEach((x,i)=>{if(x.up&&DAMAGE[x.c].fix&&!done('RP'+i))out.push({a:'RP'+i,l:'Repair: '+DAMAGE[x.c].n,d:DAMAGE[x.c].t})});
    if(!only&&G.ms&&canProtect(s)&&!done('PR'))out.push({a:'PR',l:'Protect',d:'Put an evade token on the envoy shuttle.'});
    const ex=[];if(!only)exActions(s,ex);ex.forEach(a=>{if(!done(a.a))out.push(a)})}
  else if(!only){const ex=[];exActions(s,ex);ex.forEach(a=>{if(BARACT.includes(a.a)&&!done(a.a))out.push(a)})}
  const hushed=quelled(s);
  for(const a of acts){if(hushed&&(a==='F'||a==='E'))continue;if(a==='F')out.push({a:'F',l:'Focus',d:'Take a focus token: change all your focus results to hits when attacking, or to evades when defending.'});
    if(a==='E')out.push({a:'E',l:'Evade',d:'Take an evade token: add one evade result when defending.'});
    if(a==='TL'){const t=lockTargets(s);if(t.length)out.push({a:'TL',l:'Target lock',d:'Lock an enemy within range 1-3: when attacking it, reroll any attack dice.',targets:t})}
    if(a==='BR'){const opts=rollOptions(s);if(opts.length)out.push({a:'BR',l:'Barrel roll',d:'Slide sideways one template.',opts})}
    if(a==='SA'){const opts=slamOptions(s);if(opts.length)out.push({a:'SA',l:'Slam',d:'Fly another maneuver of the same speed, then no attack this round.',opts})}
    if(a==='CL'&&!s.cloak)out.push({a:'CL',l:'Cloak',d:'+2 agility, but no attacks until you decloak at the start of an Activation phase.'});
    if(a==='BO'){const opts=boostOptions(s);if(opts.length)out.push({a:'BO',l:'Boost',d:'Surge forward a straight 1 or bank 1.',opts})}}
  return hkFold('actList',out,s)}
function lockTargets(s){return exLockTargets(s,enemiesOf(s).filter(o=>rangeOf(baseDist(s,B(s),o,B(o)))<=3).map(o=>o.id))}
function poseFree(s,p){const b=B(s);if(offBoard(p,b))return false;if(alive().some(o=>o!==s&&polyOverlap(corners(p,b),corners(o,B(o)))))return false;
  if(!pilotHas(s,'mirel')&&!s.flags.sweep&&!hkAny('rockOK',s)&&G.rocks.some(o=>polyOverlap(corners(p,b),rockPoly(o))))return false;return true}
// barrel roll anywhere along the side (5 positions per side); large bases use the template's long edge [#23][#28]
function rollOptions(s){const out=[];const b=B(s);for(const dir of [-1,1])for(const off of rollOffsets(b)){const p=rollPose(s,b,dir,off);if(poseFree(s,p))out.push({dir,sh:Math.round(off),p})}
  if(pilotHas(s,'slide'))for(const dir of [-1,1])for(let sh=-10;sh<=10;sh++){const p=sidePose(s,dir,sh,{s:2,t:'S',d:0});if(poseFree(s,p))out.push({dir,sh,far:1,p})}
  return hkFold('rolls',out.concat(exRollBanks(s)),s)}
// slam: any maneuver on the dial with the speed just flown; it can never be a free action (freeActs)
function slamOptions(s){const v=s.rev&&s.moved?s.rev.s:0;return v?dialOf(s).filter(m=>m.s===v&&dialOK(s,m)&&!(s.stress&&exColor(s,m).c==='r')).map(m=>({m})):[]}
function boostOptions(s){const out=[];for(const m of [{s:1,t:'S',d:0},{s:1,t:'B',d:-1},{s:1,t:'B',d:1}].concat(pilotHas(s,'brisa')?[{s:1,t:'T',d:-1},{s:1,t:'T',d:1}]:[])){const p=finalPose(s,B(s),m);const tp=tplPoints(s,B(s),m,4);
  if(poseFree(s,p)&&(pilotHas(s,'mirel')||s.flags.sweep||hkAny('rockOK',s)||!G.rocks.some(o=>{const R=rockPoly(o);return tp.some(q=>polyPointDist(q,R)<=TPL_W/2)})))out.push({m,p})}return out}
function actLabel(a,x){if(x&&x.l&&a.opts)return x.l;if(['CO','JS','JM'].includes(a.a)&&ship(x))return a.l+': '+ship(x).name;if(a.a==='TL')return 'Lock onto '+ship(x).name;if(a.a==='SL')return a.l+': '+ship(x).name;if(a.a==='SB')return 'Sabotage '+ship(x).name;
  if(a.a==='BR'||a.a==='EH')return `${a.a==='EH'?'Snap roll':'Barrel roll'} ${x.dir<0?'left':'right'}${x.far?', far':''}${x.bk?`, banking ${x.bk>0?'forward':'back'}${x.free?'':' (1 stress)'}`:x.sh?` (${Math.abs(x.sh)} mm ${x.sh>0?'forward':'back'})`:''}`;
  if(a.a==='SA')return 'Slam: '+mText(x.m);if(a.a==='DD')return `Hairpin turn ${x.m.d<0?'left':'right'}`;if(a.a==='BO')return `Boost ${x.m.t==='S'?'straight':x.m.t==='T'?'hard '+(x.m.d<0?'left':'right'):x.m.d<0?'left':'right'}`;return a.l}
// every concrete choice of a list of actions, as {k,a,arg,l,p}
function actOpts(s,acts){const out=[];for(const a of acts){if(a.targets)a.targets.forEach(t=>out.push({k:a.a+'|'+t,a:a.a,arg:t,l:actLabel(a,t)}));
  else if(a.opts)a.opts.forEach((o,i)=>out.push({k:a.a+'|'+i,a:a.a,arg:i,sh:o.sh,dir:o.dir,l:actLabel(a,o),p:o.p||(o.m?finalPose(s,B(s),o.m):null),b:B(s)}));else out.push({k:a.a,a:a.a,l:a.l})}return out}
function doAction(s,act,arg){if(G.phase!=='action'||G.cur!==s.id)return false;
  if(act==='skip'){lg(s.side,`${sname(s)} holds its course.`);s.flags.redlining=false;endActivation(s);return true}
  return applyAction(s,act,arg,()=>postAction(s,act))}
// perform one action (in the action step or as a free action); calls k when it is fully resolved, possibly after questions
function applyAction(s,act,arg,k9){const was=s.stress>0,k=()=>hkSeq('acted',k9,s,act,was);const rec=()=>{mark('act:'+act.replace(/\d+$/,''));(s.doneR=s.doneR||[]).push(act)};
  if(act==='F'){rec();gainFocus(s,hasUp(s,'u_scout')?2:1,true);if(hasUp(s,'u_scout'))mark('scout');lg(s.side,`${sname(s)} focuses.`);fx('token',{id:s.id,k2:'focus'});k();return true}// Scout Specialist: every focus action, free ones too [#25]
  if(act==='E'){rec();s.evade++;lg(s.side,`${sname(s)} readies an evade.`);fx('token',{id:s.id,k:'evade'});k();return true}
  if(act==='TL'){const t=ship(arg);if(!t||!lockTargets(s).includes(arg))return false;rec();if(pilotHas(t,'kade'))mark('kade');if(rangeOf(baseDist(s,B(s),t,B(t)))>3)mark('writ');lg(s.side,`${sname(s)} locks onto ${sname(t)}.`);acquireLock(s,t,k);return true}
  if(act==='BR'){const o=rollOptions(s)[arg];if(!o)return false;rec();const from={x:s.x,y:s.y,h:s.h};Object.assign(s,{x:o.p.x,y:o.p.y,h:normA(o.p.h)});if(o.bk&&!o.free){mark('lira');addStress(s)}lg(s.side,`${sname(s)} barrel rolls ${o.dir<0?'left':'right'}.`);fx('move',{id:s.id,path:[from,{x:s.x,y:s.y,h:s.h}],dur:ANIM?420:0,roll:true});k();return true}
  if(act==='BO'){const o=boostOptions(s)[arg];if(!o)return false;rec();const from={x:s.x,y:s.y,h:s.h};Object.assign(s,{x:o.p.x,y:o.p.y,h:normA(o.p.h)});lg(s.side,`${sname(s)} boosts.`);fx('move',{id:s.id,path:[from,{x:s.x,y:s.y,h:s.h}],dur:ANIM?420:0});if(!pilotHas(s,'reavg')){k();return true}
    offerFree(s,a=>a.a==='E','reavg',`${s.name}: free evade`,`After a boost ${s.name} may take a free evade action.`,ok=>{if(ok)mark('reavg');k()},['E']);return true}
  if(act==='SA'){const o=slamOptions(s)[arg];if(!o)return false;rec();lg(s.side,`${sname(s)} slams ahead: no attack this round.`);const m=exColor(s,o.m);s.rockHit=s.bumped=false;
    executeMove(s,m,()=>{if(!s.alive)return k();s.flags.disarm=true;debrisStress(s);if(m.c==='r')addStress(s);if(m.c==='g'&&s.stress>0)dropStress(s);if(!up(s,'m_slam')||s.bumped||s.rockHit||s.flags.deb)return k();
      flushStress(()=>offerFree(s,()=>true,'slam','Smooth Slam',`${s.name} may take 1 free action after the slam.`,ok=>{if(ok)mark('slam');k()}))});return true}
  if(act==='CL'){if(s.cloak)return false;rec();s.cloak=1;lg(s.side,`${sname(s)} cloaks: +2 agility, no attacks.`);fx('token',{id:s.id,k2:'evade'});exVeilTuning(s,k);return true}
  if(act==='PR'){const e=envoy();if(!canProtect(s))return false;rec();e.evade++;lg(s.side,`${sname(s)} covers the envoy shuttle: an evade token.`);fx('token',{id:e.id,k2:'evade'});k();return true}
  if(act==='JK'){rec();s.flags.juke=true;lg(s.side,`${sname(s)}'s mech boosts its agility this round.`);fx('token',{id:s.id,k2:'evade'});k();return true}
  if(act==='MK'){rec();s.flags.dead=true;lg(s.side,`${sname(s)} takes a deadshot focus.`);fx('token',{id:s.id,k2:'focus'});k();return true}
  if(act.startsWith('RP')){const x=s.dmg[+act.slice(2)];if(!x||!x.up)return false;rec();const D=DAMAGE[x.c];const f=ATK_FACES[rnd(8)];const ok=D.fix==='any'||(D.fix==='hitfocus'&&(f==='hit'||f==='focus'))||(D.fix==='hit'&&f==='hit')||(D.fix==='hitcrit'&&(f==='hit'||f==='crit'));
    if(ok)x.up=false;lg(s.side,`${sname(s)} tries to repair ${D.n}${D.fix==='any'?'':` (rolls ${f})`}: ${ok?'fixed, the card is flipped facedown':'no luck'}.`);k();return true}
  return exDoAction(s,act,arg,rec,k)}
// after the action step's action: Lord Castigan's second action, Redline, then the activation ends
function postAction(s,act){flushStress(()=>{
  if(s.flags.redlining){s.flags.redlining=false;addStress(s);mark('redline');lg(s.side,`${sname(s)} redlines: a second action for a stress token.`);return flushStress(()=>endActivation(s))}
  if(!s.alive)return endActivation(s);
  if(canAct(s)&&pilotHas(s,'castigan')&&!s.flags.second&&actionsFor(s).length){s.flags.second=true;mark('castigan');lg(s.side,`${sname(s)} takes a second action.`);G.phase='action';refresh();return}
  if(canAct(s)&&talentOn(s,'u_redline')&&!s.flags.redline&&!crit(s,'noact')){s.flags.redline=true;s.flags.redlining=true;
    if(actionsFor(s).length&&(isHuman(s.side)||aiWantsRedline(s))){G.phase='action';refresh();return}s.flags.redlining=false}
  if(up(s,'m_quick')&&!s.flags.quick&&freeActs(s,cardAct).length){s.flags.quick=true;return offerFree(s,cardAct,'quick','Quick Hands',`${s.name} may take a free action printed on one of its cards, then 1 stress token.`,ok=>{if(ok){mark('quick');addStress(s)}flushStress(()=>endActivation(s))})}
  endActivation(s)})}
// offer one free action to s (restricted by allow); k(true) if one was taken
// grant: actions the card itself gives, whether or not they are on the ship's action bar
function freeActs(s,allow,grant){if(!canAct(s))return [];const r=s.flags.redlining;s.flags.redlining=false;s.flags.grant=grant||null;const a=actionsFor(s).filter(x=>x.a!=='SA'&&!x.nofree&&allow(x));s.flags.redlining=r;s.flags.grant=null;return a}
function offerFree(s,allow,why,title,text,k,grant){if(s.huge)return k(false);/* a huge ship takes no free actions */const acts=freeActs(s,allow,grant);if(!acts.length)return k(false);
  const run=(a,arg)=>{if(!applyAction(s,a,arg,()=>flushStress(()=>k(true))))k(false)};
  if(isHuman(s.side)){const opts=actOpts(s,acts);return ask(s.side,'free',title,text,opts.concat([{k:'-',l:'No action'}]),ans=>{if(ans==='-')return k(false);const o=opts.find(o=>o.k===ans);run(o.a,o.arg)})}
  const c=aiFree(s,acts,why);if(!c||c[0]==='skip')return k(false);run(c[0],c[1])}
// target locks: acquiring one replaces the old one (Fire-Control Tech keeps 2), then Fire-Control Tech's second lock and Brannoc Dale's shared lock
function acquireLock(s,t,k){k=k||(()=>{});
  if(pilotHas(s,'sten')){s.tl=s.tl2=t.id;mark('sten')}else if(!hasUp(s,'u_fct')){s.tl=t.id;s.tl2=null}else if(s.tl!==t.id){const old=s.tl;s.tl=t.id;if(old)s.tl2=old;else if(s.tl2===t.id)s.tl2=null}
  fx('lock',{id:s.id,to:t.id});exAfterLock(s,t,k)}
// ---- combat [R10] ----
function beginCombat(){G.phase='combat';G.step=3;exEndActivation(()=>msStep('actEnd','activate',()=>detonateBombs(()=>{for(const s of G.ships)s.flags.adren=false;if(checkWin()){refresh();return}G.inCombat=true;
  msStep('cbt','combat',()=>flushStress(()=>exStartCombat(()=>{G.phase='combat';
    seqEach(alive().filter(s=>crit(s,'fire')),(s,nx)=>{const f=ATK_FACES[rnd(8)];lg(s.side,`${sname(s)}'s cockpit fire flares: rolls ${f}.`);if(f==='hit')dealDamage(s,1,0,null,nx);else nx()},()=>{if(checkWin())return;
    G.phase='combat';G.order=psOrder(false).map(s=>s.id);G.oi=0;lg(-1,'Combat: ships fire from highest pilot skill down.');flushStress(()=>{G.phase='combat';nextAttacker()})})})))})))}
// Feedback Rig: enemies at range 1 it could burn instead of an attack
function feedTargets(s){return up(s,'u_feed')&&!G.bonus&&!G.again&&!G.late?enemiesOf(s).filter(o=>within(o,s,1)).map(o=>o.id):[]}
function nextAttacker(){if(G.winner)return;
  while(G.oi<G.order.length){const s=ship(G.order[G.oi]);const psNow=psOf(s);
    {const z=!s.fired&&s.alive&&s.dmg.find(x=>x.up&&DAMAGE[x.c].k==='noatk');if(z){z.up=false;s.fired=true;lg(s.side,`${sname(s)} is dazzled and cannot attack; ${DAMAGE[z.c].n} goes facedown.`)}}
    // ships destroyed earlier this step at the same pilot skill still fire (simultaneous fire) [R10]
    if((s.alive||s.flags.dyingPS===psNow)&&!s.fired&&(weaponsFor(s).length||feedTargets(s).length||(G.ms&&scanTargets(s).length)||hkAny('canInstead',s)))break;G.oi++;flushDeaths()}
  if(G.winner)return;
  if(G.oi>=G.order.length){seqEach(alive(),(s,nx)=>s.alive?hkSeq('lateCombat',nx,s):nx(),()=>{flushDeaths();if(!G.winner)msStep('cbtEnd','combat',()=>endPhase())});return}
  const s=ship(G.order[G.oi]);G.cur=s.id;hkSeq('instead',()=>{if(s.fired)return afterAttackDone(s);if(!weaponsFor(s).length&&!feedTargets(s).length&&!(G.ms&&scanTargets(s).length)){s.fired=true;return afterAttackDone(s)}G.phase='target';refresh()},s)}
function flushDeaths(){const nextPS=G.oi<G.order.length?psOf(ship(G.order[G.oi])):-1;for(const s of G.ships)if(s.flags.dyingPS!=null&&s.flags.dyingPS!==nextPS){s.flags.dyingPS=null;bury(s)}checkWin()}
// every weapon this ship could fire now, with its legal targets
function weaponsFor(s){if(s.token||s.cloak||s.flags.rest||s.flags.disarm&&!HK.armed||(s.flags.noAtk&&!up(s,'u_steady'))||crit(s,'noatk'))return [];const out=[];
  const prim={k:'P',n:'Primary weapon',atk:primary(s),rmin:1,rmax:s.auto?2:3,arc:G.bonus&&G.bonus.id===s.id&&G.bonus.arc||(s.arc==='T'&&hkAny('frontOnly',s)?'F':s.arc),bonus:true};
  const open=up(s,'t_open')&&s.ups.some(u=>!u.gone&&UPGRADES[u.id].slot==='Ca');const bn=G.bonus&&G.bonus.id===s.id&&G.bonus,front=up(s,'t_trigger')||hkAny('frontOnly',s);/* a bonus attack: the primary weapon, or only cards of one slot */const list=open||bn&&(bn.only||bn.notw==='P')?[]:[prim];if(!bn||bn.only||bn.any)s.ups.forEach((u,i)=>{const U=UPGRADES[u.id];if(U&&U.wpn&&!u.gone&&(!bn||bn.any&&bn.notw!=='U'+i||U.slot===bn.only)){// secondary weapons fire from the front arc only; an auxiliary arc is for the primary weapon [#5]
    const w={k:'U'+i,n:U.n,atk:U.wpn.atk,rmin:U.wpn.r[0],rmax:U.wpn.r[1],arc:front?'F':U.wpn.arc||(U.slot==='Tp'&&pilotHas(s,'nell')||U.slot==='Ca'&&open?'T':U.slot==='Ca'&&pilotHas(s,'edda')?s.arc:'F'),need:U.wpn.need,spend:U.wpn.spend,ui:i,bonus:false};const r=exRange(s,w);w.rmin=r[0];w.rmax=r[1];list.push(w)}});if(s.huge)hugeGuns(s,list);
  for(const w of list){const t=[];for(const o of hkFold('foes',enemiesOf(s),s)){if(s.flags.disarm&&!hkAny('armed',s,w,o))continue;if(bn&&(bn.target&&bn.target!==o.id||bn.not===o.id)||hkAny('noTarget',s,o,w))continue;if(G.touch.some(p=>(p[0]===s.id&&p[1]===o.id)||(p[1]===s.id&&p[0]===o.id))&&!exTouchOK(s,o))continue;// touching ships can't attack each other [R5]
      const r=arcReach(s,B(s),o,B(o),w.arc);if(!r)continue;const rg=rangeOf(r.d);if(rg<w.rmin||rg>w.rmax)continue;
      if(!(G.again&&w.ui!=null)&&!exWeaponNeedOK(s,w,o))continue;
      const obstructed=!up(s,'u_steady')&&(bigShips()&&hugeWall(s,o,r)||G.rocks.some(q=>q.th!==o.id&&segHitsPoly(r.q,r.p,rockPoly(q)))||enemiesOf(s).some(q=>q!==o&&up(q,'m_bulk')&&segHitsPoly(r.q,r.p,corners(q,B(q)))));t.push({id:o.id,rg:hkFold('rg',rg,s,o,w),obstructed,p:r.p,q:r.q})}
    // a guardian pilot (Brink), in the one round it stands guard: friends at range 1 of it can't be attacked if the attacker could attack the guardian instead
    const guard=t.filter(x=>pilotHas(ship(x.id),'brink'));const ft=t.filter(x=>!guard.some(g=>g.id!==x.id&&ship(g.id).side===ship(x.id).side&&baseDist(ship(g.id),B(ship(g.id)),ship(x.id),B(ship(x.id)))<=RANGE));
    if(ft.length)out.push(Object.assign({},w,{targets:ft}))}
  return out}
// the dice an attack would roll before optional effects (shown on the target buttons and used by the AI) [#34]
function shotDice(s,w,t,d){const atk=Math.max(0,w.atk+(w.bonus&&t.rg===1?1:0)+(pilotHas(s,'knife')&&t.rg===1?1:0)+(w.bonus&&t.rg===1&&pilotHas(s,'talia')?1:0)+(s.flags.bonus||0)-(crit(s,'weak2')?1:0)+exAtkBonus(s,d,w,t));
  return {atk,def:defDice(s,d,w.bonus,t.rg,t.obstructed)}}
function defDice(s,d,bonus,rg,obs){let a=agility(d);if(pilotHas(s,'wren'))a=Math.max(0,a-1);if(upT(s,'u_flank')&&arcReach(s,B(s),d,B(d),'F')&&outsideArc(s,d))a=Math.max(0,a-1);// [#15] Wren Talvo lowers the agility value itself, before any bonus dice
  if(pilotHas(d,'jory')&&arcReach(d,B(d),s,B(s),'F'))a++;return Math.max(0,a+(bonus&&rg===3?pilotHas(d,'talia')?2:1:0)+(obs?1:0)+hkSum('defDice',s,d,bonus,rg,obs))}
function declare(s,wk,tid){if(G.phase!=='target'||G.cur!==s.id)return false;
  if(wk==='scan'){if(!G.ms||!scanTargets(s).includes(tid))return false;doScan(s,tid);return true}
  if(wk==='feedback'){if(!feedTargets(s).includes(tid))return false;const d=ship(tid);s.fired=true;G.phase='combat';mark('feed');lg(s.side,`${sname(s)} overloads its feedback rig against ${sname(d)}: 1 damage each.`);fx('shot',{a:s.id,d:d.id,p:d,q:s,w:'P',ion:1});giveIon(s,1);
    dealDamage(s,1,0,null,()=>dealDamage(d,1,0,s,()=>flushStress(()=>afterAttackDone(s))));return true}
  if(wk==='skip'){G.bonus=null;G.again=false;lg(s.side,`${sname(s)} holds fire.`);afterAttackDone(s);return true}
  const w=weaponsFor(s).find(x=>x.k===wk);const t=w&&w.targets.find(x=>x.id===tid);if(!t)return false;
  const d=ship(tid),again=G.again,bonus=G.bonus;G.again=false;G.bonus=null;s.fired=true;mark('wpn:'+w.n);G.phase='combat';
  exPreRoll(s,d,w,t,again,P=>rollAttack(s,d,w,t,again,bonus,P));return true}
// a card that must be discarded: an ordnance token goes first. True = the card stays
function spendCard(u){if(u.spare){u.spare--;mark('spare');return true}u.gone=true;return false}
function rollAttack(s,d,w,t,again,bonus,P){const WU=w.ui!=null?UPGRADES[s.ups[w.ui].id].wpn:{};let spared=false;if(WU.discard&&(WU.twice?again:!again)&&!(s.huge&&up(s,'m_tubes')))spared=spendCard(s.ups[w.ui]);// a two-shot missile is discarded after its second attack
  const blind=s.dmg.find(x=>x.up&&DAMAGE[x.c].k==='blinded');/* Flash Blindness: the next attack rolls no attack dice and cannot be modified */
  let nAtk=blind?0:shotDice(s,w,t,d).atk+P.extra;
  G.atk={a:s.id,d:d.id,w:w.k,wn:w.n,rg:t.rg,obs:t.obstructed,bonus:w.bonus,dice:[],def:[],rr:[],rrd:[],step:'amod',ups:w.ui,used:[],ion:+WU.ion||0,noEvade:!!WU.noEvade,second:!!again,jammed:-1,lockSpent:P.lockSpent,gun:!!bonus,shard:!!WU.shard,one:!!WU.one,face:!!WU.face,spared,low:P.low||0,open:up(s,'u_quickdraw')&&!s.flags.qdA||up(d,'u_quickdraw')&&!d.flags.qdD};s.flags.qdA=d.flags.qdD=true;/* Quickdraw Partner: first attack, first defence of the round */if(blind){blind.up=false;lg(s.side,`${sname(s)} is flash-blinded: it rolls no attack dice.`)}
  G.atk.dice=rollN(ATK_FACES,nAtk);if(WU.c2h)G.atk.dice=G.atk.dice.map(f=>f==='crit'?'hit':f);lg(s.side,`${sname(s)} fires ${w.k==='P'?'':w.n+' '}at ${sname(d)} (range ${t.rg}${t.obstructed?', obstructed':''}): ${diceText(G.atk.dice)}.`);
  fx('shot',{a:s.id,d:d.id,p:t.p,q:t.q,w:w.k,ion:G.atk.ion});
  const roll=()=>hkSeq('rolled',()=>{G.phase=exDAMods().length?'damod':'amod';refresh()},s,d,G.atk);
  // Ysolde Karr: right after the roll, a lock on a defender that already carries one
  if(pilotHas(s,'ysolde')&&s.tl!==d.id&&s.tl2!==d.id&&G.ships.some(o=>o.alive&&(o.tl===d.id||o.tl2===d.id))&&lockTargets(s).includes(d.id)){const y=()=>{mark('ysolde');lg(s.side,`${sname(s)} joins the lock on ${sname(d)}.`);acquireLock(s,d,roll)};
    return isHuman(s.side)?ask(s.side,'ysolde',s.name,`Lock ${d.name} now? You may spend the lock in this attack.`,[{k:'y',l:'Lock on'},{k:'n',l:'No'}],a=>a==='y'?y():roll()):y()}
  roll()}
function nextAttackerLater(){if(!ANIM)nextAttacker();else setTimeout(()=>{if(G)nextAttacker()},Math.max(300,AIDELAY*.5))}
function rollN(faces,n){const out=[];for(let i=0;i<n;i++)out.push(faces[rnd(8)]);return out}
const cnt=(d,f)=>d.filter(x=>x===f).length;
function diceText(d){const o=['crit','hit','evade','focus','blank'].filter(f=>cnt(d,f)).map(f=>cnt(d,f)+' '+f);return o.join(', ')||'no dice'}
// choose dice for a reroll or a forced reroll: one die directly, or toggles and a confirm [#1]; fn(null) = cancelled
function pickDice(side,which,title,pool,max,fn,sel){const A=G.atk;if(!sel)sel=(which==='atk'?aiRerollAtk(ship(A.a),pool,max):aiRerollDef(ship(A.d),pool,max)).slice(0,max);/* the misses are picked already */const faces=which==='atk'?A.dice:A.def;const lab=i=>`${which==='atk'?'Attack':'Defense'} die ${i+1}: ${faces[i]}`;
  if(max===1)return ask(side,'dice',title,'Choose the die.',pool.map(i=>({k:'d'+i,l:lab(i)})).concat([{k:'x',l:'Cancel'}]),a=>fn(a==='x'?null:[+a.slice(1)]));
  return ask(side,'dice',title,`Tick ${max>=pool.length?'any of the':'up to '+max} dice, then confirm. A die can only be rerolled once per attack.`,pool.map(i=>({k:'t'+i,l:(sel.includes(i)?'☑ ':'☐ ')+lab(i)})).concat([{k:'ok',l:`Confirm (${sel.length} chosen)`,pri:sel.length>0},{k:'x',l:'Cancel'}]),a=>{
    if(a==='x')return fn(null);if(a==='ok'){/* nothing ticked: the dice worth a reroll, the ones the finger points at */const l=sel.length?sel:(which==='atk'?aiRerollAtk(ship(A.a),pool,max):aiRerollDef(ship(A.d),pool,max));return fn(l.length?l:null)}const i=+a.slice(1);pickDice(side,which,title,pool,max,fn,sel.includes(i)?sel.filter(j=>j!==i):sel.length<max?sel.concat([i]):sel)})}
// attacker modification options [R11]
function atkMods(){const A=G.atk,s=ship(A.a),d=ship(A.d),out=[];if(A.locked)return out;const hex=pilotHas(d,'hex');
  const lk=lockBy(s,d);if(!hex&&lk&&rerollPool('tl').length)out.push({k:'tl',l:lk===s?'Spend target lock: reroll':`Spend ${lk.name}'s lock: reroll`,d:'Choose any of your dice and reroll them.'});
  if(A.w!=='P'&&UPGRADES[s.ups[A.ups].id].wpn.f2c&&!A.used.includes('f2c')&&cnt(A.dice,'focus'))out.push({k:'f2c',l:'Torpedo: focus → crit',d:'Change 1 focus result to a crit.'});
  if(s.flags.dead&&!A.used.includes('dead')&&cnt(A.dice,'focus'))out.push({k:'dead',l:'Deadshot focus',d:'Change 1 focus to a crit and the other focus results to hits.'});
  if(!hex&&s.focus>0&&!quelled(s)&&cnt(A.dice,'focus'))out.push({k:'focus',l:'Spend focus',d:`Turn ${cnt(A.dice,'focus')} focus into hits.`});
  exAMods(out);hkEach('amods',out,A,s,d);hkEach('amodsEnd',out,A,s,d);
  return out}
const REROLL_MAX={fury:3,oldhand:2,wired:9,dorn:9,tl:99,horace:99,wailer:1,hunter:1,krell:1,iveth:1,joren:2,lone:1};
function rerollPool(k){const A=G.atk;const idx=A.dice.map((f,i)=>i).filter(i=>!A.rr[i]);if(k==='wired')return idx.filter(i=>A.dice[i]==='focus');if(k==='horace'||k==='lone')return idx.filter(i=>A.dice[i]==='blank');return idx}
const nearFoes=s=>enemiesOf(s).filter(o=>within(o,s,1)).length;
const rerollMax=k=>Math.min(rerollMax0(k),hkAny('rrCap',ship(G.atk.a),ship(G.atk.d))?1:99);
const rerollMax0=k=>ARER[k]?ARER[k](G.atk,ship(G.atk.a),ship(G.atk.d)).max:k==='dorn'?nearFoes(ship(G.atk.a)):k==='hunter'&&psOf(ship(G.atk.d))<=2?2:k==='oldhand'&&!PILOTS[ship(G.atk.d).pilot].uniq?1:REROLL_MAX[k];
function applyAtkMod(k,sel){const A=G.atk,s=ship(A.a),d=ship(A.d);const back=()=>{G.phase='amod';fx('mod',{id:s.id});refresh()};if(AMOD[k]){mark('amod:'+k);A.used.push(k);return AMOD[k](A,s,d,back)}
  if(REROLL_MAX[k]||ARER[k]){const ar=ARER[k]&&ARER[k](A,s,d),pool=ar?ar.pool:rerollPool(k);
    if(!sel){if(isHuman(s.side))return pickDice(s.side,'atk',(atkMods().find(m=>m.k===k)||{l:'Reroll'}).l,pool,rerollMax(k),x=>x?applyAtkMod(k,x):back());sel=aiRerollAtk(s,pool,rerollMax(k))}
    mark('amod:'+k);A.used.push(k);A.rrUsed=true;if(k==='tl'){const lk=lockBy(s,d);if(lk!==s){mark('lender');dropLock(lk,d)}else if(s.tl===A.d)s.tl=null;else s.tl2=null;A.lockSpent=true}
    for(const i of sel){A.dice[i]=ATK_FACES[rnd(8)];A.rr[i]=true}lg(s.side,`${sname(s)} ${k==='tl'?'spends its lock and ':''}rerolls ${sel.length} ${sel.length===1?'die':'dice'}: ${diceText(A.dice)}.`);if(ar&&ar.after)ar.after(sel.length);return k==='tl'?exLockSpent(s,back):back()}
  mark('amod:'+k);
  if(k==='jax'){A.used.push('jax');const pool=rerollPool('jax');for(const i of pool){A.dice[i]=ATK_FACES[rnd(8)];A.rr[i]=true}lg(s.side,`${sname(s)} rerolls everything: ${diceText(A.dice)}.`);return back()}
  if(k==='focus'){A.dice=A.dice.map(f=>f==='focus'?'hit':f);lg(s.side,`${sname(s)} spends focus: ${diceText(A.dice)}.`);return attackFocus(s,d,back)}
  if(k==='calc'){A.used.push('calc');A.dice[A.dice.indexOf('focus')]='crit';lg(s.side,`${sname(s)} spends focus on one cold shot: ${diceText(A.dice)}.`);return attackFocus(s,d,back)}
  if(k==='f2c'){A.used.push('f2c');const i=A.dice.indexOf('focus');if(i>=0)A.dice[i]='crit';lg(s.side,`${sname(s)} primes the torpedo: ${diceText(A.dice)}.`)}
  else if(k==='dead'){A.used.push('dead');let one=false;A.dice=A.dice.map(f=>f==='focus'?(one?'hit':(one=true,'crit')):f);lg(s.side,`${sname(s)} takes the deadshot: ${diceText(A.dice)}.`)}
  else exApplyAMod(k);
  back()}
function damodDone(){flushStress(()=>{G.phase='amod';refresh()})}
function applyDAMod(k,sel){exApplyDAMod(k,sel,()=>{fx('mod',{id:G.atk.d});if(!exDAMods().length)damodDone();else{G.phase='damod';refresh()}})}
function atkDone(){const A=G.atk;hkSeq('amodDone',atkDone2,ship(A.a),ship(A.d),A)}
function atkDone2(){const A=G.atk,s=ship(A.a),d=ship(A.d);const n=Math.max(0,defDice(s,d,A.bonus,A.rg,A.obs)-Math.min(A.low||0,agility(d)));
  A.def=rollN(DEF_FACES,n);A.defN=n;A.step='dmod';lg(d.side,`${sname(d)} rolls ${n} defense ${n===1?'die':'dice'}: ${diceText(A.def)}.`);exRattle(s,d,()=>{G.phase='dmod';refresh()})}
function defMods(){const A=G.atk,d=ship(A.d),out=[],hushed=quelled(d);if(d.focus>0&&!hushed&&cnt(A.def,'focus'))out.push({k:'focus',l:'Spend focus',d:`Turn ${cnt(A.def,'focus')} focus into evades.`});
  if(d.evade>0&&!hushed&&!A.noEvade&&!((d.token||d.auto)&&A.used.includes('evade')))out.push({k:'evade',l:'Spend evade token',d:'Add one evade result.'});
  if(pilotHas(d,'kael')&&!A.used.includes('kael')&&cnt(A.def,'focus'))out.push({k:'kael',l:`${d.name}: focus → evade`,d:'Change 1 of your focus results to an evade (free).'});
  exDMods(out);hkEach('dmods',out,A,ship(A.a),d);hkEach('dmodsEnd',out,A,ship(A.a),d);return out}
function applyDefMod(k,sel){const A=G.atk,d=ship(A.d);const back=()=>{G.phase='dmod';fx('mod',{id:d.id});refresh()};if(DMOD[k]){mark('dmod:'+k);A.used.push(k);return DMOD[k](A,ship(A.a),d,back)}
  if(k==='focus'){mark('dmod:focus');A.def=A.def.map(f=>f==='focus'?'evade':f);lg(d.side,`${sname(d)} spends focus: ${diceText(A.def)}.`);return spendFocus(d,back)}
  if(k==='evade'){mark('dmod:evade');d.evade--;if(d.token||d.auto)A.used.push('evade');A.def.push('evade');lg(d.side,`${sname(d)} spends an evade token.`);return back()}
  if(k==='kael'){mark('dmod:kael');A.used.push('kael');const i=A.def.indexOf('focus');if(i>=0)A.def[i]='evade';lg(d.side,`${sname(d)} jinks: ${diceText(A.def)}.`);return back()}
  exApplyDMod(k,sel,back)}
// what the attack would do right now (for the live preview)
function preview(A){if(typeof exPreview==='function')return exPreview(A);let hits=cnt(A.dice,'hit'),crits=cnt(A.dice,'crit');let ev=cnt(A.def||[],'evade');const c1=Math.min(ev,hits);hits-=c1;ev-=c1;crits-=Math.min(ev,crits);return {hits,crits}}
// the attack hits if at least one hit or crit is left uncancelled; an ion hit is a hit too [#3]
function defDone(){const A=G.atk;hkSeq('dmodDone',()=>exCrack(()=>compareDice()),ship(A.a),ship(A.d),A)}
function compareDice(){const A=G.atk,s=ship(A.a),d=ship(A.d);const r=preview(A);A.hit=r.hits+r.crits>0||pilotHas(s,'odile');A.dealt=d.dmg.length;if(pilotHas(s,'oren')&&cnt(A.dice,'crit')&&cnt(A.def,'evade'))mark('oren');G.stats[s.id]=G.stats[s.id]||{shots:0,dmg:0};G.stats[s.id].shots++;G.phase='combat';
  {const U=A.w!=='P'&&UPGRADES[s.ups[A.ups].id].wpn;if(U&&U.fx&&A.hit){G.stats[s.id].dmg++;return HITFX[U.fx](s,d,A,r,()=>exAfterAttack(s,d,A))}}
  if(A.ion){if(A.hit){giveIon(d,A.ion);mark('ion');G.stats[s.id].dmg++;lg(d.side,`${sname(d)} is hit by ion fire: 1 damage and ${A.ion>1?A.ion+' ion tokens':'an ion token'}; the other dice are cancelled.`);return dealDamage(d,1,0,s,()=>exAfterAttack(s,d,A),{open:A.open})}
    lg(d.side,`${sname(d)} evades the ion blast.`);return exAfterAttack(s,d,A)}
  if(A.face&&r.hits+r.crits>0){G.stats[s.id].dmg++;mark('pierce');lg(d.side,`${sname(d)} is pierced: 1 faceup damage card; the other dice are cancelled.`);return dealCardDirect(d,s,()=>exAfterAttack(s,d,A))}
  if(A.one&&r.hits+r.crits>0){G.stats[s.id].dmg++;lg(d.side,`${sname(d)} is hit: 1 damage; the other dice are cancelled.`);return dealDamage(d,1,0,s,()=>exAfterAttack(s,d,A),{open:A.open})}
  if(A.shard&&r.hits+r.crits>0){G.stats[s.id].dmg++;mark('shard');lg(d.side,`${sname(d)} is hit by shards: 1 damage${d.stress?'':' and 1 stress token'}; the other dice are cancelled.`);return dealDamage(d,1,0,s,()=>{if(d.alive&&!d.stress)addStress(d);exAfterAttack(s,d,A)},{open:A.open})}
  if(r.hits+r.crits<=0){lg(d.side,`${sname(d)} evades every shot.`);fx('miss',{id:d.id});return exAfterAttack(s,d,A)}
  const go=()=>exGrosh(s,r,()=>exShare(s,d,r,()=>hkSeq('takeAll',hurt,s,d,r))),hurt=()=>{if(r.hits+r.crits<=0)return exAfterAttack(s,d,A);lg(s.side,`${sname(s)} hits ${sname(d)}: ${r.hits} damage${r.crits?` and ${r.crits} critical`:''}.`);G.stats[s.id].dmg+=r.hits+r.crits;dealDamage(d,r.hits,r.crits,s,()=>exAfterAttack(s,d,A),{varn:true,open:A.open})};
  const h=r.crits>0&&friendsOf(d).find(o=>talentOn(o,'u_heat')&&within(o,d,1));if(!h)return go();
  const take=()=>{r.crits--;mark('heat');lg(h.side,`${sname(h)} takes the heat: 1 crit meant for ${sname(d)}.`);dealDamage(h,0,1,s,go)};
  if(isHuman(h.side))return ask(h.side,'heat','Take the Heat',`${d.name} is about to take ${r.crits} crit${r.crits>1?'s':''}. Should ${h.name} suffer 1 of them instead?`,[{k:'y',l:'Take the heat'},{k:'n',l:'No'}],a=>a==='y'?take():go());
  remaining(h)>remaining(d)?take():go()}
// an attack out of turn (after defending, at the end of combat ...): o = {target, only: a slot, any: every weapon}; k runs when it is over, k(false) when there is nothing to fire
const CST=[];
function bonusAttack(s,o,k){const c={id:s.id,f:s.fired,cur:G.cur,ph:G.phase,at:G.atk,k};G.bonus=Object.assign({id:s.id},o);if(!s.alive||G.winner||!weaponsFor(s).length){G.bonus=null;return k(false)}CST.push(c);s.fired=false;G.atk=null;G.phase='target';G.cur=s.id;refresh()}
function afterAttackDone(s){if(CST.length&&CST[CST.length-1].id===s.id){const c=CST.pop();s.fired=c.f;G.atk=c.at;G.bonus=null;G.again=false;G.cur=c.cur;G.phase=['target','amod','dmod','damod','ask'].includes(c.ph)?G.inCombat?'combat':'activate':c.ph;if(checkWin()){refresh();return}return c.k(true)}G.atk=null;if(G.late){G.late=null;s.fired=true;flushDeaths();if(!G.winner)endPhase();return}G.phase='combat';s.fired=true;G.oi++;refresh();if(checkWin())return;nextAttackerLater()}
// damage: shields first, then cards; crits face up [R12]. With k the damage may stop for questions (Varn Kessik's choice, Brakk crew,
// Munitions Jam) and k runs when it is done; without k it resolves at once and those choices are decided by the heuristics.
function dealDamage(d,hits,crits,src,k,o){o=o||{};if(d.fix)return mxHurt(d,hits,crits,src,k);if(d.body)return hugePass(d,src,o,(b,k2)=>dealDamage(b,hits,crits,src,k2,o),k);if(!d.alive&&d.flags.dyingPS==null){if(k)k();return}if(d.token){hits+=crits;crits=0}// the envoy shuttle never takes a faceup card
  let sh=Math.min(d.sh,hits+crits);const shH=Math.min(sh,hits);hits-=shH;sh-=shH;const shC=Math.min(sh,crits);crits-=shC;d.sh-=shH+shC;
  if(shH+shC)fx('shield',{id:d.id,n:shH+shC});
  const cards=[];for(let i=0;i<hits;i++)cards.push(false);for(let i=0;i<crits;i++)cards.push(true);if(o.open&&cards.length&&!cards[0]){cards[0]=true;mark('quickdraw')}let i=0;
  if(d.huge)d.hs=o.hs||'f';const next=()=>{if(i)destroyCheck(d,src);if(d.spared){d.spared=false;i=cards.length}// destroyed as soon as the damage reaches the hull
    if(i<cards.length&&(d.alive||d.flags.dyingPS!=null))return dealOne(d,cards[i++],src,!!k,o,next);if(cards.length)fx('hull',{id:d.id,n:cards.length});if(k)hkSeq('suffered',k,d,{sh:shH+shC,cards:cards.length},src)};next()}
// one faceup damage card dealt straight to the ship, past its shields (Plasma Bombs) [#6]
function dealCardDirect(d,src,k){if(d.fix)return mxHurt(d,0,1,src,k);if(d.body)return hugePass(d,src,{},(b,k2)=>dealCardDirect(b,src,k2),k);if(!d.alive)return k&&k();dealOne(d,!d.token,src,!!k,{},()=>{fx('hull',{id:d.id,n:1});destroyCheck(d,src);if(k)G.bombT?hkSeq('bombCard',k,d):k()})}
// drawn cards wait in G.limbo while a question about them is open, so the deck count stays whole
const hold=c=>{(G.limbo=G.limbo||[]).push(c);return c},unhold=c=>{const i=(G.limbo||[]).indexOf(c);if(i>=0)G.limbo.splice(i,1);return c};
function dealOne(d,faceup,src,inter,o,k){if(d.body)return hugePass(d,src,o,(b,k2)=>dealOne(b,faceup,src,inter,o,()=>{destroyCheck(b,src);k2()}),k);/* the rear target of a one-card huge ship has no cards of its own */if(!d.token&&d.dmg.some(x=>x.up&&DAMAGE[x.c].k==='faceup'&&x.r<G.round))faceup=true;const human=side=>inter&&isHuman(side);
  const place=c=>{
    const keep=()=>{unhold(c);if(!faceup){d.dmg.push({c,up:false});return k()}const D=DAMAGE[c];
      if(pilotHas(d,'grawl')){mark('grawl');lg(d.side,`${sname(d)} shrugs it off: ${D.n} goes facedown.`);d.dmg.push({c,up:false});return k()}
      if(D.tr==='Pilot'&&talentOn(d,'u_will')){mark('will');G.disc.push(c);lg(d.side,`${sname(d)}'s iron will shrugs off ${D.n}.`);return k()}
      if(D.tr==='Ship'&&up(d,'u_buffer')&&!o.bufAsked){const eat=()=>{useUp(d,'u_buffer');mark('buffer');G.disc.push(c);lg(d.side,`${sname(d)}'s salvaged mech takes ${D.n} and burns out.`);k()};
        if(human(d.side))return hold(c),ask(d.side,'buffer','Mech "Buffer"',`${d.name} is dealt ${D.n}: ${D.t} Discard the mech to get rid of the card?`,[{k:'y',l:'Discard the mech'},{k:'n',l:'Keep the mech'}],a=>{if(a==='y'){unhold(c);return eat()}o=Object.assign({},o,{bufAsked:1});keep()});
        if(critRank(c)>=2||hullDmg(d)+1>=d.hull)return eat()}
      const cr=o.crewAsked?[]:up(d,'u_scape')?d.ups.filter(u=>!u.gone&&UPGRADES[u.id].slot==='C'):[];
      if(cr.length){const give=u=>{if(!u){o=Object.assign({},o,{crewAsked:1});hold(c);return keep()}u.gone=true;mark('scape');lg(d.side,`${sname(d)} blames ${UPGRADES[u.id].n}: ${D.n} goes facedown.`);d.dmg.push({c,up:false});k()};
        if(human(d.side))return ask(d.side,'scape','Unlucky Lieutenant',`${d.name} is dealt ${D.n}: ${D.t} Discard a crew card to flip it facedown?`,cr.map(u=>({k:u.id,l:`Discard ${UPGRADES[u.id].n}`})).concat([{k:'-',l:'Keep my crew'}]),a=>give(cr.find(u=>u.id===a)));
        if(critRank(c)>=2)return give(cr.slice().sort((a,b)=>UPGRADES[a.id].pts-UPGRADES[b.id].pts)[0])}
      const x={c,up:true,r:G.round};d.dmg.push(x);lg(d.side,`${sname(d)} suffers a critical hit: ${D.n}. ${D.t}`);fx('crit',{id:d.id,c});critNow(d,x,inter,k)};
    const C={c,faceup,done:false};hkSeq('card',()=>{if(C.done){unhold(c);if(!d.huge)G.disc.push(c);return k()}faceup=C.faceup;if(C.swap)c=C.swap;
    if(hasUp(d,'u_brakk')){const use=()=>{unhold(c);mark('brakk');useUp(d,'u_brakk');G.disc.push(c);if(d.sh<d.shMax)d.sh++;lg(d.side,`${sname(d)}'s copilot Brakk patches it up: the damage card is discarded and a shield recovered.`);k()};
      if(human(d.side))return ask(d.side,'brakk','Brakk',`${d.name} is dealt ${faceup?'a faceup card: '+DAMAGE[c].n+' ('+DAMAGE[c].t+')':'a facedown damage card'}. Discard it with Brakk (and recover 1 shield)? Brakk is then discarded.`,[{k:'y',l:'Discard it with Brakk'},{k:'n',l:'Keep Brakk for later'}],a=>a==='y'?use():keep());
      if(aiBrakk(d,c,faceup))return use()}
    keep()},d,C,!!inter)};
  if(faceup&&o.varn&&src&&(pilotHas(src,'varn')||pilotHas(src,'vessane'))){const dr=()=>d.huge?hugeCard(d):hold(drawDamage()),three=[dr(),dr(),dr()];
    const pick=j=>{const c=three.splice(j,1)[0];three.forEach(unhold);if(!d.huge)G.disc.push(...three);mark(pilotHas(src,'vessane')?'vessane':'varn');lg(src.side,`${sname(src)} draws 3 damage cards and deals ${DAMAGE[c].n}.`);place(c)};
    if(human(src.side))return ask(src.side,'varn',src.name,`Choose which of the 3 drawn damage cards to deal faceup to ${d.name}; the others are discarded.`,three.map((c,j)=>({k:''+j,l:`${DAMAGE[c].n}: ${DAMAGE[c].t}`})),a=>pick(+a));
    return pick(aiMaarek(three))}
  const fn=faceup?hkFold('faceups',pilotHas(d,'bex')?2:1,d):1;
  if(fn>1){const two=Array.from({length:fn},()=>hold(drawDamage()));const pick=j=>{const c=two[j];two.forEach((o,i)=>{if(i!==j){unhold(o);G.disc.push(o)}});mark(fn>2?'vessane':'bex');lg(d.side,`${sname(d)} draws ${fn} damage cards and keeps ${DAMAGE[c].n}.`);place(c)};
    if(human(d.side))return ask(d.side,'bex',d.name,fn>2?'Choose the damage card to resolve. The others are discarded.':'Choose the damage card to resolve. The other one is discarded.',two.map((c,j)=>({k:''+j,l:`${DAMAGE[c].n}: ${DAMAGE[c].t}`})),a=>pick(+a));let lo=0;two.forEach((c,i)=>{if(critRank(c)<critRank(two[lo]))lo=i});return pick(lo)}
  const dc=faceup?hkFold('dealt',null,d):null;place(dc||(d.huge?hugeCard(d):hold(drawDamage())))}
function destroyCheck(d,src){if(hullDmg(d)>=d.hull&&d.alive&&exDelayDeath(d)){if(!d.flags.doomed){d.flags.doomed=true;mark('grudge');lg(d.side,`${sname(d)} is crippled but keeps fighting until the end of combat!`)}return}
  if(hullDmg(d)>=d.hull&&d.alive){if(hkAny('save',d,src))return;if(G.ms)G.ms.by=src?src.id:null;const same=G.inCombat&&!!src&&!d.token&&psOf(src)===psOf(d);destroy(d,`${sname(d)} is destroyed!`,same)}}
function critNow(d,x,inter,k){k=k||(()=>{});const K=DAMAGE[x.c].k;
  if(K==='minor'){x.up=false;const f=ATK_FACES[rnd(8)];lg(d.side,`${sname(d)}: secondary blast rolls ${f}.`);if(f==='hit'){if(inter)return dealDamage(d,1,0,null,k);dealDamage(d,1,0,null)}return k()}
  if(K==='major'){x.up=false;const f=ATK_FACES[rnd(8)];lg(d.side,`${sname(d)}: ${DAMAGE[x.c].n} rolls ${f}.`);if(f==='hit'){if(inter)return dealDamage(d,0,1,null,k);dealDamage(d,0,1,null)}return k()}
  if(K==='thrust'){x.up=false;addStress(d);return k()}
  if(K==='munitions'){x.up=false;const ws=d.ups.filter(u=>!u.gone&&UPGRADES[u.id].wpn);const lose=u=>{if(u&&u.spare){u.spare=0;lg(d.side,`${sname(d)} loses a spare round.`)}else if(u){u.gone=true;lg(d.side,`${sname(d)} loses its ${UPGRADES[u.id].n}.`)}k()};
    if(ws.length>1&&inter&&isHuman(d.side))return ask(d.side,'munitions','Munitions Jam','Choose the secondary weapon to discard.',ws.map(u=>({k:u.id,l:UPGRADES[u.id].n})),a=>lose(ws.find(u=>u.id===a)));
    return lose(ws.slice().sort((a,b)=>UPGRADES[a.id].pts-UPGRADES[b.id].pts)[0])}
  hkSeq('crit',k,d,x)}
function drawDamage(){if(!G.deck.length){G.deck=shuffle(G.disc);G.disc=[]}if(!G.deck.length)G.deck=shuffle(buildDamageDeck());return G.deck.pop()}
// a destroyed ship's damage cards go to the discard pile [#24] (a ship still due to fire simultaneously keeps them until it has fired)
function bury(s){if(s.deadHull!=null)return;s.deadHull=s.dmg.reduce((a,x)=>a+(x.up&&DAMAGE[x.c].k==='direct'?2:1),0);if(!s.huge)for(const x of s.dmg)G.disc.push(x.c);s.dmg=[]}
function destroy(s,text,simultaneous){s.alive=false;for(const o of G.ships){if(o.tl===s.id)o.tl=o.tl2||null,o.tl2=null;else if(o.tl2===s.id)o.tl2=null}// locks on a destroyed ship go away
  if(simultaneous&&!s.fired)s.flags.dyingPS=psOf(s);else bury(s);if(G.ms)msLost(s);lg(s.side,text);fx('boom',{id:s.id});
  if(up(s,'u_deadman')&&!offBoard(s,B(s))){mark('deadman');lg(s.side,`${sname(s)}'s last charge goes off: 1 damage to every ship at range 1.`);fx('blast',{x:s.x,y:s.y});for(const o of alive().filter(o=>within(o,s,1)))dealDamage(o,1,0,null)}
  if(up(s,'t_pod')&&!offBoard(s,B(s)))launchPod(s);hkEach('destroyed',s);
  if(!simultaneous)checkWin()}
// Double Hull: the pod starts where its mother ship was (our reading), with her pilot; it neither moves nor attacks this round
function launchPod(s){mark('pod');addShip(s.side,{p:'pod',u:[]});const p=G.ships[G.ships.length-1];Object.assign(p,{x:s.x,y:s.y,h:s.h,ps:s.ps,ab:s.ab||PILOTS[s.pilot].ab,own:s.own,own0:s.own0,moved:true,acted:true,dial:0});p.flags.rest=true;lg(s.side,`${sname(p)} breaks away from ${sname(s)}.`)}
// both last ships destroyed together: a draw
function checkWin(){if(G.winner)return true;if(G.ms)return msCheck();const a=[0,1].map(k=>G.ships.some(s=>s.side===k&&(s.alive||s.docked||s.flags.dyingPS!=null)));
  if(a[0]&&a[1])return missionCheck();
  if(!a[0]&&!a[1]){G.winner='draw';G.winText='Draw: both squadrons were destroyed together.'}else{const w=a[0]?0:1;G.winner='P'+(w+1);G.winText=`${sideName(w)} wins: every enemy ship is destroyed.`}
  G.phase='over';G.step=5;lg(-1,G.winText);return true}
// Base game: no round limit, fight until one side has no ships. Optional (off by default) tournament-style clock: when time is
// called the round in progress is finished, then more points destroyed wins and equal points is a draw [#35, rules-notes T1].
// ex.roundCap is the same scoring at a set round (campaign chapters only).
function missionCheck(){const clock=G.ex.clockMin&&G.t0&&G.phase==='end'&&Date.now()-G.t0>=G.ex.clockMin*60000;if(clock||G.round>=(G.ex.roundCap||ROUND_CAP)){const sc=SIDES().map(k=>G.fac.length>2?G.ships.filter(s=>s.side===k&&s.alive).reduce((a,s)=>a+s.cost,0):G.ships.filter(s=>s.side!==k&&!s.alive&&!s.docked).reduce((a,s)=>a+s.cost,0));
    const mx=Math.max(...sc),w=sc.filter(x=>x===mx).length>1?-1:sc.indexOf(mx);
    G.winner=w<0?'draw':'P'+(w+1);G.winText=w<0?`Time: a draw on points destroyed (${sc[0]} each).`:`Time: ${sideName(w)} ${G.fac.length>2?`has the most points left (${sc[w]}).`:`wins on points destroyed (${sc[w]} to ${sc[1-w]}).`}`;G.phase='over';G.step=5;lg(-1,G.winText);return true}return false}
// the End phase; Corinne Hale may attack once more at its start
function endPhase(){if(G.combatEnd!==G.round){G.combatEnd=G.round;exEndCombat()}G.phase='end';if(exLateAttack())return;G.step=4;G.inCombat=false;for(const s of alive())if(s.flags.doomed&&hullDmg(s)>=s.hull)destroy(s,`${sname(s)} finally breaks apart.`);if(checkWin()){refresh();return}
  msStep('endStart','end',endPhase2)}
function endPhase2(){  for(const s of alive())hkEach('endStart',s);
  for(const s of alive()){if(!exKeepFocus(s))s.focus=0;else if(s.focus)mark('kite');s.evade=hkAny('keepEvade',s)?Math.min(1,s.evade):0;s.flags.juke=false;s.flags.dead=false;s.flags.allin=false;s.flags.psT=null}// [R13] unused focus/evade tokens are removed; target locks stay
  exEndPhase(()=>(G.ms?msReinforce:k=>k())(()=>{G.phase='end';if(!checkWin()){lg(-1,`End of round ${G.round}.`);if(ANIM)setTimeout(()=>{if(G&&!G.winner)startRound()},AIDELAY*.8);else startRound()}refresh()}))}
// ---- one entry point for every player action: UI clicks, 3D clicks, keys, network, tests ----
function validMoves(side){if(!G||G.winner)return [];const out=[];
  if(G.phase==='plan'){for(const s of alive().filter(x=>x.side===side&&x.dial==null))dialOf(s).forEach((m,i)=>{if(dialOK(s,m))out.push({act:'dial',ship:s.id,m:i})});return out}
  if(G.phase==='ask'){if(G.q&&G.q.side===side)G.q.opts.forEach(o=>out.push({act:'ask',k:o.k}));return out}
  if(G.phase==='damod'){if(G.atk&&ship(G.atk.d).side===side){exDAMods().forEach(m=>out.push({act:'damod',k:m.k}));out.push({act:'damod',k:'done'})}return out}
  if(G.phase==='dmod'){if(G.atk&&ship(G.atk.d).side===side){defMods().forEach(m=>out.push({act:'dmod',k:m.k}));out.push({act:'dmod',k:'done'})}return out}
  const s=G.cur&&ship(G.cur);if(!s||s.side!==side)return [];
  if(G.phase==='action'){for(const a of actionsFor(s)){if(a.targets)a.targets.forEach(t=>out.push({act:'action',a:a.a,arg:t}));else if(a.opts)a.opts.forEach((o,i)=>out.push({act:'action',a:a.a,arg:i}));else out.push({act:'action',a:a.a})}out.push({act:'action',a:'skip'})}
  if(G.phase==='target'){for(const w of weaponsFor(s))for(const t of w.targets)out.push({act:'fire',w:w.k,t:t.id});for(const t of feedTargets(s))out.push({act:'fire',w:'feedback',t});if(G.ms)for(const t of scanTargets(s))out.push({act:'fire',w:'scan',t});out.push({act:'fire',w:'skip'})}
  if(G.phase==='amod'){atkMods().forEach(m=>out.push({act:'amod',k:m.k}));out.push({act:'amod',k:'done'})}
  return out}
function sideToAct(){if(!G||G.winner)return -1;if(G.phase==='plan'){const k=SIDES().find(k=>!planDone(k));return k==null?-1:k}if(G.phase==='ask')return G.q?G.q.side:-1;if(G.phase==='dmod'||G.phase==='damod')return ship(G.atk.d).side;const s=G.cur&&ship(G.cur);return s&&['action','target','amod'].includes(G.phase)?s.side:-1}
function performMove(mv,side){if(side==null)side=sideToAct();if(!G)return {success:false,error:'no game: call newGame() first'};
  if(G.winner)return {success:false,error:'the game is over'};
  if(mv&&mv.act==='place'){const why=G.phase!=='ask'||!G.q||G.q.side!==side?'Nothing to place':placeWhy(G.q,mv.x,mv.y,mv.h);if(why)return {success:false,error:why};resolveAsk({x:mv.x,y:mv.y,h:normA(mv.h)});return {success:true,state:render_game_to_text(side)}}
  const ok=validMoves(side).some(v=>JSON.stringify(v)===JSON.stringify(mv));
  if(!ok)return {success:false,error:`illegal move ${JSON.stringify(mv)} for side ${side} in phase ${G.phase}; legal: ${JSON.stringify(validMoves(side).slice(0,6))}${validMoves(side).length>6?'…':''}`};
  if(mv.act==='dial')setDial(ship(mv.ship),mv.m);
  else if(mv.act==='action')doAction(ship(G.cur),mv.a,mv.arg);
  else if(mv.act==='fire')declare(ship(G.cur),mv.w,mv.t);
  else if(mv.act==='amod'){if(mv.k==='done')atkDone();else applyAtkMod(mv.k)}
  else if(mv.act==='dmod'){if(mv.k==='done')defDone();else applyDefMod(mv.k)}
  else if(mv.act==='damod'){if(mv.k==='done')damodDone();else applyDAMod(mv.k)}
  else if(mv.act==='ask')resolveAsk(mv.k);
  return {success:true,state:render_game_to_text(side)}}
// what one side may see: enemy dials stay hidden until revealed
function getPlayerView(g,side){const v=JSON.parse(JSON.stringify(g));v.ships.forEach(s=>{if(s.side!==side&&g.phase==='plan'&&s.dial!=null)s.dial='set'});v.deck=v.deck.length;v.rng=null;return v}
function render_game_to_text(side){if(!G)return '{}';if(side==null)side=0;const v=getPlayerView(G,side);return JSON.stringify({round:v.round,phase:v.phase,cur:v.cur,winner:v.winner,ms:v.ms&&{k:v.ms.k,dis:v.ms.dis,sats:v.sats},q:v.q&&{key:v.q.key,side:v.q.side,opts:v.q.opts.length},
  ships:v.ships.map(s=>({id:s.id,side:s.side,n:s.name,ps:s.ps,x:Math.round(s.x),y:Math.round(s.y),h:+s.h.toFixed(2),hull:s.hull-(s.alive?s.dmg.reduce((a,x)=>a+(x.up&&DAMAGE[x.c].k==='direct'?2:1),0):s.deadHull||0),sh:s.sh,st:s.stress,f:s.focus,e:s.evade,ion:s.ion,tl:s.tl,tl2:s.tl2,dial:s.dial,alive:s.alive})),
  atk:v.atk&&{a:v.atk.a,d:v.atk.d,dice:v.atk.dice,def:v.atk.def},valid:validMoves(side).length})}
// rules that must always hold (called by the test scripts every tick)
function checkInvariants(){if(!G)return [];const bad=[];
  for(const s of G.ships){if(s.sh<0||s.sh>s.shMax+(s.over||0))bad.push(`${s.id} shields ${s.sh}`);if(s.stress<0||s.focus<0||s.evade<0)bad.push(`${s.id} negative tokens`);
    if(s.alive&&!s.flags.doomed&&hullDmg(s)>=s.hull)bad.push(`${s.id} alive with ${hullDmg(s)} damage`);if(s.alive&&offBoard(s,B(s)))bad.push(`${s.id} alive off the board`);
    if(s.tl&&s.tl===s.tl2&&PILOTS[s.pilot].ab!=='sten')bad.push(`${s.id} holds two locks on one ship`);if(new Set(s.doneR||[]).size!==(s.doneR||[]).length)bad.push(`${s.id} repeated an action this round: ${s.doneR}`)}
  const al=alive().filter(s=>!s.flags.unplaced);for(let i=0;i<al.length;i++)for(let j=i+1;j<al.length;j++)if(polyOverlap(corners(al[i],B(al[i])),corners(al[j],B(al[j]))))bad.push(`${al[i].id} overlaps ${al[j].id}`);
  const n=G.deck.length+G.disc.length+(G.limbo||[]).length+G.ships.reduce((a,s)=>a+(s.huge?0:s.dmg.length),0);if(n%DAMAGE_TOTAL!==0&&n<DAMAGE_TOTAL)bad.push(`damage cards lost: ${n}/${DAMAGE_TOTAL}`);
  if(G.round>(G.ex.roundCap||ROUND_CAP)+1)bad.push('game did not end');
  if(G.phase==='ask'&&(!G.q||!KONT[G.q.kid]))bad.push('a question with no answer handler');
  if(!G.winner&&sideToAct()<0&&['plan','action','target','amod','dmod','damod','ask'].includes(G.phase))bad.push(`no side can act in phase ${G.phase}`);
  return bad}
