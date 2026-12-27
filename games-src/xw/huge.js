// ---------- huge ships and the epic battle (boxes x5, x6, x11, x15, x20) ----------
// A huge ship is two square sections, one entity each. One ship card: the rear section is only a target (body = the front one, which holds shields, hull and cards).
// Two ship cards (frigates): each section is a ship of its own (aft:1 on the rear one) with its cards, damage and action; energy lies on the rear card.
// Sources: epic regulations (300 points, 2 to 5 epic points, 6 x 3 ft, set-up, obstacles in pairs), the huge-ship rows of EXPANSION-RULES.md and a public list of the damage decks.
// OURS, because not public: base size, template lengths and angles, arcs of the guns, where a crippled section stops
// Decks and dial energy are the printed ones (content/*.json). The Trader cruiser deck: card list and copies from a shop list and a fan list (content/x20.json)
Object.assign(SLOTN,{Cg:'Cargo',Hp:'Hardpoint',Tm:'Team'});
const mateOf=s=>s.mate?ship(s.mate):null,bodyOf=s=>s.body?ship(s.body):s,foreOf=s=>s.aft||s.body?mateOf(s):s,sects=s=>[foreOf(s),mateOf(foreOf(s))].filter(x=>x&&!x.body);// the cards of a huge ship: one or two
const store=s=>sects(s).find(x=>SHIPS[x.type].energy)||foreOf(s);
// energy limit: the ship card plus the number on a title (ecap); tokens above the limit go back
const cap=s=>SHIPS[store(s).type].energy+sects(s).reduce((n,x)=>n+x.ups.reduce((a,u)=>a+(!u.gone&&!u.cov&&UPGRADES[u.id].ecap||0),0),0);
const tank=s=>{const t=store(s);if(t.en>cap(s))t.en=cap(s);return t};
const hup=(s,id)=>sects(s).find(x=>up(x,id)&&!x.crip),mid=s=>{const f=foreOf(s);return sub(f,mul(fwd(f.h),HGAP/2))};
function joinUp(f){const a=mateOf(f);if(!a)return;const p=sub(f,mul(fwd(f.h),HGAP));Object.assign(a,{x:p.x,y:p.y,h:f.h,moved:f.moved});showBody(f)}
function showBody(f){const a=mateOf(f);if(a&&a.body){a.hull=Math.max(1,f.hull-hullDmg(f));a.sh=f.sh;a.shMax=f.shMax}}// the rear target shows what is left of the whole ship
on('suffered',(d,i,src,k)=>{if(d.huge)showBody(foreOf(d));k()});on('acted',(s,a,was,k)=>{if(s.huge)showBody(foreOf(s));k()});
function hugePass(d,src,o,fn,k){const b=ship(d.body);o.hs=b.hs='a';return fn(b,()=>{showBody(b);if(k)k()})}
// ---- building the fleet ----
on('squads',()=>{for(const s of G.ships.slice()){const T=SHIPS[s.type];if(!T.huge||T.aft)continue;s.huge=1;let a=T.two&&G.ships.find(x=>x.side===s.side&&x.type===T.two&&!x.mate);if(!a){addShip(s.side,{p:T.two||s.type+'_a',u:[]});a=G.ships[G.ships.length-1];a.own=s.own}
  a.huge=1;a.mate=s.id;s.mate=a.id;if(T.two)a.aft=1;else{a.body=s.id;a.token=true;a.ups=[]}showBody(s)}
  for(const s of G.ships)if(s.huge&&!s.body){if(SHIPS[s.type].energy)s.en=cap(s);for(const u of s.ups)if(UPGRADES[u.id].en)u.en=UPGRADES[u.id].en}});// epic set-up: every card starts full
function epicSpots(){const F=G.ships.filter(s=>s.huge&&!s.aft&&!s.body);for(const side of [0,1]){const up1=side===0,h=up1?Math.PI/2:-Math.PI/2,hs=F.filter(s=>s.side===side),used=[];
    hs.forEach((s,i)=>{const x=MATX*(i+1)/(hs.length+1);Object.assign(s,{x,y:up1?HGAP+41:MAT-HGAP-41,h});joinUp(s);used.push([x-46,x+46])});
    const rest=G.ships.filter(s=>s.side===side&&!s.huge&&!s.docked),need=rest.reduce((t,s)=>t+B(s)+16,0),w=Math.min(MATX-60,Math.max(need+used.length*100,900));let x=(MATX-w)/2;const gap=Math.max(6,(w-need-used.length*92)/Math.max(1,rest.length));
    for(const s of rest){const b=B(s);let c=x+b/2;for(const [l,r] of used)if(c+b/2+4>l&&c-b/2-4<r)c=r+b/2+6;Object.assign(s,{x:Math.min(MATX-b/2-6,c),y:DEPLOY_Y(s),h});x=c+b/2+gap+10}}}
const epicOrder=l=>{const r=l.filter(s=>s.huge&&!s.aft&&!s.body).concat(l.filter(s=>!s.huge));l.length=0;l.push(...r)};
// twelve obstacles in pairs: the first beyond range 2 of every edge, the second within range 1 of it, no pair within range 1 of another. The table sets them out
function epicRocks(k){if(G.ex.noRocks)return k();const far=(o,p)=>{const P=rockPoly(o),Q=rockPoly(p);let d=1e9;for(const a of P)d=Math.min(d,polyPointDist(a,Q));return d};
  for(let n=0;n<6;n++){const a=rockShape(),b=rockShape();if(G.ex.x13&&n%2)a.deb=b.deb=1;let ok=false;for(let t=0;t<3000&&!ok;t++){a.x=2*RANGE+a.r+rnd(MATX-4*RANGE-2*a.r);a.y=2*RANGE+a.r+rnd(MAT-4*RANGE-2*a.r);const w=rnd(628)/100,r=a.r+b.r+10+rnd(70);b.x=a.x+Math.cos(w)*r;b.y=a.y+Math.sin(w)*r;
      ok=b.x>60&&b.x<MATX-60&&b.y>150&&b.y<MAT-150&&!polyOverlap(rockPoly(a),rockPoly(b))&&G.rocks.every(o=>far(o,a)>RANGE*(t<2000?1:.5)&&far(o,b)>RANGE*(t<2000?1:.5))}if(ok)G.rocks.push(a,b)}k()}
function placeHuge(s,placed,k){const free=x=>{const p={x,y:s.y,h:s.h},q=Object.assign(sub(p,mul(fwd(s.h),HGAP)),{h:s.h});return !placed.some(o=>[p,q].some(z=>polyOverlap(corners(z,80),corners(o,B(o)))))};
  const put=x=>{s.x=x;joinUp(s);s.flags.unplaced=mateOf(s).flags.unplaced=false;placed.push(s,mateOf(s));for(const o of G.ships)if(o.side===s.side&&!o.huge&&!o.docked){let n=0;while(n++<60&&sects(s).concat(mateOf(s)).some(z=>polyOverlap(corners(o,B(o)+6),corners(z,80))))o.x+=o.x<s.x?-6:6}k()};
  if(!isHuman(s.side))return put(s.x);const l=[];for(let i=0;i<9;i++){const x=60+(MATX-120)*i/8;if(free(x))l.push({k:'x'+i,l:`Spot ${s.side===0?i+1:9-i}`,p:{x,y:s.y,h:s.h},b:80})}ask(s.side,'hugedeploy',`Deploy ${s.name}`,'Where does it start? Its stern touches your edge.',l,a=>put(l.find(o=>o.k===a).p.x))}
// ---- a huge ship's turn: move, gain energy, spread it, use it, act ----
function hugeTurn(s){hkSeq('hugeBefore',()=>{if(!s.alive)return endActivation(s);dialPick(s,m=>{s.rev=m;hugeMove(s,m,()=>{if(!s.alive)return endActivation(s);hugeGain(s,m,()=>hugeCharge(s,()=>MX()&&MX().noUse&&MX().noUse(s)?endHuge(s):hugeUse(s,()=>hkSeq('hugeMoved',()=>hugeAct(s),s,m))))})})},s)}
// a rival's mission rule may pick the maneuver
const dialPick=(s,go)=>MX()&&MX().pickDial?MX().pickDial(s,go):go(dialOf(s)[s.dial]);
// a pose over the edge where this ship leaves the battle alive (missions)
const hugeExit=(s,p)=>!!(MX()&&MX().exit&&MX().exit(foreOf(s),p,sternOf(p)))
// a mission may move it backward (m.bk): the ship is turned round, flies, and is turned back
const hugeTurnRound=s=>{const a=mateOf(s);Object.assign(s,{x:a.x,y:a.y,h:normA(s.h+Math.PI)});joinUp(s)},sternOf=p=>Object.assign(sub(p,mul(fwd(p.h),HGAP)),{h:p.h});
function hugeBack(s,n,k){hugeTurnRound(s);hugeMove(s,{s:n,t:'S',d:0,c:'w',hg:1,bk:1},()=>{if(s.alive)hugeTurnRound(s);k()})}
function hugeMove(s,m,k){const p0={x:s.x,y:s.y,h:s.h},L=m.stay?0:hugeLen(m),a=mateOf(s),both=p=>[p,Object.assign(sub(p,mul(fwd(p.h),HGAP)),{h:p.h})],hits=(p,o)=>both(p).some(q=>polyOverlap(corners(q,80),corners(o,B(o))));
  const big=alive().filter(o=>o.huge&&o!==s&&o!==a);let u=L,ram=null,p=hugeAt(p0,m,u);while(u>0&&big.some(o=>hits(p,o))){ram=big.find(o=>hits(p,o));u=Math.max(0,u-3);p=hugeAt(p0,m,u)}
  if(ram&&MX()&&MX().ram)MX().ram(s,foreOf(ram));const path=[];for(let i=0;i<=12;i++)path.push(hugeAt(p0,m,u*i/12));Object.assign(s,{x:p.x,y:p.y,h:normA(p.h),moved:true});joinUp(s);G.moves.push({id:s.id,m,bump:!!ram});{const rear=path.map(sternOf),back=l=>l.map(q=>({x:q.x,y:q.y,h:q.h+Math.PI}));fx('move',{id:s.id,path:m.bk?back(rear):path,m,dur:ANIM&&!m.stay?1100:0});fx('move',{id:a.id,path:m.bk?back(path):rear,m,dur:ANIM&&!m.stay?1100:0})}mark('hugemove');lg(s.side,m.stay?`${sname(s)} holds its place.`:`${sname(s)} flies ${mText(m)}${m.bk?' backward':''}.`);
  if((offBoard(s,80)||offBoard(a,80))&&hugeExit(s,s)){const e=edgeName(offBoard(s,80)?s:a,80);for(const x of [s,a])mLeave(x);MX().flee(s,e);return k()}
  if(offBoard(s,80)||offBoard(a,80)){hugeLost(s,`${sname(s)} leaves the battlefield and is lost.`);return k()}
  const crush=alive().filter(o=>!o.huge&&hits(p,o)),dice=crush.reduce((n,o)=>n+(o.base==='L'?2:1),0);for(const o of crush){mark('crush');if(G.ms)o.crushed=1;destroy(o,`${sname(o)} is crushed by ${sname(s)}!`)}
  const rocks=G.rocks.filter(o=>both(p).some(q=>polyOverlap(corners(q,80),rockPoly(o))));G.rocks=G.rocks.filter(o=>!rocks.includes(o)||MX()&&MX().keepRock&&MX().keepRock(o));
  if(G.ms&&rocks.length)s.rockR=G.round;const third=()=>ram?(mark('hugeram'),lg(s.side,`${sname(s)} and ${sname(foreOf(ram))} grind together: a faceup damage card each.`),dealCardDirect(s,null,()=>dealCardDirect(ram,null,k))):k();
  const second=()=>seqEach(rocks,(o,nx)=>{if(!s.alive)return nx();mark('hugerock');const at=polyOverlap(corners(s,80),rockPoly(o))?s:a;const hurt=()=>{lg(s.side,`${sname(s)} ploughs through ${o.deb?'a debris cloud':'an asteroid'}: a faceup damage card.`);dealCardDirect(at,null,nx)};if(!hkAny('hugeRock',s))return hurt();const f=ATK_FACES[rnd(8)];lg(s.side,`${sname(s)} steers between the rocks: rolls ${f}.`);f==='hit'||f==='crit'?dealDamage(at,f==='hit'?1:0,f==='crit'?1:0,null,nx):nx()},third);
  if(!dice)return second();const d=rollN(ATK_FACES,dice);lg(s.side,`The collision rolls ${diceText(d)} against ${sname(s)}.`);dealDamage(s,cnt(d,'hit'),cnt(d,'crit'),null,second)}
const hx=(s,k)=>s.dmg.filter(x=>x.up&&DAMAGE[x.c].k===k).length,hxAny=(s,k)=>sects(s).reduce((n,x)=>n+hx(x,k),0);
const gainOf=(s,m)=>Math.max(0,(m.e||0)+hkSum('energy',s,m)-hxAny(s,'hleak')-(s.ion||0)-(mateOf(s).ion||0));
function addEnergy(s,n){const t=tank(s),c=cap(s),d=Math.min(n,c-t.en);t.en+=Math.max(0,d);return d}
function hugeGain(s,m,k){const n=gainOf(s,m);s.ion=mateOf(s).ion=0;addEnergy(s,n);if(n)mark('energy');lg(s.side,`${sname(s)} gains ${n} energy: ${tank(s).en} of ${cap(s)}.`);
  const st=m.d?sects(s).filter(x=>hx(x,'hstab')):[];hkSeq('hugeGained',()=>seqEach(st,(x,nx)=>{lg(s.side,`${sname(x)} strains in the turn: 1 damage.`);dealDamage(foreOf(s),1,0,null,nx)},k),s,m)}
const thirsty=s=>sects(s).filter(x=>!x.crip).flatMap(x=>x.ups.filter(u=>!u.gone&&!u.cov&&UPGRADES[u.id].en&&u.en<UPGRADES[u.id].en).map(u=>({x,u})));
function hugeCharge(s,k){if(!s.alive)return k();const t=tank(s),l=thirsty(s);if(!t.en||!l.length)return k();const put=o=>{const n=Math.min(t.en,UPGRADES[o.u.id].en-o.u.en);t.en-=n;o.u.en+=n;mark('charge');lg(s.side,`${UPGRADES[o.u.id].n} is charged: ${o.u.en} energy.`);hugeCharge(s,k)};
  if(isHuman(s.side))return ask(s.side,'charge',s.name,`${t.en} energy on the ship. Charge a card?`,l.map((o,i)=>({k:''+i,l:`${UPGRADES[o.u.id].n} (${o.u.en} of ${UPGRADES[o.u.id].en})`})).concat([{k:'-',l:'Keep the energy'}]),a=>a==='-'?k():put(l[+a]));
  const f=foreOf(s),low=sects(s).some(x=>x.sh<x.shMax-1),w=l.filter(o=>UPGRADES[o.u.id].wpn).sort((a,b)=>UPGRADES[b.u.id].wpn.atk-UPGRADES[a.u.id].wpn.atk)[0];w&&!(low&&rnd(2))?put(w):k()}
// "Energy:" effects of cards and repairs, one after the other
const USES=[];function hugeUse(s,k){if(!s.alive||G.winner)return k();const t=tank(s),o=[];for(const f of USES)f(s,o,t);for(const x of sects(s))x.dmg.forEach(c=>{const D=DAMAGE[c.c];if(c.up&&D.en&&t.en>=D.en)o.push({l:`Repair ${D.n} (${D.en} energy)`,ai:t.en>D.en,go:n=>{t.en-=D.en;c.up=false;x.ups.forEach(u=>{if(u.cov===c.c)u.cov=null});mark('hugefix');lg(s.side,`${sname(x)} repairs ${D.n}.`);n()}})});
  if(!o.length)return k();const again=()=>hugeUse(s,k);if(isHuman(s.side))return ask(s.side,'use',s.name,`Use a card? ${t.en} energy left.`,o.map((x,i)=>({k:''+i,l:x.l})).concat([{k:'-',l:'Go on'}]),a=>a==='-'?k():o[+a].go(again));const b=o.find(x=>x.ai);b?b.go(again):k()}
// one action from each ship card, the front one first
function hugeAct(s){let l=sects(s);l.forEach(x=>{x.acted=false});if(MX()&&MX().hugeActs)l=MX().hugeActs(s,l);G.hq=l.map(x=>x.id);hugeNext(s)||endHuge(s)}
function hugeNext(s){if(!G.hq)return false;const f=foreOf(s);while(G.hq.length&&f.alive){const x=ship(G.hq.shift());if(x.crip||!x.alive||hx(x,'hengine')+(f.rev?f.rev.s:0)>=5&&hx(x,'hengine')||hx(x,'hdrive')&&tank(x).en<1)continue;if(!actionsFor(x).length)continue;G.cur=x.id;actionStep(x);return true}
  G.hq=null;if(s!==f){endHuge(f);return true}return false}
function endHuge(f){G.hq=null;f.acted=true;endActivation(f)}
on('acted',(s,a,was,k)=>{if(s.huge&&hx(s,'hdrive')&&tank(s).en>0)tank(s).en--;k()});
// ---- actions: recover, reinforce, jam ----
const jamHuge=(s,t,k)=>{const n=Math.max(0,2-t.stress);mark('hugejam');lg(s.side,`${sname(s)} jams ${sname(t)}: ${n} stress.`);if(n)addStress(t,n);flushStress(k)};
on('acts',(s,o)=>{if(!s.huge||s.crip)return;const me=!isHuman(s.side),done=a=>(s.doneR||[]).includes(a),t=tank(s);
  if(onBar(s,'RV')&&!done('RV')&&!hx(s,'hplant')&&t.en&&sects(s).some(x=>!x.crip&&x.sh<x.shMax))o.push({a:'RV',l:'Recover',d:`Spend all ${t.en} energy of the ship: as many shields come back.`,ai:me&&sects(s).reduce((n,x)=>n+x.shMax-x.sh,0)>=Math.min(2,t.en)});
  if(onBar(s,'RI')&&!done('RI')&&!(hx(s,'hproj')&&t.en<3))o.push({a:'RI',l:'Reinforce',d:'One section gets 1 more evade against every attack this round.',opts:[0,1].map(i=>{const x=i?mateOf(foreOf(s)):foreOf(s);return {l:i?'Reinforce the stern':'Reinforce the bow',q:x.id,p:{x:x.x,y:x.y,h:x.h}}}),ai:me?(th=>th[0]+th[1]?+(th[1]>th[0]):null)([foreOf(s),mateOf(foreOf(s))].map(x=>enemiesOf(s).filter(e=>threatTo(e,e,x,x)>0).length)):null});
  if(onBar(s,'JS')&&!done('JS')&&!hx(s,'hnojam')){const r=hup(s,'t_longjam')?3:2,l=enemiesOf(s).filter(e=>!e.huge&&e.stress<2&&within(e,s,r));if(l.length)o.push({a:'JS',l:'Jam',d:`An enemy at range 1-${r} is filled up to 2 stress tokens.`,targets:l.map(e=>e.id),ai:me?l.sort((a,b)=>primary(b)-primary(a))[0].id:null})}});
ACTS.RV=(s,x,rec,k)=>{const t=tank(s);if(!t.en)return false;rec();hkEach('recover',s);const all=t.en;let n=Math.min(all,hx(s,'hcowl')?2:99);const part=hup(s,'u_chief6'),l=()=>sects(s).filter(x=>!x.crip&&x.sh<x.shMax);let used=0;while(used<n&&l().length){const x=l().sort((a,b)=>(b.shMax-b.sh)-(a.shMax-a.sh))[0];x.sh++;used++;fx('shield',{id:x.id,n:0})}t.en=part?all-used:0;if(hup(s,'t_eel')){addEnergy(s,3);mark('eel')}mark('recover');lg(s.side,`${sname(s)} turns energy into ${used} shield${used===1?'':'s'}.`);showBody(foreOf(s));hkSeq('recovered',k,s,all-used);return true};
ACTS.RI=(s,i,rec,k)=>{const x=i?mateOf(foreOf(s)):foreOf(s);if(i!==0&&i!==1)return false;rec();x.reinf=1;mark('reinforce');lg(s.side,`${sname(s)} reinforces its ${i?'stern':'bow'}.`);fx('token',{id:x.id,k2:'evade'});k();return true};
ACTS.JS=(s,id,rec,k)=>{const t=ship(id);if(!t)return false;rec();jamHuge(s,t,()=>hkSeq('hugeJammed',k,s,t));return true};
on('defRolled',(s,d,A,k)=>{if(d.reinf){const n=hkFold('reinforce',1,d);for(let i=0;i<n;i++)A.def.push('evade');mark('reinforced');lg(d.side,`${sname(d)} is reinforced: ${n} evade.`)}k()});on('cleanup',s=>{s.reinf=0;if(s.huge)s.evade=0});
// ---- guns: the primary weapon once and every secondary weapon once, each from its own section; energy lies on the card ----
function hugeGuns(s,list){const T=SHIPS[s.type];for(let i=list.length;i--;){const w=list[i],u=w.ui!=null&&s.ups[w.ui],W=u&&UPGRADES[u.id].wpn;if(w.k==='P'){if(T.prim){w.rmin=T.prim[0];w.rmax=T.prim[1]}if(T.gun)w.arc=T.gun}else if(W&&!W.arc)w.arc=s.aft?'W':'H';if(W&&W.r)[w.rmin,w.rmax]=W.r;
  if(s.crip||hx(s,'hoffline')||w.k==='P'&&!w.atk||u&&(u.cov||(W.cost||0)>(u.en||0))||(G.bonus&&G.bonus.again?G.bonus.again!==w.k:(s.shotW||[]).includes(w.k)))list.splice(i,1)}}
on('cleanup',s=>{s.shotW=null});on('preRoll',(s,d,w,t,P,k)=>{if(s.huge){(s.shotW=s.shotW||[]).push(w.k);const u=w.ui!=null&&s.ups[w.ui],c=u&&UPGRADES[u.id].wpn.cost;if(c)u.en-=c}k()});
const nextGun=(s,k)=>{if(!s.huge||!s.alive||s.crip||G.winner)return k();G.bonus={id:s.id,any:1};const n=weaponsFor(s).length;G.bonus=null;n?bonusAttack(s,{any:1},()=>k()):k()};
on('pri',s=>s.huge&&hx(s,'htrack')?-2:0);on('defDice',(s,d,bonus,rg)=>bonus&&rg===4?2:bonus&&rg===5?3:0);
// the attacker aims at one section, never across the middle of the ship, and a huge ship in the way obstructs a shot
on('noTarget',(s,o)=>{if(!o.huge)return false;if(o.crip)return true;const f=foreOf(o),c=mid(f),w=mul(leftOf(f.h),40);return segSeg(s,o,add(c,w),sub(c,w))&&!(mateOf(f).crip||f.crip)});
const hugeWall=(s,o,r)=>alive().some(q=>q.huge&&q!==o&&q!==s&&q.id!==s.mate&&q.id!==o.mate&&segHitsPoly(r.q,r.p,corners(q,80)));
// ---- damage decks: one for the bow, one for the stern ----
const HD=(k,n,t,o)=>Object.assign({n,tr:'Ship',k,t,x:0,x2:0,hugeC:1},o||{});
Object.assign(DAMAGE,{
  h_direct:HD('direct','Direct Hit, hull','This card counts as 2 damage against the hull.'),h_drive:HD('hdrive','Drive Power Lost','You must spend 1 energy to take an action.'),h_leak:HD('hleak','Energy Leak','You gain 1 energy less after every maneuver.'),
  h_stab:HD('hstab','Worn Stabilizers','After a bank maneuver you suffer 1 damage. Action: roll 1 attack die; on a hit, flip this card facedown.',{fix:'hit'}),h_cowl:HD('hcowl','Cracked Cowling','Recover gives back at most 2 shields and still costs all energy.'),
  h_comms:HD('hcomms','Comms Down','You cannot take the command action. Action: roll 1 attack die; on a hit or focus, flip this card facedown.',{fix:'hitfocus'}),h_scope:HD('hscope','Blurred Scopes','You cannot lock ships. Action: roll 1 attack die; on a hit or crit, flip this card facedown.',{fix:'hitcrit'}),
  h_deck:HD('hcover','Open Deck','One of your upgrade cards cannot be used. 2 energy: flip this card facedown.',{en:2}),h_crewq:HD('hloseteam','Air Leak','Discard 1 team card of this section. Then flip this card facedown.'),h_crewqb:HD('hlosecrew','Air Leak','Discard 1 crew or team card. Then flip this card facedown.'),
  h_deckb:HD('hcover','Open Deck','One of your upgrade cards (not the docking clamp) cannot be used. 2 energy: flip this card facedown.',{en:2}),
  h_gun:HD('hcovergun','Jammed Mount','One of your hardpoint cards cannot be used. 3 energy: flip this card facedown.',{en:3}),h_track:HD('htrack','Bent Gun Rails','Your primary weapon rolls 2 dice less. 4 energy: flip this card facedown.',{en:4}),
  h_plant:HD('hplant','Dead Generator','You cannot recover. Action: roll 1 attack die; on a hit or focus, flip this card facedown.',{fix:'hitfocus'}),h_spine:HD('hspine','Broken Spine','The front section gets 2 facedown damage cards. Then flip this card facedown.'),
  h_off:HD('hoffline','Guns Offline','You cannot attack. Action: flip this card facedown.',{fix:'any'}),h_cargo:HD('hlosecargo','Lost Cargo','Discard 1 cargo card: a container drifts beside you. Without one, suffer 1 damage. Then flip this card facedown.'),
  h_clamp:HD('hclamp','Torn Clamp','A docked ship gets 1 facedown damage card and must launch without attacking this round. Without one, suffer 1 damage. Then flip this card facedown.'),
  h_dish:HD('hnojam','Broken Dish','You cannot jam. Action: flip this card facedown.',{fix:'any'}),h_cast:HD('hnojam','Dead Transmitter','You cannot jam. Action: roll 1 attack die; on a hit, flip this card facedown.',{fix:'hit'}),
  h_pod:HD('hpod','Bridge in Panic','A friendly small or large ship takes 1 stress token. Then the enemy may stress another one. Then flip this card facedown.'),h_eng:HD('hengine','Engine Damage','Speed plus your engine damage cards is 5 or more: no action.'),
  h_proj:HD('hproj','Weak Projector','You cannot reinforce unless you have 3 energy.'),h_grid:HD('hgrid','Grid Overload','All energy of the rear section is lost. Then flip this card facedown.'),
  h_bridge:HD('hbridge','Bridge Hit','One crew card and one team card cannot be used. 3 energy: flip this card facedown.',{en:3}),h_thrust:HD('hopen','Stuck Thrusters','Everybody sees your maneuver as soon as you choose it. 1 energy: roll 1 attack die; on a hit or crit, flip this card facedown.')});
// each deck: card and printed number of copies, 10 cards. crewq takes a team card only, crewqb (brood) crew or team.
const HDECK={};{const D={oxen:{f:'cast stab2 direct4 deck2 drive',a:'pod2 eng3 proj cowl leak3'},longf:{f:'comms deck crewq scope drive track gun2 direct2'},longa:{a:'deck grid2 crewq leak2 spine2 plant proj'},
  marf:{f:'deck direct2 plant proj leak2 drive track gun'},mara:{a:'bridge comms deck crewq thrust2 scope spine2 gun'},brood:{f:'crewqb comms scope2 drive deckb2 clamp3',a:'stab2 off leak2 proj cowl clamp3'},trader:{f:'deck2 scope2 drive2 cargo2 crewqb2',a:'dish stab2 proj cowl leak2 cargo2 off'}};
  for(const k in D){HDECK[k]={};for(const q in D[k])HDECK[k][q]=D[k][q].split(' ').flatMap(c=>{const [,n,x]=c.match(/^(\D+)(\d*)$/);return Array(+x||1).fill(n)}).join(' ')}}
function hugeCard(d){const q=d.aft?"a":d.hs||"f",id=d.id+q;G.hd=G.hd||{};if(!G.hd[id]||!G.hd[id].length)G.hd[id]=shuffle(HDECK[d.type][q].split(' ').map(c=>'h_'+c));return G.hd[id].pop()}
const COVER=x=>{x.up=false};
on('crit',(d,x,k)=>{if(!d.huge||hullDmg(d)>=d.hull)return k();const K=DAMAGE[x.c].k,down=()=>{COVER(x);k()},own=f=>d.ups.filter(u=>!u.gone&&!u.cov&&u.id!=='u_clamps'&&f(UPGRADES[u.id].slot)),pick=(l,t,go)=>{if(!l.length)return go(null);if(isHuman(d.side)&&l.length>1)return ask(d.side,'hugecrit',DAMAGE[x.c].n,t,l.map((u,i)=>({k:''+i,l:UPGRADES[u.id].n})),a=>go(l[+a]));go(l.slice().sort((a,b)=>UPGRADES[a.id].pts-UPGRADES[b.id].pts)[0])};
  if(K==='hcover'||K==='hcovergun')return pick(own(s=>K==='hcover'?s!=='Mo':s==='Hp'),'Which card cannot be used?',u=>{if(u)u.cov=x.c;k()});
  if(K==='hbridge')return pick(own(s=>s==='C'),'Which crew card cannot be used?',u=>{if(u)u.cov=x.c;pick(own(s=>s==='Tm'),'Which team card cannot be used?',v=>{if(v)v.cov=x.c;k()})});
  if(K==='hlosecrew'||K==='hloseteam'||K==='hlosecargo')return pick(own(s=>K==='hlosecargo'?s==='Cg':s==='Tm'||K==='hlosecrew'&&s==='C'),'Which card is lost?',u=>{if(u){u.gone=true;lg(d.side,`${sname(d)} loses ${UPGRADES[u.id].n}.`);if(K==='hlosecargo')dropBox(d)}else if(K==='hlosecargo'){COVER(x);return dealDamage(d,1,0,null,k)}down()});
  if(K==='hspine'){COVER(x);const f=foreOf(d);return dealOne(f,false,null,true,{},()=>dealOne(f,false,null,true,{},()=>{destroyCheck(f,null);k()}))}
  if(K==='hgrid'){tank(d).en=0;d.ups.forEach(u=>{if(u.en)u.en=0});return down()}
  if(K==='hclamp'){const c=G.ships.find(o=>o.docked===d.id);if(!c){COVER(x);return dealDamage(d,1,0,null,k)}COVER(x);return dealOne(c,false,null,true,{},()=>{c.clampR=G.round;hugeLaunch(d,c);k()})}
  if(K==='hpod'){const l=friendsOf(d).filter(o=>!o.huge),en=()=>{const m=friendsOf(d).filter(o=>!o.huge);if(!m.length)return down();const e=rivalOf(d.side),go=o=>{if(o)addStress(o);flushStress(down)};if(isHuman(e))return askShip(e,'hpod2','Bridge in Panic','Give 1 stress token to which enemy?',m.map(o=>o.id),'Nobody',go);go(m.sort((a,b)=>primary(b)-primary(a))[0])};if(!l.length)return down();const go=o=>{addStress(o);flushStress(en)};if(isHuman(d.side))return askShip(d.side,'hpod','Bridge in Panic','Which of your ships takes 1 stress token?',l.map(o=>o.id),null,go);return go(l.sort((a,b)=>a.stress-b.stress)[0])}
  k()});
on('actList',(l,s)=>s.huge?l.filter(a=>!(a.a==='CO'&&hx(s,'hcomms'))&&!(a.a==='TL'&&hx(s,'hscope'))&&(!s.crip)):l);on('locks',(l,s)=>s.huge&&hx(s,'hscope')?[]:l);
USES.push((s,o,t)=>{for(const x of sects(s))for(const c of x.dmg)if(c.up&&DAMAGE[c.c].k==='hopen'&&t.en)o.push({l:`Free the thrusters (1 energy, needs a hit or crit)`,ai:t.en>2,go:n=>{t.en--;const f=ATK_FACES[rnd(8)];if(f==='hit'||f==='crit')c.up=false;lg(s.side,`${sname(x)} works on the thrusters: ${f}.`);n()}})});
function dropBox(d){const o=Object.assign(rockShape(),{r:16,deb:1,box:1}),p=add(d,mul(leftOf(d.h),70));if(p.x>20&&p.y>20&&p.x<MATX-20&&p.y<MAT-20){Object.assign(o,{x:p.x,y:p.y});G.rocks.push(o);mark('container')}}
// ---- a section at 0 hull is crippled: it no longer fights and cannot be targeted. The ship is lost when both are ----
on('save',d=>{if(!d.huge||d.body)return false;const m=mateOf(d);if(m&&!m.body&&m.alive&&!m.crip&&!d.crip){d.crip=1;d.ruin=d.dmg.length;d.dmg=[];d.hull=1;d.sh=0;d.reinf=0;d.ups.forEach(u=>{u.gone=true});d.spared=true;/* what is left of the same damage is not carried over */mark('crippled');for(const o of G.ships){if(o.tl===d.id){o.tl=o.tl2||null;o.tl2=null}else if(o.tl2===d.id)o.tl2=null}lg(d.side,`${sname(d)} is crippled. The rest of the ship fights on.`);fx('blast',{x:d.x,y:d.y});return true}return false});
on('destroyed',d=>{if(!d.huge||d.body)return;const m=mateOf(d);if(m&&m.alive)hugeGone(m)});
function hugeGone(m){m.alive=false;for(const o of G.ships){if(o.tl===m.id)o.tl=null;if(o.tl2===m.id)o.tl2=null}fx('boom',{id:m.id})}
function hugeLost(s,t){for(const x of sects(s)){if(G.ms&&G.ms.cp)hkAny('save',x);x.crip=1}destroy(s,t)}
TOKW.push(s=>!s.huge?'':s.body?`stern of ${foreOf(s).name}`+(s.reinf?', reinforced: 1 more evade':''):[SHIPS[s.type].energy?`energy ${tank(s).en} of ${cap(s)}`:'',s.crip?'crippled: cannot fight or be targeted':'',s.reinf?'reinforced: 1 more evade':''].filter(Boolean).join(', '));
// a blast that reaches both sections of a huge ship hits one, the opponent's pick: always the section with less left
const oneSection=t=>alive().filter(o=>{const m=o.huge&&mateOf(o);if(!m||!m.alive||m.crip)return !o.crip;if(o.crip)return false;const near=x=>polyPointDist(t,corners(x,80))-BOMB_R<=RANGE;if(!near(o)||!near(m))return true;const a=remaining(o),b=remaining(m);return a<b||a===b&&!o.aft&&!o.body});
// ---- the computer's helm ----
// what the guns of a section would reach from a place, with the enemies where they are now
const gunsOf=x=>x.crip?[]:(primary(x)?[{atk:primary(x),r:SHIPS[x.type].prim||[1,3],arc:SHIPS[x.type].gun||'F'}]:[]).concat(x.ups.filter(u=>!u.gone&&!u.cov&&UPGRADES[u.id].wpn).map(u=>{const W=UPGRADES[u.id].wpn;return {atk:W.atk*.8,r:W.r,arc:W.arc||(x.aft?'W':'H')}}));
const bearing=(x,at,E)=>gunsOf(x).reduce((v,g)=>{let best=0;for(const e of E){const r=arcReach(at,80,e,B(e),g.arc);if(!r)continue;const n=rangeOf(r.d);if(n>=g.r[0]&&n<=g.r[1])best=Math.max(best,g.atk-agility(e)*.45);else if(n===g.r[1]+1)best=Math.max(best,g.atk*.3)}return v+best},0);
function hugePlan(s,calm){const D=dialOf(s),E=enemiesOf(s).filter(e=>!e.body),c=E.length?mul(E.reduce((a,e)=>add(a,e),V(0,0)),1/E.length):V(MATX/2,MAT/2),guns=sects(s).some(x=>primary(x)||x.ups.some(u=>UPGRADES[u.id].wpn));let best=0,bv=-1e9;
  D.forEach((m,i)=>{if(!dialOK(s,m))return;const p=hugeAt(s,m,hugeLen(m)),q=Object.assign(sub(p,mul(fwd(p.h),HGAP)),{h:p.h});let v=(m.e||0)*(tank(s).en<cap(s)-1||thirsty(s).length?1.6:.3);const M=MX();if(M&&M.hugeGoal)v+=M.hugeGoal(s,p,q,m)||0;const bye=(offBoard(p,80)||offBoard(q,80))&&hugeExit(s,p);if(bye)v+=5000;else if(offBoard(p,80)||offBoard(q,80))v-=1000;
    // look two slow moves ahead: a ship this long turns late
    let ok=0;for(const a of D)for(const b of D){const p1=hugeAt(p,a,hugeLen(a)),p2=hugeAt(p1,b,hugeLen(b));if(bye||M&&(offBoard(p1,80)||offBoard(sternOf(p1),80))&&hugeExit(s,p1)||M&&!offBoard(p1,80)&&(offBoard(p2,80)||offBoard(sternOf(p2),80))&&hugeExit(s,p2)||!offBoard(p1,80)&&!offBoard(p2,80))ok++}v+=ok?Math.min(6,ok/2):-300;
    for(const o of alive())if(!o.huge||o.side===s.side&&o!==s&&o.id!==s.mate)if([p,q].some(z=>polyOverlap(corners(z,80),corners(o,B(o)))))v+=o.side===s.side?-14:5;
    if(G.rocks.some(r=>[p,q].some(z=>polyOverlap(corners(z,80),rockPoly(r)))))v-=9;if(guns&&v>-500){v+=sects(s).reduce((t,x)=>t+bearing(x,x===s?p:q,E),0)*1.4;const n=E.length?Math.min(...E.map(e=>len(sub(e,p)))):300;v-=Math.max(0,n-380)/60}const d=len(sub(c,p));v-=guns?0:d<350?(350-d)/60:0;v+=calm?0:rnd(100)/200;if(v>bv){bv=v;best=i}});if(calm)return best;s.dial=best;const a=mateOf(s);if(a)a.dial=0}
// ---- 300 points: the huge ship first, then a wing of fighters. At most 8 small ships of a type, 4 large ones, 5 epic points ----
const hugeOf=(f,ex)=>Object.keys(PILOTS).filter(k=>{const T=SHIPS[PILOTS[k].ship];return T.huge&&!T.aft&&!PILOTS[k].hid&&T.fac===f&&ex&&ex[PILOTS[k].ex]});
const epicOn=()=>UI.fac.every(f=>hugeOf(f,UI.ex).length>0);// both sides need a huge ship
// may this card go into this slot of a huge ship?
function hugeFits(p,sl,k,ex){const U=UPGRADES[k],P=PILOTS[p],T=SHIPS[P.ship];return slotFits(sl,U)&&!U.back&&(!U.ex||ex[U.ex])&&(!U.ship||U.ship===P.ship)&&(!U.ships||U.ships.includes(P.ship))&&(U.fac==null||U.fac===T.fac)&&(U.huge||sl==='Hw'&&U.wpn||U.slot==='C'&&!U.small&&!U.large&&!U.maxHull&&!U.needSlots&&HUGECREW.has(k))}
// the cards for up to n points that still fit beside the ones it has
function hugeOpts(p,us,n,ex){const slots=PILOTS[p].u.slice(),cut=i=>{if(i>=0)slots.splice(i,1)};for(const u of us){const U=UPGRADES[u];cut(slots.findIndex(sl=>slotFits(sl,U)));if(U.rm1)cut(slots.lastIndexOf(U.rm1));if(U.turn)slots.forEach((x,j)=>{if(x===U.turn[0])slots[j]=U.turn[1]});slots.push(...addedSlots(U))}
  return Object.keys(UPGRADES).filter(k=>{const U=UPGRADES[k];return !us.includes(k)&&U.pts<=n&&(!U.minPs||PILOTS[p].ps>=U.minPs)&&(!U.rm1||slots.includes(U.rm1))&&slots.some(sl=>hugeFits(p,sl,k,ex))})}
function hugeCards(p,ex,left,r,used,fix){const e={p,u:[]},P=PILOTS[p],slots=P.u.filter(s=>s==='Ti'||s==='Mo').concat(P.u.filter(s=>s!=='Ti'&&s!=='Mo'));for(const u of fix||[]){e.u.push(u);slots.splice(slots.indexOf(UPGRADES[u].slot),1)}let cost=P.pts;for(let i=0;i<slots.length;i++){const sl=slots[i],l=Object.keys(UPGRADES).filter(k=>{const U=UPGRADES[k];return hugeFits(p,sl,k,ex)&&!e.u.includes(k)&&!(U.uniq&&used.has(uname(U)))&&cost+U.pts<=left&&(!U.minPs||P.ps>=U.minPs)&&(!U.rm1||slots.lastIndexOf(U.rm1)>i)});
    if(l.length&&(sl==='Hp'||sl==='Hw'||r(4))){const guns=l.filter(k=>UPGRADES[k].wpn),pool=sl[0]==='H'&&guns.length?guns:l,k=pool[r(pool.length)];e.u.push(k);cost+=UPGRADES[k].pts;if(UPGRADES[k].uniq)used.add(uname(UPGRADES[k]));if(UPGRADES[k].rm1)slots.splice(slots.lastIndexOf(UPGRADES[k].rm1),1);if(UPGRADES[k].turn)slots.forEach((x,j)=>{if(x===UPGRADES[k].turn[0])slots[j]=UPGRADES[k].turn[1]});slots.push(...addedSlots(UPGRADES[k]))}}return {e,cost}}
const HUGECREW=new Set();// ordinary crew cards that do something on a huge ship
function epicSquad(f,ex,r){const out=[],used=new Set(),l=hugeOf(f,ex);let left=300;if(l.length){const p=l[r(l.length)],T=SHIPS[PILOTS[p].ship],a=hugeCards(p,ex,left-(T.two?60:0),r,used);out.push(a.e);left-=a.cost;if(T.two){const q=Object.keys(PILOTS).find(k=>PILOTS[k].ship===T.two),b=hugeCards(q,ex,left,r,used);out.push(b.e);left-=b.cost}}
  const n={};for(let t=0;t<12&&left>=12;t++){for(const e of randomSquad(f,Math.min(left,100),ex,r)){const P=PILOTS[e.p],c=pilotCost(e),big=SHIPS[P.ship].base==='L';n[P.ship]=n[P.ship]||0;if(c>left||n[P.ship]>=(big?4:8)||P.uniq&&used.has(uname(P))||e.u.some(u=>UPGRADES[u].uniq&&used.has(uname(UPGRADES[u]))||['t_nest','t_pup','t_nest2','t_pup2'].includes(u)))continue;n[P.ship]++;left-=c;if(P.uniq)used.add(uname(P));e.u.forEach(u=>{if(UPGRADES[u].uniq)used.add(uname(UPGRADES[u]))});out.push(e)}}return out}
