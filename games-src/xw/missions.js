// ---------- the three core-set missions (rules and computer play). Data: MISSIONS in data.js. State: G.ms (JSON), satellites in G.sats ----------
// Written in terms of D = the side that flies faction 0 (it defends) and A = the other side; either may be the player.
// Published rules, see rules-notes.md "Missions". A mission is won ONLY by its objective, never by destroying every ship unless it says so.
const SAT_R=20;
// the envoy shuttle: moved by its side at the start of every activation phase, never by a dial
SHIPS.envoy={n:'Envoy shuttle',model:'shuttle',scale:.6,tk:1,fac:0,atk:0,agi:2,hull:6,sh:0,acts:[],dial:[{s:2,t:'S',d:0,c:'w'},{s:1,t:'B',d:-1,c:'w'},{s:1,t:'B',d:1,c:'w'}]};
PILOTS.envoy={n:'Envoy shuttle',ship:'envoy',tk:1,ps:0,pts:0,u:[],t:'It moves first: straight 2 or bank 1. It cannot act or shoot.'};
const edgeRect=(side,r)=>side===0?[0,0,MAT,r*RANGE]:[0,MAT-r*RANGE,MAT,MAT];// everything within range r of a player's edge
const faceIn=side=>side===0?Math.PI/2:-Math.PI/2;
const satPoly=t=>{const out=[];for(let i=0;i<12;i++){const a=i/6*Math.PI;out.push(V(t.x+Math.cos(a)*SAT_R,t.y+Math.sin(a)*SAT_R))}return out};
const polyGap=(P,Q)=>{if(polyOverlap(P,Q))return 0;let d=1e9;for(const p of P)d=Math.min(d,polyPointDist(p,Q));for(const p of Q)d=Math.min(d,polyPointDist(p,P));return d};
const satsLeft=()=>(G.sats||[]).filter(t=>!t.by&&!t.gone);
const carried=s=>(G.sats||[]).filter(t=>t.by===s.id).length;
const envoy=()=>G.ships.find(s=>s.token);
const msIs=k=>!!G&&!!G.ms&&G.ms.k===k;
const disabledNow=s=>msIs('drive')&&G.ms.dis===s.id&&G.round<5;
const msDialOK=(s,m)=>MX()?!MX().dialOK||MX().dialOK(s,m):!disabledNow(s)||m.s<=2;// a disabled ship may only be given speed 1 and 2 maneuvers

// ---- setup ----
function msInit(k,big){G.toks=[];if(MSN[k]){const F=MSN[k].facs,[D,A,T]=F.length>2?F.map(f=>G.fac.indexOf(f)):G.fac[0]===F[0]?[0,1]:[1,0];G.ms={k,big:!!big,D,A,lost:0};if(T!=null)G.ms.T=T;G.sats=[];return}const D=G.fac[0]===0?0:1;G.ms={k,big:!!big,D,A:1-D,lost:0};G.sats=[]}
function msSquads(k){if(MSN[k]){const q=MSN[k].squads();return G.fac.map((f,k)=>q[roleOf(k)])}const sq=MISSIONS[k].sq,c=l=>l.map(e=>({p:e.p,u:e.u.slice()}));return G.fac.map(f=>c(f===0?sq.f0:sq.f1))}
function msSetup(done){const M=MX();if(M){for(const s of G.ships)if((!s.token||s.body)&&!s.docked){s.flags.unplaced=true;s.x=s.y=-400}return M.setup(()=>{if(M.marksUp)M.marksUp();M.ready?M.ready(done):done()})}const {k,big,D,A}=G.ms;
  if(k==='escort'){addShip(D,{p:'envoy',u:[]});const e=envoy();if(big)e.sh=e.shMax=6;Object.assign(e,{x:MAT/2,y:DEPLOY_Y(e),h:faceIn(D)});}
  for(const s of G.ships)if(!s.token)s.flags.unplaced=true;
  if(k==='escort')return msShips(D,[edgeRect(D,2)],()=>msShips(A,[edgeRect(A,2)],done));
  if(k==='drive')return msShips(A,[edgeRect(0,1),edgeRect(1,1)],()=>msShips(D,[[0,3*RANGE+.01,MAT,MAT-3*RANGE-.01]],()=>msDisabled(()=>msRocks(done))));
  return msShips(A,[edgeRect(A,1)],()=>msSats(()=>msShips(D,[edgeRect(D,1)],done)))}
// one side places its ships, lowest pilot skill first
function msShips(side,zones,k){const list=G.ships.filter(s=>s.side===side&&!s.token).sort((a,b)=>psOf(a)-psOf(b));let n=0;
  seqEach(list,(s,nx)=>msPlaceOne(s,zones,n++,null,()=>nx()),k)}
function msPlaceOne(s,zones,n,none,k){const b=B(s),spots=[];
  for(const [zi,z] of zones.entries())for(let i=0;i<9;i++){const x=b/2+4+(MAT-b-8)*i/8,y=(z[1]+z[3])/2,h=y<MAT/2-1?Math.PI/2:y>MAT/2+1?-Math.PI/2:faceIn(s.side);
    const p={x,y,h},P=corners(p,b);if(!alive().some(o=>o!==s&&!o.flags.unplaced&&polyOverlap(P,corners(o,B(o))))&&!G.rocks.some(o=>polyOverlap(P,rockPoly(o))))spots.push({k:'x'+zi+i,l:zones.length>1?`${z[1]<1?'Near':'Far'} edge ${i+1}`:`Spot ${s.side===0?i+1:9-i}`,p,b})}
  const put=p=>{Object.assign(s,{x:p.x,y:p.y,h:normA(p.h)});s.flags.unplaced=false;k(true)};
  if(!isHuman(s.side))return put(spots.length?msAiSpot(s,spots,n):{x:s.x,y:s.y,h:s.h});
  if(zones.length===1)spots.sort((a,b)=>+a.l.slice(5)-+b.l.slice(5));
  askPlace(s.side,none?'reinforce':'deploy',(none?'Reinforcement: ':'Deploy ')+s.name,`Place ${s.name} (pilot skill ${psOf(s)}) anywhere in the lit zone, facing any way.`,{kind:'ship',id:s.id,b,zones},spots,none,p=>p?put(p):k(false))}
function msDisabled(k){const mine=alive().filter(s=>s.side===G.ms.D);const set=s=>{G.ms.dis=s.id;lg(s.side,`${sname(s)}'s drive is out: only speed 1 and 2 until round 5.`);k()};
  if(mine.length<2)return set(mine[0]);
  if(isHuman(G.ms.D))return askShip(G.ms.D,'disabled','Which ship is disabled?','It flies speed 1 or 2 only until round 5, then it must escape.',mine.map(s=>s.id),null,set);
  set(mine.slice().sort((a,b)=>remaining(b)-remaining(a))[0])}
// Broken Drive: the hunters place all six rocks, anywhere more than range 1 from the defender's ships and from other rocks
function msRockOK(o){const P=rockPoly(o);if(P.some(p=>p.x<0||p.y<0||p.x>MAT||p.y>MAT))return 'Off the mat';
  if(G.ships.some(s=>s.side===G.ms.D&&s.alive&&polyGap(P,corners(s,B(s)))<=RANGE))return 'Too close to a defending ship';
  if(G.ships.some(s=>s.side===G.ms.A&&s.alive&&polyOverlap(P,corners(s,B(s)))))return 'On top of a ship';
  return G.rocks.some(q=>polyGap(P,rockPoly(q))<=RANGE)?'Too close to another rock':''}
function msRocks(k){const A=G.ms.A;let i=0;const next=()=>{if(i>=6)return k();const o=rockShape();i++;const spots=[];
    for(let r=0;r<5;r++)for(let c=0;c<5;c++){const x=70+(MAT-140)*c/4,y=70+(MAT-140)*r/4;if(!msRockOK(Object.assign({},o,{x,y})))spots.push({k:'r'+c+r,l:'ABCDE'[c]+(r+1),p:{x,y,h:o.rot},b:o.r*2})}
    const put=p=>{o.x=p.x;o.y=p.y;o.rot=p.h;G.rocks.push(o);next()};
    if(isHuman(A)&&spots.length)return askPlace(A,'rock',`Place asteroid ${i} of 6`,'Anywhere more than range 1 from the defending ships and other asteroids.',{kind:'rock',rock:o,b:o.r*2,ms:1},spots,null,put);
    for(let t=0;t<400;t++){const p={x:40+rnd(MAT-80),y:40+rnd(MAT-80),h:o.rot};if(!msRockOK(Object.assign({},o,p))){return put(p)}}
    next()};next()}
// Silent Relay: one satellite within range 3 and one within range 2 of the defender's edge (100 points: two and two)
function msSatWhy(p,r){const D=G.ms.D,P=satPoly(p),z=edgeRect(D,r);if(!P.every(q=>q.y>=z[1]-1e-6&&q.y<=z[3]+1e-6))return `Must be within range ${r} of your edge`;
  if(P.some(q=>q.x<=RANGE||q.x>=MAT-RANGE))return 'Too close to a side edge';
  if(G.sats.some(t=>polyGap(P,satPoly(t))<1))return 'On top of another satellite';
  if(G.sats.length&&!G.sats.some(t=>{const g=rangeOf(polyGap(P,satPoly(t)));return g===2||g===3}))return 'Must be at range 2-3 of another satellite';return ''}
function msSats(k){const D=G.ms.D,rs=G.ms.big?[3,3,2,2]:[3,2];
  seqEach(rs,(r,nx)=>{const spots=[];for(const yy of [r*RANGE-SAT_R-2,r*RANGE-SAT_R-60,SAT_R+30])for(let i=0;i<9;i++){const p={x:125+(MAT-250)*i/8,y:D===0?yy:MAT-yy,h:0};if(!msSatWhy(p,r))spots.push({k:'t'+spots.length,l:'Spot '+(spots.length+1),p,b:SAT_R*2})}
    const put=p=>{G.sats.push({id:'t'+(G.sats.length+1),x:p.x,y:p.y,by:null,gone:false});lg(D,`${sideName(D)} places a satellite.`);nx()};
    if(isHuman(D))return askPlace(D,'sat',`Place satellite ${G.sats.length+1} of ${rs.length}`,`Within range ${r} of your edge, at range 2-3 of another satellite.`,{kind:'sat',r,b:SAT_R*2},spots,null,put);
    put(spots[rnd(Math.min(9,spots.length))].p)},k)}

// ---- during the game ----
function msRound(){if(MX())return;if(msIs('drive')){const s=ship(G.ms.dis);if(G.round===5&&s.alive)lg(s.side,`${sname(s)}'s drive is repaired: every maneuver is allowed. It must leave over either player's edge.`)}if(G.ms)G.ms.lost=0}
// start of the activation phase: the envoy shuttle may move straight 2 or bank 1
function msActivation(k){if(MX())return msStep('act','activate',k);const s=msIs('escort')&&envoy();if(!s||!s.alive)return k();
  const go=m=>{G.phase='activate';if(!m){lg(s.side,`${sname(s)} holds its place.`);return k()}s.rev=m;executeMove(s,m,()=>{if(G.winner){refresh();return}if(ANIM){refresh();setTimeout(k,900)}else k()})};
  if(isHuman(s.side))return ask(s.side,'envoy','Move the envoy shuttle','It flies before every other ship.',dialOf(s).map((m,i)=>({k:''+i,l:mText(m),p:finalPose(s,B(s),m),b:B(s)})).concat([{k:'-',l:'Stay'}]),a=>go(a==='-'?null:dialOf(s)[+a]));
  go(msEnvoyMove(s))}
function msEnvoyMove(s){let best=null,bv=-1e9;const up=s.side===0?1:-1;for(const m of dialOf(s)){const p=finalPose(s,B(s),m);let v=(p.y-s.y)*up/10;
    if(offBoard(p,B(s)))v=msFleeOK(s,p)?1e3:-1e3;else{v+=Math.sin(p.h)*up*4;if(Math.min(p.x,MAT-p.x)<90)v-=8;if(alive().some(o=>o!==s&&polyOverlap(corners(p,B(s)),corners(o,B(o)))))v-=9}
    if(v>bv){bv=v;best=m}}return best}
const canProtect=s=>{const e=msIs('escort')&&!s.token&&envoy();return !!e&&e.alive&&e.side===s.side&&baseDist(s,B(s),e,B(e))<=RANGE};
// satellites this ship may scan instead of attacking: it overlaps the token, or it touches a defender that does
function scanTargets(s){if(MX())return !G.bonus&&s.alive&&MX().instead?MX().instead(s):[];if(!msIs('relay')||s.side!==G.ms.A||!s.alive||G.bonus)return [];const on=o=>t=>polyOverlap(corners(o,B(o)),satPoly(t));
  const near=G.touch.filter(p=>p.includes(s.id)).map(p=>ship(p[0]===s.id?p[1]:p[0])).filter(o=>o.side!==s.side&&o.alive);
  return satsLeft().filter(t=>on(s)(t)||near.some(o=>on(o)(t))).map(t=>t.id)}
function doScan(s,id){if(MX()){mark('instead');return MX().doInstead(s,id,()=>afterAttackDone(s))}const t=G.sats.find(t=>t.id===id);t.by=s.id;mark('scan');lg(s.side,`${sname(s)} scans a satellite. ${satsLeft().length?`${satsLeft().length} left.`:'All data is aboard: fly it home!'}`);fx('token',{id:s.id,k2:'focus'});afterAttackDone(s)}

// ---- leaving the mat ----
function edgeOut(p,b){const c=corners(p,b),o={L:-Math.min(...c.map(q=>q.x)),R:Math.max(...c.map(q=>q.x))-MATX,0:-Math.min(...c.map(q=>q.y)),1:Math.max(...c.map(q=>q.y))-MAT};return Object.keys(o).sort((a,b)=>o[b]-o[a])[0]}
function msFleeOK(s,p){if(!G.ms||!offBoard(p,B(s)))return false;if(MX())return !!MX().fleeOK&&!!MX().fleeOK(s,edgeName(p,B(s)));const e=edgeOut(p,B(s)),{k,A}=G.ms;
  if(k==='escort')return !!s.token&&e===''+A;
  if(k==='drive')return s.id===G.ms.dis&&G.round>=5&&(e==='0'||e==='1');
  return s.side===A&&!satsLeft().length&&carried(s)>0&&e===''+A}
function msWin(w,text){G.winner='P'+(w+1);G.winText=`${sideName(w)} wins: ${text}`;G.phase='over';G.step=5;lg(-1,G.winText);return true}
function msFlee(s){if(!msFleeOK(s,s))return false;if(MX()){const e=edgeName(s,B(s));mLeave(s);MX().flee(s,e);return true}s.deadHull=hullDmg(s);s.alive=false;s.fled=true;for(const o of G.ships){if(o.tl===s.id){o.tl=o.tl2;o.tl2=null}else if(o.tl2===s.id)o.tl2=null}
  return msWin(s.side,{escort:'the envoy shuttle got through.',drive:`${sname(s)} escaped.`,relay:`${sname(s)} brought the data home.`}[G.ms.k])}
function msLost(s){if(!G.ms)return;if(MX()){(G.ms.dead=G.ms.dead||[]).push({id:s.id,side:s.side,r:G.round,off:offBoard(s,B(s))});if(MX().lost)MX().lost(s,G.ms.by);G.ms.by=null;return}if(s.side===(G.ms.k==='relay'?G.ms.D:G.ms.A)&&!s.token)G.ms.lost++;
  const c=(G.sats||[]).filter(t=>t.by===s.id);if(c.length){c.forEach(t=>{t.by=null;t.gone=true});lg(s.side,`The satellite data aboard ${sname(s)} is lost.`)}}
function msCheck(){if(MX())return G.round>0&&!!MX().check()||missionCheck();const {k,D,A}=G.ms,up=s=>s.alive||s.fled||s.flags.dyingPS!=null;
  if(k==='escort'&&!up(envoy()))return msWin(A,'the envoy shuttle is destroyed.');
  if(k==='drive'&&G.ms.dis&&!up(ship(G.ms.dis)))return msWin(A,'the disabled ship is destroyed.');
  if(k==='relay'){if(!G.ships.some(s=>s.side===A&&up(s)))return msWin(D,'every raider is destroyed.');if(G.sats.length&&G.sats.every(t=>t.gone))return msWin(D,'no satellite data is left to steal.')}
  return missionCheck()}
// end phase: one new ship for each ship of the reinforced side destroyed this round
function msReinforce(k){if(MX())return msStep('endEnd','end',k);if(!G.ms||!G.ms.lost||G.winner)return k();const {k:m,D,A}=G.ms,side=m==='relay'?D:A,n=G.ms.lost;G.ms.lost=0;
  const zones=m==='drive'?[edgeRect(0,1),edgeRect(1,1)]:[edgeRect(side,1)];
  seqEach([...Array(n).keys()],(i,nx)=>{addShip(side,{p:m==='relay'?'cadet':'drill',u:[]});const s=G.ships[G.ships.length-1];s.flags.unplaced=true;
    msPlaceOne(s,zones,i,'No reinforcement',ok=>{if(ok){mark('reinforce');lg(side,`${sname(s)} joins the fight.`)}else G.ships.splice(G.ships.indexOf(s),1);G.phase='end';nx()})},k)}

// ---- computer play ----
// where a computer ship starts: near what it hunts or guards
function msAiSpot(s,spots,n){if(MX())return spots[0].p;const {k,D}=G.ms;let v;
  if(k==='escort'){const e=envoy(),off=(n%2?1:-1)*(s.side===D?90:120)*(1+(n>>1));v=o=>-Math.abs(o.p.x-(e.x+off))}
  else if(k==='drive'){const t=G.ms.dis&&ship(G.ms.dis);v=o=>s.side===D?-Math.abs(o.p.x-MAT/2):t?-Math.hypot(o.p.x-t.x,o.p.y-t.y):-Math.abs(o.p.x-MAT/2)-((o.p.y<MAT/2)===(n%2===0)?0:500)}
  else{const L=satsLeft();v=o=>s.side===D&&L.length?-Math.abs(o.p.x-L[n%L.length].x):-Math.abs(o.p.x-(MAT/2+(n%2?1:-1)*120))}
  return spots.slice().sort((a,b)=>v(b)-v(a))[0].p}
// how good a pose is for the mission itself; looks one more maneuver ahead for runs to a place
function msGoal(s,p,m){if(!G.ms||s.token)return 0;if(MX())return (MX().goal?MX().goal(s,p,m)||0:0)-(MX().huge?mCrush(s,p):0);const {k,D,A}=G.ms,b=B(s);
  const best=f=>{let v=f(p);let nx=-1e9;for(const m2 of dialOf(s)){if(!msDialOK(s,m2)&&G.round<4)continue;if(exColor(s,m2).c==='r'&&(s.stress||m&&m.c==='r'))continue;const q=finalPose(p,b,m2);if(offBoard(q,b)&&!msFleeOK(s,q))continue;nx=Math.max(nx,f(q))}return v*.5+(nx>-1e8?nx*.5:-20)};
  if(k==='escort'){const e=envoy();if(!e.alive)return 0;const ep=finalPose(e,B(e),dialOf(e)[0]),d=len(sub(ep,p));
    return s.side===A?threatTo(s,p,e,ep)*5-Math.max(0,d-160)/45:-Math.max(0,d-130)/50}
  if(k==='drive'&&s.id===G.ms.dis){const run=q=>msFleeOK(s,q)?14:-Math.min(q.y,MAT-q.y)/28;return G.round>=4?best(run):-Math.max(0,Math.abs(p.y-MAT/2)-190)/20}
  if(k==='drive'&&s.side===A){const t=ship(G.ms.dis),q=finalPose(t,B(t),{s:2,t:'S',d:0});return threatTo(s,p,t,offBoard(q,B(t))?t:q)*2.5-Math.max(0,len(sub(t,p))-220)/50}
  if(k==='relay'&&s.side===A){const L=satsLeft();if(L.length){const mates=alive().filter(o=>o.side===A).sort((x,y)=>x.id<y.id?-1:1),t=L.slice().sort((x,y)=>len(sub(x,s))-len(sub(y,s)))[mates.length>1&&L.length>1&&mates.indexOf(s)%2&&!carried(s)?1:0];
      return best(q=>polyOverlap(corners(q,b),satPoly(t))?16:-len(sub(t,q))/22)}
    if(carried(s))return best(q=>msFleeOK(s,q)?18:-(A===0?q.y:MAT-q.y)/16)}
  if(k==='relay'&&s.side===D){const c=alive().filter(o=>o.side===A&&carried(o));return c.reduce((t,o)=>t+threatTo(s,p,o,finalPose(o,B(o),{s:2,t:'S',d:0}))*3-Math.max(0,len(sub(o,p))-250)/80,0)}
  return 0}
// how much more a target is worth to the computer in a mission
const msTargetWorth=(s,d)=>!G.ms?1:MX()?MX().worth?MX().worth(s,d):1:d.token||G.ms.dis===d.id?2.5:carried(d)?2.2:1;
