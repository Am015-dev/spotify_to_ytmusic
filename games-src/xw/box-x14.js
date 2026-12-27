// ---------- x14: Night work. Five new hulls, a shuttle that rides on its mother ship, tractor tokens, thermal charges. Rules of the cards stand here; hooks.js says when they are asked ----------
// Not certain in public sources (coverage.json says so): what happens to a shuttle whose mother ship is destroyed, and the dice for a ship pulled onto a rock
EXPS.push({k:'x14',n:'Night work',d:'Homestead with its Skiff, Scow, Lurker and Talon Seed: docking, tractor tokens, thermal charges and 35 upgrades.'});
SLOTN.Tb='Tractor cannon';
Object.assign(SHIPS,{
  homestead:{n:'Homestead heavy freighter',model:'homestead',ex:'x14',fac:0,base:'L',atk:4,agi:0,hull:10,sh:6,acts:['F','E','TL'],title:1,dial:dialFrom([[0,0,0,0,0,0],[3,1,2,1,3,0],[1,2,2,2,1,0],[3,1,1,1,3,0],[0,0,1,0,0,0],[0,0,0,0,0,3]])},
  skiff:{n:'Skiff shuttle',model:'skiff',ex:'x14',fac:0,atk:3,agi:2,hull:2,sh:2,acts:['F','BR','E'],title:1,dial:dialFrom([[0,0,0,0,0,0],[3,2,2,2,3,0],[1,1,2,1,1,0],[3,1,1,1,3,0],[0,0,1,0,0,3]])},
  scow:{n:'Scow scout',model:'scow',ex:'x14',fac:2,base:'L',arc:'T',atk:2,agi:2,hull:5,sh:4,acts:['F','TL','BR'],title:1,dial:dialFrom([[0,0,0,0,0,0],[2,2,2,1,1,0],[2,2,2,1,1,0,1,3],[0,1,1,1,0,0],[0,0,1,0,0,3]])},
  lurker:{n:'Lurker hunter',model:'lurker',ex:'x14',fac:2,atk:3,agi:1,hull:4,sh:4,acts:['F','TL','E'],title:1,dial:dialFrom([[0,0,0,0,0,0],[3,2,2,2,3,0],[1,1,2,1,1,0],[0,3,2,3,0,3],[0,0,1,0,0,3]])},
  seed:{n:'Talon Seed prototype',model:'seed',ex:'x14',fac:1,atk:2,agi:3,hull:2,sh:2,acts:['F','TL','BR','BO'],title:1,dial:dialFrom([[0,0,0,0,0,0],[2,2,0,2,2,0],[1,1,2,1,1,0],[1,1,2,1,1,0],[0,0,2,0,0,3],[0,0,1,0,0,0]])}});
PILOTS.dorn.uid='dorn';
addBox('x14',{
  dirge:{n:'"Dirge"',ship:'talon2',ps:8,pts:21,u:['T','Te'],uniq:1,ab:'dirge',t:'Enemies you have locked cannot change any dice when they attack you or defend against you.'},
  spotless:{n:'"Spotless"',ship:'talon2',ps:4,pts:17,u:['Te'],uniq:1,ab:'spotless',t:'Your pilot skill is 12 while you have no damage card.'},
  riposte:{n:'"Riposte"',ship:'talon2',ps:7,pts:20,u:['T','Te'],uniq:1,ab:'riposte',t:'When attacking without stress, you may take 1 stress token to roll 1 more attack die.'},
  lorne:{n:'Tessa Lorne',ship:'lancer2',ps:6,pts:29,u:['Tp','M','Te'],uniq:1,ab:'lorne',t:'The first time you lose a shield each round, take 1 evade token.'},
  neva:{n:'Neva Colt',ship:'lancer2',ps:7,pts:30,u:['T','Tp','M','Te'],uniq:1,ab:'neva',t:'While you have no stress, your half rolls count as white.'},
  hellab:{n:'Hella Sorrel',ship:'homestead',ps:7,pts:40,u:['Sy','Tu','Tp','Tp','C','C'],uniq:1,uid:'hella',ab:'hella',t:'When you reveal a green or red maneuver, you may switch to another one of the same colour.'},
  osric:{n:'Osric Thane',ship:'homestead',ps:5,pts:38,u:['Sy','Tu','Tp','Tp','C','C'],uniq:1,uid:'osric',ab:'osric',t:'When an enemy at range 1-2 attacks, you may spend a focus token: it rolls 1 attack die fewer.'},
  rattle:{n:'"Rattletrap"',ship:'homestead',ps:4,pts:37,u:['Sy','Tu','Tp','Tp','C','C'],uniq:1,uid:'rattle',ab:'rattle',t:'At the start of combat, each enemy you are touching gets 1 stress token.'},
  homest:{n:'Homestead Regular',ship:'homestead',ps:3,pts:35,u:['Sy','Tu','Tp','Tp','C','C']},
  hellas:{n:'Hella Sorrel',ship:'skiff',ps:7,pts:22,u:['T','Tu','C'],uniq:1,uid:'hella',ab:'hella',t:'When you reveal a green or red maneuver, you may switch to another one of the same colour.'},
  sanna:{n:'Sanna Quick',ship:'skiff',ps:5,pts:21,u:['T','Tu','C'],uniq:1,uid:'sanna',ab:'sanna',t:'Just before you reveal your maneuver, you may take a free boost or barrel roll.'},
  evin:{n:'Evin Tull',ship:'skiff',ps:4,pts:20,u:['T','Tu','C'],uniq:1,uid:'evin',ab:'evin',t:'When defending while stressed, you may change up to 2 focus results to evades.'},
  boll:{n:'Gar Boll',ship:'skiff',ps:3,pts:18,u:['Tu','C'],uniq:1,uid:'boll',ab:'boll',t:'When defending, your evades may cancel crits before hits.'},
  krull:{n:'Bastian Krull',ship:'scow',ps:9,pts:33,u:['T','C','Il'],uniq:1,uid:'krull',ab:'krull',t:'Once per round after defending, you may attack the attacker if it is in your firing arc.'},
  telk:{n:'Telk Orsin',ship:'scow',ps:7,pts:30,u:['T','C','Il'],uniq:1,ab:'telk',t:'The first time you would be destroyed, cancel the remaining damage, discard your damage cards and take 4 new ones facedown.'},
  manno:{n:'Manno Trell',ship:'scow',ps:4,pts:27,u:['T','C','Il'],uniq:1,ab:'manno',t:'At the start of combat, you may move all your focus, evade and lock tokens to another friendly ship.'},
  scowsq:{n:'Hired Scout',ship:'scow',ps:3,pts:25,u:['T','C','Il']},
  omm:{n:'Omm the Seer',ship:'lurker',ps:7,pts:28,u:['T','Sy','C','Il'],uniq:1,uid:'omm',ab:'omm',t:'When attacking, you may roll 1 more attack die. The defender then rolls 1 more defense die.'},
  ninelow:{n:'Unit Nine-Low',ship:'lurker',ps:6,pts:27,u:['T','Sy','C','Il'],uniq:1,uid:'ninelow',ab:'ninelow',t:'At the start of the End phase, you may pass 1 of your stress tokens to another ship at range 1.'},
  lurkvet:{n:'Lurk Squadron Hunter',ship:'lurker',ps:5,pts:25,u:['T','Sy','C','Il']},
  lurksq:{n:'Lurk Squadron Tracker',ship:'lurker',ps:3,pts:23,u:['Sy','C','Il']},
  examiner:{n:'The Examiner',ship:'seed',ps:8,pts:25,u:['T','Ms'],uniq:1,ab:'examiner',t:'Your primary weapon attacks at range 2-3 count as range 1.'},
  ulric:{n:'Ulric Dane',ship:'seed',ps:6,pts:22,u:['T','Ms'],uniq:1,ab:'ulric',t:'After defending, you may take 1 free action.'},
  seedvet:{n:'Seedling Veteran',ship:'seed',ps:4,pts:19,u:['T','Ms']},
  seedsq:{n:'Seedling Test Pilot',ship:'seed',ps:2,pts:16,u:['Ms']}},{
  u_breath:{n:'Steady Breath',slot:'T',pts:1,t:'When you get a stress token, you may discard this card to take 1 focus or evade token.'},
  u_feint:{n:'False Opening',slot:'T',pts:2,small:1,t:'When attacking while you have an evade token, you may change 1 of the defender\'s evades to a focus.'},
  u_fury:{n:'Red Fury',slot:'T',pts:1,t:'Action: take 1 focus token and 2 stress tokens. This round you may reroll up to 3 attack dice in each attack.'},
  u_minds:{n:'Linked Minds',slot:'T',pts:1,fac:2,t:'When you get a focus or stress token, each other friendly ship with this card that has none of that kind gets one too.'},
  u_low:{n:'Fall Back in Line',slot:'T',pts:0,t:'Your pilot skill is 1 lower.'},
  u_step:{n:'Step Up',slot:'T',pts:0,t:'Your pilot skill is 1 higher.'},
  u_held:{n:'Evasion Buffer',slot:'Te',pts:3,t:'You keep an unused evade token between rounds. You can never have more than 1.'},
  m_shed:{n:'Sacrifice Socket',slot:'Mo',pts:0,ships:['lancer','lancer2'],t:'When you are dealt a damage card, you may discard your mech card to discard the damage card.'},
  m_chips:{n:'Homing Chips',slot:'Mo',pts:0,t:'Once per round, when attacking with a torpedo or missile, you may change 1 die to a hit, or to a crit if your primary weapon value is 3 or more.'},
  t_over:{n:'Overcharged Guns',slot:'Ti',pts:12,ship:'scow',uniq:1,onAdd:s=>{s.atk++},t:'Your primary weapon value is 1 higher.'},
  t_pup:{n:'Night Shuttle',slot:'Ti',pts:0,ship:'skiff',uniq:1,t:'While docked, your mother ship also fires its primary weapon to the rear, and may attack with a turret card at the end of combat.'},
  t_nest:{n:'Night Cradle',slot:'Ti',pts:0,ship:'homestead',uniq:1,t:'A friendly Skiff with the title Night Shuttle starts docked on you. It may launch after you fly a maneuver.'},
  t_proto:{n:'Prototype Flight Kit',slot:'Ti',pts:1,ship:'seed',t:'After you lock a ship, you may take a free evade action.'},
  t_fog:{n:'Fog Stalker',slot:'Ti',pts:0,ship:'lurker',uniq:1,addAct:'BR',addSlot:'Tb',must:'u_tow',t:'Your action bar gains barrel roll. You must also carry a Tractor Cannon and pay its points.'},
  u_tow:{n:'Tractor Cannon',slot:'Ca',pts:1,tow:1,t:'Attack 3, range 1-3. On a hit the defender gets 1 tractor token. Then cancel all dice.',wpn:WPN(3,[1,3],{fx:'tractor',soft:(s,d)=>!d.tractor&&agility(d)>1&&friendsOf(s).some(o=>!o.fired&&threatTo(o,o,d,d)>0)?1.3:.3})},
  u_mantle:{n:'Borrowed Mantle',slot:'Il',pts:2,uniq:1,small:1,t:'Action: cloak. At the end of each round roll 1 attack die if you are cloaked: on a focus, discard this card and the cloak.'},
  u_beacon:{n:'Beacon Missiles',slot:'Ms',pts:1,t:'Attack (focus): discard this card, keep the focus. Attack 3, range 1-3. On a hit, you and friendly ships at range 1-2 may lock the defender. Then cancel all dice.',wpn:WPN(3,[1,3],{need:'F',discard:1,fx:'beacon',soft:(s,d)=>friendsOf(s).filter(o=>within(o,s,2)&&!o.tl&&!o.fired).length>1?1.2:.3})},
  u_teacher:{n:'Osric Thane',slot:'C',pts:3,uniq:1,uid:'osric',fac:0,t:'Once per round, after a friendly ship at range 1-2 flies a white maneuver, you may remove 1 stress token from it.'},
  u_brawler:{n:'Gar Boll',slot:'C',pts:1,uniq:1,uid:'boll',fac:0,t:'You and an enemy in your firing arc may attack each other even while touching.'},
  u_kid:{n:'Evin Tull',slot:'C',pts:3,uniq:1,uid:'evin',fac:0,t:'When attacking while stressed, you may change 1 focus result to a crit.'},
  u_grump:{n:'"Rattletrap"',slot:'C',pts:0,uniq:1,uid:'rattle',fac:0,t:'You may take actions while stressed. After each of them, suffer 1 damage.'},
  u_yoke:{n:'Hella Sorrel',slot:'C',pts:1,uniq:1,uid:'hella',fac:0,t:'You may reveal and fly red maneuvers while stressed.'},
  u_artist:{n:'Sanna Quick',slot:'C',pts:2,uniq:1,uid:'sanna',fac:0,addSlot:'Bo',t:'Your upgrade bar gains a bomb slot. When a friendly bomb goes off, choose 1 enemy at range 1 of it: it suffers 1 more damage.'},
  u_prophet:{n:'Omm the Seer',slot:'C',pts:1,uniq:1,uid:'omm',fac:2,t:'When attacking, you may take any number of stress tokens: the defender rerolls that many dice of your choice.'},
  u_rogue:{n:'Unit Nine-Low',slot:'C',pts:1,uniq:1,uid:'ninelow',fac:2,t:'When attacking, you may take 1 ion token: the defender cannot spend 1 focus or evade token of your choice in this attack.'},
  u_masked:{n:'Dorn Falk',slot:'C',pts:1,uniq:1,uid:'dorn',fac:2,t:'After your attack deals a faceup damage card, you may discard this card to discard 1 upgrade card of the defender.'},
  u_hoard:{n:'Shield Hoarder',slot:'C',pts:2,uniq:1,fac:2,t:'Action: put 1 spare shield token on this card. Action: take 1 from this card to recover 1 shield.'},
  u_oldhand:{n:'Bastian Krull',slot:'C',pts:3,uniq:1,uid:'krull',fac:2,t:'When attacking, you may reroll 1 attack die, or up to 2 if the defender is a named pilot.'},
  u_roof:{n:'Roof Turret',slot:'Tu',pts:3,t:'Attack 2, range 1-2, any direction. At range 1 roll 1 more attack die.',wpn:WPN(2,[1,2],{arc:'T',near:1})},
  u_rebound:{n:'Rebound Shields',slot:'Sy',pts:3,large:1,t:'After you suffer 3 or more damage from one attack, recover 1 shield.'},
  u_sink:{n:'Static Sink',slot:'Sy',pts:1,t:'When you get a stress or ion token, you may suffer 1 damage to discard it.'},
  u_pointer:{n:'Mech "Pointer"',slot:'M',pts:2,t:'After you fly a red maneuver, you may lock an enemy.'},
  u_spite:{n:'Salvaged Mech "Spite"',slot:'SM',pts:3,uniq:1,t:'Once per round after defending, you may roll 1 attack die. Hit: the attacker suffers 1 damage. Crit: both of you do.'},
  u_overrun:{n:'Salvaged Mech "Overrun"',slot:'SM',pts:1,t:'When you spend a focus token in combat, you may take 1 stress token to get a focus token.'},
  u_thermal:{n:'Thermal Charges',slot:'Bo',pts:3,t:'When you reveal your dial, you may discard this card to drop a thermal charge. At the end of the Activation phase every ship at range 1 suffers 1 damage and gets 1 stress token.',bomb:'thermal'}});
// ---- tractor tokens: -1 agility each until the End phase. The first one in a round lets the opponent drag a small ship along a straight 1: sideways, or ahead ----
function dragOptions(t){const out=[],b=B(t),free=p=>!offBoard(p,b)&&!alive().some(o=>o!==t&&polyOverlap(corners(p,b),corners(o,B(o)))),put=(k,l,p)=>{if(free(p))out.push({k,l:l+(G.rocks.some(o=>polyOverlap(corners(p,b),rockPoly(o)))?', onto an obstacle':''),p,b})};
  put('a','Pull it ahead',finalPose(t,b,{s:1,t:'S',d:0}));for(const d of [-1,1])for(const sh of [0,10,-10])put(['s',d,sh].join('_'),`Drag it ${d<0?'left':'right'}${sh?sh>0?', nose ahead':', nose behind':''}`,rollPose(t,b,d,sh));return out}
function giveTractor(t,k,by){if(t.immune)return k();t.tractor=(t.tractor||0)+1;mark('tractor');lg(t.side,`${sname(t)} gets a tractor token: 1 agility less until the End phase.`);fx('token',{id:t.id,k2:'evade'});if(t.base==='L'||once(t,'drag')||t.token)return k();setOnce(t,'drag');const o=dragOptions(t),opp=by!=null?by:1-t.side;if(!o.length)return k();
  const go=x=>{if(!x)return k();mark('drag');const from={x:t.x,y:t.y,h:t.h};Object.assign(t,{x:x.p.x,y:x.p.y});lg(opp,`${sname(t)} is dragged out of line.`);fx('move',{id:t.id,path:[from,{x:t.x,y:t.y,h:t.h}],dur:ANIM?420:0});
    const R=G.rocks.find(r=>polyOverlap(corners(t,B(t)),rockPoly(r)));if(!R||pilotHas(t,'mirel')||t.flags.sweep)return k();const f=ATK_FACES[rnd(8)];lg(t.side,`${sname(t)} is pulled onto ${R.deb?'debris':aRock(R)}: rolls ${f}.`);if(R.deb){addStress(t);return f==='crit'?dealDamage(t,0,1,null,k):k()}t.flags.noAtk=true;f==='hit'||f==='crit'?dealDamage(t,f==='hit'?1:0,f==='crit'?1:0,null,k):k()};
  if(isHuman(opp))return ask(opp,'drag','Tractor token',`Drag ${t.name} along a straight 1?`,o.concat([{k:'-',l:'Leave it there'}]),a=>go(o.find(x=>x.k===a)));
  const v=x=>(x.l.includes('obstacle')?2.5:0)+enemiesOf(t).reduce((n,e)=>n+threatTo(e,e,t,x.p)-threatTo(t,x.p,e,e),0),b=o.map(x=>[v(x),x]).sort((a,c)=>c[0]-a[0])[0];go(b[0]>v({l:'',p:t})+.2?b[1]:null)}
HITFX.tractor=(s,d,A,r,k)=>giveTractor(d,k);
on('agi',s=>-(s.tractor||0));on('cleanup',s=>{if(s.tow!==G.round)s.tractor=0});
HITFX.beacon=(s,d,A,r,k)=>{mark('beacon');lg(s.side,`${sname(d)} is marked: friends at range 1-2 may lock it.`);seqEach([s].concat(nearF(s,2)).filter(o=>lockTargets(o).includes(d.id)&&!lockOn(o,d)),(o,nx)=>may(o,'beacon','Beacon Missiles',`${o.name}: lock ${d.name}?`,'Lock on','No',!(o.tl&&ship(o.tl).alive),()=>acquireLock(o,d,nx),nx),k)};
BOMBN.thermal='a thermal charge';FUSED.push('thermal');BOMBFX.thermal=(s,nx)=>{mark('thermal');lg(s.side,`${sname(s)} is scorched: 1 damage and 1 stress.`);dealDamage(s,1,0,null,()=>{if(s.alive)addStress(s);flushStress(nx)})};
// ---- docking: the shuttle is off the mat until its mother ship lets it go. It leaves over her rear edge with any maneuver of its own dial, right after her activation, and then acts and fights as usual ----
const DOCKS=[['t_nest','t_pup']];// titles of mother ship and shuttle that belong together
const shuttleOf=s=>G.ships.find(o=>o.docked===s.id);
on('squads',()=>{for(const k of [0,1]){for(const [a,b] of DOCKS){const m=G.ships.find(s=>s.side===k&&up(s,a)&&!shuttleOf(s)),s=G.ships.find(s=>s.side===k&&up(s,b));if(m&&s)dock(s,m)}}});
function dock(s,m){s.docked=m.id;s.alive=false;m.arc='A';lg(s.side,`${sname(s)} starts docked on ${sname(m)}.`)}
function launchOptions(s,m){const h=m.h+Math.PI,p=add(m,mul(fwd(h),B(m)/2-B(s)/2)),at={x:p.x,y:p.y,h:normA(h)},b=B(s);return {at,l:dialOf(s).map((x,i)=>({m:x,i,p:finalPose(at,b,x)})).filter(o=>!offBoard(o.p,b)&&!alive().some(a=>polyOverlap(corners(o.p,b),corners(a,B(a)))))}}
on('flown',(s,m,green,k)=>{const c=shuttleOf(s);if(!c||c.launch||!launchOptions(c,s).l.length)return k();const go=()=>{c.launch=true;G.order.splice(G.oi+1,0,c.id);k()};
  may(s,'launch',s.name,`Launch ${c.name} after this activation? It leaves over the rear edge.`,'Launch it','Keep it docked',MX()&&MX().launch?MX().launch():enemiesOf(s).some(e=>within(e,s,3)),go,k)});
on('arrive',c=>{if(!c.docked||!c.launch)return false;c.launch=false;const m=ship(c.docked);if(!m.alive)return false;const {at,l}=launchOptions(c,m);if(!l.length){lg(c.side,`${sname(c)} finds no room to launch.`);return false}
  const go=o=>{mark('launch');Object.assign(c,at,{alive:true,docked:null,dial:o.i,bumped:false,rockHit:false,fired:false,acted:false,doneR:[]});m.arc=SHIPS[m.type].arc||'F';G.cur=c.id;G.phase='activate';lg(c.side,`${sname(c)} launches from ${sname(m)}.`);proceedMove(c,o.m)};
  if(isHuman(c.side)){ask(c.side,'launchmove',c.name,'Choose the maneuver of the launch.',l.map(o=>({k:''+o.i,l:mText(o.m)+(o.m.c==='r'?' (red)':o.m.c==='g'?' (green)':''),p:o.p,b:B(c)})),a=>go(l.find(o=>''+o.i===a)));return true}
  const EP=enemiesOf(c).map(e=>[e,[{x:e.x,y:e.y,h:e.h}]]);go(l.map(o=>({o,v:scorePose(c,o.p,o.m,EP,[],{noise:0})})).sort((a,b)=>b.v-a.v)[0].o);return true});
on('destroyed',m=>{const c=shuttleOf(m);if(!c)return;c.docked=null;c.launch=false;if(offBoard(m,B(m))){lg(c.side,`${sname(c)} is lost with its mother ship.`);return}
  mark('escape');Object.assign(c,{x:m.x,y:m.y,h:m.h,alive:true,moved:true,acted:true,dial:0,doneR:[]});lg(c.side,`${sname(c)} tears loose from the wreck and takes 1 critical damage.`);dealDamage(c,0,1,null)});
on('lateCombat',(s,k)=>{const c=shuttleOf(s);if(!c||!up(c,'t_pup')||once(s,'pup')||!s.ups.some(u=>!u.gone&&UPGRADES[u.id].slot==='Tu'))return k();setOnce(s,'pup');bonusAttack(s,{only:'Tu'},did=>{if(did)mark('pup');k()})});
// ---- pilots ----
on('amodsEnd',(o,A,s,d)=>{if(pilotHas(d,'dirge')&&lockOn(d,s))o.length=0});on('dmodsEnd',(o,A,s,d)=>{if(pilotHas(s,'dirge')&&lockOn(s,d))o.length=0});on('damodsEnd',(o,A,s,d)=>{if(pilotHas(s,'dirge')&&lockOn(s,d))o.length=0});
on('ps',s=>pilotHas(s,'spotless')&&!s.dmg.length?12-s.ps:0);
on('preRoll',(s,d,w,t,P,k)=>{if(!pilotHas(s,'riposte')||s.stress)return k();may(s,'riposte',s.name,'Take 1 stress token to roll 1 more attack die?','1 more die','No',true,()=>{addStress(s);P.extra++;mark('riposte');k()},k)});
on('preRoll',(s,d,w,t,P,k)=>{if(!pilotHas(s,'omm'))return k();may(s,'omm',s.name,'Roll 1 more attack die? The defender then rolls 1 more defense die.','1 more die each','No',agility(d)>0||t.rg===1,()=>{P.extra++;P.low=(P.low||0)-1;mark('omm');k()},k)});
on('preRoll',(s,d,w,t,P,k)=>{const o=enemiesOf(s).find(o=>pilotHas(o,'osric')&&o.focus>0&&!quelled(o)&&within(o,s,2));if(!o)return k();may(o,'osric',o.name,`${s.name} attacks ${d.name}. Spend 1 focus token: it rolls 1 die fewer?`,'1 die fewer','No',shotDice(s,w,t,d).atk>=2&&(o.fired||d===o),()=>{P.extra--;mark('osric');lg(o.side,`${sname(o)} breaks ${sname(s)}'s aim: 1 attack die fewer.`);spendFocus(o,k)},k)});
on('suffered',(d,i,src,k)=>{if(i.sh&&d.alive&&pilotHas(d,'lorne')&&!once(d,'lorne')){setOnce(d,'lorne');d.evade++;mark('lorne');lg(d.side,`${sname(d)} rolls with the hit: an evade token.`)}
  if(src&&d.alive&&i.sh+i.cards>=3&&up(d,'u_rebound')&&d.sh<d.shMax){d.sh++;mark('rebound');fx('shield',{id:d.id,n:0});lg(d.side,`${sname(d)}'s shields rebound: 1 shield back.`)}k()});
on('color',(c,s,m)=>m.t==='H'&&!s.stress&&pilotHas(s,'neva')?'w':c);
on('reveal',(s,R,k)=>{if(!pilotHas(s,'hella'))return k();const c=exColor(s,R.m).c,o=c==='w'?[]:dialOf(s).filter(x=>x!==R.m&&exColor(s,x).c===c&&dialOK(s,x));if(!o.length)return k();
  if(isHuman(s.side))return ask(s.side,'hella',s.name,`Switch ${mText(R.m)} to another ${c==='g'?'green':'red'} maneuver?`,[{k:'-',l:'Keep '+mText(R.m)}].concat(o.map(x=>({k:''+dialOf(s).indexOf(x),l:mText(x),p:finalPose(s,B(s),x),b:B(s)}))),a=>{if(a!=='-'){R.m=dialOf(s)[+a];mark('hella')}k()});
  for(const x of o)if(aiBetter(s,x,R.m)){R.m=x;mark('hella')}k()});
on('startCombat',(s,k)=>{if(pilotHas(s,'rattle'))for(const e of enemiesOf(s))if(touching(e,s)){mark('rattlep');lg(s.side,`${sname(s)} hammers on ${sname(e)}'s hull: 1 stress.`);addStress(e)}k()});
on('before',(s,k)=>{if(!pilotHas(s,'sanna'))return k();offerFree(s,a=>a.a==='BO'||a.a==='BR','sanna',`${s.name}: free move`,'You may take a free boost or barrel roll before you reveal your maneuver.',ok=>{if(ok)mark('sanna');k()},['BO','BR'])});
on('dmods',(o,A,s,d)=>{if(pilotHas(d,'evin')&&d.stress&&cnt(A.def,'focus')&&!A.used.includes('evin'))o.push({k:'evin',l:`${d.name}: focus → evades`,d:'Up to 2 focus results become evades.',ai:1})});
DMOD.evin=(A,s,d,k)=>{let n=2;A.def=A.def.map(f=>f==='focus'&&n>0?(n--,'evade'):f);lg(d.side,`${sname(d)} trusts the feeling: ${diceText(A.def)}.`);k()};
on('critFirst',d=>pilotHas(d,'boll'));
on('afterAttack',(s,d,A,k)=>{if(!(d.alive&&s.alive&&pilotHas(d,'krull')&&!once(d,'krull')&&inFront(d,s)))return k();may(d,'krull',d.name,`Attack ${s.name} right back?`,'Shoot back','No',true,()=>{setOnce(d,'krull');bonusAttack(d,{target:s.id,any:1},did=>{if(did)mark('krull');G.atk=null;k()})},k)});
on('afterAttack',(s,d,A,k)=>{if(!d.alive||!pilotHas(d,'ulric'))return k();offerFree(d,()=>true,'ulric',`${d.name}: free action`,'After defending you may take 1 free action.',ok=>{if(ok)mark('ulric');k()})});
on('save',d=>{if(!pilotHas(d,'telk')||d.telk)return false;d.telk=true;d.spared=true;mark('telk');for(const x of d.dmg)G.disc.push(x.c);d.dmg=[];for(let i=0;i<4;i++)d.dmg.push({c:drawDamage(),up:false});lg(d.side,`${sname(d)} refuses to die: all damage gone, 4 new cards facedown.`);return true});
on('startCombat',(s,k)=>{if(!pilotHas(s,'manno')||!(s.focus||s.evade||s.tl))return k();const fr=friendsOf(s).filter(o=>!o.token);if(!fr.length)return k();const go=o=>{if(!o)return k();mark('manno');if(s.focus){const n=s.focus;s.focus=0;gainFocus(o,n)}o.evade+=s.evade;s.evade=0;if(s.tl){o.tl=s.tl;o.tl2=s.tl2!==s.tl?s.tl2:null;s.tl=s.tl2=null}lg(s.side,`${sname(s)} hands all its tokens to ${sname(o)}.`);k()};
  if(isHuman(s.side))return askShip(s.side,'manno',s.name,'Give all your focus, evade and lock tokens to another friendly ship?',fr.map(o=>o.id),'Keep them',go);go(weaponsFor(s).length||inDanger(s)?null:fr.find(o=>weaponsFor(o).length&&!o.focus))});
on('endPhase',(s,k)=>{if(!pilotHas(s,'ninelow')||!s.stress)return k();const l=alive().filter(o=>o!==s&&!o.token&&within(o,s,1));if(!l.length)return k();const go=o=>{if(!o)return k();s.stress--;mark('ninelow');lg(s.side,`${sname(s)} passes 1 stress to ${sname(o)}.`);addStress(o);flushStress(k)};
  if(isHuman(s.side))return askShip(s.side,'ninelow',s.name,'Pass 1 of your stress tokens to a ship at range 1?',l.map(o=>o.id),'Nobody',go);go(l.find(o=>o.side!==s.side))});
on('rg',(rg,s,o,w)=>w.k==='P'&&pilotHas(s,'examiner')?1:rg);
// ---- upgrades: events (a token was gained) ----
on('stressedIf',s=>upT(s,'u_breath')||upT(s,'u_minds')||up(s,'u_sink'));on('focusIf',s=>upT(s,'u_minds'));on('ionIf',s=>up(s,'u_sink'));
const shareMind=(s,t)=>{if(upT(s,'u_minds'))for(const o of friendsOf(s))if(upT(o,'u_minds')&&!o[t]){mark('minds');lg(o.side,`${sname(o)} shares the ${t} of ${sname(s)}.`);t==='focus'?gainFocus(o,1):addStress(o)}};
const sink=(s,t,k)=>{if(!up(s,'u_sink')||!s[t])return k();may(s,'sink','Static Sink',`Suffer 1 damage to discard the ${t} token ${s.name} just got?`,'Discard it','Keep it',t==='ion'&&remaining(s)>3&&(s.base!=='L'||s.ion>1),()=>{s[t]--;mark('sink');lg(s.side,`${sname(s)} burns off 1 ${t} token: 1 damage.`);dealDamage(s,1,0,null,k)},k)};
on('focused',(s,k)=>{shareMind(s,'focus');k()});on('ionised',(s,k)=>sink(s,'ion',k));
on('stressed',(s,k)=>{shareMind(s,'stress');sink(s,'stress',()=>{if(!s.alive||!upT(s,'u_breath'))return k();const go=t=>{useUp(s,'u_breath');mark('breath');t==='focus'?gainFocus(s,1):s.evade++;lg(s.side,`${sname(s)} keeps a cool head: 1 ${t} token.`);k()};
  if(isHuman(s.side))return ask(s.side,'breath','Steady Breath','Discard this card to take a token?',[{k:'focus',l:'Focus token'},{k:'evade',l:'Evade token'},{k:'-',l:'Keep the card'}],a=>a==='-'?k():go(a));go(shotsNow(s).length||!inDanger(s)?'focus':'evade')})});
on('spentFocus',(s,k)=>{if(!up(s,'u_overrun')||!G.inCombat)return k();may(s,'overrun','Mech "Overrun"','Take 1 stress token to get a focus token back?','Focus and stress','No',!s.stress&&!s.fired,()=>{mark('overrun');addStress(s);gainFocus(s,1);k()},k)});
// ---- upgrades: flying and actions ----
on('ps',s=>(upT(s,'u_step')?1:0)-(upT(s,'u_low')?1:0));
on('keepEvade',s=>up(s,'u_held'));const capEvade=s=>{if(up(s,'u_held')&&s.evade>1)s.evade=1};on('acted',(s,a,was,k)=>{capEvade(s);k()});on('startCombat',(s,k)=>{capEvade(s);k()});
on('locked',(s,t,k)=>{if(!up(s,'t_proto'))return k();offerFree(s,a=>a.a==='E','proto','Prototype Flight Kit',`${s.name} may take a free evade action.`,ok=>{if(ok)mark('proto');k()},['E'])});
on('flown',(s,m,green,k)=>{if(!m||m.c!=='w'||!s.stress)return k();const t=[s].concat(friendsOf(s)).find(o=>up(o,'u_teacher')&&!once(o,'teacher')&&within(o,s,2));if(!t)return k();may(t,'teacher','Osric Thane',`Remove 1 stress token from ${s.name}?`,'Remove it','No',true,()=>{setOnce(t,'teacher');dropStress(s);mark('teacher');lg(t.side,`${sname(s)} is talked down: 1 stress removed.`);k()},k)});
on('flown',(s,m,green,k)=>{if(!up(s,'u_pointer')||!m||m.c!=='r')return k();const l=lockTargets(s);if(!l.length)return k();const go=o=>{if(!o)return k();mark('pointer');lg(s.side,`${sname(s)}'s mech points out ${sname(o)}.`);acquireLock(s,o,k)};if(isHuman(s.side))return askShip(s.side,'pointer','Mech "Pointer"','Lock onto which ship?',l,'No lock',go);go(s.tl&&ship(s.tl).alive&&within(s,ship(s.tl),3)?null:aiLockPick(s,l))});
on('actStress',s=>up(s,'u_grump')&&(isHuman(s.side)||remaining(s)>4&&shotsNow(s).length>0));
on('acted',(s,a,was,k)=>{if(!was||!s.alive||!up(s,'u_grump')||pilotHas(s,'tamsin'))return k();mark('grump');lg(s.side,`${sname(s)}'s droid forces the controls: 1 damage.`);dealDamage(s,1,0,null,k)});
on('redStress',s=>up(s,'u_yoke'));
on('acts',(s,o)=>{const ai=!isHuman(s.side);if(up(s,'u_mantle')&&!s.cloak&&!(s.doneR||[]).includes('CL'))o.push({a:'CK',l:'Borrowed Mantle',d:UPGRADES.u_mantle.t,ai:ai&&!shotsNow(s).length&&inDanger(s)});
  if(upT(s,'u_fury'))o.push({a:'RG',l:'Red Fury',d:UPGRADES.u_fury.t,ai:ai&&!s.stress&&shotsNow(s).some(e=>remaining(e)<=4)});
  const h=s.ups.find(u=>u.id==='u_hoard'&&!u.gone);if(h)o.push({a:'HS',l:'Store a shield',d:'Put 1 shield token on the card, not one of your own.',ai:ai&&!h.store&&s.sh>=s.shMax&&!shotsNow(s).length&&!inDanger(s)});if(h&&h.store&&s.sh<s.shMax)o.push({a:'HB',l:'Take the shield back',d:'The stored shield returns to the ship.',ai:ai&&!shotsNow(s).length})});
ACTS.CK=(s,x,rec,k)=>{rec();s.doneR.push('CL');s.cloak=1;mark('mantle');lg(s.side,`${sname(s)} pulls on a borrowed cloak: +2 agility, no attacks.`);exVeilTuning(s,k);return true};
ACTS.RG=(s,x,rec,k)=>{rec();setOnce(s,'fury');mark('fury');lg(s.side,`${sname(s)} sees red: 1 focus, 2 stress, rerolls this round.`);gainFocus(s,1);addStress(s,2);k();return true};
ACTS.HS=(s,x,rec,k)=>{rec();const h=s.ups.find(u=>u.id==='u_hoard');h.store=(h.store||0)+1;mark('hoard');lg(s.side,`${sname(s)} stores 1 shield.`);k();return true};
ACTS.HB=(s,x,rec,k)=>{rec();s.sh++;s.ups.find(u=>u.id==='u_hoard').store--;lg(s.side,`${sname(s)} takes the stored shield back.`);k();return true};
on('endPhase',(s,k)=>{if(!s.cloak||!up(s,'u_mantle'))return k();const f=ATK_FACES[rnd(8)];lg(s.side,`${sname(s)}'s borrowed cloak flickers: ${f}.`);if(f==='focus'){useUp(s,'u_mantle');mark('mantlegone');lg(s.side,'The mantle burns out.');return exDecloak(s,()=>{s.cloak=0;k()},'Just drop the cloak')}k()});
// ---- upgrades: dice ----
{const aiRe=(s,k,n)=>!isHuman(s.side)&&aiRerollAtk(s,rerollPool(k),n).length>0;
on('amods',(o,A,s,d)=>{const hex=pilotHas(d,'hex'),U=A.w!=='P'&&UPGRADES[s.ups[A.ups].id],any=rerollPool('fury').length,f=cnt(A.dice,'focus');
  if(!hex&&any&&once(s,'fury')&&!A.used.includes('fury'))o.push({k:'fury',l:'Red Fury: reroll up to 3',d:'Reroll up to 3 attack dice.',ai:aiRe(s,'fury',3)});
  if(!hex&&any&&up(s,'u_oldhand')&&!A.used.includes('oldhand')){const n=PILOTS[d.pilot].uniq?2:1;o.push({k:'oldhand',l:`Bastian Krull: reroll ${n>1?'up to 2':'1 die'}`,d:'Reroll 1 die, or up to 2 against a named pilot.',ai:aiRe(s,'oldhand',n)})}
  if(up(s,'m_chips')&&U&&(U.slot==='Tp'||U.slot==='Ms')&&!once(s,'chips')&&A.dice.some(x=>x!=='crit'))o.push({k:'chips',l:`Homing Chips: 1 ${primary(s)>=3?'crit':'hit'}`,d:'Change 1 die.',ai:!f&&A.dice.includes('blank')});
  if(up(s,'u_kid')&&s.stress&&f&&!A.used.includes('kid'))o.push({k:'kid',l:'Evin Tull: focus → crit',d:'Change 1 focus to a crit.',ai:1});
  if(up(s,'u_rogue')&&!A.used.includes('rogue')&&(d.focus||d.evade))o.push({k:'rogue',l:'Unit Nine-Low: block a token',d:'Take 1 ion token: 1 focus or evade token of the defender cannot be spent.',ai:false})})}
AMOD.chips=(A,s,d,k)=>{setOnce(s,'chips');const i=['blank','focus','hit'].map(f=>A.dice.indexOf(f)).find(i=>i>=0);A.dice[i]=primary(s)>=3?'crit':'hit';lg(s.side,`${sname(s)}'s chips guide the shot: ${diceText(A.dice)}.`);k()};
AMOD.kid=(A,s,d,k)=>{A.dice[A.dice.indexOf('focus')]='crit';lg(s.side,`${sname(s)} modifies the attack: ${diceText(A.dice)}.`);k()};
AMOD.rogue=(A,s,d,k)=>{const go=t=>{A.ban=t;giveIon(s,1);lg(s.side,`${sname(s)} takes 1 ion token: ${sname(d)} cannot spend 1 ${t} token.`);k()};if(d.focus&&d.evade&&isHuman(s.side))return ask(s.side,'rogue','Unit Nine-Low','Which token cannot be spent?',[{k:'focus',l:'A focus token'},{k:'evade',l:'An evade token'}],go);go(d.focus?'focus':'evade')};
on('dmods',(o,A,s,d)=>{if(A.ban&&d[A.ban]<=1){const i=o.findIndex(m=>m.k===A.ban);if(i>=0)o.splice(i,1)}});
on('atkDice',(s,d,w,t)=>w.ui!=null&&UPGRADES[s.ups[w.ui].id].wpn.near&&t.rg===1?1:0);
on('defRolled',(s,d,A,k)=>{if(!upT(s,'u_feint')||!s.evade||!cnt(A.def,'evade')||frozen(s,d))return k();may(s,'feint','False Opening',`Change 1 evade of ${d.name} to a focus?`,'Change it','No',true,()=>{A.def[A.def.indexOf('evade')]='focus';mark('feint');lg(s.side,`${sname(d)} falls for it: ${diceText(A.def)}.`);k()},k)});
on('defRolled',(s,d,A,k)=>{if(!up(s,'u_prophet')||!A.def.length||frozen(s,d))return k();const go=l=>{if(!l||!l.length)return k();mark('prophet');addStress(s,l.length);for(const i of l){A.def[i]=DEF_FACES[rnd(8)];A.rrd[i]=true}lg(s.side,`${sname(s)} takes ${l.length} stress: the defender rerolls (${diceText(A.def)}).`);flushStress(k)};const pool=A.def.map((f,i)=>i).filter(i=>!A.rrd[i]);
  if(isHuman(s.side))return pickDice(s.side,'def','Omm the Seer: 1 stress for each die',pool,99,go);const e=pool.filter(i=>A.def[i]==='evade');go(!s.stress&&e.length&&cnt(A.dice,'hit')+cnt(A.dice,'crit')>=e.length?e.slice(0,2):null)});
on('touchOK',(s,o)=>up(s,'u_brawler')&&inFront(s,o)||up(o,'u_brawler')&&inFront(o,s));
// ---- upgrades: damage and what follows an attack ----
on('card',(d,C,inter,k)=>{const m=up(d,'m_shed')&&d.ups.find(u=>!u.gone&&UPGRADES[u.id].slot==='M');if(!m||C.done)return k();const go=()=>{m.gone=true;C.done=true;mark('shed');lg(d.side,`${sname(d)} sacrifices ${UPGRADES[m.id].n}: no damage card.`);k()};
  if(inter&&isHuman(d.side))return ask(d.side,'shed','Sacrifice Socket',`${d.name} is dealt a ${C.faceup?'faceup':'facedown'} damage card. Discard ${UPGRADES[m.id].n} instead?`,[{k:'y',l:'Discard the mech'},{k:'n',l:'Take the card'}],a=>a==='y'?go():k());C.faceup&&critRank(C.c)>=2||hullDmg(d)+1>=d.hull?go():k()});
on('bombGone',(t,k)=>{const o=G.ships.find(s=>s.alive&&s.side===t.by&&up(s,'u_artist')&&!once(s,'artist'));if(!o)return k();const l=alive().filter(e=>e.side!==t.by&&polyPointDist(t,corners(e,B(e)))-BOMB_R<=RANGE);if(!l.length)return k();const go=e=>{if(!e)return k();setOnce(o,'artist');mark('artist');lg(o.side,`${sname(e)} is caught by the artist's extra charge: 1 damage.`);dealDamage(e,1,0,null,k)};
  if(isHuman(o.side))return askShip(o.side,'artist','Sanna Quick','Which enemy near the bomb suffers 1 more damage?',l.map(e=>e.id),null,go);go(l.sort((a,b)=>remaining(a)-remaining(b))[0])});
on('afterAttack',(s,d,A,k)=>{if(!(d.alive&&s.alive&&up(d,'u_spite')&&!once(d,'spite')))return k();may(d,'spite','Mech "Spite"',`Roll 1 attack die against ${s.name}? A crit hurts you too.`,'Roll it','No',remaining(d)>1,()=>{setOnce(d,'spite');mark('spite');const f=ATK_FACES[rnd(8)];lg(d.side,`${sname(d)}'s mech strikes back: ${f}.`);if(f!=='hit'&&f!=='crit')return k();dealDamage(s,1,0,d,()=>f==='crit'?dealDamage(d,1,0,null,k):k())},k)});
on('afterAttack',(s,d,A,k)=>{if(!(d.alive&&s.alive&&up(s,'u_masked')&&d.dmg.slice(A.dealt).some(x=>x.up)))return k();const l=d.ups.filter(u=>!u.gone);if(!l.length)return k();const go=u=>{if(!u)return k();useUp(s,'u_masked');u.gone=true;mark('masked');lg(s.side,`${sname(d)} loses ${UPGRADES[u.id].n}.`);k()};
  if(isHuman(s.side))return ask(s.side,'masked','Dorn Falk',`Discard this card to discard 1 upgrade of ${d.name}?`,l.map(u=>({k:u.id,l:UPGRADES[u.id].n})).concat([{k:'-',l:'Keep the card'}]),a=>go(l.find(u=>u.id===a)));const b=l.sort((a,c)=>UPGRADES[c.id].pts-UPGRADES[a.id].pts)[0];go(UPGRADES[b.id].pts>=3?b:null)});
// this box brings its own Talon II and Lancer II, so these pilots fly without the second core box too
for(const k of ['dirge','spotless','riposte','lorne','neva'])PILOTS[k].own=1;
READYX.x14=[rdy('homest+t_nest+u_roof evin+t_pup cadet cadet'),rdy('examiner+t_proto ulric+t_proto dirge+u_breath spotless drill'),rdy('krull+u_minds+u_prophet telk+u_minds+u_hoard lurkvet+u_minds+t_fog+u_tow+u_sink+u_mantle+u_hired')];
TOKW.push(s=>(h=>h&&h.store&&!h.gone?`${h.store} spare shield${h.store>1?'s':''} on ${UPGRADES.u_hoard.n}`:'')(s.ups.find(u=>u.id==='u_hoard')),s=>s.tractor?`tractor ${s.tractor}: ${s.tractor} agility less this round`:'',s=>s.alive&&shuttleOf(s)?`${shuttleOf(s).name} docked: fires to the rear too`:'');
BOXPAGES.push((mv,pic,H)=>[{id:'x14',title:'Expansion: Night work',size:[112,56],blocks:[
  ['row',pic('homestead'),'Homestead','Free Compact. Large, four attack dice, sixteen hull and shields, no agility.'],['row',pic('skiff'),'Skiff','Free Compact. A small shuttle that can ride on the Homestead.'],
  ['row',pic('scow'),'Scow','Outlaws. Large, with a turret. It turns better to the left.'],['row',pic('lurker'),'Lurker','Outlaws. Eight hull and shields on a small base.'],['row',pic('seed'),'Talon Seed','Iron Armada. Quick, with boost, roll and target lock.'],
  ['line','The box also has three Talon II and two Lancer II pilots.']]},
 {id:'x14b',title:'Night work: docking and tractor',size:[112,56],blocks:[
  ['row',mv.dock,'Docked shuttle','With <b>Night Cradle</b> and <b>Night Shuttle</b> the Skiff starts on the Homestead, off the mat.'],
  ['line','Docked, the Homestead also fires to the rear. At the end of combat it may attack with a turret card.'],
  ['line','After a Homestead move you may launch. The Skiff leaves over the rear edge with any move of its dial, then acts and fights.'],
  ['row',mv.tow,'Tractor token','1 agility less until the End phase. The first in a round lets the enemy drag a small ship along a straight 1.'],
  ['row',mv.bomb,'Thermal charge','After all moves, every ship at range 1 suffers 1 damage and gets 1 stress.']]}]);
