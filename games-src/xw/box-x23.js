// ---------- x23: Reload. Three new hulls: ships that load again, jam the enemy and shoot straight down a narrow lane ----------
// From common knowledge, not in the card list: the rear arc of the Cradle. The limits of two cards (cannons up to 2 points; agility below the card's cost) are read, not sourced
EXPS.push({k:'x23',n:'Reload',d:'Harbinger, Stinger and Cradle: reloading, jam tokens, a narrow lane of fire and a second shuttle to dock.'});
Object.assign(SHIPS,{
  harbinger:{n:'Harbinger gunboat',model:'harbinger',ex:'x23',fac:1,atk:2,agi:2,hull:4,sh:3,acts:['F','TL','SA','RE'],title:1,nw:'slams, and loads its missiles again',dial:dialFrom([[0,0,0,0,0,0],[0,1,2,1,0,0],[1,2,2,2,1,0],[1,1,1,1,1,0],[0,0,3,0,0,0]])},
  stinger:{n:'Stinger heavy fighter',model:'stinger',ex:'x23',fac:2,atk:3,agi:1,hull:6,sh:2,acts:['F','TL','BR','RE'],title:1,lane:1,nw:'straight ahead nobody can use tokens to defend',dial:dialFrom([[0,0,0,0,0,0],[3,1,2,1,3,0],[3,2,2,2,3,0],[1,1,2,1,1,0],[0,0,0,0,0,3]])},
  cradle:{n:'Cradle shuttle',model:'cradle',ex:'x23',fac:0,arc:'A',atk:2,agi:2,hull:4,sh:1,acts:['F','TL','CO'],title:1,nw:'a small shuttle that commands others',dial:dialFrom([[0,0,0,0,0,0],[0,1,2,1,0,0],[1,2,2,2,1,0],[3,1,2,1,3,3],[0,0,3,0,0,0]])}});
addBox('x23',{
  holt:{n:'Major Holt',ship:'harbinger',ps:7,pts:26,u:['T','Tp','Ms'],uniq:1,ab:'holt',t:'While your weapons are switched off, roll 1 more defense die.'},
  sarne:{n:'Lieutenant Sarne',ship:'harbinger',ps:5,pts:24,u:['T','Tp','Ms'],uniq:1,ab:'sarne',t:'When your weapons are switched off, if you have no stress, you may take 1 stress token to switch them on again.'},
  rhogun:{n:'Row Squadron Gunboat',ship:'harbinger',ps:4,pts:21,u:['T','Tp','Ms']},
  nugun:{n:'Night Squadron Gunboat',ship:'harbinger',ps:2,pts:18,u:['Tp','Ms']},
  skarn:{n:'Skarn Ibex',ship:'stinger',ps:8,pts:27,u:['T','Tp','Ms','Il','SM'],uniq:1,ab:'skarn',t:'After you attack, each enemy straight ahead at range 1-3 suffers 1 damage or loses all focus and evade tokens. Its owner chooses.'},
  ecke2:{n:'Tarrin Ecke',ship:'stinger',ps:7,pts:25,u:['T','Tp','Ms','Il','SM'],uniq:1,ab:'ecke2',t:'At the start of combat, you may lock an enemy straight ahead at range 1-3.'},
  cartace:{n:'Cartel Executioner',ship:'stinger',ps:5,pts:24,u:['T','Tp','Ms','Il','SM']},
  cartbr:{n:'Cartel Brute Pilot',ship:'stinger',ps:3,pts:22,u:['Tp','Ms','Il','SM']},
  garro2:{n:'Garro Stane',ship:'cradle',ps:9,pts:20,u:['T','C','M'],uniq:1,ab:'garro2',t:'When it is the turn of an enemy in your firing arc at range 1-3 to attack, you may take 1 stress token: it cannot spend tokens to change its attack dice.'},
  evin2:{n:'Evin Tull',ship:'cradle',ps:5,pts:17,u:['T','C','M'],uniq:1,uid:'evin',ab:'evin',t:'When defending while stressed, you may change up to 2 focus results to evades.'},
  boll2:{n:'Gar Boll',ship:'cradle',ps:3,pts:16,u:['C','M'],uniq:1,uid:'boll',ab:'boll',t:'When defending, your evades may cancel crits before hits.'},
  clerk:{n:'Unit Clerk-Five',ship:'cradle',ps:1,pts:15,u:['C','M'],uniq:1,ab:'clerk',t:'When you command a ship, you may take 2 stress tokens to remove 1 stress token from it first.'}},{
  t_assault:{n:'Gunner\'s Frame',slot:'Ti',pts:1,ship:'harbinger',addSlots:['Ca','Ca'],t:'You gain two cannon slots. Cannons of up to 2 points may fire while your weapons are switched off.'},
  t_arsenal:{n:'Rocket Frame',slot:'Ti',pts:2,ship:'harbinger',addSlots:['Tp','Ms'],t:'You gain a torpedo and a missile slot. Torpedoes and missiles may fire at a locked ship while your weapons are switched off.'},
  t_enforce:{n:'Cartel Enforcer',slot:'Ti',pts:1,ship:'stinger',uniq:1,t:'After you defend, if the attacker is straight ahead of you, it gets 1 stress token.'},
  t_nest2:{n:'Second Cradle',slot:'Ti',pts:0,ship:'homestead',uniq:1,t:'A friendly Cradle with the title Second Shuttle starts docked on you. It may launch after you fly a maneuver.'},
  t_pup2:{n:'Second Shuttle',slot:'Ti',pts:0,ship:'cradle',uniq:1,t:'While docked, your mother ship also fires its primary weapon to the rear, and may take a free command action at the end of the Activation phase.'},
  u_jambeam:{n:'Jammer Beam',slot:'Ca',pts:1,t:'Attack 3, range 1-2. On a hit the defender gets 1 jam token. Then cancel all dice.',wpn:WPN(3,[1,2],{fx:'jam',soft:(s,d)=>(d.focus||d.evade)&&!d.jam&&friendsOf(s).some(o=>!o.fired)?1.1:.3})},
  u_linked:{n:'Coupled Battery',slot:'Ca',pts:2,small:1,lim:1,t:'When attacking with your primary weapon or a cannon, you may reroll 1 attack die.'},
  u_salvo:{n:'Drenching Fire',slot:'T',pts:1,t:'After your torpedo or missile attack misses, each ship at range 1 of the defender with agility below the point cost of that card rolls 1 attack die and suffers the hit or crit.'},
  u_cyber:{n:'Black Market Implants',slot:'Il',pts:1,t:'When it is your turn to fly, you may discard this card and take 1 stress token: this round you may act and fly red maneuvers while stressed.'},
  u_wrath:{n:'Scarred Apprentice',slot:'C',pts:3,uniq:1,fac:2,t:'When attacking without stress, you may take any number of stress tokens to reroll as many dice. After an attack that hits, remove 1 stress token.'},
  u_courier:{n:'Errand Droid',slot:'C',pts:0,lim:1,t:'When ships are placed, your pilot skill counts as 0 or 8.'},
  u_junkm:{n:'Mech "Strip Mine"',slot:'M',pts:1,uniq:1,t:'Action: discard another of your upgrade cards to recover 1 shield.'},
  u_assistm:{n:'Mech "Helmsman"',slot:'M',pts:1,t:'You cannot attack ships outside your front arc. After a maneuver without touching anything, if no enemy is ahead at range 1-3, you may take a free boost or barrel roll.'},
  u_scramble:{n:'Static Missiles',slot:'Ms',pts:2,t:'Attack (target lock): discard this card, keep the lock. Attack 3, range 2-3. On a hit the defender and each ship at range 1 of it get 1 jam token. Then cancel all dice.',wpn:WPN(3,[2,3],{need:'TL',discard:1,fx:'jamall',soft:.4})},
  u_rogue5:{n:'Salvaged Mech "Turncoat"',slot:'SM',pts:0,uniq:1,t:'You may lock and attack friendly ships.'}});
// ---- jam: the token goes together with a focus token, an evade token or a lock of the ship ----
const jamHas=s=>[['focus',s.focus>0],['evade',s.evade>0],['lock',!!s.tl]].filter(x=>x[1]).map(x=>x[0]);
function jamCheck(s,k){const l=s.jam>0?jamHas(s):[];if(!l.length||!s.alive)return k();const go=t=>{s.jam--;if(t==='lock'){s.tl=s.tl2||null;s.tl2=null}else s[t]--;mark('jamhit');lg(s.side,`The jamming costs ${sname(s)} ${t==='lock'?'its lock':t==='focus'?'a focus token':'an evade token'}.`);jamCheck(s,k)};if(l.length<2)return go(l[0]);
  if(isHuman(s.side))return ask(s.side,'jam','Jammed',`${s.name} is jammed. What does it lose?`,l.map(t=>({k:t,l:{focus:'A focus token',evade:'An evade token',lock:'Its target lock'}[t]})),go);go(shotsNow(s).length&&!inDanger(s)?l.find(t=>t!=='focus'):l.find(t=>t==='lock')||l[0])}
function giveJam(s,k){s.jam=(s.jam||0)+1;mark('jam');lg(s.side,`${sname(s)} is jammed.`);fx('token',{id:s.id,k2:'lock'});jamCheck(s,k)}
HITFX.jam=(s,d,A,r,k)=>giveJam(d,k);HITFX.jamall=(s,d,A,r,k)=>seqEach(alive().filter(o=>!o.token&&(o===d||within(o,d,1))),(o,nx)=>giveJam(o,nx),k);
on('focusIf',s=>s.jam>0);on('focused',(s,k)=>jamCheck(s,k));on('acted',(s,a,was,k)=>jamCheck(s,k));on('locked',(s,t,k)=>jamCheck(s,k));on('startCombat',(s,k)=>jamCheck(s,k));
TOKW.push(s=>s.jam?`jammed ${s.jam}: the next focus, evade or lock is lost`:'',s=>s.flags.disarm?'weapons off: no attack this round':'');
// ---- reload, and what may still fire with the weapons off ----
const spent=s=>s.ups.filter(u=>u.gone&&['Tp','Ms'].includes(UPGRADES[u.id].slot));
on('acts',(s,o)=>{const done=a=>(s.doneR||[]).includes(a);if(onBar(s,'RE')&&!done('RE')&&!crit(s,'noact')&&spent(s).length)o.push({a:'RE',l:'Reload',d:'Your spent torpedoes and missiles are ready again. No attack this round.',ai:!isHuman(s.side)&&!shotsNow(s).length});
  if(up(s,'u_junkm')&&s.sh<s.shMax){const l=s.ups.filter(u=>!u.gone&&u.id!=='u_junkm');if(l.length)o.push({a:'SM',l:'Mech "Strip Mine"',d:UPGRADES.u_junkm.t,opts:l.map(u=>({u:u.id,l:`Scrap ${UPGRADES[u.id].n}`})),ai:(i=>!isHuman(s.side)&&!shotsNow(s).length&&i>=0?i:null)(l.findIndex(u=>UPGRADES[u.id].pts<=1&&!UPGRADES[u.id].wpn))})}});
ACTS.RE=(s,x,rec,k)=>{const l=spent(s);if(!l.length)return false;rec();l.forEach(u=>{u.gone=false});s.flags.disarm=true;mark('reload');lg(s.side,`${sname(s)} reloads ${l.map(u=>UPGRADES[u.id].n).join(' and ')}: no attack this round.`);k();return true};
ACTS.SM=(s,i,rec,k)=>{const u=s.ups.filter(u=>!u.gone&&u.id!=='u_junkm')[i];if(!u)return false;rec();u.gone=true;s.sh++;mark('junkm');fx('shield',{id:s.id,n:0});lg(s.side,`${sname(s)} scraps ${UPGRADES[u.id].n} for a shield.`);k();return true};
on('armed',(s,w,o)=>{if(!w||w.ui==null)return false;const U=UPGRADES[s.ups[w.ui].id];return up(s,'t_assault')&&U.slot==='Ca'&&U.pts<=2||up(s,'t_arsenal')&&(U.slot==='Tp'||U.slot==='Ms')&&!!lockBy(s,o)});
on('acted',(s,a,was,k)=>{if((a!=='SA'&&a!=='RE')||!s.flags.disarm||!pilotHas(s,'sarne')||s.stress||!s.alive)return k();may(s,'sarne',s.name,'Take 1 stress token to switch your weapons on again?','Switch them on','No',shotsNow(s).length>0,()=>{s.flags.disarm=false;mark('sarne');addStress(s);lg(s.side,`${sname(s)} brings the guns back at once.`);k()},k)});
on('defDice',(s,d)=>pilotHas(d,'holt')&&d.flags.disarm?1:0);
// ---- the lane straight ahead ----
const inLane=(s,o)=>(x=>!!x&&rangeOf(x.d)<=3)(arcReach(s,B(s),o,B(o),'B'));
on('dmodsEnd',(o,A,s,d)=>{if(SHIPS[s.type].lane&&inLane(s,d)){for(let i=o.length;i--;)if(o[i].k==='focus'||o[i].k==='evade')o.splice(i,1)}});
on('afterAttack',(s,d,A,k)=>{if(!s.alive||!pilotHas(s,'skarn'))return k();seqEach(enemiesOf(s).filter(o=>!o.token&&inLane(s,o)),(o,nx)=>{mark('skarn');const hurt=()=>{lg(o.side,`${sname(o)} takes the burst: 1 damage.`);dealDamage(o,1,0,s,nx)},lose=()=>{o.focus=o.evade=0;lg(o.side,`${sname(o)} drops all focus and evade tokens.`);nx()};if(isHuman(o.side))return ask(o.side,'skarn',o.name,`${s.name} rakes the lane: suffer 1 damage or lose all focus and evade tokens?`,[{k:'d',l:'1 damage'},{k:'t',l:`Lose tokens (${o.focus+o.evade})`}],a=>a==='d'?hurt():lose());lose()},k)});
on('startCombat',(s,k)=>{if(!pilotHas(s,'ecke2'))return k();const l=enemiesOf(s).filter(o=>!o.token&&inLane(s,o)&&!lockOn(s,o));if(!l.length)return k();const go=o=>{if(!o)return k();mark('ecke2');lg(s.side,`${sname(s)} locks ${sname(o)} dead ahead.`);acquireLock(s,o,k)};if(isHuman(s.side))return askShip(s.side,'ecke2',s.name,'Lock which enemy straight ahead?',l.map(o=>o.id),'Nobody',go);go(l[0])});
on('afterAttack',(s,d,A,k)=>{if(d.alive&&s.alive&&up(d,'t_enforce')&&inLane(d,s)){mark('enforce');addStress(s);lg(d.side,`${sname(d)} stares ${sname(s)} down: 1 stress.`)}k()});
// ---- pilots and cards ----
on('instead',(s,k)=>{const o=enemiesOf(s).find(o=>pilotHas(o,'garro2')&&!o.stress&&within(s,o,3)&&inArcs(o,s)&&!s.fired&&!G.bonus&&weaponsFor(s).length&&(s.focus||s.tl||s.evade));if(!o||s.numbT===G.round)return k();may(o,'garro2',o.name,`${s.name} is about to attack. Take 1 stress token so that it cannot spend tokens on its dice?`,'Do it','No',s.focus>0,()=>{s.numbT=G.round;addStress(o);mark('garro2');lg(o.side,`${sname(o)} breaks the focus of ${sname(s)}.`);flushStress(k)},k)});
on('amodsEnd',(o,A,s)=>{if(s.numbT===G.round&&!A.gun)for(let i=o.length;i--;)if(['focus','tl','calc','guide','esme','omend','vika','odessa'].includes(o[i].k))o.splice(i,1)});
on('commanded',(s,t,k)=>{if(!pilotHas(s,'clerk')||!t.stress)return k();may(s,'clerk',s.name,`Take 2 stress tokens to remove 1 from ${t.name}?`,'Do it','No',!s.stress&&t.stress===1&&shotsNow(t).length>0,()=>{mark('clerk');addStress(s,2);dropStress(t);flushStress(k)},k)});
DOCKS.push(['t_nest2','t_pup2']);on('endActivation',(s,k)=>{const c=shuttleOf(s);if(!c||!up(c,'t_pup2'))return k();offerFree(s,a=>a.a==='CO','pup2','Second Shuttle',`${s.name} may take a free command action.`,ok=>{if(ok)mark('pup2');k()},['CO'])});
on('amods',(o,A,s,d)=>{if(pilotHas(d,'hex')||!up(s,'u_linked')||A.used.includes('linked')||!rerollPool('all').length||!(A.w==='P'||UPGRADES[s.ups[A.ups].id].slot==='Ca'))return;o.push({k:'linked',l:'Coupled Battery: reroll 1 die',d:'Reroll 1 attack die.',ai:reAI(s,'linked')})});
ARER.linked=()=>({max:1,pool:rerollPool('all')});
on('afterAttack',(s,d,A,k)=>{const U=A.w!=='P'&&UPGRADES[s.ups[A.ups].id];if(A.hit||!upT(s,'u_salvo')||!U||U.slot!=='Tp'&&U.slot!=='Ms')return k();const l=alive().filter(o=>o!==d&&within(o,d,1)&&agility(o)<U.pts);if(l.length)mark('salvo');seqEach(l,(o,nx)=>{const f=ATK_FACES[rnd(8)];lg(o.side,`${sname(o)} is drenched in stray fire: ${f}.`);f==='hit'||f==='crit'?dealDamage(o,f==='hit'?1:0,f==='crit'?1:0,s,nx):nx()},k)});
on('before',(s,k)=>{if(!up(s,'u_cyber'))return k();may(s,'cyber','Black Market Implants','Discard this card and take 1 stress token? This round stress does not stop your actions and red maneuvers.','Use them','Keep the card',s.stress>0&&exColor(s,dialOf(s)[s.dial]||{c:'w'}).c==='r',()=>{useUp(s,'u_cyber');setOnce(s,'cyber');mark('cyber');addStress(s);k()},k)});
on('actStress',s=>once(s,'cyber'));on('redStress',s=>once(s,'cyber'));
on('amods',(o,A,s,d)=>{if(!pilotHas(d,'hex')&&up(s,'u_wrath')&&!s.stress&&!A.used.includes('wrath')&&rerollPool('all').length)o.push({k:'wrath',l:'Scarred Apprentice: reroll for stress',d:'1 stress token for each die.',ai:reAI(s,'wrath')})});ARER.wrath=(A,s)=>({max:isHuman(s.side)?99:2,pool:rerollPool('all'),after:n=>{mark('wrath');addStress(s,n)}});
on('afterAttack',(s,d,A,k)=>{if(A.hit&&s.alive&&s.stress&&up(s,'u_wrath')){dropStress(s);mark('wrath2');lg(s.side,`${sname(s)} feeds on the hit: 1 stress gone.`)}k()});
on('preDeploy',(s,k)=>{if(!up(s,'u_courier'))return k();const go=n=>{s.flags.dps=n;mark('courier');lg(s.side,`${sname(s)} is placed as skill ${n}.`);k()};if(isHuman(s.side))return ask(s.side,'courier','Errand Droid',`When is ${s.name} placed?`,[{k:'0',l:'As skill 0: early'},{k:'8',l:'As skill 8: late'}],a=>go(+a));go(8)});
on('frontOnly',s=>up(s,'u_assistm'));
on('flown',(s,m,green,k)=>{if(!up(s,'u_assistm')||s.bumped||s.rockHit||s.flags.deb||enemiesOf(s).some(e=>inFront(s,e)&&within(e,s,3)))return k();offerFree(s,a=>a.a==='BO'||a.a==='BR','assistm','Mech "Helmsman"',`${s.name} may take a free boost or barrel roll.`,ok=>{if(ok)mark('assistm');k()},['BO','BR'])});
on('foes',(l,s)=>up(s,'u_rogue5')&&isHuman(s.side)?l.concat(friendsOf(s)):l);on('locks',(l,s)=>up(s,'u_rogue5')&&isHuman(s.side)?l.concat(friendsOf(s).filter(o=>within(o,s,3)).map(o=>o.id)):l);
READYX.x23=[rdy('garro2+u_adren+u_junkm evin2+u_will+u_spot boll2+u_courier clerk+u_sab+u_assistm cadet+u_plasma'),rdy('holt+u_salvo+t_arsenal+u_plasma+u_scramble sarne+t_assault+u_jambeam+u_linked rhogun+t_assault+u_ionlance drill'),rdy('skarn+t_enforce+u_adren ecke2 cartace cartbr')];
BOXPAGES.push((mv,pic,H)=>[{id:'x23',title:'Expansion: Reload',size:[112,56],blocks:[
  ['row',pic('harbinger'),'Harbinger','Iron Armada. A gunboat that slams and reloads.'],['row',pic('stinger'),'Stinger','Outlaws. A heavy fighter with a deadly lane straight ahead.'],['row',pic('cradle'),'Cradle','Free Compact. A small shuttle that commands others and fires to the rear too. It can dock on a Homestead.'],
  ['heading','Reload'],['line','An action: your spent torpedoes and missiles are ready again. Your weapons are off this round.']]},
 {id:'x23b',title:'Reload: jamming and the lane',size:[112,56],blocks:[
  ['row',mv.ion,'Jam token','As soon as the ship also has a focus token, an evade token or a lock, it loses the jam token and one of those, its owner chooses.'],
  ['line','<b>The lane</b> is 15 mm wide, straight ahead to range 3. A ship in the lane of a Stinger that attacks it cannot spend focus or evade tokens to defend.'],
  ['line','<b>Weapons off</b>: no attack this round. Two refits of the Harbinger let some cards fire all the same.'],['line','<b>Mech "Turncoat"</b> lets you attack your own ships.']]}]);
