// ---------- x24: Bomb run. The Talon Whisper and a slow bomber full of charges ----------
// From common knowledge, not in the card list: Hunter's Eye works when an enemy's turn to attack comes
EXPS.push({k:'x24',n:'Bomb run',d:'Talon Whisper and Bastion: charges to spare, bombs thrown ahead, and tricks between the asteroids.'});
Object.assign(SHIPS,{
  whisper:{n:'Talon Whisper',model:'whisper',ex:'x24',fac:1,atk:3,agi:3,hull:4,sh:2,acts:['F','TL','BR','BO'],title:1,nw:'fast, half rolls at speed 3',dial:dialFrom([[0,0,0,0,0,0],[1,0,0,0,1,0],[2,2,2,2,2,0],[1,2,2,2,1,0,0,0,3,3],[0,0,2,0,0,3],[0,0,2,0,0,0]])},
  fortress:{n:'Bastion heavy bomber',model:'fortress',ex:'x24',fac:0,base:'L',arc:'T',atk:2,agi:1,hull:9,sh:3,acts:['F','TL'],title:1,nw:'large, a turret and two bomb bays',dial:dialFrom([[0,0,3,0,0,0],[3,2,2,2,3,0],[1,1,2,1,1,0],[0,1,1,1,0,0]])}});
addBox('x24',{
  kestan2:{n:'Lord Kestan',ship:'whisper',ps:9,pts:35,u:['T','Sy','Te'],uniq:1,uid:'kestan',ab:'kestan',t:'The first time an attack hits you each round, the attacker gets the condition Dark Omen.'},
  hush:{n:'"Hush"',ship:'whisper',ps:7,pts:31,u:['T','Sy','Te'],uniq:1,ab:'hush',t:'When your attack is obstructed, the defender rolls 2 fewer defense dice.'},
  veteran24:{n:'Testbed Pilot',ship:'whisper',ps:6,pts:29,u:['T','Sy','Te']},
  proving:{n:'Proving Pilot',ship:'whisper',ps:4,pts:26,u:['Sy','Te']},
  redlead:{n:'Cinder Leader',ship:'fortress',ps:7,pts:29,u:['Bo','Bo','Sy','Te'],uniq:1,ab:'redlead',t:'When attacking, you may spend 1 hit or crit result to give the defender the condition Rattled.'},
  coblead:{n:'Azure Leader',ship:'fortress',ps:6,pts:28,u:['Bo','Bo','Sy','Te'],uniq:1,ab:'coblead',t:'When attacking, if the defender is at range 1 of a bomb, it rolls 1 fewer defense die.'},
  redspec:{n:'Rust Specialist',ship:'fortress',ps:4,pts:27,u:['Bo','Bo','Sy','Te'],uniq:1,ab:'redspec',t:'When you drop a bomb after showing your dial, you may put it anywhere touching your ship.'},
  redsq:{n:'Scarlet Squadron Bomber',ship:'fortress',ps:1,pts:25,u:['Bo','Bo','Sy','Te']}},{
  u_silos:{n:'Deep Magazines',slot:'Bo',pts:2,ship:'fortress',t:'Your other bomb cards each get 3 spare charges.'},
  u_lob:{n:'Lobbing Computer',slot:'Sy',pts:1,t:'You may throw a bomb ahead along the straight 5 instead of dropping it. Not for bombs that need an action.'},
  t_van:{n:'Lead Interceptor',slot:'Ti',pts:2,ship:'whisper',uniq:1,t:'When attacking the only enemy in your firing arc at range 1-3, you may reroll 1 attack die. When defending, you may discard this card to reroll all your defense dice.'},
  u_primed:{n:'Steady Reticle',slot:'Te',pts:2,t:'You can have only 1 focus token, and you keep it between rounds.'},
  t_crossf:{n:'Crossing Fire',slot:'Ti',pts:2,ship:'fortress',t:'When defending, if another friendly New Guard ship is at range 1-2 of the attacker, you may add 1 focus result.'},
  m_plating:{n:'Blast Plating',slot:'Mo',pts:1,ship:'fortress',t:'When a friendly bomb goes off, you may ignore it. Then roll 1 attack die: on a hit, discard this card.'},
  u_debris:{n:'Rock Hopper',slot:'T',pts:2,small:1,t:'Action: take 1 evade token for each obstacle at range 1, up to 2.'},
  u_tracker:{n:'Hunter\'s Eye',slot:'Te',pts:3,small:1,t:'When it is the turn of an enemy in your firing arc at range 1-2 to attack, you may spend your lock on it to take a free boost or barrel roll from your action bar.'}});
CONDN.rattled={n:'Rattled',t:'The next time a bomb damages this ship, it suffers 1 extra crit; then this goes. An action and 1 attack die with a hit or focus remove it.'};
PILOTS.kestan2.own=1;
// ships of the New Guard: the part of the Free Compact that came with the later waves
const newGuard=s=>['lancer2','dropship','fortress'].includes(s.type)||s.type==='hauler'&&PILOTS[s.pilot].ex==='x18';
// ---- dice ----
const nearBomb=d=>G.bombs.some(t=>Math.max(0,polyPointDist(t,corners(d,B(d)))-BOMB_R)<=RANGE);
on('defDice',(s,d,bonus,rg,obs)=>(obs&&pilotHas(s,'hush')?-2:0)-(pilotHas(s,'coblead')&&nearBomb(d)?1:0));
const onlyInArc=(s,d)=>up(s,'t_van')&&enemiesOf(s).filter(o=>!o.token&&within(o,s,3)&&inArcs(s,o)).map(o=>o.id).join()===d.id;
on('amods',(o,A,s,d)=>{if(pilotHas(s,'redlead')&&!A.used.includes('redlead')&&!hasCond(d,'rattled')&&A.dice.some(f=>f==='hit'||f==='crit'))o.push({k:'redlead',l:'Rattle the defender',d:'Spend 1 hit or crit: the defender gets Rattled.',ai:!isHuman(s.side)&&A.dice.includes('hit')&&s.ups.some(u=>!u.gone&&UPGRADES[u.id].bomb)&&within(s,d,2)});
  if(!pilotHas(d,'hex')&&onlyInArc(s,d)&&!A.used.includes('van')&&rerollPool('all').length)o.push({k:'van',l:'Lead Interceptor: reroll 1 die',d:'Reroll 1 attack die.',ai:reAI(s,'van')})});
AMOD.redlead=(A,s,d,k)=>{const f=A.dice.includes('hit')?'hit':'crit',i=A.dice.indexOf(f);A.dice.splice(i,1);A.rr.splice(i,1);giveCond(d,'rattled',s.id);lg(s.side,`${sname(s)} gives up a ${f} to rattle ${sname(d)}.`);k()};
ARER.van=()=>({max:1,pool:rerollPool('all')});
on('dmods',(o,A,s,d)=>{if(up(d,'t_van')&&!A.used.includes('vandef')&&defPool('all').length)o.push({k:'van',l:'Lead Interceptor: reroll all dice',d:'Discard the card. Every defense die is rolled again.',ai:!isHuman(d.side)&&!A.def.includes('evade')&&A.def.length>1&&(!d.focus||!A.def.includes('focus'))});
  if(up(d,'t_crossf')&&!A.used.includes('crossf')&&friendsOf(d).some(f=>newGuard(f)&&within(f,s,2)))o.push({k:'crossf',l:'Crossing Fire: add a focus',d:'Add 1 focus result.',ai:!isHuman(d.side)&&d.focus>0})});
DMOD.van=(A,s,d,k)=>{A.used.push('vandef');useUp(d,'t_van');for(const i of defPool('all')){A.def[i]=DEF_FACES[rnd(8)];A.rrd[i]=true}lg(d.side,`${sname(d)} burns the title to reroll every die: ${diceText(A.def)}.`);k()};DMOD.crossf=(A,s,d,k)=>addDef(A,d,'focus',k);
// ---- bombs ----
on('squads',()=>{for(const s of G.ships)if(up(s,'u_silos'))for(const u of s.ups)if(u.id!=='u_silos'&&UPGRADES[u.id].slot==='Bo')u.spare=(u.spare||0)+3});
on('ways',(o,s,u)=>{if(u&&!UPGRADES[u.id].bomb)return;if(up(s,'u_lob'))o.push({k:'lob',l:'Throw it far ahead',m:{s:5,t:'S',d:0,front:1,why:'lob'}});
  if(pilotHas(s,'redspec'))['Ahead','Ahead left','Left','Behind left','','Behind right','Right','Ahead right'].forEach((l,i)=>{if(l)o.push({k:'at'+i,l:l+', touching the ship',m:{s:0,t:'S',d:0,at:i*Math.PI/4,why:'redspec'}})})});
on('bombSafe',(s,t)=>{if(t.by!==s.side||!up(s,'m_plating'))return false;mark('plating');const f=ATK_FACES[rnd(8)];lg(s.side,`${sname(s)}'s plating takes the blast: ${f}.`);if(f==='hit')useUp(s,'m_plating');return true});
const rattle=(d,k)=>{if(!d.alive||!hasCond(d,'rattled'))return k();dropCond(d,'rattled');mark('rattled');lg(d.side,`${sname(d)} was rattled: 1 more crit.`);const t=G.bombT;G.bombT=null;dealDamage(d,0,1,null,()=>{G.bombT=t;k()})};
on('suffered',(d,i,src,k)=>G.bombT&&i.sh+i.cards>0?rattle(d,k):k());on('bombCard',(d,k)=>rattle(d,k));
// ---- actions ----
const rocksNear=s=>G.rocks.filter(o=>{const Q=rockPoly(o),P=corners(s,B(s));return polyOverlap(P,Q)||Math.min(...P.map(p=>polyPointDist(p,Q)),...Q.map(q=>polyPointDist(q,P)))<=RANGE}).length;
on('acts',(s,o)=>{const me=!isHuman(s.side);if(hasCond(s,'rattled'))o.push({a:'RX',l:'Calm the crew',d:'Roll 1 attack die: a hit or focus removes Rattled.',ai:me&&!shotsNow(s).length&&nearBomb(s)});
  const n=upT(s,'u_debris')?Math.min(2,rocksNear(s)):0;if(n)o.push({a:'DG',l:`Rock Hopper: ${n} evade`,d:UPGRADES.u_debris.t,ai:me&&inDanger(s)&&(n>1||!shotsNow(s).length)})});
ACTS.RX=(s,x,rec,k)=>{rec();const f=ATK_FACES[rnd(8)],ok=f==='hit'||f==='focus';mark('calm');if(ok)dropCond(s,'rattled');lg(s.side,`${sname(s)} rolls ${f}: ${ok?'the crew calms down':'still rattled'}.`);k();return true};
ACTS.DG=(s,x,rec,k)=>{const n=Math.min(2,rocksNear(s));if(!n)return false;rec();s.evade+=n;mark('debris');fx('token',{id:s.id,k2:'evade'});lg(s.side,`${sname(s)} hides among the rocks: ${n} evade.`);k();return true};
// ---- one focus token that stays ----
on('keepFocus',s=>up(s,'u_primed'));on('focusIf',s=>up(s,'u_primed'));on('focused',(s,k)=>{if(up(s,'u_primed')&&s.focus>1){s.focus=1;mark('primed')}k()});
// ---- a free move out of the line of fire ----
on('instead',(s,k)=>{if(s.fired||G.bonus)return k();const o=enemiesOf(s).find(o=>up(o,'u_tracker')&&lockOn(o,s)&&!once(o,'trk')&&within(o,s,2)&&inArcs(o,s)&&freeActs(o,a=>(a.a==='BO'||a.a==='BR')&&onBar(o,a.a)).length);if(!o)return k();
  may(o,'tracker','Hunter\'s Eye',`${s.name} is about to attack. Spend your lock on it to move?`,'Move','No',!shotsNow(o).length&&threatTo(s,s,o,o)>0,()=>{setOnce(o,'trk');dropLock(o,s);mark('tracker');offerFree(o,a=>(a.a==='BO'||a.a==='BR')&&onBar(o,a.a),'tracker2','Hunter\'s Eye',`${o.name}: free boost or barrel roll.`,()=>k(),['BO','BR'])},k)});
READYX.x24=[rdy('redlead+u_silos+u_quake+u_lob redspec+u_silos+u_quake+t_crossf+m_plating redsq+u_silos+u_quake+u_lob+u_primed'),rdy('hush+t_van+u_debris proving+u_primed drill drill slate'),READY[2]];
BOXPAGES.push((mv,pic,H)=>[{id:'x24',title:'Expansion: Bomb run',size:[112,56],blocks:[
  ['row',pic('whisper'),'Talon Whisper','Iron Armada. Quick, well armed, half rolls at speed 3.'],['row',pic('fortress'),'Bastion','Free Compact. A large bomber: a turret and two bomb bays, but slow.'],
  ['heading','Bombs'],['line','<b>Deep Magazines</b>: 3 spare charges on each other bomb card.'],['line','<b>Lobbing Computer</b>: the bomb flies ahead along the straight 5.'],
  ['line','<b>Rattled</b>: the next bomb that damages the ship adds 1 crit. As an action, roll 1 attack die: a hit or focus removes it.'],['line','<b>New Guard</b>: every Lancer II, Dropship and Bastion, and the Longhaul pilots of its box.']]}]);
