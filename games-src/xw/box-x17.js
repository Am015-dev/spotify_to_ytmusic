// ---------- x17: Border patrol. Four new hulls, rear arcs on small ships and an arc that turns. Rules of the cards stand here; hooks.js says when they are asked ----------
EXPS.push({k:'x17',n:'Border patrol',d:'Steadfast, Talon Ops, Duelist and Prowler: guns to the rear, an arc that turns, borrowed locks and cargo to drop.'});
Object.assign(SHIPS,{
  steadfast:{n:'Steadfast recon fighter',model:'steadfast',ex:'x17',fac:0,arc:'A',atk:2,agi:1,hull:6,sh:3,acts:['F','TL'],title:1,dial:dialFrom([[0,0,0,0,0,0],[0,2,2,2,0,0],[1,2,2,2,1,0],[3,1,1,1,3,0],[0,0,3,0,0,3]])},
  talonops:{n:'Talon Ops fighter',model:'talonops',ex:'x17',fac:1,arc:'A',atk:2,agi:2,hull:3,sh:3,acts:['F','TL','BR'],title:1,dial:dialFrom([[0,0,0,0,0,0],[3,2,2,2,3,0],[1,1,2,1,1,0],[3,1,2,1,3,0,3,3],[0,0,1,0,0,0]])},
  duelist:{n:'Duelist fighter',model:'duelist',ex:'x17',fac:2,atk:3,agi:3,hull:4,sh:0,acts:['F','TL','BR','BO'],title:1,dial:dialFrom([[0,0,0,0,0,0],[1,0,0,0,1,0],[2,2,2,2,2,0,0,0,3,3],[1,1,2,1,1,0],[0,0,1,0,0,3],[0,0,1,0,0,0]])},
  prowler:{n:'Prowler pursuit craft',model:'prowler',ex:'x17',fac:2,base:'L',arc:'M2',atk:3,agi:2,hull:7,sh:3,acts:['F','E','TL','RA'],title:1,dial:dialFrom([[0,0,0,0,0,0],[0,1,1,1,0,0],[1,1,2,1,1,0],[2,2,2,2,2,0],[0,0,2,0,0,0],[0,0,1,0,0,3]])}});
addBox('x17',{
  lirae:{n:'Lirae Toss',ship:'steadfast',ps:6,pts:28,u:['T','Tp','C','M'],uniq:1,ab:'lirae',t:'When another friendly ship at range 1-2 attacks, it may use your target locks as its own.'},
  odessa:{n:'Odessa Rime',ship:'steadfast',ps:7,pts:29,u:['T','Tp','C','M'],uniq:1,ab:'odessa',t:'When attacking or defending, you may spend your lock on the enemy to add 1 focus result.'},
  jorrel:{n:'Jorrel Kast',ship:'steadfast',ps:4,pts:26,u:['Tp','C','M'],uniq:1,ab:'jorrel',t:'After an enemy in your firing arc at range 1-3 attacks another friendly ship, you may take 1 free action.'},
  hobb:{n:'Hobb Ostrand',ship:'steadfast',ps:3,pts:25,u:['Tp','C','M'],uniq:1,ab:'hobb',t:'After you fly a maneuver, you may roll 1 attack die: on a hit or crit, remove 1 stress token.'},
  snapd:{n:'"Snapdraw"',ship:'talonops',ps:9,pts:29,u:['T','Sy','Ms','Te'],uniq:1,ab:'snapd',t:'Once per round, when you lose a shield, you may attack with your primary weapon.'},
  backb:{n:'"Backblast"',ship:'talonops',ps:7,pts:27,u:['T','Sy','Ms','Te'],uniq:1,ab:'backb',t:'When attacking a ship in your rear arc, you may add 1 crit.'},
  omegasp:{n:'Omen Special Ops Ace',ship:'talonops',ps:5,pts:25,u:['T','Sy','Ms','Te']},
  zetasp:{n:'Zed Special Ops Pilot',ship:'talonops',ps:3,pts:23,u:['Sy','Ms','Te']},
  garro:{n:'Garro Stane',ship:'duelist',ps:9,pts:28,u:['T','Tp'],uniq:1,ab:'garro',t:'When attacking or defending against a ship at range 1, roll 1 more die.'},
  wenlock:{n:'Old Wenlock',ship:'duelist',ps:7,pts:26,u:['T','Tp'],uniq:1,ab:'wenlock',t:'At the start of combat, choose an enemy at range 1. If you are in its firing arc, it loses all focus and evade tokens.'},
  ryke:{n:'Ryke Aldan',ship:'duelist',ps:6,pts:25,u:['T','Tp'],uniq:1,ab:'ryke',t:'After you fly a red maneuver, take 2 focus tokens.'},
  clanace:{n:'Clan Duelist Ace',ship:'duelist',ps:5,pts:23,u:['T','Tp']},
  clanvet:{n:'Clan Duelist Veteran',ship:'duelist',ps:3,pts:22,u:['T','Tp']},
  clannov:{n:'Eager Recruit',ship:'duelist',ps:1,pts:20,u:['Tp']},
  maeva:{n:'Maeva Strix',ship:'prowler',ps:7,pts:38,u:['T','C','Il','Il'],uniq:1,uid:'maeva',ab:'maeva',t:'At the start of combat, a ship at range 1 inside both your front arc and your turning arc gets 1 tractor token.'},
  nyssa:{n:'Nyssa Vorn',ship:'prowler',ps:6,pts:37,u:['T','C','Il','Il'],uniq:1,ab:'nyssa',t:'At the start of combat, you may choose a ship at range 1-2 in your turning arc: it gets 1 stress token.'},
  hexx:{n:'Hexx Marlowe',ship:'prowler',ps:5,pts:35,u:['C','Il','Il'],uniq:1,ab:'hexx',t:'When defending against an enemy at range 1-2 in your turning arc, you may add 1 focus result.'},
  darkp:{n:'Darkport Hunter',ship:'prowler',ps:2,pts:33,u:['C','Il','Il']}},{
  t_over2:{n:'Compact Overhaul',slot:'Ti',pts:0,ship:'steadfast',t:'Primary weapon: roll 1 more die at a ship in your front arc. At a ship in your rear arc only, you may change 1 focus result to a crit.'},
  t_spec:{n:'Raider Drill',slot:'Ti',pts:0,ship:'talonops',t:'Primary weapon to the front: you may roll 1 more die. If you do not, you may attack once more from your rear arc.'},
  t_duel:{n:'Clan Colours',slot:'Ti',pts:1,ship:'duelist',t:'When defending at range 1 while you and the attacker are in each other\'s firing arcs, add 1 evade result.'},
  t_caster:{n:'Long Shadow',slot:'Ti',pts:3,ship:'prowler',uniq:1,t:'After your attack hits a ship at range 1-2 in your turning arc, you may give it 1 tractor token.'},
  u_r3:{n:'Mech "Barter"',slot:'M',pts:2,t:'Once per round, when attacking with your primary weapon, you may cancel 1 of your focus results to take 1 evade token.'},
  m_vector:{n:'Side Thrusters',slot:'Mo',pts:2,small:1,addAct:'BR',t:'Your action bar gains barrel roll.'},
  u_rearg:{n:'Rear Watch',slot:'C',pts:2,lim:1,t:'When attacking a ship in your rear arc, its agility is 1 lower.'},
  u_collide:{n:'Collision Sensor',slot:'Sy',pts:0,t:'You may boost, barrel roll and decloak onto or across obstacles. You ignore crits when you roll for an obstacle.'},
  u_cluster:{n:'Dodge Computer',slot:'Te',pts:2,t:'When defending, you may spend a focus token to change 1 blank to an evade.'},
  u_fearless:{n:'No Fear',slot:'T',pts:1,fac:2,t:'When attacking at range 1 while you and the defender are in each other\'s firing arcs, you may add 1 hit.'},
  u_brain:{n:'Reaver Brain Core',slot:'C',pts:1,uniq:1,fac:2,t:'You also have the pilot ability of every friendly ship with Shared Mind.'},
  u_whip:{n:'Whipmaster Irsa',slot:'C',pts:2,uniq:1,fac:2,t:'When defending, you may remove 1 stress token from the attacker to add 1 evade result.'},
  u_maeva:{n:'Maeva Strix',slot:'C',pts:1,uniq:1,uid:'maeva',fac:2,t:'At the start of the End phase, choose an enemy in your firing arc at range 1-2: it keeps its tractor tokens.'},
  u_seismic:{n:'Quake Torpedo',slot:'Tp',pts:2,t:'Action: discard this card and choose an obstacle at range 1-2 in your front arc. Each ship at range 1 of it rolls 1 attack die and suffers that hit or crit. The obstacle is gone.'},
  u_chute:{n:'Dump Chute',slot:'Il',pts:1,large:1,t:'Action: discard this card to drop a cargo token behind you. It works like a debris cloud for the rest of the battle.'},
  m_gyro:{n:'Gyro Mount',slot:'Mo',pts:2,ship:'prowler',t:'At the end of combat, if you flew a speed 3, 4 or 5 maneuver this round, you may turn your turning arc.'},
  u_slicer:{n:'Back-Alley Slicer',slot:'Il',pts:1,t:'Action: choose a stressed enemy at range 1-2 and roll 1 attack die. On a hit or crit, it loses 1 stress token and gets 1 facedown damage card.'}});
// ---- arcs: M0 to M3 = the front arc and a turning arc that points ahead, left, back or right (geo.js knows them) ----
const MARC=['ahead','to the left','to the rear','to the right'],hasM=s=>/^M\d$/.test(s.arc||''),inMob=(s,o,r)=>hasM(s)&&(x=>!!x&&rangeOf(x.d)<=(r||3))(arcReach(s,B(s),o,B(o),'Q'+s.arc[1]));
const inArcs=(s,o)=>!!arcReach(s,B(s),o,B(o),s.arc==='T'?'F':s.arc),faceOff=(s,d,rg)=>rg===1&&inArcs(s,d)&&inArcs(d,s);
const turnOpts=s=>[0,1,2,3].filter(q=>q!==+s.arc[1]).map(q=>({q,l:`Turn the arc ${MARC[q]}`,p:Object.assign(add(s,mul(fwd(s.h+q*Math.PI/2),B(s)*.9)),{h:s.h+q*Math.PI/2})}));
const setArc=(s,q)=>{s.arc='M'+q;mark('turnarc');lg(s.side,`${sname(s)} turns its arc ${MARC[q]}.`);fx('token',{id:s.id,k2:'lock'})};
// the quarter with the most to shoot at; the front quarter is covered anyway
const bestArc=s=>[1,2,3,0].map(q=>[enemiesOf(s).reduce((t,e)=>t+(x=>x&&rangeOf(x.d)<=3?4-rangeOf(x.d):0)(arcReach(s,B(s),e,B(e),'Q'+q)),q===2?.1:0)-(q?0:1),q]).sort((a,b)=>b[0]-a[0])[0][1];
on('acts',(s,o)=>{if(hasM(s)&&onBar(s,'RA')&&!(s.doneR||[]).includes('RA')&&!crit(s,'noact')){const opts=turnOpts(s),b=bestArc(s),i=opts.findIndex(x=>x.q===b);o.push({a:'RA',l:'Turn arc',d:'Point the turning arc to another side.',opts,ai:!isHuman(s.side)&&i>=0&&!shotsNow(s).length&&enemiesOf(s).some(e=>(x=>x&&rangeOf(x.d)<=3)(arcReach(s,B(s),e,B(e),'Q'+b)))?i:null})}
  if(up(s,'u_seismic')){const l=G.rocks.filter(r=>inArc(s,r,'F',B(s))&&rockGap(r,corners(s,B(s)))<=2*RANGE);if(l.length)o.push({a:'QT',l:'Quake Torpedo',d:UPGRADES.u_seismic.t,opts:l.map((r,i)=>({r:G.rocks.indexOf(r),l:`Blow up ${r.cargo?'cargo':r.deb?'debris':rockName(r)} ${i+1}`,p:{x:r.x,y:r.y,h:0}})),ai:(j=>!isHuman(s.side)&&j>=0?j:null)(l.findIndex(r=>nearRock(r).reduce((t,x)=>t+(x.side===s.side?-1:1),0)>0))})}
  if(up(s,'u_chute')&&!s.flags.bombed)o.push({a:'CC',l:'Drop cargo',d:UPGRADES.u_chute.t,ai:!isHuman(s.side)&&!shotsNow(s).length&&enemiesOf(s).some(e=>inRear(s,e)&&within(e,s,3))});
  if(up(s,'u_slicer')){const t=enemiesOf(s).filter(e=>e.stress>0&&!e.token&&within(e,s,2));if(t.length)o.push({a:'SX',l:'Back-Alley Slicer',d:UPGRADES.u_slicer.t,targets:t.map(e=>e.id),ai:!isHuman(s.side)&&(!shotsNow(s).length||remaining(t[0])<=1)?t[0].id:null})}});
ACTS.RA=(s,i,rec,k)=>{const o=turnOpts(s)[i];if(!o)return false;rec();setArc(s,o.q);k();return true};
on('deployed',(s,k)=>{if(!hasM(s))return k();if(isHuman(s.side))return ask(s.side,'setarc',s.name,'Where does the turning arc point at the start?',[2,1,3,0].map(q=>({k:''+q,l:MARC[q][0].toUpperCase()+MARC[q].slice(1)})),a=>{s.arc='M'+a;k()});k()});
on('endPhase',(s,k)=>{if(!hasM(s)||!up(s,'m_gyro')||!s.rev||s.rev.s<3)return k();if(isHuman(s.side))return ask(s.side,'gyro','Gyro Mount','Turn the arc?',turnOpts(s).map(o=>({k:''+o.q,l:o.l,p:o.p,b:40})).concat([{k:'-',l:'Leave it'}]),a=>{if(a!=='-'){setArc(s,+a);mark('gyro')}k()});const q=bestArc(s);if(q!==+s.arc[1]){setArc(s,q);mark('gyro')}k()});
// ---- obstacles that come and go ----
const nearRock=r=>alive().filter(o=>{const R=rockPoly(r),P=corners(o,B(o));return Math.min(...P.map(p=>polyPointDist(p,R)),...R.map(p=>polyPointDist(p,P)))<=RANGE});
ACTS.QT=(s,i,rec,k)=>{const l=G.rocks.filter(r=>inArc(s,r,'F',B(s))&&rockGap(r,corners(s,B(s)))<=2*RANGE),r=l[i];if(!r)return false;rec();useUp(s,'u_seismic');mark('seismic');const hit=nearRock(r);G.rocks=G.rocks.filter(x=>x!==r);lg(s.side,`${sname(s)} blows up ${r.deb?'the debris':aRock(r)}.`);fx('blast',{x:r.x,y:r.y});
  seqEach(hit,(o,nx)=>{const f=ATK_FACES[rnd(8)];lg(o.side,`${sname(o)} is near the blast: rolls ${f}.`);f==='hit'||f==='crit'?dealDamage(o,f==='hit'?1:0,f==='crit'?1:0,s,nx):nx()},k);return true};
ACTS.CC=(s,x,rec,k)=>{rec();useUp(s,'u_chute');s.flags.bombed=true;mark('chute');const p=sub(s,mul(fwd(s.h),B(s)/2+GEO.straight/2+8)),r=Object.assign({r:14,n:6,rot:s.h,k:[1,1,1,1,1,1]},{x:p.x,y:p.y,deb:1,cargo:1});G.rocks.push(r);lg(s.side,`${sname(s)} drops a load of cargo.`);k();return true};
ACTS.SX=(s,id,rec,k)=>{const t=ship(id);if(!t||!t.stress)return false;rec();mark('slicer');const f=ATK_FACES[rnd(8)];lg(s.side,`${sname(s)}'s slicer works on ${sname(t)}: ${f}.`);if(f!=='hit'&&f!=='crit'){k();return true}t.stress--;dealOne(t,false,s,true,{},()=>{fx('hull',{id:t.id,n:1});destroyCheck(t,s);k()});return true};
on('rockOK',s=>up(s,'u_collide'));
on('acted',(s,a,was,k)=>{if((a!=='BO'&&a!=='BR')||!up(s,'u_collide')||!s.alive)return k();const r=G.rocks.find(r=>polyOverlap(corners(s,B(s)),rockPoly(r)));if(!r||s.flags.sweep||pilotHas(s,'mirel'))return k();mark('collide');const f=ATK_FACES[rnd(8)];lg(s.side,`${sname(s)} slides over ${r.deb?'debris':aRock(r)}: rolls ${f}, crits do not count.`);if(r.deb)addStress(s);else s.flags.noAtk=true;f==='hit'&&!r.deb?dealDamage(s,1,0,null,k):k()});
on('rockDie',(f,s)=>f==='crit'&&up(s,'u_collide')?'blank':f);
// ---- pilots ----
on('lender',(o,s,d)=>o||friendsOf(s).find(f=>pilotHas(f,'lirae')&&lockOn(f,d)&&within(f,s,2))||null);
on('amods',(o,A,s,d)=>{const front=inFront(s,d),rear=s.arc==='A'&&!front&&inRear(s,d),f=cnt(A.dice,'focus'),me=!isHuman(s.side);
  if(pilotHas(s,'odessa')&&lockOn(s,d))o.push({k:'odessa',l:`${s.name}: add a focus result`,d:'Spend your lock on the defender.',ai:me&&s.focus>0&&!rerollPool('tl').some(i=>A.dice[i]==='blank')});
  if(rear&&pilotHas(s,'backb')&&!A.used.includes('backb'))o.push({k:'backb',l:`${s.name}: add 1 crit`,d:'The target is in your rear arc.',ai:1});
  if(rear&&up(s,'t_over2')&&A.w==='P'&&f&&!A.used.includes('over2'))o.push({k:'over2',l:'Compact Overhaul: focus → crit',d:'Change 1 focus to a crit.',ai:1});
  if(up(s,'u_r3')&&A.w==='P'&&f&&!once(s,'r3'))o.push({k:'r3',l:'Mech "Barter": focus → evade token',d:'Cancel 1 focus result, take 1 evade token.',ai:me&&!s.focus&&!s.evade});
  if(upT(s,'u_fearless')&&faceOff(s,d,A.rg)&&!A.used.includes('fearless'))o.push({k:'fearless',l:'No Fear: add 1 hit',d:'Both of you are in each other\'s arc at range 1.',ai:1})});
const addDie=(A,s,f,k)=>{A.rr[A.dice.push(f)-1]=true;lg(s.side,`${sname(s)} adds a ${f}: ${diceText(A.dice)}.`);k()};
AMOD.odessa=(A,s,d,k)=>{dropLock(s,d);A.used.pop();addDie(A,s,'focus',()=>exLockSpent(s,k))};AMOD.backb=(A,s,d,k)=>addDie(A,s,'crit',k);AMOD.fearless=(A,s,d,k)=>addDie(A,s,'hit',k);
AMOD.over2=(A,s,d,k)=>{A.dice[A.dice.indexOf('focus')]='crit';lg(s.side,`${sname(s)} modifies the attack: ${diceText(A.dice)}.`);k()};
AMOD.r3=(A,s,d,k)=>{setOnce(s,'r3');const i=A.dice.indexOf('focus');A.dice.splice(i,1);A.rr.splice(i,1);s.evade++;lg(s.side,`${sname(s)}'s mech trades a focus result for an evade token.`);k()};
on('dmods',(o,A,s,d)=>{const me=!isHuman(d.side);if(pilotHas(d,'odessa')&&lockOn(d,s))o.push({k:'odessa',l:`${d.name}: add a focus result`,d:'Spend your lock on the attacker.',ai:me&&d.focus>0});
  if(pilotHas(d,'hexx')&&inMob(d,s,2)&&!A.used.includes('hexx'))o.push({k:'hexx',l:`${d.name}: add a focus result`,d:'The attacker is in your turning arc.',ai:me&&d.focus>0});
  if(up(d,'t_duel')&&faceOff(s,d,A.rg)&&!A.used.includes('duel'))o.push({k:'duel',l:'Clan Colours: add 1 evade',d:'You face each other at range 1.',ai:1});
  if(up(d,'u_whip')&&s.stress>0&&!A.used.includes('whip'))o.push({k:'whip',l:'Irsa: add 1 evade',d:'The attacker loses 1 stress token.',ai:1});
  if(up(d,'u_cluster')&&d.focus>0&&!quelled(d)&&cnt(A.def,'blank'))o.push({k:'cluster',l:'Dodge Computer: blank → evade',d:'Spend a focus token.',ai:me&&!cnt(A.def,'focus')})});
const addDef=(A,d,f,k)=>{A.def.push(f);lg(d.side,`${sname(d)} adds ${f==='evade'?'an evade':'a focus'}: ${diceText(A.def)}.`);k()};
DMOD.odessa=(A,s,d,k)=>{dropLock(d,s);addDef(A,d,'focus',()=>exLockSpent(d,k))};DMOD.hexx=(A,s,d,k)=>addDef(A,d,'focus',k);DMOD.duel=(A,s,d,k)=>addDef(A,d,'evade',k);DMOD.whip=(A,s,d,k)=>{dropStress(s);addDef(A,d,'evade',k)};
DMOD.cluster=(A,s,d,k)=>{A.def[A.def.indexOf('blank')]='evade';lg(d.side,`${sname(d)}'s computer finds a gap: ${diceText(A.def)}.`);spendFocus(d,k)};
on('afterAttack',(s,d,A,k)=>{seqEach(friendsOf(d).filter(o=>pilotHas(o,'jorrel')&&inArcs(o,s)&&within(o,s,3)),(o,nx)=>offerFree(o,()=>true,'jorrel',`${o.name}: free action`,`${s.name} attacked ${d.name} in front of you. You may take 1 free action.`,ok=>{if(ok)mark('jorrel');nx()}),k)});
on('flown',(s,m,green,k)=>{if(!pilotHas(s,'hobb')||!s.stress)return k();mark('hobb');const f=ATK_FACES[rnd(8)];lg(s.side,`${sname(s)} takes a breath: rolls ${f}.`);if(f==='hit'||f==='crit')dropStress(s);k()});// no downside: always rolled
on('suffered',(d,i,src,k)=>{if(!i.sh||!d.alive||!pilotHas(d,'snapd')||once(d,'snapd')||!weaponsFor(d).some(w=>w.k==='P'))return k();may(d,'snapd',d.name,'You lost a shield: attack now with your primary weapon?','Shoot','No',true,()=>{setOnce(d,'snapd');bonusAttack(d,{},did=>{if(did)mark('snapd');k()})},k)});
on('atkDice',(s,d,w,t)=>(pilotHas(s,'garro')&&t.rg===1?1:0)+(up(s,'t_over2')&&w.k==='P'&&inFront(s,d)?1:0));on('defDice',(s,d,bonus,rg)=>pilotHas(d,'garro')&&rg===1?1:0);
on('defDice',(s,d)=>up(s,'u_rearg')&&s.arc==='A'&&!inFront(s,d)&&inRear(s,d)&&agility(d)>0?-1:0);
on('flown',(s,m,green,k)=>{if(m&&m.c==='r'&&pilotHas(s,'ryke')){gainFocus(s,2);mark('ryke');lg(s.side,`${sname(s)} loves a wild ride: 2 focus tokens.`)}k()});
// any: friends may be chosen too (by a person)
const pickFoe=(key,test,title,text,none,go,sort,any)=>on('startCombat',(s,k)=>{if(!pilotHas(s,key))return k();const l=(any&&isHuman(s.side)?alive().filter(o=>o!==s):enemiesOf(s)).filter(o=>!o.token&&test(s,o));if(!l.length)return k();const f=o=>{if(!o)return k();mark(key);go(s,o,k)};if(isHuman(s.side))return askShip(s.side,key,s.name,text,l.map(o=>o.id),none,f);f(l.sort(sort||((a,b)=>remaining(a)-remaining(b)))[0])});
pickFoe('wenlock',(s,o)=>within(o,s,1)&&inArcs(o,s)&&o.focus+o.evade>0,'','Which enemy at range 1 loses its focus and evade tokens?','Nobody',(s,o,k)=>{o.focus=o.evade=0;lg(s.side,`${sname(s)} stares down ${sname(o)}: its tokens are gone.`);k()},(a,b)=>b.focus+b.evade-a.focus-a.evade);
pickFoe('maeva',(s,o)=>within(o,s,1)&&inFront(s,o)&&inMob(s,o,1),'','Which ship at range 1 gets a tractor token?','Nobody',(s,o,k)=>giveTractor(o,k,s.side),null,1);
pickFoe('nyssa',(s,o)=>inMob(s,o,2),'','Which ship in your turning arc gets 1 stress token?','Nobody',(s,o,k)=>{addStress(o);lg(s.side,`${sname(s)} rattles ${sname(o)}: 1 stress.`);flushStress(k)},(a,b)=>a.stress-b.stress,1);
// ---- upgrades that follow an attack ----
on('preRoll',(s,d,w,t,P,k)=>{if(!up(s,'t_spec')||w.k!=='P'||!inFront(s,d)||G.bonus)return k();const back=enemiesOf(s).some(e=>e!==d&&inRear(s,e)&&!inFront(s,e)&&within(e,s,3));may(s,'spec','Raider Drill','Roll 1 more die? If not, you may attack again to the rear.','1 more die','Rear attack later',!back,()=>{P.extra++;setOnce(s,'spec');mark('spec');k()},k)});
on('afterAttack',(s,d,A,k)=>{if(!up(s,'t_spec')||A.w!=='P'||A.gun||once(s,'spec')||!s.alive)return k();setOnce(s,'spec');bonusAttack(s,{arc:'R'},did=>{if(did)mark('spec2');k()})});
on('afterAttack',(s,d,A,k)=>{if(!A.hit||!d.alive||!up(s,'t_caster')||!inMob(s,d,2))return k();may(s,'caster','Long Shadow',`Give ${d.name} 1 tractor token?`,'Give it','No',true,()=>{mark('caster');giveTractor(d,k)},k)});
on('endPhase',(s,k)=>{if(!up(s,'u_maeva'))return k();const l=enemiesOf(s).filter(o=>o.tractor&&within(o,s,2)&&inArcs(s,o));if(!l.length)return k();const go=o=>{if(o){o.tow=G.round;mark('maevac');lg(s.side,`${sname(s)}'s crew holds on to ${sname(o)}: the tractor tokens stay.`)}k()};if(isHuman(s.side))return askShip(s.side,'maevac','Maeva Strix','Which enemy keeps its tractor tokens?',l.map(o=>o.id),'Nobody',go);go(l[0])});
READYX.x17=[rdy('lirae+t_over2 odessa+t_over2+u_adren cadet cadet'),rdy('snapd+t_spec+u_cluster+u_adren backb+t_spec+u_adren omegasp+t_spec+u_cluster+u_adren drill'),rdy('maeva+t_caster+m_gyro+u_brain+u_slicer+u_chute garro+t_duel+u_fearless clanvet+t_duel+u_fearless')];
TOKW.push(s=>hasM(s)?`arc ${MARC[+s.arc[1]]}: the front arc and this one fire`:'');
BOXPAGES.push((mv,pic,H)=>[{id:'x17',title:'Expansion: Border patrol',size:[112,56],blocks:[
  ['row',pic('steadfast'),'Steadfast','Free Compact. Sturdy, and it shoots to the rear too.'],['row',pic('talonops'),'Talon Ops','Iron Armada. A Talon with a gun to the rear and three shields.'],
  ['row',pic('duelist'),'Duelist','Outlaws. Three attack dice, three agility, no shields.'],['row',pic('prowler'),'Prowler','Outlaws. Large, with an arc that turns.'],
  ['heading','Rear arcs'],['line','Only the primary weapon fires to the rear. Cards fire to the front.']]},
 {id:'x17b',title:'Border patrol: the turning arc',size:[112,56],blocks:[
  ['row',mv.rear,'Turning arc','The Prowler fires its primary weapon ahead and to one more side. You choose that side at the start.'],
  ['line','The action <b>Turn arc</b> points it to another side.'],
  ['row',mv.debris,'Cargo','<b>Dump Chute</b> drops a token that works like a debris cloud until the end of the battle.'],
  ['row',mv.bomb,'Quake Torpedo','An action. It removes an obstacle; ships at range 1 of it roll 1 attack die and suffer it.'],
  ['line','<b>Lirae Toss</b> lends her target locks to friends at range 1 and 2.']]}]);
