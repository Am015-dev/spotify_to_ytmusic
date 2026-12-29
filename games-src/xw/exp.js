// ---------- expansions: waves 1-3 of the 1st edition (numbers exact; names, art and texts original) ----------
EXPS.push({k:'w1',n:'Wave 1: bombers & prime fighters',d:'Anvil bomber, Talon Prime, more Lancer & Talon pilots; turrets, ion, missiles.'},
  {k:'w2',n:'Wave 2: interceptors & big ships',d:'Needle, Razor, the Longhaul freighter and the Warden gunship; bombs, crew, turrets, rear arcs.'},
  {k:'w3',n:'Wave 3: strike craft & shuttles',d:'Keel strike fighter, Kestrel courier, Talon Maul bomber, Herald shuttle; systems, mines.'});
Object.assign(SHIPS,{
  anvil:{n:'Anvil assault bomber',model:'bomber',ex:'w1',fac:0,atk:2,agi:1,hull:5,sh:3,acts:['F','TL'],dial:dialFrom([[0,0,0,0,0,0],[0,1,2,1,0,0],[1,1,2,1,1,0],[3,1,1,1,3,0],[0,0,3,0,0,3]])},
  talonx:{n:'Talon Prime',model:'shard',scale:1.15,ex:'w1',fac:1,atk:2,agi:3,hull:3,sh:2,acts:['F','TL','BR','E'],dial:dialFrom([[0,0,0,0,0,0],[0,2,0,2,0,0],[1,1,2,1,1,0],[1,1,2,1,1,0],[0,0,1,0,0,3],[0,0,1,0,0,0]])},
  needle:{n:'Needle interceptor',model:'needle',ex:'w2',fac:0,atk:2,agi:3,hull:2,sh:2,acts:['F','TL','BO','E'],dial:dialFrom([[0,0,0,0,0,0],[1,0,0,0,1,0],[2,2,2,2,2,0],[1,1,2,1,1,3],[0,0,2,0,0,0],[0,0,2,0,0,3]])},
  razor:{n:'Razor interceptor',model:'razor',ex:'w2',fac:1,atk:3,agi:3,hull:3,sh:0,acts:['F','BR','BO','E'],dial:dialFrom([[0,0,0,0,0,0],[1,0,0,0,1,0],[2,2,2,2,2,0],[1,1,2,1,1,3],[0,0,2,0,0,0],[0,0,1,0,0,3]])},
  hauler:{n:'Longhaul freighter',model:'freighter',ex:'w2',fac:0,base:'L',arc:'T',atk:3,agi:1,hull:8,sh:5,acts:['F','TL'],title:1,dial:dialFrom([[0,0,0,0,0,0],[1,2,2,2,1,0],[1,1,2,1,1,0],[0,1,1,1,0,3],[0,0,1,0,0,3]])},
  warden:{n:'Warden gunship',model:'gunship',ex:'w2',fac:1,base:'L',arc:'A',atk:3,agi:2,hull:6,sh:4,acts:['F','TL','E'],title:1,dial:dialFrom([[0,0,0,0,0,0],[0,2,2,2,0,0],[1,1,2,1,1,0],[1,1,1,1,1,3],[0,0,1,0,0,3]])},
  keel:{n:'Keel strike fighter',model:'wedge',ex:'w3',fac:0,atk:3,agi:1,hull:3,sh:5,acts:['F','TL','BR'],dial:dialFrom([[0,0,0,0,0,0],[3,2,2,2,3,0],[1,1,2,1,1,3],[0,3,1,3,0,0],[0,0,3,0,0,0]])},
  kestrel:{n:'Kestrel courier',model:'hawk',ex:'w3',fac:0,atk:1,agi:2,hull:4,sh:1,acts:['F','TL'],title:1,dial:dialFrom([[0,0,0,0,0],[0,2,2,2,0],[1,1,2,1,1],[0,3,1,3,0],[0,0,3,0,0]])},
  maul:{n:'Talon Maul bomber',model:'maul',ex:'w3',fac:1,atk:2,agi:2,hull:6,sh:0,acts:['F','TL','BR'],dial:dialFrom([[0,0,0,0,0,0],[0,1,2,1,0,0],[3,2,2,2,3,0],[1,1,2,1,1,0],[0,0,1,0,0,0],[0,0,0,0,0,3]])},
  herald:{n:'Herald shuttle',model:'shuttle',ex:'w3',fac:1,base:'L',atk:3,agi:1,hull:5,sh:5,acts:['F','TL'],title:1,dial:dialFrom([[0,0,3,0,0],[0,2,2,2,0],[3,1,2,1,3],[0,3,1,3,0]])}});
SHIPS.lancer.fac=0;SHIPS.talon.fac=1;
Object.assign(PILOTS,{
  wren:{n:'Wren Talvo',ship:'lancer',ex:'w1',ps:9,pts:29,u:['T','Tp','M'],uniq:1,ab:'wren',t:'When attacking, reduce the defender\'s agility by 1 (minimum 0).'},
  garrick:{n:'Garrick Dray',ship:'lancer',ex:'w1',ps:6,pts:26,u:['Tp','M'],uniq:1,ab:'garrick',t:'After you spend a focus token, you may pass it to another friendly ship at range 1-2 instead of discarding it.'},
  ironsq:{n:'Iron Squadron Pilot',ship:'anvil',ps:4,pts:20,u:['Tu','Tp','Tp','M']},
  brannoc:{n:'Brannoc Dale',ship:'anvil',ps:6,pts:23,u:['Tu','Tp','Tp','M'],uniq:1,ab:'brannoc',t:'After you acquire a target lock, choose another friendly ship at range 1-2: it may acquire a target lock at once.'},
  horace:{n:'Horace Venn',ship:'anvil',ps:8,pts:25,u:['Tu','Tp','Tp','M'],uniq:1,ab:'horace',t:'When attacking at range 2-3, you may reroll any of your blank results.'},
  rustsq:{n:'Rust Squadron Pilot',ship:'anvil',ps:2,pts:18,u:['Tu','Tp','Tp','M']},
  gutter:{n:'"Gutter"',ship:'talon',ex:'w1',ps:5,pts:15,u:[],uniq:1,ab:'gutter',t:'When attacking at range 1, you may change 1 of your hit results to a crit.'},
  shiv:{n:'"Shiv"',ship:'talon',ex:'w1',ps:6,pts:16,u:[],uniq:1,ab:'shiv',t:'When attacking from outside the defender\'s firing arc, roll 1 additional attack die.'},
  wailer:{n:'"Wailer"',ship:'talon',ex:'w1',ps:8,pts:18,u:['T'],uniq:1,ab:'wailer',t:'When another friendly ship at range 1 attacks with its primary weapon, it may reroll 1 attack die.'},
  varn:{n:'Varn Kessik',ship:'talonx',ps:7,pts:27,u:['T','Ms'],uniq:1,ab:'varn',t:'When your attack deals a faceup damage card, draw 3 instead, deal the one you choose and discard the others.'},
  galesq:{n:'Gale Squadron Pilot',ship:'talonx',ps:2,pts:21,u:['Ms']},
  squallsq:{n:'Squall Squadron Pilot',ship:'talonx',ps:4,pts:23,u:['Ms']},
  castigan:{n:'Lord Castigan',ship:'talonx',ps:9,pts:29,u:['T','Ms'],uniq:1,uid:'castigan',ab:'castigan',t:'During your action step you may take 2 actions.'},
  tamsin:{n:'Tamsin Coe',ship:'needle',ps:8,pts:26,u:['T','Ms'],uniq:1,ab:'tamsin',t:'You may take actions even while you have stress tokens.'},
  arlo:{n:'Arlo Crane',ship:'needle',ps:6,pts:23,u:['Ms'],uniq:1,ab:'arlo',t:'You may attack an enemy ship in your firing arc that you are touching.'},
  jadesq:{n:'Jade Squadron Pilot',ship:'needle',ps:3,pts:19,u:['T','Ms']},
  testfl:{n:'Test Flight Pilot',ship:'needle',ps:1,pts:17,u:['Ms']},
  primew:{n:'Prime Wing Pilot',ship:'razor',ps:1,pts:18,u:[]},
  vengsq:{n:'Vengeance Squadron Pilot',ship:'razor',ps:3,pts:20,u:[]},
  fangsq:{n:'Fang Squadron Pilot',ship:'razor',ps:4,pts:21,u:['T']},
  grudge:{n:'"Grudge"',ship:'razor',ps:5,pts:23,u:[],uniq:1,ab:'grudge',t:'When your damage reaches your hull, you are not destroyed until the end of the combat phase.'},
  tarn:{n:'Tarn Vessor',ship:'razor',ps:7,pts:25,u:['T'],uniq:1,ab:'tarn',t:'After you attack, you may take a free boost or barrel roll action.'},
  sorin:{n:'Sorin Vael',ship:'razor',ps:9,pts:27,u:['T'],uniq:1,ab:'sorin',t:'When you receive a stress token, you may also take a focus token.'},
  fringe:{n:'Fringe Runner',ship:'hauler',ps:1,pts:27,u:['C','C'],ov:{atk:2,agi:1,hull:6,sh:4}},
  grawl:{n:'Grawl',ship:'hauler',ps:5,pts:42,u:['T','Ms','C','C'],uniq:1,uid:'grawl',ab:'grawl',t:'When you are dealt a faceup damage card, flip it facedown at once without resolving it.'},
  lark:{n:'Lark Castellan',ship:'hauler',ps:7,pts:44,u:['T','Ms','C','C'],uniq:1,ab:'lark',t:'After you fly a green maneuver, another friendly ship at range 1 may take 1 free action from its action bar.'},
  jax:{n:'Jax Harrow',ship:'hauler',ps:9,pts:46,u:['T','Ms','C','C'],uniq:1,ab:'jax',t:'When attacking, you may reroll all of your dice (if you do, you must reroll as many as possible).'},
  kira:{n:'Kira Scald',ship:'warden',ps:7,pts:38,u:['T','Ca','Bo','C','Ms'],uniq:1,ab:'kira',t:'When attacking, the defender receives 1 stress token if it cancels at least 1 crit.'},
  bram:{n:'Bram Voss',ship:'warden',ps:8,pts:39,u:['T','Ca','Bo','C','Ms'],uniq:1,ab:'bram',t:'When you reveal a bank maneuver, you may switch to the other bank of the same speed.'},
  krell:{n:'Krell Tavish',ship:'warden',ps:5,pts:36,u:['Ca','Bo','C','Ms'],uniq:1,ab:'krell',t:'When attacking with a secondary weapon, you may reroll 1 attack die.'},
  tracker:{n:'Bounty Tracker',ship:'warden',ps:3,pts:33,u:['Ca','Bo','C','Ms']},
  oren:{n:'Oren Vask',ship:'keel',ps:8,pts:31,u:['T','Sy','Ca','Tp','Tp'],uniq:1,ab:'oren',t:'When attacking, 1 of your crit results cannot be cancelled by defense dice.'},
  iveth:{n:'Iveth Sarn',ship:'keel',ps:6,pts:28,u:['T','Sy','Ca','Tp','Tp'],uniq:1,ab:'iveth',t:'When attacking or defending with at least 1 stress token, you may reroll 1 of your dice.'},
  dirksq:{n:'Dirk Squadron Pilot',ship:'keel',ps:4,pts:24,u:['Sy','Ca','Tp','Tp']},
  azuresq:{n:'Azure Squadron Pilot',ship:'keel',ps:2,pts:22,u:['Sy','Ca','Tp','Tp']},
  operative:{n:'Compact Operative',ship:'kestrel',ps:2,pts:16,u:['Tu','C']},
  quill:{n:'Quill Marren',ship:'kestrel',ps:4,pts:19,u:['Tu','C'],uniq:1,ab:'quill',t:'At the start of combat, choose another friendly ship at range 1-3: it counts as pilot skill 12 until the phase ends.'},
  kellan:{n:'Kellan Stroud',ship:'kestrel',ps:6,pts:21,u:['T','Tu','C'],uniq:1,ab:'kellan',t:'At the start of combat, you may pass 1 of your focus tokens to another friendly ship at range 1-3.'},
  juno:{n:'Juno Arlen',ship:'kestrel',ps:8,pts:25,u:['T','Tu','C'],uniq:1,ab:'juno',t:'When another friendly ship at range 1-3 attacks, if you have no stress, you may take 1 to give it 1 extra attack die.'},
  cleaver:{n:'Cleaver Squadron Pilot',ship:'maul',ps:2,pts:16,u:['Tp','Tp','Ms','Ms','Bo']},
  hammer:{n:'Hammer Squadron Pilot',ship:'maul',ps:4,pts:18,u:['Tp','Tp','Ms','Ms','Bo']},
  joren:{n:'Captain Joren',ship:'maul',ps:6,pts:22,u:['T','Tp','Tp','Ms','Ms','Bo'],uniq:1,ab:'joren',t:'When another friendly ship at range 1 attacks with a secondary weapon, it may reroll up to 2 attack dice.'},
  rhane:{n:'Major Rhane',ship:'maul',ps:7,pts:26,u:['T','Tp','Tp','Ms','Ms','Bo'],uniq:1,ab:'rhane',t:'When attacking with a secondary weapon, you may stretch its range by 1 (within range 1-3).'},
  kade:{n:'Captain Kade',ship:'herald',ps:8,pts:27,u:['Sy','Ca','C','C'],uniq:1,ab:'kade',t:'When an enemy ship acquires a target lock, it must lock onto you if it can.'},
  varek:{n:'Colonel Varek',ship:'herald',ps:6,pts:26,u:['Sy','Ca','C','C'],uniq:1,ab:'varek',t:'At the start of combat, you may hand your target lock to a friendly ship at range 1 that has none.'},
  orrin:{n:'Captain Orrin',ship:'herald',ps:4,pts:24,u:['Sy','Ca','C','C'],uniq:1,ab:'orrin',t:'When another friendly ship at range 1-2 would receive a stress token, if you have 2 or fewer, you may take it instead.'},
  omega:{n:'Omega Group Pilot',ship:'herald',ps:2,pts:21,u:['Sy','Ca','C','C']}});
// every ship may carry one modification; ships with a title card get a title slot
for(const k in PILOTS){const P=PILOTS[k];if(!P.u.includes('Mo'))P.u.push('Mo');if(SHIPS[P.ship].title&&!P.u.includes('Ti'))P.u.push('Ti');if(!P.ex&&SHIPS[P.ship].ex)P.ex=SHIPS[P.ship].ex}
Object.assign(SLOTN,{Mo:'Modification',Ti:'Title'});
const WPN=(atk,r,o)=>Object.assign({atk,r},o||{});
Object.assign(UPGRADES,{
  u_ionturret:{n:'Ion Pulse Turret',slot:'Tu',pts:5,ex:'w1',t:'Attack 3, range 1-2, any direction. On a hit the target suffers 1 damage and gets an ion token; then cancel all dice.',wpn:WPN(3,[1,2],{arc:'T',ion:1})},
  u_assist:{n:'Mech "Pilot-Assist"',slot:'M',pts:1,ex:'w1',t:'All your speed 1 and 2 maneuvers count as green.',green12:1},
  u_patch:{n:'Mech "Patch"',slot:'M',pts:3,uniq:1,ex:'w1',t:'Action: roll 1 defense die. On an evade or focus, discard 1 of your facedown damage cards.'},
  u_relock:{n:'Mech "Relock"',slot:'M',pts:2,uniq:1,ex:'w1',t:'After you spend a target lock, roll 1 defense die: on an evade, lock the same ship again (not usable in this attack).'},
  u_scrap:{n:'Mech "Scrapper"',slot:'M',pts:1,ex:'w1',t:'In the end phase, you may flip 1 of your faceup Ship-trait damage cards facedown.'},
  u_pack:{n:'Pack Tactics',slot:'T',pts:2,ex:'w1',t:'At the start of combat, you may choose 1 friendly ship at range 1: it counts as having your pilot skill until the phase ends.'},
  u_lead:{n:'Wing Leader',slot:'T',pts:2,uniq:1,ex:'w1',t:'Action: choose 1 friendly ship at range 1-2 with lower pilot skill: it may take 1 free action at once.'},
  u_snap:{n:'Snap Roll',slot:'T',pts:2,ex:'w1',t:'Action: a free barrel roll (take a stress token if barrel roll is not on your action bar); then remove 1 enemy lock from you.'},
  u_shock:{n:'Shock Missiles',slot:'Ms',pts:4,ex:'w1',t:'Attack (target lock): spend your lock and discard this card. Attack 4, range 2-3. You may change 1 blank result to a hit.',wpn:WPN(4,[2,3],{need:'TL',spend:'TL',discard:1,b2h:1})},
  u_swarmm:{n:'Swarm Missiles',slot:'Ms',pts:4,ex:'w1',t:'Attack (target lock): spend your lock and discard this card. Attack 3, range 1-2, twice.',wpn:WPN(3,[1,2],{need:'TL',spend:'TL',discard:1,twice:1})},
  u_hairpin:{n:'Hairpin',slot:'T',pts:3,ex:'w2',t:'Action: fly a white turn 1 left or right, then take a stress token. Without boost on your action bar, also roll 2 attack dice and suffer any hits.'},
  u_slip:{n:'Slippery',slot:'T',pts:2,ex:'w2',t:'When defending, if you have no stress, you may take 1 stress token to choose 1 attack die: the attacker must reroll it.'},
  u_seeker:{n:'Seeker Missiles',slot:'Ms',pts:5,ex:'w2',t:'Attack (target lock): discard this card (keep the lock). Attack 4, range 2-3. The defender cannot spend evade tokens.',wpn:WPN(4,[2,3],{need:'TL',discard:1,noEvade:1})},
  u_redline:{n:'Redline',slot:'T',pts:3,ex:'w2',t:'Once per round, after an action you may take 1 free action from your action bar, then take a stress token.'},
  u_snapeye:{n:'Snapshot Eye',slot:'T',pts:1,ex:'w2',t:'Weapons that need a target lock can use focus instead: spend a focus token where you would spend a lock.'},
  u_allin:{n:'All-In',slot:'T',pts:4,ex:'w2',t:'Action: until the end of the round, +1 primary weapon value and -1 agility.'},
  u_tailgun:{n:'Tail Gunner',slot:'C',pts:5,ex:'w2',t:'After an attack that does not hit, you may at once make a primary weapon attack (against any legal target). You cannot attack again this round.'},
  u_ionlance:{n:'Ion Lance',slot:'Ca',pts:3,ex:'w2',t:'Attack 3, range 1-3. On a hit the defender suffers 1 damage and gets an ion token; then cancel all dice.',wpn:WPN(3,[1,3],{ion:1})},
  u_beam:{n:'Heavy Beam Cannon',slot:'Ca',pts:7,ex:'w2',t:'Attack 4, range 2-3. Right after rolling, all your crits become hits.',wpn:WPN(4,[2,3],{c2h:1})},
  u_quake:{n:'Quake Charges',slot:'Bo',pts:2,ex:'w2',t:'When you reveal your dial, you may discard this card to drop a quake charge. It detonates at the end of the Activation phase: every ship at range 1 suffers 1 damage.',bomb:'quake'},
  u_hired:{n:'Hired Copilot',slot:'C',pts:2,ex:'w2',t:'When attacking at range 3, you may change 1 hit result to a crit.'},
  u_burst:{n:'Burst Missiles',slot:'Ms',pts:5,ex:'w2',t:'Attack (target lock): spend your lock and discard this card. Attack 4, range 2-3. On a hit, every other ship at range 1 of the defender suffers 1 damage.',wpn:WPN(4,[2,3],{need:'TL',spend:'TL',discard:1,splash:1})},
  u_oldinst:{n:'Old Instincts',slot:'T',pts:1,ex:'w2',t:'Your pilot skill is 2 higher.',psUp:2},
  u_mines:{n:'Contact Mines',slot:'Bo',pts:3,ex:'w2',t:'Action: discard this card to drop a contact mine. When a ship\'s base or template overlaps it, it detonates: that ship rolls 3 attack dice and suffers every hit and crit.'},
  u_fct:{n:'Fire-Control Tech',slot:'C',pts:3,ex:'w2',t:'You may keep 2 target locks (only 1 per enemy ship). When you acquire a target lock, you may lock onto 2 different ships.'},
  u_heat:{n:'Take the Heat',slot:'T',pts:1,ex:'w2',t:'When a friendly ship at range 1 is hit, you may suffer 1 of its uncancelled crits instead.'},
  u_rook:{n:'Sable Rook',slot:'C',pts:7,uniq:1,uid:'kael',fac:0,ex:'w2',t:'After an attack that does not hit, you may at once make a primary weapon attack, and in it you may change 1 focus to a hit. You cannot attack again this round.'},
  u_nib:{n:'Copilot Nib',slot:'C',pts:1,uniq:1,fac:0,ex:'w2',t:'All your straight maneuvers count as green.',greenS:1},
  u_brakk:{n:'Brakk',slot:'C',pts:4,uniq:1,uid:'grawl',fac:0,ex:'w2',t:'When you are dealt a damage card, you may discard it and recover 1 shield; then discard Brakk.'},
  u_hplasma:{n:'Heavy Plasma Torpedoes',slot:'Tp',pts:6,ex:'w3',t:'Attack (target lock): spend your lock and discard this card. Attack 5, range 1. You may change up to 3 blank results to focus.',wpn:WPN(5,[1,1],{need:'TL',spend:'TL',discard:1,b2f:3})},
  u_rapid:{n:'Rapid Blaster',slot:'Ca',pts:5,ex:'w3',t:'Attack 3, range 1. Your hits cannot be cancelled by defense dice (the defender may cancel crits first).',wpn:WPN(3,[1,1],{hard:1})},
  u_track:{n:'Tracking Computer',slot:'Sy',pts:2,ex:'w3',t:'After you attack, you may acquire a target lock on the defender.'},
  u_twin:{n:'Paired Bolt Turret',slot:'Tu',pts:4,ex:'w3',t:'Attack (focus): spend 1 focus token. Attack 3, range 1-2, any direction.',wpn:WPN(3,[1,2],{arc:'T',need:'F',spend:'F'})},
  u_scout:{n:'Scout Specialist',slot:'C',pts:3,ex:'w3',t:'When you take a focus action, take 1 extra focus token.'},
  u_sab:{n:'Saboteur',slot:'C',pts:2,ex:'w3',t:'Action: pick an enemy at range 1 and roll 1 attack die. On a hit or crit, flip one of its random facedown damage cards faceup and resolve it.'},
  u_spot:{n:'Spotter',slot:'C',pts:1,ex:'w3',t:'At the start of the Activation phase, choose 1 enemy ship at range 1-2: you may look at its chosen maneuver.'},
  u_pbomb:{n:'Plasma Bombs',slot:'Bo',pts:5,ex:'w3',t:'When you reveal your dial, you may discard this card to drop a plasma bomb. It detonates at the end of the Activation phase: every ship at range 1 is dealt 1 faceup damage card, straight past its shields.',bomb:'plasma'},
  u_adren:{n:'Adrenaline',slot:'T',pts:1,ex:'w3',t:'When you reveal a red maneuver, you may discard this card to treat it as white this activation.'},
  u_early:{n:'Early Warning Sensors',slot:'Sy',pts:3,ex:'w3',t:'Just before you reveal your maneuver, you may take 1 free action; if you do, skip your action step this round.'},
  u_jam:{n:'Jamming Array',slot:'Sy',pts:4,ex:'w3',t:'When defending, you may change 1 of the attacker\'s hits into a focus. The attacker cannot reroll that die.'},
  u_vell:{n:'Inquisitor Vell',slot:'C',pts:3,uniq:1,uid:'castigan',fac:1,ex:'w3',t:'After you attack an enemy ship, you may suffer 2 damage to deal it 1 critical damage.'},
  u_captive:{n:'Captive Informant',slot:'C',pts:3,uniq:1,fac:1,ex:'w3',t:'Once per round, the first ship to declare you as a target receives 1 stress token.'},
  u_instr:{n:'Flight Instructor',slot:'C',pts:4,ex:'w3',t:'When defending, you may reroll 1 focus result; against an attacker with pilot skill 2 or lower, you may reroll 1 blank instead.'},
  u_nav:{n:'Navigator',slot:'C',pts:3,ex:'w3',t:'When you reveal a maneuver, you may switch to another maneuver with the same bearing (no red while stressed).'},
  t_warden:{n:'Iron Warden',slot:'Ti',pts:0,ex:'w2',ship:'warden',uniq:1,t:'Your upgrade bar gains a torpedo slot.',addSlot:'Tp'},
  t_lucky:{n:'Lucky Streak',slot:'Ti',pts:1,ex:'w2',ship:'hauler',uniq:1,t:'Your action bar gains evade.',addAct:'E'},
  t_kite:{n:'Rusted Kite',slot:'Ti',pts:3,ex:'w3',ship:'kestrel',uniq:1,t:'In the end phase, do not remove your unused focus tokens.'},
  t_writ:{n:'Writ of Passage',slot:'Ti',pts:3,ex:'w3',ship:'herald',uniq:1,t:'When you acquire a target lock, you may lock any enemy ship on the battlefield.'},
  m_stealth:{n:'Stealth Device',slot:'Mo',pts:3,ex:'w2',t:'+1 agility. If an attack hits you, discard this card.'},
  m_shield:{n:'Shield Upgrade',slot:'Mo',pts:4,ex:'w2',t:'+1 shield value.',onAdd:s=>{s.sh++;s.shMax++}},
  m_engine:{n:'Engine Upgrade',slot:'Mo',pts:4,ex:'w2',t:'Your action bar gains boost.',addAct:'BO'},
  m_apl:{n:'Rear Sweep Lasers',slot:'Mo',pts:2,ex:'w3',large:1,t:'After an enemy maneuver makes it overlap you, roll 1 attack die: on a hit or crit, that ship suffers 1 damage.'}});
// restrictions: title to its ship, size-limited cards, faction crew; slots added by a title (the gunship title's torpedo slot) count too [#7]
upgradesFor=function(pk,ex){const P=PILOTS[pk],T=SHIPS[P.ship],fac=P.fac!=null?P.fac:T.fac,fits=U=>(!U.ship||U.ship===P.ship)&&(!U.ships||U.ships.includes(P.ship))&&(!U.minPs||P.ps>=U.minPs)&&(U.fac==null||U.fac===fac)&&(!U.facs||U.facs.includes(fac))&&(!U.needAct||T.acts.includes(U.needAct))&&(!U.needSlots||U.needSlots.every(x=>P.u.includes(x)))&&!U.back&&!U.huge&&(!U.maxHull||T.hull<=U.maxHull)&&(!U.only||U.only(P,T));const slots=P.u.slice();
  for(const k in UPGRADES){const U=UPGRADES[k];if((!U.ex||(ex&&ex[U.ex]))&&fits(U)&&slots.includes(U.slot))slots.push(...addedSlots(U))}
  return Object.keys(UPGRADES).filter(k=>{const U=UPGRADES[k];return slots.filter(sl=>slotFits(sl,U)).length>=(U.takes||1)&&(!U.ex||(ex&&ex[U.ex]))&&fits(U)&&(!U.small||T.base!=='L')&&(!U.large||T.base==='L')})};
// ---------- rules hooks ----------
const up=(s,id)=>s.ups.some(u=>u.id===id&&!u.gone&&!u.cov)||hkAny('lent',s,id);
const upT=(s,id)=>up(s,id)&&!(UPGRADES[id].slot==='T'&&crit(s,'wounded'));// talents are ignored by a wounded pilot
const within=(a,b,r)=>baseDist(a,B(a),b,B(b))<=r*RANGE;
function friendsOf(s){return alive().filter(o=>o.side===s.side&&o!==s&&sameTable(o,s))}
const lockOn=(s,o)=>s.tl===o.id||s.tl2===o.id,lockBy=(s,o)=>lockOn(s,o)?s:hkFold('lender',null,s,o);// whose lock s may spend on o: its own, or one a friend lends
function dropLock(s,o){if(s.tl===o.id){s.tl=s.tl2;s.tl2=null}else if(s.tl2===o.id)s.tl2=null}
function exPS(s){return (upT(s,'u_oldinst')?2:0)+hkSum('ps',s)}
function exExtraBar(s){let out=[];s.ups.forEach(u=>{const U=UPGRADES[u.id];if(U&&U.addAct&&!u.gone)out.push(U.addAct)});out=s.flags.grant?out.concat(s.flags.grant):out;hkEach('bar',s,out);return out}
const touching=(a,b)=>G.touch.some(p=>p.includes(a.id)&&p.includes(b.id));
function exAgility(s){return (pilotHas(s,'osei')&&!s.sh&&s.dmg.length?1:0)+(s.flags.flares?1:0)+(s.flags.cover||0)-(enemiesOf(s).some(o=>upT(o,'u_crowd')&&touching(o,s))?1:0)+(pilotHas(s,'junia')&&enemiesOf(s).some(o=>within(o,s,1))?1:0)+(up(s,'m_stealth')?1:0)-(s.flags.allin?1:0)+hkSum('agi',s)}
function exPrimary(s){return (s.flags.allin?1:0)+hkSum('pri',s)}
// the colour a maneuver is flown as: greening cards, then Engine Stutter (turns are red) [#2b], then Adrenaline Rush (red counts as white) [H: order]
function exColor(s,m){if(!m)return m;let c=m.c;if(m.hard){c=s.flags.adren?'w':'r';return c===m.c?m:Object.assign({},m,{c})}if(up(s,'u_assist')&&m.s<=2&&m.s>0)c='g';if(up(s,'u_nib')&&m.t==='S')c='g';if(m.s===3&&up(s,'u_loose')||m.t==='B'&&up(s,'m_bank'))c='g';if(crit(s,'engine')&&m.t==='T')c='r';if(s.flags.adren&&c==='r')c='w';c=hkFold('color',c,s,m);return c===m.c?m:Object.assign({},m,{c})}
// Major Corvane: enemies at range 1 can neither gain nor spend focus and evade by actions
function quelled(s){return enemiesOf(s).some(o=>pilotHas(o,'corvane')&&within(o,s,1))}
// a sideways move along any template whose end touches the side: dir = side, m = the template as seen from that side
function sidePose(s,dir,sh,m){const a=dir<0?Math.PI/2:-Math.PI/2,q=add(s,mul(fwd(s.h),sh)),p=finalPose({x:q.x,y:q.y,h:s.h+a},B(s),m);p.h=normA(p.h-a);return p}
// Lira Quent: a barrel roll along the bank 1 template, leaning forward or back
function exRollBanks(s){if(!pilotHas(s,'lira'))return [];const out=[];for(const dir of [-1,1])for(const bk of [1,-1])for(const sh of [0,10,-10]){const p=sidePose(s,dir,sh,{s:1,t:'B',d:-dir*bk});if(poseFree(s,p))out.push({dir,sh,bk,p})}return out}
// ---- cloak: a cloaked ship may decloak before the first ship moves: sideways or ahead along a straight 2 (Sidle: a bank 2). No maneuver, no action; stress does not matter ----
function decloakOptions(s){const out=[],bank=pilotHas(s,'sidle');const put=(k,l,p,clear)=>{if(poseFree(s,p)&&clear!==false)out.push({k,l,p,b:B(s)})};
  const clear=m=>hkAny('rockOK',s)||!tplPoints(s,B(s),m,4).some(q=>G.rocks.some(o=>polyPointDist(q,rockPoly(o))<=TPL_W/2));
  for(const m of bank?[{s:2,t:'B',d:-1},{s:2,t:'B',d:1}]:[{s:2,t:'S',d:0}])put('a'+m.d,`Ahead, ${mText(m)}`,finalPose(s,B(s),m),clear(m));
  for(const dir of [-1,1])for(const bk of bank?[1,-1]:[0])for(const sh of [0,10,-10])put(['r',dir,bk,sh].join('_'),`${dir<0?'Left':'Right'}${bk?bk>0?', leaning forward':', leaning back':''}${sh?sh>0?', nose ahead':', nose behind':''}`,sidePose(s,dir,sh,bk?{s:2,t:'B',d:-dir*bk}:{s:2,t:'S',d:0}));
  return out}
function exDecloak(s,k,none){if(!s.alive||!s.cloak)return k();const o=decloakOptions(s);if(!o.length)return k();
  const go=x=>{if(!x)return k();const from={x:s.x,y:s.y,h:s.h};Object.assign(s,{x:x.p.x,y:x.p.y,h:normA(x.p.h)});s.cloak=0;mark('decloak');lg(s.side,`${sname(s)} decloaks and slips away.`);fx('move',{id:s.id,path:[from,{x:s.x,y:s.y,h:s.h}],dur:ANIM?420:0});exVeilTuning(s,()=>flushStress(k))};
  if(isHuman(s.side))return ask(s.side,'decloak',s.name,none?'The borrowed cloak fails. Move along a speed 2 template first?':'Decloak now? The ship moves along a speed 2 template before anyone flies. While cloaked it cannot attack.',o.concat([{k:'-',l:none||'Stay cloaked'}]),a=>go(a==='-'?null:o.find(x=>x.k===a)));
  go(aiDecloak(s,o))}
function exVeilTuning(s,k){if(!up(s,'m_veil'))return k();offerFree(s,a=>a.a==='E','veil','Veil Tuning',`${s.name} may take a free evade action.`,ok=>{if(ok)mark('veil');k()},['E'])}
// Corinne Hale: one attack at the start of the End phase, then none in the next round. True = the attack is on, endPhase runs again after it
function exLateAttack(){const s=alive().find(o=>pilotHas(o,'corinne')&&!o.flags.late&&!o.flags.restNext);if(!s)return false;s.flags.late=true;const f=s.fired;s.fired=false;
  if(!weaponsFor(s).length){s.fired=f;return exLateAttack()}
  const go=()=>{mark('corinne');s.flags.restNext=true;G.late=s.id;G.inCombat=true;G.phase='target';G.cur=s.id;lg(s.side,`${sname(s)} strikes late: no attack next round.`);refresh()},no=()=>{s.fired=f;endPhase()};
  if(isHuman(s.side)){ask(s.side,'corinne',s.name,'Attack now, at the start of the End phase? It then cannot attack next round.',[{k:'y',l:'Attack now'},{k:'n',l:'No'}],a=>a==='y'?go():no());return true}
  if(aiLate(s)){go();return true}s.fired=f;return exLateAttack()}
function exCanActStressed(s){return pilotHas(s,'tamsin')||hkAny('actStress',s)}
function isIonized(s){return s.huge?false:s.base==='L'?s.ion>=2:s.ion>=1}// large ships need 2 ion tokens [R15]
// ---- stress: every token goes through here so "receive stress" abilities trigger. Captain Orrin may take a friend's token:
// the computer decides at once; a human's choice waits in G.pendS until the next safe point (flushStress), where it is asked.
function orrinFor(s){return friendsOf(s).find(o=>pilotHas(o,'orrin')&&o.stress<=2&&within(o,s,2))}
// every focus token gained and every stress token removed goes through these two, so "after you gain / remove" powers trigger; their choices wait in G.pendF for the next flushStress
function gainFocus(s,n,act){if(s.huge)return;s.focus+=n;if(pilotHas(s,'perrin')||[s].concat(friendsOf(s)).some(o=>up(o,'u_ferro')))(G.pendF=G.pendF||[]).push({id:s.id,act:!!act});if(hkAny('focusIf',s))(G.pendF=G.pendF||[]).push({id:s.id,ev:'focused'})}
function dropStress(s){s.stress--;hkEach('stressOff',s);if(up(s,'u_koa')){mark('koa');lg(s.side,`${sname(s)}'s engineer turns the relief into a focus token.`);gainFocus(s,1)}}
// ion tokens go through here: Orla Finch may answer each one at the next safe point
function giveIon(s,n){if(s.immune)return;s.ion+=n;if(hkAny('ionIf',s))(G.pendF=G.pendF||[]).push({id:s.id,ev:'ionised'});if(enemiesOf(s).some(o=>pilotHas(o,'orla')))(G.pendF=G.pendF||[]).push({id:s.id,ion:1})}
function flushIon(s,k){const o=enemiesOf(s).find(o=>pilotHas(o,'orla')&&!o.stress&&within(o,s,3));if(!o)return k();
  const go=()=>{mark('orla');addStress(o);lg(o.side,`${sname(o)} overloads the ion charge on ${sname(s)}: 1 damage.`);dealDamage(s,1,0,o,k)};
  if(isHuman(o.side))return ask(o.side,'orla',o.name,`${s.name} got an ion token. Take 1 stress token to make it suffer 1 damage?`,[{k:'y',l:'Yes: 1 damage'},{k:'n',l:'No'}],a=>a==='y'?go():k());go()}
function flushFocus(p,k){const s=ship(p.id);if(!s||!s.alive)return k();if(p.ev)return hkSeq(p.ev,k,s);if(p.ion)return flushIon(s,k);let token=true;
  const f=[s].concat(friendsOf(s)).find(o=>up(o,'u_ferro')&&!o.flags.ferro&&(o===s||within(o,s,3)));// a ship is friendly to itself, at range 1
  const move=()=>pilotHas(s,'perrin')&&(p.act||token)?offerFree(s,a=>a.a==='BR'||a.a==='BO','perrin',`${s.name}: free move`,'You may take a free boost or barrel roll.',ok=>{if(ok)mark('perrin');k()},['BO','BR']):k();
  if(!f||s.focus<1)return move();
  const swap=()=>{f.flags.ferro=true;token=false;s.focus--;s.evade++;mark('ferro');lg(f.side,`${sname(f)}'s decoy officer gives ${sname(s)} an evade token instead of the focus.`);move()};
  if(isHuman(f.side))return ask(f.side,'ferro','Decoy Officer Ferro',`${s.name} just got a focus token. Give it an evade token instead?`,[{k:'n',l:'Keep the focus'},{k:'y',l:'Evade instead'}],a=>a==='y'?swap():move());
  aiFerro(s)?swap():move()}
function giveStress(t,from){if(t.huge)return;t.stress++;if(from){mark('orrin');lg(t.side,`${sname(t)} takes the stress token meant for ${sname(from)}.`)}
  if(pilotHas(t,'sorin')){gainFocus(t,1);mark('sorin');lg(t.side,`${sname(t)} turns the pressure into focus.`)}if(hkAny('stressedIf',t))(G.pendF=G.pendF||[]).push({id:t.id,ev:'stressed'})}// [H] Sorin Vael always takes the focus: it has no downside
function addStress(s,n){n=n||1;for(let i=0;i<n;i++){const y=orrinFor(s);if(y&&isHuman(y.side)){G.pendS.push(s.id);continue}if(y&&aiOrrin(y,s))giveStress(y,s);else giveStress(s)}fx('stress',{id:s.id})}
function flushStress(k){if(G.pendF&&G.pendF.length)return flushFocus(G.pendF.shift(),()=>flushStress(k));if(!G.pendS||!G.pendS.length)return k();const s=ship(G.pendS.shift());if(!s||!s.alive)return flushStress(k);const y=orrinFor(s);if(!y){giveStress(s);return flushStress(k)}
  ask(y.side,'orrin',y.name,`${s.name} is about to receive a stress token. ${y.name} (${y.stress} stress) may take it instead.`,[{k:'y',l:`${y.name} takes it`},{k:'n',l:`${s.name} keeps it`}],a=>{if(a==='y')giveStress(y,s);else giveStress(s);flushStress(k)})}
// ---- reveal chain: optional "when you reveal" choices, asked of humans and decided for computers ----
function exReveal(s,m,k){const human=isHuman(s.side);const yn=(key,title,text,yes,no,fn)=>ask(s.side,key,title,text,[{k:'y',l:yes},{k:'n',l:no}],a=>{G.phase='activate';fn(a==='y')});
  // Early Warning Sensors: a free action just before the reveal, then no action step [the computer keeps its action for after the move]
  const ews=nx=>{if(!(up(s,'u_early')&&human&&canAct(s)))return nx();offerFree(s,()=>true,'early','Early Warning Sensors',`${s.name} may take 1 free action before revealing its dial. If it does, it skips its action step this round.`,ok=>{if(ok){s.flags.skipAct=true;mark('early')}G.phase='activate';nx()})};
  const bomb=nx=>hkAny('ownBomb',s,m)?nx():exBomb(s,nx);
  const brake=nx=>{const st={s:0,t:'S',d:0,c:'w'};if(!up(s,'u_brake')||!dialOK(s,st))return nx();const go=()=>{useUp(s,'u_brake');mark('brake');s.flags.brake=true;lg(s.side,`${sname(s)} slams on the brakes and stands still.`);k(st)};
    if(human)return yn('brake','Dead Stop Drive',`Discard this card to stand still instead of flying ${mText(m)}? Then take 1 stress token.`,'Stand still','Fly on',y=>y?go():nx());
    const p=finalPose(s,B(s),m);if(offBoard(p,B(s))||G.rocks.some(o=>polyOverlap(corners(p,B(s)),rockPoly(o)))||s.stress&&exColor(s,m).c==='r')return go();nx()};
  // Delta Reaver: a loop 3 along the turn template
  const delta=nx=>{if(!(pilotHas(s,'reavd')&&m.t==='L'&&m.s===3))return nx();const w=Object.assign({},m,{turn:1}),b=B(s);if(human)return ask(s.side,'reavd',s.name,'Fly this loop along the turn 3?',[{k:'n',l:'Along the bank 3',p:finalPose(s,b,m),b},{k:'y',l:'Along the turn 3',p:finalPose(s,b,w),b}],a=>{G.phase='activate';if(a==='y'){m=w;mark('reavd')}nx()});if(aiBetter(s,w,m)){m=w;mark('reavd')}nx()};
  const bram=nx=>{if(!(pilotHas(s,'bram')&&m.t==='B'))return nx();const other=dialOf(s).find(x=>x.t==='B'&&x.s===m.s&&x.d===-m.d);if(!other)return nx();
    if(human)return ask(s.side,'bram',`${s.name}: switch banks?`,`You revealed ${mText(m)}. Switch to ${mText(other)}?`,[{k:'n',l:'Keep '+mText(m)},{k:'y',l:'Switch to '+mText(other)}],a=>{G.phase='activate';if(a==='y'){m=other;mark('bram')}nx()});
    if(aiBetter(s,other,m)){m=other;mark('bram')}nx()};
  const roller=nx=>up(s,'u_roller')&&exColor(s,m).c==='g'?offerFree(s,a=>a.a==='BR','roller','Mech "Roller"',`${s.name} may take a free barrel roll before it flies ${mText(m)}.`,ok=>{if(ok)mark('roller');G.phase='activate';nx()},['BR']):nx();
  const sweep=nx=>{if(!up(s,'u_sweep')||s.flags.sweep)return nx();const go=()=>{useUp(s,'u_sweep');s.flags.sweep=true;mark('sweep');lg(s.side,`${sname(s)}'s mech sweeps a path: no obstacle matters this round.`);nx()};if(human)return yn('sweep','Mech "Sweeper"','Discard this card to ignore obstacles this round?','Sweep','Keep it',y=>y?go():nx());rockOn(s,m)?go():nx()};
  const fins=nx=>{if(!(up(s,'m_fins')&&m.t==='T'))return nx();const o=dialOf(s).find(x=>x.t==='B'&&x.s===m.s&&x.d===m.d);if(!o)return nx();if(human)return yn('fins','Steering Fins',`Switch ${mText(m)} to ${mText(o)}?`,'Switch','Keep '+mText(m),y=>{if(y){m=o;mark('fins')}nx()});if(aiBetter(s,o,m)){m=o;mark('fins')}nx()};
  const nav=nx=>{if(!up(s,'u_nav'))return nx();const opts=dialOf(s).filter(x=>x!==m&&x.t===m.t&&x.d===m.d&&!(s.stress&&exColor(s,x).c==='r'));if(!opts.length)return nx();
    if(human)return ask(s.side,'nav','Navigator',`Switch ${mText(m)} to another maneuver with the same bearing?`,[{k:'-',l:'Keep '+mText(m)}].concat(opts.map(x=>{const c=exColor(s,x).c;return {k:dialOf(s).indexOf(x)+'',l:mText(x)+(c==='r'?' (red)':c==='g'?' (green)':''),p:finalPose(s,B(s),x),b:B(s)}})),a=>{G.phase='activate';if(a!=='-'){m=dialOf(s)[+a];mark('nav')}nx()});
    const b=opts.concat([m]).map(x=>({x,v:aiValue(s,x)})).sort((a,b)=>b.v-a.v)[0];if(b.x!==m)mark('nav');m=b.x;nx()};
  // Adrenaline Rush comes before the stressed-red check, so a stressed ship can use it on a red maneuver [#2c]
  const adren=nx=>{if(!(upT(s,'u_adren')&&exColor(s,m).c==='r'))return nx();const use=()=>{useUp(s,'u_adren');s.flags.adren=true;mark('adren')};
    if(human)return yn('adren','Adrenaline',`Discard Adrenaline to fly the red ${mText(m)} as a white maneuver?${s.stress?' (You are stressed: otherwise your opponent picks a non-red maneuver for you.)':''}`,'Yes','No',y=>{if(y)use();nx()});
    if(s.stress||aiValue(s,m)>0)use();nx()};
  // Dace Murrow: a revealed K-turn at speed 1, 3 or 5
  const dace=nx=>{if(!(pilotHas(s,'dace')&&m.t==='K'))return nx();const o=[1,3,5].map(sp=>Object.assign({},m,{s:sp}));
    if(human)return ask(s.side,'dace',s.name,'Choose the speed of this K-turn.',o.map(x=>({k:''+x.s,l:mText(x),p:finalPose(s,B(s),x),b:B(s)})).concat(o.some(x=>x.s===m.s)?[]:[{k:'-',l:'Keep '+mText(m)}]),a=>{G.phase='activate';if(a!=='-'&&+a!==m.s){m=o.find(x=>x.s===+a);mark('dace')}nx()});
    for(const x of o)if(aiBetter(s,x,m)){m=x;mark('dace')}nx()};
  // Last-Second Swerve: another maneuver of the same speed, flown as red (not while stressed: it would be refused)
  const swerve=nx=>{if(!upT(s,'u_swerve')||s.stress)return nx();const o=dialOf(s).filter(x=>x!==m&&x.s===m.s&&dialOK(s,x));if(!o.length)return nx();const take=x=>{m=Object.assign({},x,{c:'r',hard:1});mark('swerve')};
    if(human)return ask(s.side,'swerve','Last-Second Swerve',`Switch ${mText(m)} to another speed ${m.s} maneuver? It counts as red.`,[{k:'-',l:'Keep '+mText(m)}].concat(o.map(x=>({k:dialOf(s).indexOf(x)+'',l:mText(x)+' (red)',p:finalPose(s,B(s),x),b:B(s)}))),a=>{G.phase='activate';if(a!=='-')take(dialOf(s)[+a]);nx()});
    const best=o.map(x=>Object.assign({},x,{c:'r',hard:1})).map(x=>({x,v:aiValue(s,x)})).sort((a,b)=>b.v-a.v)[0];if(best.v>aiValue(s,m)+1)take(best.x);nx()};
  const extra=nx=>{const R={m};hkSeq('reveal',()=>{G.phase='activate';m=R.m;nx()},s,R)};
  const d0=s.dial;hkSeq('before',()=>{G.phase='activate';if(!s.alive)return endActivation(s);if(s.dial!==d0)m=dialOf(s)[s.dial];ews(()=>sweep(()=>bomb(()=>brake(()=>bram(()=>fins(()=>nav(()=>swerve(()=>dace(()=>delta(()=>extra(()=>adren(()=>roller(()=>k(m))))))))))))))},s)}
// dropping a bomb: at the reveal, or after the maneuver with the salvaged mech "Tumbler". Bombs behind the ship: along a straight 1, Tovik Brant may use longer templates
// where a bomb may be put: behind along a straight 1; crew and pilots add longer templates or the front
function dropWays(s,u){const o=[{k:'y',l:'Drop it'}];if(up(s,'u_bay'))o.push({k:'b',l:'Drop it further back',m:{s:2,t:'S',d:0}});if(pilotHas(s,'tovik'))o.push({k:'1',l:'Drop it far back',m:{s:3,t:'S',d:0}},{k:'2',l:'Drop it far, to the right',m:{s:3,t:'T',d:-1}},{k:'3',l:'Drop it far, to the left',m:{s:3,t:'T',d:1}});
  hkEach('ways',o,s,u);if(pilotHas(s,'deke'))o.push({k:'f',l:'Drop it in front',m:{s:1,t:'S',d:0,front:1}});return o}
// drop one card's bomb; t = the way (undefined: ask when there is a choice). A mine dropped onto a ship goes off at once
function exDrop(s,u,k,t){if(t===undefined){const w=dropWays(s,u);if(w.length>1&&isHuman(s.side))return ask(s.side,'dropway',UPGRADES[u.id].n,'Where do you drop it?',w,a=>exDrop(s,u,k,w.find(x=>x.k===a).m||null));t=null}
  if(t)mark(t.why?t.why:t.front?'deke':t.s===2?'bay':'tovik');G.dropT=t;dropBomb(s,u);const b=G.bombs[G.bombs.length-1];if(b.k==='clus'){const l=leftOf(s.h);for(const d of [-32,32])G.bombs.push({id:'b'+(++G.nb),k:'clus',x:b.x+l.x*d,y:b.y+l.y*d,by:s.side})}
  const end=()=>s.alive&&pilotHas(s,'deke')?offerFree(s,a=>a.a==='BR','deke',`${s.name}: free barrel roll`,'After dropping a bomb you may take a free barrel roll.',ok=>k(),['BR']):k();
  if(FUSED.includes(b.k))return end();seqEach(alive(),(o,nx)=>checkMines(o,[],nx),end)}
function exBomb(s,nx,late){const u=s.ups.find(u=>!u.gone&&UPGRADES[u.id].bomb);if(!u||s.flags.bombed)return nx();const U=UPGRADES[u.id],ways=dropWays(s,u);const drop=t=>{if(late)mark('tumble');exDrop(s,u,()=>{G.phase='activate';nx()},t)};
  if(isHuman(s.side)){const opts=ways.concat([{k:'n',l:up(s,'u_tumble')&&!late?'Not yet':'Keep it'}]);
    return ask(s.side,'bomb',U.n,`Drop ${BOMBN[U.bomb]}? It goes off at the end of the Activation phase and reaches every ship at range 1.`,opts,a=>{G.phase='activate';a==='n'?nx():drop(ways.find(w=>w.k===a).m||null)})}
  if(!aiWantsBomb(s)||up(s,'u_tumble')&&!late)return nx();if(ways.length<2)return drop(null);
  const hurt=t=>{const p=t&&t.at==null?tplAt(t.front?s:{x:s.x,y:s.y,h:s.h+Math.PI},B(s),t,tplLen(t)-12):s;return alive().reduce((n,o)=>n+(polyPointDist(p,corners(o,B(o)))<=RANGE+BOMB_R?o.side===s.side?-1:1:0),0)};drop(ways.map(w=>w.m||null).sort((a,b)=>hurt(b)-hurt(a))[0])}
const rockOn=(s,m)=>{const p=finalPose(s,B(s),m),tp=tplPoints(s,B(s),m,6);return G.rocks.some(o=>{const R=rockPoly(o);return polyOverlap(corners(p,B(s)),R)||tp.some(q=>polyPointDist(q,R)<=TPL_W/2)})};
function aiValue(s,m){const enemyPoses=enemiesOf(s).map(e=>[e,[{x:e.x,y:e.y,h:e.h}]]);return scorePose(s,finalPose(s,B(s),m),exColor(s,m),enemyPoses,[],{noise:0})}
function aiBetter(s,a,b){return aiValue(s,a)>aiValue(s,b)+.3}
function aiWantsBomb(s){return enemiesOf(s).some(e=>within(e,s,2))}
function useUp(s,id){const u=s.ups.find(u=>u.id===id&&!u.gone);if(u){if(u.spare&&UPGRADES[id].slot==='Il')return void spendCard(u);u.gone=true;hkEach('usedUp',s,u)}}
// ---- Spotter: at the start of the Activation phase, look at the dial of an enemy at range 1-2 [#14] ----
function exIntel(s,k){if(!s.alive)return k();const es=enemiesOf(s).filter(e=>within(e,s,2)&&e.dial!=null&&!isIonized(e));if(!es.length)return k();
  const see=e=>{if(!e)return k();mark('intel');s.flags.peek={id:e.id,m:e.dial};lg(s.side,`${sname(s)}'s spotter reads ${sname(e)}'s dial.`);
    if(isHuman(s.side)){const m=exColor(e,dialOf(e)[e.dial]);return ask(s.side,'intel','Spotter',`${e.name} has chosen ${mText(m)} (${m.c==='r'?'red':m.c==='g'?'green':'white'}).`,[{k:'ok',l:'Got it',p:finalPose(e,B(e),m),b:B(e)}],()=>k())}k()};
  if(isHuman(s.side))return askShip(s.side,'intel','Spotter','Choose an enemy ship at range 1-2: you may look at its chosen maneuver.',es.map(e=>e.id),'Look at none',see);
  see(es.sort((a,b)=>psOf(b)-psOf(a))[0])}// the computer reads the most skilled enemy in reach, the one that moves after it
// ---- bombs and mines ----
const BOMBN={quake:'a quake charge',plasma:'a plasma bomb',ionb:'an ion charge',mine:'a contact mine',net:'a snare net',clus:'scatter mines'},FUSED=['quake','plasma','ionb'];// these go off at the end of the Activation phase, the others when a ship touches them
function dropBomb(s,u){const U=UPGRADES[u.id];mark('bomb:'+u.id);if(!U.keep)spendCard(u);s.flags.bombed=true;const b=B(s),far=G.dropT;G.dropT=null;/* Tovik Brant's long templates: the bomb lies at their far end */const p=far&&far.at!=null?(a=>add(s,mul(V(Math.cos(a),Math.sin(a)),b/2/Math.max(Math.abs(Math.cos(far.at)),Math.abs(Math.sin(far.at)))+BOMB_R-1)))(s.h+far.at):far&&far.front?tplAt(s,b,far,tplLen(far)-12):far?tplAt({x:s.x,y:s.y,h:s.h+Math.PI},b,far,tplLen(far)-12):sub(s,mul(fwd(s.h),b/2+GEO.straight/2+8));const t={id:'b'+(++G.nb),k:U.bomb||{u_mines:'mine',u_net:'net',u_scatter:'clus'}[u.id],x:p.x,y:p.y,by:s.side};
  G.bombs.push(t);lg(s.side,`${sname(s)} drops ${BOMBN[t.k]}.`);fx('bomb',{b:t.id})}
const BOMB_R=12;
// dice rolled against a ship by a bomb token; a crew card may make them worse
function bombDice(s,t,n){return hkFold('bombDice',rollN(ATK_FACES,n),s,t)}
function bombPoly(t){const out=[];for(let i=0;i<8;i++){const a=i/8*2*Math.PI;out.push(V(t.x+Math.cos(a)*BOMB_R,t.y+Math.sin(a)*BOMB_R))}return out}
function detonateBombs(k){seqEach(G.bombs.filter(t=>FUSED.includes(t.k)),(t,next)=>hkSeq('bombStop',()=>blowUp(t,next),t,next),
  ()=>{G.bombs=G.bombs.filter(t=>!FUSED.includes(t.k)||t.held===G.round);G.phase='combat';k()})}
function blowUp(t,next9){G.bombT=t.k;const next=()=>{G.bombT=null;next9()};lg(t.by,`The ${BOMBN[t.k].replace(/^an? /,'')} detonates!`);fx('blast',{x:t.x,y:t.y});
    seqEach(hkFold('bombAt',bigShips()?oneSection(t):alive(),t),(s,nx)=>{const d=Math.max(0,polyPointDist(t,corners(s,B(s)))-BOMB_R);if(d>RANGE||hkAny('bombSafe',s,t))return nx();if(BOMBFX[t.k])return BOMBFX[t.k](s,nx,t);if(t.k==='ionb'){giveIon(s,2);lg(s.side,`${sname(s)} gets 2 ion tokens.`);return flushStress(nx)}if(t.k==='quake'){lg(s.side,`${sname(s)} is shaken: 1 damage.`);return dealDamage(s,1,0,null,nx)}lg(s.side,`${sname(s)} is seared: a faceup damage card, straight past the shields.`);dealCardDirect(s,null,nx)},()=>hkSeq('bombGone',next,t))}
function checkMines(s,tp,k){seqEach(G.bombs.filter(t=>!FUSED.includes(t.k)),(t,nx9)=>{G.bombT=t.k;const nx=()=>{G.bombT=null;nx9()};const P=bombPoly(t);const hit=(polyOverlap(corners(s,B(s)),P)||tp.some(p=>polyPointDist(p,P)<=TPL_W/2))&&!hkAny('bombSafe',s,t);
    if(hit&&s.alive&&t.k==='net'){mark('net');lg(s.side,`${sname(s)} flies into a snare net: 1 damage, 2 ion tokens, no action.`);fx('blast',{x:t.x,y:t.y});G.bombs=G.bombs.filter(x=>x!==t);s.flags.skipAct=true;giveIon(s,2);return dealDamage(s,1,0,null,()=>hkSeq('bombGone',()=>flushStress(nx),t))}
    if(hit&&s.alive&&t.k==='clus'){mark('clus');const d=bombDice(s,t,2);lg(s.side,`${sname(s)} triggers a scatter mine: ${diceText(d)}.`);fx('blast',{x:t.x,y:t.y});G.bombs=G.bombs.filter(x=>x!==t);return dealDamage(s,cnt(d,'hit')+cnt(d,'crit'),0,null,()=>hkSeq('bombGone',nx,t))}
    if(hit&&s.alive){mark('mine');const d=bombDice(s,t,3);lg(s.side,`${sname(s)} triggers a contact mine: ${diceText(d)}.`);fx('blast',{x:t.x,y:t.y});G.bombs=G.bombs.filter(x=>x!==t);return dealDamage(s,cnt(d,'hit'),cnt(d,'crit'),null,()=>hkSeq('bombGone',nx,t))}nx()},k)}
// ---- after a maneuver ----
function exAfterMove(s,m,bumpedInto,tp,k10){const k9=()=>s.alive?hkSeq('moved',k10,s,m,bumpedInto):k10();const k0=()=>s.alive&&up(s,'u_tumble')&&!s.flags.ionMove?exBomb(s,k9,true):k9();const k=()=>{if(s.alive&&bumpedInto&&bumpedInto.alive&&bumpedInto.side!==s.side&&pilotHas(s,'grane')){mark('grane');lg(s.side,`${sname(s)} grinds into ${sname(bumpedInto)}: 1 damage.`);return dealDamage(bumpedInto,1,0,s,k0)}k0()};checkMines(s,tp,()=>{
  if(bumpedInto&&bumpedInto.side!==s.side&&up(bumpedInto,'m_apl')&&s.alive){mark('apl');const f=ATK_FACES[rnd(8)];lg(bumpedInto.side,`${sname(bumpedInto)}'s rear sweep lasers fire: ${f}.`);if(f==='hit'||f==='crit')return dealDamage(s,1,0,bumpedInto,k)}
  if(bumpedInto&&bumpedInto.side!==s.side&&up(bumpedInto,'m_ionbump')&&s.alive){mark('ionbump');const f=ATK_FACES[rnd(8)];lg(bumpedInto.side,`${sname(bumpedInto)}'s ion bumper sparks: ${f}.`);if(f==='hit'||f==='crit')giveIon(s,1)}k()})}
// Lark Castellan: after a green maneuver another friendly ship at range 1 may take 1 free action from its own action bar [#12]
function exLark(s,green,k){if(!green||!pilotHas(s,'lark'))return k();const bar=o=>a=>BAR.concat(BARACT).includes(a.a)&&onBar(o,a.a);const fr=friendsOf(s).filter(o=>within(o,s,1)&&freeActs(o,bar(o)).length);if(!fr.length)return k();
  const go=o=>{if(!o)return k();mark('lark');lg(s.side,`${sname(s)} calls ${sname(o)} to action.`);offerFree(o,bar(o),'lark',`${o.name}: free action`,`${s.name} lets ${o.name} take 1 free action from its action bar.`,()=>k())};
  if(isHuman(s.side))return askShip(s.side,'lark',s.name,'Choose another friendly ship at range 1: it may take 1 free action from its action bar.',fr.map(o=>o.id),'Nobody',go);
  go(aiPickFriend(fr))}
// at the end of the Combat phase: The Pale Warden
function exEndCombat(){for(const s of alive().filter(s=>up(s,'u_dread')))for(const e of enemiesOf(s))if(!e.stress&&within(e,s,1)){mark('dread');lg(s.side,`${sname(e)} loses its nerve near ${sname(s)}: 1 stress.`);addStress(e)}for(const s of alive())hkEach('endCombat',s)}
// ---- actions ----
const BARACT=['RA','CO','RF','RE','JM','RV','RI','JS'];// icons of the action bar that the boxes add: no card prints them as an action
const cardAct=a=>!!ACTS[a.a]&&!BARACT.includes(a.a)&&a.a!=='HA'&&a.a!=='RX'||['JK','MK','PA','SL','EH','DD','EX','PM','SB','DO','SK','RL','BN'].includes(a.a);// actions printed on an upgrade card
function exActions(s,out){const done=a=>(s.doneR||[]).includes(a);
  if(up(s,'u_sparks'))out.push({a:'SK',l:'Tinkerer Sparks',d:UPGRADES.u_sparks.t});
  if(up(s,'u_relay'))out.push({a:'RL',l:'Fleet Signaller',d:UPGRADES.u_relay.t});
  if(up(s,'u_burn')&&!done('BO')){const o=boostOptions(s);if(o.length)out.push({a:'BN',l:'Reckless boost',d:UPGRADES.u_burn.t,opts:o})}
  if(up(s,'u_patch')&&s.dmg.some(x=>!x.up))out.push({a:'PA',l:'Mech "Patch": repair',d:UPGRADES.u_patch.t});
  if(upT(s,'u_lead')){const t=friendsOf(s).filter(o=>within(o,s,2)&&psOf(o)<psOf(s)&&freeActs(o,a=>a.a!=='SL').length);if(t.length)out.push({a:'SL',l:'Wing Leader',d:UPGRADES.u_lead.t,targets:t.map(o=>o.id)})}
  if(upT(s,'u_snap')&&!done('BR')){const o=rollOptions(s);if(o.length)out.push({a:'EH',l:'Snap Roll',d:UPGRADES.u_snap.t,opts:o})}// its free barrel roll counts as this round's barrel roll [#10]
  if(upT(s,'u_hairpin')){const o=[-1,1].map(d=>({m:{s:1,t:'T',d,c:'w'}})).filter(o=>!offBoard(finalPose(s,B(s),o.m),B(s)));if(o.length)out.push({a:'DD',l:'Hairpin',d:UPGRADES.u_hairpin.t,opts:o})}
  if(up(s,'u_dodge')){const t=enemiesOf(s).filter(o=>within(o,s,2));if(t.length)out.push({a:'DO',l:'Mech "Dodger"',d:UPGRADES.u_dodge.t,targets:t.map(o=>o.id)})}
  if(upT(s,'u_allin')&&!s.flags.allin)out.push({a:'EX',l:'All-In',d:UPGRADES.u_allin.t});
  if(up(s,'u_mines')&&!s.flags.bombed)out.push({a:'PM',l:'Drop a contact mine',d:UPGRADES.u_mines.t});
  if(up(s,'u_sab')){const t=enemiesOf(s).filter(o=>within(o,s,1)&&o.dmg.some(x=>!x.up));if(t.length)out.push({a:'SB',l:'Sabotage',d:UPGRADES.u_sab.t,targets:t.map(o=>o.id)})}hkEach('acts',s,out)}
function exDoAction(s,act,arg,rec,k){if(ACTS[act])return ACTS[act](s,arg,rec,k);
  if(act==='PA'){rec();const f=DEF_FACES[rnd(8)];const i=s.dmg.findIndex(x=>!x.up);const ok=(f==='evade'||f==='focus')&&i>=0;if(ok)G.disc.push(s.dmg.splice(i,1)[0].c);lg(s.side,`${sname(s)}'s mech patches the hull (${f}): ${ok?'1 damage repaired':'no luck'}.`);k();return true}
  // Wing Leader (Squad Leader): the chosen ship may take any 1 free action [#12]
  if(act==='SL'){const t=ship(arg);if(!t)return false;rec();mark('lead');lg(s.side,`${sname(s)} orders ${sname(t)} to act.`);offerFree(t,a=>a.a!=='SL','lead',`${t.name}: free action`,`${s.name} (Wing Leader) lets ${t.name} take 1 free action.`,()=>k());return true}
  // Snap Roll: a free barrel roll (large bases too), stress without the icon, then the owner may remove 1 enemy lock
  if(act==='EH'){const o=rollOptions(s)[arg];if(!o)return false;rec();s.doneR.push('BR');mark('eh');const from={x:s.x,y:s.y,h:s.h};Object.assign(s,{x:o.p.x,y:o.p.y,h:normA(o.p.h)});if(!onBar(s,'BR'))addStress(s);if(o.bk&&!o.free){mark('lira');addStress(s)}
    lg(s.side,`${sname(s)} snap-rolls.`);fx('move',{id:s.id,path:[from,{x:s.x,y:s.y,h:s.h}],dur:ANIM?420:0,roll:true});
    const ls=enemiesOf(s).filter(e=>e.tl===s.id||e.tl2===s.id);const drop=e=>{if(e){if(e.tl===s.id)e.tl=null;else e.tl2=null;lg(s.side,`${sname(s)} shakes ${sname(e)}'s lock.`)}k()};
    if(!ls.length){k();return true}
    if(isHuman(s.side)){ask(s.side,'ehlock','Snap Roll','You may remove 1 enemy target lock from your ship.',ls.map(e=>({k:e.id,l:`Remove ${e.name}'s lock`})).concat([{k:'-',l:'Keep them all'}]),a=>drop(a==='-'?null:ship(a)));return true}
    drop(ls.sort((a,b)=>psOf(b)-psOf(a))[0]);return true}
  // Hairpin (Daredevil): a white turn 1, a stress token, and 2 attack dice against itself without the boost icon (Engine Upgrade counts) [#20]
  if(act==='DD'){const o=[-1,1].map(d=>({s:1,t:'T',d,c:'w'}))[arg];if(!o)return false;rec();mark('hairpin');lg(s.side,`${sname(s)} pulls a hairpin turn.`);
    executeMove(s,o,()=>{if(s.alive){addStress(s);if(!onBar(s,'BO')&&s.alive){const d=rollN(ATK_FACES,2);lg(s.side,`${sname(s)} strains its frame: ${diceText(d)}.`);return dealDamage(s,cnt(d,'hit'),cnt(d,'crit'),null,k)}}k()});return true}
  if(act==='DO'){const t=ship(arg);if(!t||!within(t,s,2))return false;rec();mark('dodge');const boost=()=>offerFree(s,a=>a.a==='BO'||a.a==='DB','dodge',`${s.name}: free boost`,'You may take a free boost action.',()=>k(),['BO']);
    if(outsideArc(s,t)||!lockTargets(s).includes(t.id)){boost();return true}
    const lock=()=>{lg(s.side,`${sname(s)} locks onto ${sname(t)}.`);acquireLock(s,t,boost)};
    if(isHuman(s.side))ask(s.side,'dodgelock','Mech "Dodger"',`You are in the firing arc of ${t.name}. Lock onto it?`,[{k:'y',l:'Lock on'},{k:'n',l:'No'}],a=>a==='y'?lock():boost());else lock();return true}
  if(act==='SK'){rec();mark('sparks');const d=rollN(DEF_FACES,2),f=cnt(d,'focus');s.evade+=cnt(d,'evade');lg(s.side,`${sname(s)}'s tinkerer rolls ${diceText(d)}.`);if(f)gainFocus(s,f);k();return true}
  if(act==='RL'){rec();mark('relay');const fr=[s].concat(nearF(s,2)),end=()=>{addStress(s);k()};const give=(l,n)=>{if(!n||!l.length)return end();const go=o=>{if(!o)return end();gainFocus(o,1);lg(s.side,`${sname(s)} signals ${sname(o)}: a focus token.`);give(l.filter(x=>x!==o),n-1)};
      if(isHuman(s.side))return askShip(s.side,'relay','Fleet Signaller',`Give a focus token to a friendly ship (${n} left).`,l.map(o=>o.id),n<2?'No second ship':null,go);go(aiPickFocus(l))};give(fr,2);return true}
  if(act==='BN'){const o=boostOptions(s)[arg];if(!o)return false;rec();s.doneR.push('BO');mark('burn');const from={x:s.x,y:s.y,h:s.h};Object.assign(s,{x:o.p.x,y:o.p.y,h:normA(o.p.h)});giveIon(s,1);lg(s.side,`${sname(s)} burns its engines: a boost and 1 ion token.`);fx('move',{id:s.id,path:[from,{x:s.x,y:s.y,h:s.h}],dur:ANIM?420:0});k();return true}
  if(act==='EX'){rec();s.flags.allin=true;lg(s.side,`${sname(s)} goes all-in: +1 attack, -1 agility this round.`);k();return true}
  if(act==='PM'||act==='PN'||act==='PC'){const u=s.ups.find(u=>u.id==={PM:'u_mines',PN:'u_net',PC:'u_scatter'}[act]&&!u.gone);if(!u)return false;rec();exDrop(s,u,k);return true}
  if(act==='SB'){const t=ship(arg);if(!t)return false;rec();mark('sab');const f=ATK_FACES[rnd(8)];lg(s.side,`${sname(s)} sabotages ${sname(t)} (${f}).`);if(f==='hit'||f==='crit'){const down=t.dmg.filter(x=>!x.up);const x=down[rnd(down.length)];if(x){x.up=true;x.r=G.round;lg(t.side,`${sname(t)}: ${DAMAGE[x.c].n} flips faceup.`);critNow(t,x,true,()=>{if(t.alive&&hullDmg(t)>=t.hull)destroy(t,`${sname(t)} is destroyed!`);k()});return true}}k();return true}
  return false}
// ---- the third side's moments ----
// Security Droid: a target lock after a green maneuver (no action, so stress does not matter)
// Handbrake Turn: after a white or green maneuver, turned round on the spot
function exFlip(s,m,k){if(!(upT(s,'u_flip')&&s.alive&&m.c!=='r'))return k();const go=()=>{useUp(s,'u_flip');mark('flip');s.h=normA(s.h+Math.PI);lg(s.side,`${sname(s)} spins round on the spot and takes 1 stress.`);fx('move',{id:s.id,path:[{x:s.x,y:s.y,h:s.h+Math.PI},{x:s.x,y:s.y,h:s.h}],dur:ANIM?420:0});addStress(s);k()};
  if(isHuman(s.side))return ask(s.side,'flip','Handbrake Turn',`Discard this card to turn ${s.name} round? Then take 1 stress token.`,[{k:'n',l:'Fly on'},{k:'y',l:'Turn round',p:{x:s.x,y:s.y,h:s.h+Math.PI},b:B(s)}],a=>a==='y'?go():k());
  const v=h=>enemiesOf(s).reduce((t,e)=>t+threatTo(s,{x:s.x,y:s.y,h},e,e),0);v(s.h+Math.PI)>v(s.h)+.8&&!s.stress?go():k()}
function exTally(s,green,k){if(!(green&&up(s,'u_tally')))return k();const t=lockTargets(s);if(!t.length)return k();const go=o=>{if(!o)return k();mark('tally');lg(s.side,`${sname(s)}'s droid locks onto ${sname(o)}.`);acquireLock(s,o,k)};
  if(isHuman(s.side))return askShip(s.side,'tally','Security Droid','Lock onto which ship?',t,'No lock',go);go(s.tl&&ship(s.tl).alive&&within(s,ship(s.tl),3)?null:aiLockPick(s,t))}
// Hesta Drey: 1 stress for a new lock right after she spent one
function exLockSpent(s,k0){const k=()=>hkSeq('lockSpent',k0,s);if(!pilotHas(s,'hesta'))return k();const t=lockTargets(s);if(!t.length)return k();const go=o=>{if(!o)return k();mark('hesta');addStress(s);lg(s.side,`${sname(s)} takes 1 stress and locks onto ${sname(o)}.`);acquireLock(s,o,k)};
  if(isHuman(s.side))return askShip(s.side,'hesta',s.name,'Take 1 stress token to lock again?',t,'No',go);go(s.stress?null:aiLockPick(s,t))}
// a focus token spent in an attack: the salvaged mech "Follow-Up" may lock the defender
function attackFocus(s,d,k){spendFocus(s,()=>{if(!up(s,'u_agro')||lockOn(s,d)||!lockTargets(s).includes(d.id))return k();const go=()=>{mark('agro');lg(s.side,`${sname(s)}'s mech locks onto ${sname(d)}.`);acquireLock(s,d,k)};
  if(isHuman(s.side))return ask(s.side,'agro','Mech "Follow-Up"',`Lock onto ${d.name}?`,[{k:'y',l:'Lock on'},{k:'n',l:'No'}],a=>a==='y'?go():k());go()})}
// an enemy locked by this pilot cannot change any dice, the defender's included
const frozen=(s,d)=>pilotHas(d,'dirge')&&lockOn(d,s);
// Rattler: the attacker spends its lock, the defender rerolls the dice it chose. Before the defender changes its dice
function exRattle(s,d,k9){const A=G.atk,k=()=>hkSeq('defRolled',k9,s,d,A);if(!up(s,'u_rattle')||!lockOn(s,d)||!A.def.length||frozen(s,d))return k();const go=l=>{if(!l||!l.length)return k();mark('rattle');dropLock(s,d);for(const i of l){A.def[i]=DEF_FACES[rnd(8)];A.rrd[i]=true}lg(d.side,`${sname(d)} must reroll ${l.length} (${diceText(A.def)}).`);exLockSpent(s,k)};
  if(isHuman(s.side))return pickDice(s.side,'def','Rattler: spend your lock, reroll their dice',A.def.map((f,i)=>i),99,go);
  go(cnt(A.dice,'hit')+cnt(A.dice,'crit')?A.def.map((f,i)=>i).filter(i=>A.def[i]==='evade'||A.def[i]==='focus'&&d.focus):null)}
// Parting Word: the last word before the dice are compared
function exCrack(k){const A=G.atk,s=ship(A.a),d=ship(A.d);if(!(upT(s,'u_crack')&&cnt(A.def,'evade')&&arcReach(s,B(s),d,B(d),'F')))return k();const sum=()=>{const r=preview(A);return r.hits+r.crits},a=sum(),i=A.def.indexOf('evade');A.def[i]='blank';const gain=sum()>a;A.def[i]='evade';if(!gain)return k();
  const go=()=>{useUp(s,'u_crack');mark('crack');A.def.splice(A.def.indexOf('evade'),1);lg(s.side,`${sname(s)} cancels 1 dodge with a parting word.`);k()};
  if(isHuman(s.side))return ask(s.side,'crack','Parting Word',`Discard this card to cancel 1 dodge of ${d.name}?`,[{k:'y',l:'Cancel 1 dodge'},{k:'n',l:'Keep the card'}],x=>x==='y'?go():k());go()}
// Grosh Varl: 1 crit becomes 2 hits
function exGrosh(s,r,k){if(!pilotHas(s,'grosh')||r.crits<1)return k();const go=()=>{r.crits--;r.hits+=2;mark('grosh');lg(s.side,`${sname(s)} trades 1 crit for 2 hits.`);k()};
  if(isHuman(s.side))return ask(s.side,'grosh',s.name,'Cancel 1 crit to add 2 hits?',[{k:'y',l:'2 hits instead'},{k:'n',l:'Keep the crit'}],a=>a==='y'?go():k());go()}
// Vesna Kyl: a friend at range 1 may suffer one of the hits
function exShare(s,d,r,go){const fr=pilotHas(d,'vesna')&&r.hits+r.crits>0?friendsOf(d).filter(o=>within(o,d,1)):[];if(!fr.length)return go();
  const take=(o,c)=>{c?r.crits--:r.hits--;mark('vesna');lg(o.side,`${sname(o)} takes 1 ${c?'crit':'hit'} for ${sname(d)}.`);dealDamage(o,c?0:1,c?1:0,s,go)};
  if(isHuman(d.side)){const opts=[];for(const o of fr){if(r.crits)opts.push({k:o.id+'|c',l:o.name+' takes a crit'});if(r.hits)opts.push({k:o.id+'|h',l:o.name+' takes a hit'})}return ask(d.side,'vesna',d.name,`${d.name} is about to suffer ${r.hits+r.crits}. Who takes one of them?`,opts.concat([{k:'-',l:'Nobody'}]),a=>a==='-'?go():take(ship(a.split('|')[0]),a.endsWith('c')))}
  const o=fr.sort((a,b)=>remaining(b)-remaining(a))[0];remaining(o)>1&&(remaining(o)>remaining(d)||remaining(d)<=r.hits+r.crits)?take(o,r.crits>0):go()}
// Quint Morrow: end of the Activation phase, before the bombs
function exEndActivation(k9){const k=()=>seqEach(alive(),(s,nx)=>s.alive?hkSeq('endActivation',nx,s):nx(),k9);seqEach(alive().filter(s=>pilotHas(s,'morrow')),(s,nx)=>{const es=enemiesOf(s).filter(o=>!o.token&&within(o,s,2));if(!s.alive||!es.length)return nx();const go=o=>{o.flags.numb=true;mark('morrow');lg(s.side,`${sname(s)} jams ${sname(o)}: pilot skill 0 this round.`);nx()};
  if(isHuman(s.side))return askShip(s.side,'morrow',s.name,'Whose pilot skill is 0 until the end of combat?',es.map(o=>o.id),null,go);go(es.sort((a,b)=>psOf(b)-psOf(a))[0])},k)}
function aiWantsRedline(s){return enemiesOf(s).some(e=>within(e,s,3))}
// ---- start of combat: Tomas Brink's guard (once per game), Quill Marren, Pack Tactics, Kellan Stroud, Colonel Varek [#29] ----
function exStartCombat(k){for(const s of alive())s.flags.psT=null;
  seqEach(psOrder(false),(s,nx)=>{if(!s.alive)return nx();const H=isHuman(s.side);
    const quill=n2=>{if(!pilotHas(s,'quill'))return n2();const fr=friendsOf(s).filter(o=>within(o,s,3));if(!fr.length)return n2();
      const set=f=>{if(f){f.flags.psT=12;mark('quill');lg(s.side,`${sname(s)} vectors ${sname(f)}: pilot skill 12 this phase.`)}n2()};
      if(H)return askShip(s.side,'quill',s.name,'Choose another friendly ship at range 1-3: its pilot skill counts as 12 until the end of the Combat phase.',fr.map(o=>o.id),null,set);set(aiPickPS(fr))};
    const pack=n2=>{if(!upT(s,'u_pack'))return n2();const fr=friendsOf(s).filter(o=>within(o,s,1));if(!fr.length)return n2();
      const set=f=>{if(f){f.flags.psT=psOf(s);mark('pack');lg(s.side,`${sname(s)} lends ${sname(f)} its pilot skill.`)}n2()};
      if(H)return askShip(s.side,'pack','Pack Tactics',`You may choose 1 friendly ship at range 1: until the end of this phase its pilot skill counts as ${psOf(s)}.`,fr.map(o=>o.id),'Nobody',set);set(aiPickPS(fr.filter(o=>psOf(o)<psOf(s))))};
    const kellan=n2=>{if(!(pilotHas(s,'kellan')&&s.focus>0))return n2();const fr=friendsOf(s).filter(o=>within(o,s,3));if(!fr.length)return n2();
      const give=f=>{if(f){s.focus--;gainFocus(f,1);mark('kellan');lg(s.side,`${sname(s)} passes a focus to ${sname(f)}.`)}n2()};
      if(H)return askShip(s.side,'kellan',s.name,'You may give 1 of your focus tokens to another friendly ship at range 1-3.',fr.map(o=>o.id),'Keep it',give);give(fr.find(o=>!o.focus)||null)};
    const varek=n2=>{if(!(pilotHas(s,'varek')&&(s.tl||s.tl2)))return n2();const fr=friendsOf(s).filter(o=>within(o,s,1)&&!o.tl&&!o.tl2);if(!fr.length)return n2();
      const give=(f,which)=>{if(f){const t=s[which];f.tl=t;s[which]=null;if(which==='tl'&&s.tl2){s.tl=s.tl2;s.tl2=null}mark('varek');lg(s.side,`${sname(s)} hands its lock on ${sname(ship(t))} to ${sname(f)}.`)}n2()};
      if(H){const opts=[];for(const f of fr)for(const w of ['tl','tl2'])if(s[w])opts.push({k:f.id+'|'+w,l:`${f.name} gets the lock on ${ship(s[w]).name}`});opts.push({k:'-',l:'Keep my locks'});
        return ask(s.side,'varek',s.name,'You may assign 1 of your target locks to a friendly ship at range 1 that has none.',opts,a=>{if(a==='-')return give(null);const [f,w]=a.split('|');give(ship(f),w)})}
      give(fr[0],'tl')};
    const calm=n2=>{if(!upT(s,'u_calm'))return n2();const fr=friendsOf(s).filter(o=>within(o,s,1)&&o.stress>0);if(!fr.length)return n2();
      const go=f=>{if(f){dropStress(f);mark('calm');lg(s.side,`${sname(s)} talks ${sname(f)} down: 1 stress removed.`)}n2()};
      if(H&&fr.length>1)return askShip(s.side,'calm','Calm Voice','Remove 1 stress token from which ship?',fr.map(o=>o.id),null,go);go(fr[0])};
    const swap=n2=>{if(!upT(s,'u_swap'))return n2();const fr=friendsOf(s).filter(o=>within(o,s,2));if(!fr.length)return n2();
      const go=f=>{if(f){const a=psOf(s),c=psOf(f);s.flags.psT=c;f.flags.psT=a;mark('swap');lg(s.side,`${sname(s)} and ${sname(f)} trade pilot skill (${c} and ${a}).`)}n2()};
      if(H)return askShip(s.side,'swap','Trading Places','Swap pilot skill with which ship until the end of combat?',fr.map(o=>o.id),'Nobody',go);go(aiSwap(s,fr))};
    const hold=n2=>up(s,'u_hold')&&!s.sh&&s.dmg.length?offerFree(s,a=>a.a==='E','hold','Damage Officer Hold',`${s.name} may take a free evade action.`,ok=>{if(ok)mark('hold');n2()},['E']):n2();
    const flares=n2=>{if(!up(s,'m_flares'))return n2();const go=y=>{if(!y)return n2();useUp(s,'m_flares');s.flags.flares=true;mark('flares');lg(s.side,`${sname(s)} fires its flares: +1 agility this round.`);const ls=enemiesOf(s).filter(e=>lockOn(e,s));const drop=e=>{if(e){dropLock(e,s);lg(s.side,`${sname(e)} loses its lock on ${sname(s)}.`)}n2()};
        if(!ls.length)return n2();if(H)return askShip(s.side,'flarelock','Flare Launcher','Remove which enemy lock from your ship?',ls.map(e=>e.id),'Keep them all',drop);drop(ls[0])};
      if(H)return ask(s.side,'flares','Flare Launcher',`Discard the flares: ${s.name} has +1 agility this round and may shed 1 enemy lock?`,[{k:'y',l:'Fire the flares'},{k:'n',l:'Keep them'}],a=>go(a==='y'));go(enemiesOf(s).filter(e=>threatTo(e,e,s,s)>0).length>1||enemiesOf(s).some(e=>lockOn(e,s)))};
    const ilsa=n2=>{if(pilotHas(s,'ilsa')&&enemiesOf(s).some(o=>within(o,s,1))){gainFocus(s,1);mark('ilsa');lg(s.side,`${sname(s)} takes a focus token: an enemy is close.`)}n2()};// no downside: always taken
    const grab=(key,from,title,text)=>n2=>{if(!pilotHas(s,key))return n2();const l=from().filter(o=>within(o,s,2)&&(o.focus||o.evade));if(!l.length)return n2();
      const go=(o,t)=>{if(o){o[t]--;t==='focus'?gainFocus(s,1):s.evade++;mark(key);lg(s.side,`${sname(s)} takes ${t==='focus'?'a focus':'an evade'} token from ${sname(o)}.`)}n2()};
      if(H)return ask(s.side,key,title,text,l.flatMap(o=>['focus','evade'].filter(t=>o[t]).map(t=>({k:o.id+'|'+t,l:`${o.name}: ${t}`}))).concat([{k:'-',l:'Nobody'}]),a=>a==='-'?go():go(ship(a.split('|')[0]),a.split('|')[1]));
      const own=l[0].side===s.side,o=own?l.find(o=>!weaponsFor(o).length&&!s.focus):l.sort((a,b)=>b.focus-a.focus)[0];go(o,o&&(o.focus?'focus':'evade'))};
    const cover=n2=>{if(!(upT(s,'u_cover')&&s.focus>0&&!quelled(s)))return n2();const fr=friendsOf(s).filter(o=>within(o,s,1)&&psOf(o)>psOf(s));if(!fr.length)return n2();const go=o=>{if(!o)return n2();mark('cover');o.flags.cover=(o.flags.cover||0)+1;lg(s.side,`${sname(s)} covers ${sname(o)}: +1 agility this round.`);spendFocus(s,n2)};
      if(H)return askShip(s.side,'cover','Covering Call','Spend a focus token: which ship gets +1 agility this round?',fr.map(o=>o.id),'Nobody',go);go(weaponsFor(s).length?null:fr.find(o=>enemiesOf(o).some(e=>threatTo(e,e,o,o)>0)))};
    const dust=n2=>{if(!up(s,'u_dust'))return n2();const go=()=>{useUp(s,'u_dust');s.flags.dust=true;mark('dust');lg(s.side,`${sname(s)} takes a breath of star dust: focus results count this round.`);addStress(s);n2()};if(H)return ask(s.side,'dust','Star Dust','Discard it and take 1 stress token: this round your focus results may become hits or evades?',[{k:'y',l:'Use it'},{k:'n',l:'Keep it'}],a=>a==='y'?go():n2());weaponsFor(s).length&&!s.focus?go():n2()};
    const rim=n2=>dust(()=>ilsa(()=>grab('maro',()=>friendsOf(s),s.name,'Take 1 token from another friendly ship?')(()=>grab('pella',()=>enemiesOf(s),s.name,'Take 1 token from an enemy?')(()=>cover(()=>{if(pilotHas(s,'muster'))for(const f of [s].concat(friendsOf(s)))if(f.stress>0&&within(f,s,1)){dropStress(f);mark('muster');lg(s.side,`${sname(s)} calms ${sname(f)}: 1 stress removed.`)}n2()})))));
    rim(()=>hold(()=>flares(()=>quill(()=>pack(()=>swap(()=>calm(()=>kellan(()=>varek(()=>s.alive?hkSeq('startCombat',nx,s):nx())))))))))},()=>k())}
// ---- weapons and dice ----
// "Snapshot Eye" (Deadeye): an Attack (target lock) weapon may use focus instead; "Hex" stops attackers spending focus, so neither a
// focus-cost weapon nor paying a lock cost with focus works against him [#18]
// this pilot's friends may treat its focus tokens as their own while they attack
const lendF=s=>friendsOf(s).find(o=>pilotHas(o,'esme')&&o.focus>0&&within(o,s,2)),hasF=s=>s.focus>0||!!lendF(s),payF=s=>{const o=s.focus>0?s:lendF(s);if(!o)return;o.focus--;if(o!==s)mark('esme')};
function eyeOK(s,o,w){return !quelled(s)&&upT(s,'u_snapeye')&&hasF(s)&&!(w.spend==='TL'&&pilotHas(o,'hex'))}
function exWeaponNeedOK(s,w,o){if(w.need==='SNAP')return !!G.bonus&&G.bonus.only==='T';if(w.need==='TL')return !!lockBy(s,o)||eyeOK(s,o,w);if(w.need==='F')return hasF(s)&&!quelled(s)&&!(w.spend==='F'&&pilotHas(o,'hex'));return !w.need}
function exRange(s,w){if(w.k!=='P'&&pilotHas(s,'rhane'))return [Math.max(1,w.rmin-1),Math.min(3,w.rmax+1)];return [w.rmin,w.rmax]}
function exTouchOK(s,o){return pilotHas(s,'arlo')||hkAny('touchOK',s,o)}
// "Shiv": outside the defender's printed firing arc; a turret ship's firing arc is its front arc [#16]
function outsideArc(s,d){return !arcReach(d,B(d),s,B(s),d.arc==='T'?'F':d.arc)}
const inRear=(s,d)=>!!arcReach({x:s.x,y:s.y,h:s.h+Math.PI},B(s),d,B(d),'F');
function exAtkBonus(s,d,w,t){const U=w.ui!=null&&UPGRADES[s.ups[w.ui].id].wpn;return hkSum('atkDice',s,d,w,t)+(pilotHas(s,'shiv')&&outsideArc(s,d)?1:0)+(pilotHas(s,'rukh')&&w.k==='P'&&d.stress?1:0)+(pilotHas(s,'selka')&&inRear(s,d)?1:0)+(pilotHas(s,'nils')&&!friendsOf(s).some(o=>within(o,s,2))?1:0)+(pilotHas(s,'kessa')&&!arcReach(s,B(s),d,B(d),'F')?1:0)+(U&&U.agiDice?Math.min(U.agiDice,agility(s)):0)}
// before the attack dice are rolled: Captive Informant's stress, paying the weapon's cost, Juno Arlen's extra die
function exPreRoll(s,d,w,t,again,k){const P={extra:0,lockSpent:false};
  if(pilotHas(s,'shiv')&&outsideArc(s,d))mark('shiv');if(pilotHas(s,'wren'))mark('wren');if(pilotHas(s,'knife')&&t.rg===1)mark('knife');if(pilotHas(d,'hex'))mark('hex');
  if(pilotHas(s,'arlo')&&G.touch.some(p=>p.includes(s.id)&&p.includes(d.id)))mark('arlo');if(w.k!=='P'&&pilotHas(s,'rhane')){const U=UPGRADES[s.ups[w.ui].id].wpn;if(t.rg<U.r[0]||t.rg>U.r[1])mark('rhane')}
  if(!again&&up(d,'u_captive')&&!d.flags.captive){d.flags.captive=true;mark('captive');addStress(s);lg(d.side,`${sname(d)}'s informant rattles ${sname(s)}: 1 stress.`)}
  const pay=nx=>{if(again)return nx();
    if(w.spend==='TL'){const lk=lockBy(s,d),lock=!!lk,eye=eyeOK(s,d,w);const byLock=()=>{if(lk!==s){mark('lender');dropLock(lk,d)}else if(s.tl===d.id)s.tl=null;else s.tl2=null;P.lockSpent=true;exLockSpent(s,nx)};
      const byFocus=()=>{mark('snapeye');lg(s.side,`${sname(s)} spends focus in place of a lock.`);attackFocus(s,d,nx)};
      if(lock&&eye&&isHuman(s.side))return ask(s.side,'pay',w.n,`Pay for ${w.n} with your target lock, or spend a focus token instead (Snapshot Eye)?`,[{k:'l',l:'Spend the target lock'},{k:'f',l:'Spend a focus token'}],a=>a==='l'?byLock():byFocus());
      return lock?byLock():eye?byFocus():nx()}
    if(w.spend==='F'&&hasF(s))return attackFocus(s,d,nx);nx()};
  const juno=nx=>{const j=friendsOf(s).find(o=>pilotHas(o,'juno')&&!o.stress&&within(o,s,3));if(!j)return nx();
    const yes=()=>{addStress(j);P.extra++;mark('juno');lg(j.side,`${sname(j)} feeds ${sname(s)} targeting data: +1 attack die.`);nx()};
    if(isHuman(j.side))return ask(j.side,'juno',j.name,`${s.name} is attacking ${d.name}. Take 1 stress token to give it 1 extra attack die?`,[{k:'y',l:'Yes: +1 attack die'},{k:'n',l:'No'}],a=>a==='y'?yes():nx());
    aiJan(j,s,d)?yes():nx()};
  const prey=nx=>{if(!upT(s,'u_prey')||s.stress||d.focus||d.evade)return nx();const yes=()=>{addStress(s);P.extra++;mark('prey');lg(s.side,`${sname(s)} pounces on easy prey: +1 attack die.`);nx()};
    if(isHuman(s.side))return ask(s.side,'prey','Easy Prey',`${d.name} has no focus and no evade token. Take 1 stress token to roll 1 more attack die?`,[{k:'y',l:'Yes: +1 attack die'},{k:'n',l:'No'}],a=>a==='y'?yes():nx());
    aiPrey(s,d)?yes():nx()};
  const lorn=nx=>{const l=friendsOf(s).concat([s]).find(o=>pilotHas(o,'lorn')&&lockOn(o,d));if(!l||again)return nx();const go=()=>{dropLock(l,d);P.low=1;mark('lorn');lg(l.side,`${sname(l)} spends a lock: ${sname(d)} has 1 agility less.`);exLockSpent(l,nx)};
    if(isHuman(l.side))return ask(l.side,'lorn',l.name,`Spend your lock on ${d.name}? Its agility is 1 lower for this attack.`,[{k:'y',l:'Spend the lock'},{k:'n',l:'No'}],a=>a==='y'?go():nx());l===s&&w.need!=='TL'||!agility(d)?nx():go()};
  const miro=nx=>{if(!pilotHas(s,'miro')||s.flags.miro)return nx();const o=[];if(s.sh>0)o.push({k:'+',l:'Spend 1 shield: +1 die'});if(s.sh<s.shMax&&shotDice(s,w,t,d).atk>0)o.push({k:'-',l:'1 die fewer: +1 shield'});if(!o.length)return nx();const go=a=>{if(!a)return nx();s.flags.miro=true;mark('miro');if(a==='+'){s.sh--;P.extra++}else{s.sh++;P.extra--}lg(s.side,`${sname(s)} ${a==='+'?'burns a shield for 1 more die':'holds back 1 die to recover a shield'}.`);nx()};
    if(isHuman(s.side))return ask(s.side,'miro',s.name,'Trade a shield and an attack die?',o.concat([{k:'x',l:'No trade'}]),a=>go(a==='x'?null:a));go(s.sh>0&&remaining(d)<=2?'+':s.sh<s.shMax&&remaining(d)>3?'-':null)};
  pay(()=>lorn(()=>miro(()=>juno(()=>prey(()=>hkSeq('preRoll',()=>flushStress(()=>k(P)),s,d,w,t,P))))))}
// focus spent anywhere (attack, defence, weapon costs) goes through here: Garrick Dray may pass it on [#26]
function spendFocus(s,k9){const k=()=>hkSeq('spentFocus',k9,s);payF(s);if(!pilotHas(s,'garrick'))return k();const fr=friendsOf(s).filter(o=>within(o,s,2));if(!fr.length)return k();
  const give=f=>{if(f){gainFocus(f,1);mark('garrick');lg(s.side,`${sname(s)} passes the spent focus to ${sname(f)}.`)}k()};
  if(isHuman(s.side))return askShip(s.side,'garrick',s.name,'You may place the focus token you just spent on another friendly ship at range 1-2.',fr.map(o=>o.id),'Discard it',give);give(aiPickFocus(fr))}
// defender modifies the attack dice first (1e order) [R11]
function exDAMods(){const A=G.atk,d=ship(A.d),out=[];if(upT(d,'u_slip')&&!d.stress&&!A.used.includes('slip')&&A.dice.some((f,i)=>!A.rr[i]))out.push({k:'slip',l:'Slippery: force a reroll',d:'Take 1 stress token and choose 1 attack die: the attacker must reroll it.'});
  if(up(d,'u_echo')&&!d.flags.echo&&lockOn(d,ship(A.a))&&A.dice.some((f,i)=>!A.rr[i]))out.push({k:'echo',l:'Mech "Echo": force rerolls',d:'Spend your lock on the attacker and choose attack dice: it must reroll them.'});
  if(up(d,'u_jam')&&!A.used.includes('jam')&&cnt(A.dice,'hit'))out.push({k:'jam',l:'Jamming Array',d:'Change 1 of the attacker\'s hits into a focus. The attacker cannot reroll that die.'});hkEach('damods',out,A,ship(A.a),d);hkEach('damodsEnd',out,A,ship(A.a),d);return out}
function exApplyDAMod(k,sel,back){const A=G.atk,d=ship(A.d);if(DAMOD[k]){mark('damod:'+k);A.used.push(k);return DAMOD[k](A,ship(A.a),d,back)}
  if(k==='slip'){const pool=A.dice.map((f,i)=>i).filter(i=>!A.rr[i]);
    if(!sel){if(isHuman(d.side))return pickDice(d.side,'atk','Slippery: the attacker must reroll this die',pool,1,x=>{if(x)return exApplyDAMod(k,x,back);G.phase='damod';refresh()});sel=aiSlipDie(pool)}
    mark('damod:slip');A.used.push('slip');addStress(d);const i=sel[0];A.dice[i]=ATK_FACES[rnd(8)];A.rr[i]=true;lg(d.side,`${sname(d)} slips away: the attacker rerolls one die (${diceText(A.dice)}).`);return back()}
  if(k==='echo'){const pool=A.dice.map((f,i)=>i).filter(i=>!A.rr[i]);
    if(!sel){if(isHuman(d.side))return pickDice(d.side,'atk','Mech "Echo": the attacker rerolls these dice',pool,99,x=>{if(x)return exApplyDAMod(k,x,back);G.phase='damod';refresh()});sel=pool.filter(i=>A.dice[i]==='hit'||A.dice[i]==='crit')}
    mark('damod:echo');d.flags.echo=true;dropLock(d,ship(A.a));for(const i of sel){A.dice[i]=ATK_FACES[rnd(8)];A.rr[i]=true}lg(d.side,`${sname(d)}'s mech echoes the lock: the attacker rerolls ${sel.length} (${diceText(A.dice)}).`);return back()}
  if(k==='jam'){mark('damod:jam');A.used.push('jam');const i=A.dice.indexOf('hit');A.dice[i]='focus';A.jammed=i;A.rr[i]=true;lg(d.side,`${sname(d)} jams one hit: ${diceText(A.dice)}.`);return back()}
  back()}
const loneOK=s=>upT(s,'u_lone')&&!friendsOf(s).some(o=>within(o,s,2));
// attacker options added by pilots and upgrades; the reroll ones pick their dice in applyAtkMod (REROLL_MAX)
function exAMods(out){const A=G.atk,s=ship(A.a),d=ship(A.d);const hex=pilotHas(d,'hex');const U=A.w!=='P'?UPGRADES[s.ups[A.ups].id].wpn:{};const blanks=cnt(A.dice,'blank');const any=rerollPool('wailer').length;
  if(!hex&&pilotHas(s,'horace')&&A.rg>=2&&rerollPool('horace').length&&!A.used.includes('horace'))out.push({k:'horace',l:`${s.name}: reroll blanks`,d:'Reroll any of your blank results.'});
  if(!hex&&pilotHas(s,'jax')&&!A.used.includes('jax')&&any)out.push({k:'jax',l:`${s.name}: reroll everything`,d:'Reroll all of your attack dice (as many as possible).'});
  const how=friendsOf(s).find(o=>pilotHas(o,'wailer')&&within(o,s,1));if(!hex&&how&&A.w==='P'&&!A.used.includes('wailer')&&any)out.push({k:'wailer',l:`${how.name}: reroll 1 die`,d:'Reroll 1 attack die.'});
  const jon=friendsOf(s).find(o=>pilotHas(o,'joren')&&within(o,s,1));if(!hex&&jon&&A.w!=='P'&&!A.used.includes('joren')&&any)out.push({k:'joren',l:`${jon.name}: reroll up to 2`,d:'Reroll up to 2 attack dice.'});
  if(!hex&&pilotHas(s,'krell')&&A.w!=='P'&&!A.used.includes('krell')&&any)out.push({k:'krell',l:`${s.name}: reroll 1 die`,d:'Reroll 1 attack die.'});
  if(!hex&&pilotHas(s,'iveth')&&s.stress&&!A.used.includes('iveth')&&any)out.push({k:'iveth',l:`${s.name}: reroll 1 die`,d:'While stressed, reroll 1 of your dice.'});
  if(!hex&&upT(s,'u_hunter')&&!A.used.includes('hunter')&&any)out.push({k:'hunter',l:`Rookie Hunter: reroll ${rerollMax('hunter')>1?'up to 2':'1 die'}`,d:'Reroll 1 attack die, or up to 2 against pilot skill 2 or lower.'});
  {const an=G.ships.find(o=>o.alive&&o.side!==d.side&&pilotHas(o,'ansel')&&(r=>r&&rangeOf(r.d)<=3)(arcReach(o,B(o),d,B(d),o.arc)));if(an&&cnt(A.dice,'hit')&&!A.used.includes('ansel'))out.push({k:'ansel',l:`${an.name}: hit → crit`,d:'Change 1 hit to a crit.'})}
  if(pilotHas(s,'gutter')&&A.rg===1&&cnt(A.dice,'hit')&&!A.used.includes('gutter'))out.push({k:'gutter',l:`${s.name}: hit → crit`,d:'Change 1 hit to a crit.'});
  if(up(s,'u_hired')&&A.rg===3&&cnt(A.dice,'hit')&&!A.used.includes('hired'))out.push({k:'hired',l:'Hired Copilot: hit → crit',d:'Change 1 hit to a crit.'});
  if(pilotHas(s,'vika')&&A.rg>=2&&s.evade>0&&!quelled(s)&&!A.used.includes('vika'))out.push({k:'vika',l:`${s.name}: evade → hit`,d:'Spend 1 evade token to add 1 hit.'});
  if(pilotHas(s,'harrow')&&A.rg<=2&&cnt(A.dice,'focus')&&!A.used.includes('harrow'))out.push({k:'harrow',l:`${s.name}: focus → crit`,d:'Change 1 focus to a crit.'});
  if(!hex&&loneOK(s)&&!A.used.includes('lone')&&rerollPool('horace').length)out.push({k:'lone',l:'Lone Hunter: reroll 1 blank',d:'Reroll 1 of your blank results.'});
  if(pilotHas(s,'halden')&&s.stress>0&&cnt(A.dice,'focus'))out.push({k:'halden',l:`${s.name}: focus → hits`,d:'Remove 1 stress token: all focus results become hits.'});
  if(!hex&&pilotHas(s,'dorn')&&!A.used.includes('dorn')&&any&&nearFoes(s))out.push({k:'dorn',l:`${s.name}: reroll ${nearFoes(s)>1?'up to '+nearFoes(s):'1 die'}`,d:'Reroll 1 die for each enemy at range 1.'});
  if(!hex&&upT(s,'u_calc')&&hasF(s)&&!quelled(s)&&cnt(A.dice,'focus')&&!A.used.includes('calc'))out.push({k:'calc',l:'Cold Calculation: focus → crit',d:'Spend a focus token: 1 focus result becomes a crit.'});
  if(!hex&&upT(s,'u_wired')&&s.stress&&!A.used.includes('wired')&&rerollPool('wired').length)out.push({k:'wired',l:'Live Nerves: reroll focus results',d:'While stressed, reroll any focus results.'});
  if(!hex&&up(s,'u_guide')&&hasF(s)&&!quelled(s)&&blanks&&!A.used.includes('guide'))out.push({k:'guide',l:'Weapon Guidance: blank → hit',d:'Spend a focus token: 1 blank becomes a hit.'});
  if(pilotHas(s,'rafe')&&hasF(s)&&cnt(A.dice,'focus')&&!A.used.includes('rafe'))out.push({k:'rafe',l:`${s.name}: focus → hit`,d:'Free while you hold a focus token.'});
  if(!hex&&pilotHas(s,'omend')&&hasF(s)&&lockOn(s,d)&&!quelled(s)&&A.dice.length)out.push({k:'omend',l:`${s.name}: all crits`,d:'Spend focus and lock: all results become crits.'});
  if(s.flags.dust&&cnt(A.dice,'focus'))out.push({k:'dust',l:'Star Dust: focus → hits',d:'All focus results become hits.'});
  {const e=friendsOf(s).find(o=>pilotHas(o,'esme')&&o.focus>0&&within(o,s,2));if(!hex&&e&&!quelled(s)&&cnt(A.dice,'focus'))out.push({k:'esme',l:`${e.name}'s focus: focus → hits`,d:'Spend a focus token of this friend.'})}
  if(U.h2c&&cnt(A.dice,'hit')&&!A.used.includes('h2c'))out.push({k:'h2c',l:'Mangler: hit → crit',d:'Change 1 hit to a crit.'});
  if(up(s,'u_corr'))out.push({k:'corr',l:'Shot Corrector: 2 hits',d:'Cancel all dice, add 2 hits. No more changes.'});
  if(U.b2h&&blanks&&!A.used.includes('b2h'))out.push({k:'b2h',l:'Shock Missiles: blank → hit',d:'Change 1 blank to a hit.'});
  if(U.b2f&&blanks&&!A.used.includes('b2f'))out.push({k:'b2f',l:'Heavy torpedo: blanks → focus',d:'Change up to 3 blanks to focus.'});
  if(s.flags.gunnerFocus&&A.gun&&A.w==='P'&&cnt(A.dice,'focus')&&!A.used.includes('rook'))out.push({k:'rook',l:'Sable Rook: focus → hit',d:'Change 1 focus to a hit.'})}
function exApplyAMod(k){const A=G.atk,s=ship(A.a);A.used.push(k);
  if(k==='rafe')A.dice[A.dice.indexOf('focus')]='hit';
  else if(k==='omend'){dropLock(s,ship(A.d));payF(s);A.lockSpent=true;A.dice=A.dice.map(()=>'crit');mark('omend')}
  else if(k==='guide'){payF(s);A.dice[A.dice.indexOf('blank')]='hit'}
  else if(k==='dust')A.dice=A.dice.map(f=>f==='focus'?'hit':f);
  else if(k==='esme'){const e=friendsOf(s).find(o=>pilotHas(o,'esme')&&o.focus>0&&within(o,s,2));e.focus--;A.dice=A.dice.map(f=>f==='focus'?'hit':f);mark('esme')}
  else if(k==='corr'){A.dice=['hit','hit'];A.rr=[true,true];A.locked=true}
  else if(k==='gutter'||k==='hired'||k==='ansel'||k==='h2c'){const i=A.dice.indexOf('hit');A.dice[i]='crit'}
  else if(k==='harrow'){A.dice[A.dice.indexOf('focus')]='crit';mark('harrow')}
  else if(k==='halden'){dropStress(s);A.dice=A.dice.map(f=>f==='focus'?'hit':f);mark('halden')}
  else if(k==='vika'){s.evade--;A.rr[A.dice.push('hit')-1]=true;mark('vika')}
  else if(k==='b2h'){const i=A.dice.indexOf('blank');A.dice[i]='hit'}
  else if(k==='b2f'){let n=3;A.dice=A.dice.map(f=>f==='blank'&&n>0?(n--,'focus'):f)}
  else if(k==='rook'){const i=A.dice.indexOf('focus');A.dice[i]='hit';s.flags.gunnerFocus=false}
  else return false;lg(s.side,`${sname(s)} modifies the attack: ${diceText(A.dice)}.`);return true}
function defPool(k){const A=G.atk,s=ship(A.a);const n=A.defN!=null?A.defN:A.def.length;const idx=A.def.map((f,i)=>i).filter(i=>i<n&&!A.rrd[i]);
  if(k==='wired')return idx.filter(i=>A.def[i]==='focus');if(k==='instr')return idx.filter(i=>A.def[i]==='focus'||(psOf(s)<=2&&A.def[i]==='blank'));if(k==='lone')return idx.filter(i=>A.def[i]==='blank');return idx}
function exDMods(out){const A=G.atk,d=ship(A.d),s=ship(A.a);
  if(pilotHas(d,'dorn')&&nearFoes(d)&&!A.used.includes('dorndef')&&defPool('dorn').length)out.push({k:'dorn',l:`${d.name}: reroll ${nearFoes(d)>1?'up to '+nearFoes(d):'1 die'}`,d:'Reroll 1 die for each enemy at range 1.'});
  {const o=friendsOf(d).find(o=>pilotHas(o,'ophel')&&within(o,d,1));if(o&&!A.used.includes('ophel')&&defPool('ophel').length)out.push({k:'ophel',l:`${o.name}: reroll 1 die`,d:'Reroll 1 defense die.'})}
  if(upT(d,'u_wired')&&d.stress&&!A.used.includes('wireddef')&&defPool('wired').length)out.push({k:'wired',l:'Live Nerves: reroll focus results',d:'While stressed, reroll any focus results.'});
  if(pilotHas(d,'rafe')&&d.focus>0&&cnt(A.def,'focus')&&!A.used.includes('rafedef'))out.push({k:'rafe',l:`${d.name}: focus → evade`,d:'Free while you hold a focus token.'});
  if(d.flags.dust&&cnt(A.def,'focus'))out.push({k:'dust',l:'Star Dust: focus → evades',d:'All focus results become evades.'});
  if(up(d,'m_reflex')&&!A.used.includes('reflex')&&cnt(A.def,'blank')&&(A.rg>2||!arcReach(s,B(s),d,B(d),s.arc==='T'?'F':s.arc)))out.push({k:'reflex',l:'Reflex Thrusters: blank → evade',d:'Change 1 blank to an evade.'});
  if(loneOK(d)&&!A.used.includes('lonedef')&&defPool('lone').length)out.push({k:'lone',l:'Lone Hunter: reroll 1 blank',d:'Reroll 1 of your blank results.'});
  if(up(d,'u_instr')&&!A.used.includes('instr')&&defPool('instr').length)out.push({k:'instr',l:'Flight Instructor: reroll 1',d:'Reroll 1 focus result (or 1 blank, against pilot skill 2 or lower).'});
  if(pilotHas(d,'iveth')&&d.stress&&!A.used.includes('ibtd')&&defPool('ibtd').length)out.push({k:'ibtd',l:`${d.name}: reroll 1 die`,d:'While stressed, reroll 1 of your dice.'})}
function exApplyDMod(k,sel,back){const A=G.atk,d=ship(A.d);if(k==='rafe'){A.used.push('rafedef');mark('dmod:rafe');A.def[A.def.indexOf('focus')]='evade';lg(d.side,`${sname(d)} reads the shot: ${diceText(A.def)}.`);return back()}
  if(k==='dust'){mark('dmod:dust');A.def=A.def.map(f=>f==='focus'?'evade':f);lg(d.side,`${sname(d)} sees it coming: ${diceText(A.def)}.`);return back()}
  if(k==='reflex'){A.used.push('reflex');mark('dmod:reflex');A.def[A.def.indexOf('blank')]='evade';lg(d.side,`${sname(d)}'s thrusters kick in: ${diceText(A.def)}.`);return back()}
  const dr=DRER[k]&&DRER[k](A,ship(A.a),d);if(!dr&&!['instr','ibtd','lone','dorn','ophel','wired'].includes(k))return back();const pool=dr?dr.pool:defPool(k),max=dr?dr.max:k==='dorn'?nearFoes(d):k==='wired'?9:1;
  if(!sel){if(isHuman(d.side))return pickDice(d.side,'def',k==='instr'?'Flight Instructor: reroll 1 die':k==='lone'?'Lone Hunter: reroll 1 blank':`${d.name}: reroll ${max>1?'dice':'1 die'}`,pool,max,x=>{if(x)return exApplyDMod(k,x,back);G.phase='dmod';refresh()});sel=aiRerollDef(d,pool,max)}
  mark('dmod:'+k);A.used.push(k==='lone'?'lonedef':dr||k==='dorn'||k==='wired'?k+'def':k);for(const i of sel){A.def[i]=DEF_FACES[rnd(8)];A.rrd[i]=true}lg(d.side,`${sname(d)} rerolls a defense die: ${diceText(A.def)}.`);if(dr&&dr.after)dr.after(sel.length);back()}
// how many hits get through, with uncancellable results [R11]
function exPreview(A){const s=ship(A.a),U=A.w!=='P'?UPGRADES[s.ups[A.ups].id].wpn:{};let hits=cnt(A.dice,'hit'),crits=cnt(A.dice,'crit'),ev=cnt(A.def||[],'evade');
  if(U.hard){const c=Math.min(ev,crits);crits-=c;ev-=c;A.critCancelled=c>0;return {hits,crits}}// Rapid Blaster: hits can't be cancelled, crits can (so Kira Scald still triggers) [#21]
  let lockC=pilotHas(s,'oren')&&crits?1:0;const lockH=A.sure&&hits?1:0;hits-=lockH;crits-=lockC;if(hkAny('critFirst',ship(A.d),s)){const c=Math.min(ev,crits);crits-=c;hits-=Math.min(ev-c,hits);A.critCancelled=c>0;return {hits:hits+lockH,crits:crits+lockC}}const c1=Math.min(ev,hits);hits-=c1;ev-=c1;const cancelled=Math.min(ev,crits);crits-=cancelled;A.critCancelled=cancelled>0;return {hits:hits+lockH,crits:crits+lockC}}
// ---- after an attack: automatic effects, the second Swarm Missiles attack, then the optional ones (Tracking Computer, Inquisitor Vell,
// Tarn Vessor's free move) and finally a gunner's bonus attack [H: order among "after attacking" effects]
function exAfterAttack(s,d,A){const U=A.w!=='P'?UPGRADES[s.ups[A.ups].id].wpn:{};const hit=!!A.hit;
  const splash=nx=>{if(!(U.splash&&hit))return nx();mark('splash');seqEach(alive().filter(o=>o!==d&&within(o,d,1)),(o,n2)=>{lg(o.side,`${sname(o)} is caught in the missile burst: 1 damage.`);dealDamage(o,1,0,s,n2)},nx)};
  if(U.ionAll&&hit){mark('ionall');for(const o of alive())if(o===d||within(o,d,1))giveIon(o,1);lg(s.side,`The torpedo floods everything near ${sname(d)} with ions: 1 ion token each.`)}
  const ruin=nx=>{if(!(upT(s,'u_ruin')&&hit))return nx();const l=alive().filter(o=>o!==d&&o!==s&&within(o,d,1));if(!l.length)return nx();const go=o=>{mark('ruin');lg(s.side,`${sname(o)} is caught in the wreckage: 1 damage.`);dealDamage(o,1,0,s,nx)};
    if(isHuman(s.side))return askShip(s.side,'ruin','Collateral','Which ship near the defender suffers 1 damage? You must choose one.',l.map(o=>o.id),null,go);go(l.sort((a,b)=>((a.side===s.side)-(b.side===s.side))||remaining(a)-remaining(b))[0])};
  if(!hit&&d.alive&&pilotHas(d,'pip')){d.evade++;mark('pip');lg(d.side,`${sname(d)} slips the shot and takes an evade token.`)}// no downside: always taken
  if(U.strip&&hit&&d.alive&&d.sh>0){d.sh--;mark('strip');fx('shield',{id:d.id,n:1});lg(d.side,`${sname(d)} loses 1 more shield.`)}
  if(!hit&&s.alive&&!s.stress&&up(s,'u_grosh')){mark('groshc');addStress(s);gainFocus(s,1);if(d.alive&&!lockOn(s,d)&&lockTargets(s).includes(d.id))s.tl=d.id;lg(s.side,`${sname(s)}'s crew rages at the miss: 1 stress, 1 focus and a lock.`)}
  if(!d.alive&&s.alive&&pilotHas(s,'reava')&&s.sh<s.shMax){s.sh++;mark('reava');fx('shield',{id:s.id,n:0});lg(s.side,`${sname(s)} feeds on the wreck: 1 shield back.`)}
  if(pilotHas(s,'kira')&&A.critCancelled&&d.alive){mark('kira');addStress(d);lg(s.side,`${sname(s)} rattles ${sname(d)}: 1 stress.`)}
  if(hit&&up(d,'m_stealth')){mark('stealth');useUp(d,'m_stealth');lg(d.side,`${sname(d)}'s stealth device burns out.`)}
  if(up(s,'m_catch')&&U.discard&&!hit&&(!U.twice||A.second&&!s.flags.twHit)){A.spared?s.ups[A.ups].spare=(s.ups[A.ups].spare||0)+1:s.ups[A.ups].gone=false;mark('catch');lg(s.side,`${sname(s)} keeps its ${A.wn}: the attack did not hit.`)}
  if(U.twice)s.flags.twHit=hit&&!A.second;
  if(up(s,'u_glare')&&A.rg===2&&d.alive&&arcReach(s,B(s),d,B(d),s.arc==='T'?'F':s.arc)){mark('glare');addStress(d);lg(s.side,`${sname(s)}'s searchlight blinds ${sname(d)}: 1 stress.`)}
  const maddox=nx=>{const c=d.dmg.slice(A.dealt).filter(x=>!x.up);if(!(pilotHas(s,'maddox')&&s.focus>0&&!quelled(s)&&d.alive&&c.length))return nx();
    const go=()=>{mark('maddox');lg(s.side,`${sname(s)} spends focus: ${c.length} damage card${c.length>1?'s flip':' flips'} faceup.`);spendFocus(s,()=>seqEach(c,(x,n2)=>{if(!d.alive)return n2();x.up=true;x.r=G.round;lg(d.side,`${sname(d)}: ${DAMAGE[x.c].n} flips faceup.`);critNow(d,x,true,()=>{destroyCheck(d,s);n2()})},nx))};
    if(isHuman(s.side))return ask(s.side,'maddox',s.name,`Spend 1 focus token to flip the ${c.length} damage card${c.length>1?'s':''} you just dealt faceup?`,[{k:'y',l:'Flip them'},{k:'n',l:'No'}],a=>a==='y'?go():nx());go()};
  const murk=nx=>{if(pilotHas(s,'murk')&&hit&&s.alive){gainFocus(s,1);mark('murk');lg(s.side,`${sname(s)} takes a focus token after the hit.`)}nx()};// no downside: always taken
  const harlan=nx=>{if(!(pilotHas(s,'harlan')&&s.alive))return nx();const fr=friendsOf(s).filter(o=>within(o,s,1)&&freeActs(o,()=>true).length);if(!fr.length)return nx();
    const go=o=>{if(!o)return nx();mark('harlan');offerFree(o,()=>true,'harlan',`${o.name}: free action`,`${s.name} lets ${o.name} take 1 free action.`,()=>nx())};
    if(isHuman(s.side))return askShip(s.side,'harlan',s.name,'Another friendly ship at range 1 may take 1 free action. Which one?',fr.map(o=>o.id),'Nobody',go);go(aiPickFriend(fr))};
  const shroud=nx=>{if(!(up(s,'m_shroud')&&s.alive&&!s.cloak))return nx();const had=onBar(s,'CL');if(!had)return nx();offerFree(s,a=>a.a==='CL','shroud','Quick Shroud',`${s.name} may take a free cloak action.`,ok=>{if(ok)mark('shroud');nx()})};
  const relock=nx=>{if(!(A.lockSpent&&up(s,'u_relock')&&d.alive&&s.alive))return nx();const f=DEF_FACES[rnd(8)];lg(s.side,`${sname(s)}'s mech "Relock" rolls ${f}.`);if(f!=='evade')return nx();mark('relock');lg(s.side,`${sname(s)} locks ${sname(d)} again.`);acquireLock(s,d,nx)};
  const twice=nx=>{if(!(U.twice&&!A.second&&d.alive&&s.alive))return nx();mark('twice');G.atk=null;G.again=true;s.fired=false;G.phase='target';G.cur=s.id;
    const w=weaponsFor(s).find(x=>x.k===A.w);if(w&&w.targets.some(t=>t.id===d.id)){lg(s.side,`${sname(s)} fires again!`);declare(s,A.w,d.id);return}G.again=false;s.fired=true;nx()};
  const track=nx=>{if(!(up(s,'u_track')&&d.alive&&s.alive&&within(s,d,3)&&s.tl!==d.id))return nx();// Tracking Computer: may lock the defender, replacing a lock [#17]
    const lock=()=>{mark('track');lg(s.side,`${sname(s)}'s tracking computer locks ${sname(d)}.`);acquireLock(s,d,nx)};
    if(isHuman(s.side))return ask(s.side,'track','Tracking Computer',`Acquire a target lock on ${d.name}?${s.tl&&ship(s.tl)?` It replaces your lock on ${ship(s.tl).name}.`:''}`,[{k:'y',l:'Lock on'},{k:'n',l:'No'}],a=>a==='y'?lock():nx());
    const cur=s.tl&&ship(s.tl);if(!cur||!cur.alive||!within(s,cur,3)||remaining(d)<remaining(cur))return lock();nx()};
  const vell=nx=>{if(!(up(s,'u_vell')&&d.alive&&s.alive))return nx();const doIt=()=>{mark('vell');lg(s.side,`${sname(s)}'s crew trades 2 damage for a critical on ${sname(d)}.`);dealDamage(s,2,0,null,()=>{if(d.alive)dealDamage(d,0,1,s,nx);else nx()})};
    if(isHuman(s.side))return ask(s.side,'vell','Inquisitor Vell',`Suffer 2 damage to make ${d.name} suffer 1 critical damage?`,[{k:'y',l:'Do it'},{k:'n',l:'No'}],a=>a==='y'?doIt():nx());
    if(remaining(s)>4&&remaining(d)<=3)return doIt();nx()};
  // Tarn Vessor: a free boost or barrel roll, with the usual limits: no stress, no Sensor Blackout, not twice a round [#11]
  const tarn=nx=>{if(!(pilotHas(s,'tarn')&&s.alive))return nx();offerFree(s,a=>a.a==='BR'||a.a==='BO','tarn',`${s.name}: free move`,`After attacking, ${s.name} may take a free boost or barrel roll.`,ok=>{if(ok)mark('tarn');nx()},['BO','BR'])};
  // Tail Gunner / Sable Rook (gunner crew cards): after an attack that misses, an optional primary attack against any legal target [#4]
  const gunner=nx=>{if(!(!hit&&!s.flags.gunned&&(up(s,'u_tailgun')||up(s,'u_rook'))&&s.alive))return nx();G.bonus={id:s.id};
    if(!weaponsFor(s).some(w=>w.k==='P')){G.bonus=null;return nx()}s.flags.gunned=true;s.flags.gunnerFocus=up(s,'u_rook');mark('gunner');s.fired=false;G.atk=null;G.phase='target';G.cur=s.id;lg(s.side,`${sname(s)}'s gunner may take a bonus primary attack.`);refresh()};
  // one more attack with the cards of one slot: Beta Reaver's cannons after a miss, a turret after the primary weapon with Second Trigger
  const extra=nx=>{const beta=!hit&&!s.flags.beta&&pilotHas(s,'reavb'),trig=A.w==='P'&&!A.gun&&up(s,'t_trigger');if(!s.alive||!beta&&!trig)return nx();G.bonus={id:s.id,only:beta?'Ca':'Tu'};if(!weaponsFor(s).length){G.bonus=null;return nx()}
    if(beta)s.flags.beta=s.flags.gunned=true;mark(beta?'reavb':'trigger');s.fired=false;G.atk=null;G.phase='target';G.cur=s.id;lg(s.side,`${sname(s)} may attack once more with a ${beta?'cannon':'turret'}.`);refresh()};
  splash(()=>ruin(()=>relock(()=>twice(()=>maddox(()=>murk(()=>track(()=>vell(()=>harlan(()=>hkSeq('afterAttack',()=>tarn(()=>extra(()=>gunner(()=>shroud(()=>flushStress(()=>afterAttackDone(s)))))),s,d,A))))))))))}
// ---- damage cards ----
function exKeepFocus(s){return up(s,'t_kite')||hkAny('keepFocus',s)}
// Mech "Scrapper": in the end phase the owner may flip 1 faceup Ship-trait card facedown [#29]
function exEndPhase(k9){const k=()=>seqEach(alive(),(s,nx)=>s.alive?hkSeq('endPhase',nx,s):nx(),()=>{for(const s of alive())hkEach('cleanup',s);k9()});seqEach(alive().filter(s=>up(s,'u_scrap')&&s.dmg.some(x=>x.up&&DAMAGE[x.c].tr==='Ship')),(s,nx)=>{const cs=s.dmg.filter(x=>x.up&&DAMAGE[x.c].tr==='Ship');
    const flip=x=>{if(x){mark('scrap');x.up=false;lg(s.side,`${sname(s)}'s mech flips ${DAMAGE[x.c].n} facedown.`)}nx()};
    if(isHuman(s.side))return ask(s.side,'scrap','Mech "Scrapper"','You may flip 1 of your faceup Ship damage cards facedown.',cs.map((x,i)=>({k:''+i,l:`${DAMAGE[x.c].n}: ${DAMAGE[x.c].t}`})).concat([{k:'-',l:'Leave them'}]),a=>flip(a==='-'?null:cs[+a]));
    flip(cs.sort((a,b)=>critRank(b.c)-critRank(a.c))[0])},k)}
function exDelayDeath(s){return pilotHas(s,'grudge')&&G.phase!=='end'}
function exLockTargets(s,list){list=hkFold('locks',list,s);const kade=list.filter(o=>pilotHas(ship(o),'kade'));if(kade.length)return kade;if(up(s,'t_writ'))return enemiesOf(s).map(o=>o.id);return list}
// after acquiring a lock: Fire-Control Tech's second lock on a different ship, then Brannoc Dale's shared lock [#13]
function exAfterLock(s,t,k){
  const we=nx=>{if(!up(s,'u_fct'))return nx();const c=lockTargets(s).filter(id=>id!==t.id&&id!==s.tl2);if(!c.length)return nx();
    const set=o=>{if(o){s.tl2=o.id;mark('we2');lg(s.side,`${sname(s)}'s fire-control tech also locks ${sname(o)}.`);fx('lock',{id:s.id,to:o.id})}nx()};
    if(isHuman(s.side))return askShip(s.side,'we2','Fire-Control Tech','You may also lock onto a second, different enemy ship.',c,s.tl2&&ship(s.tl2)?`Keep the lock on ${ship(s.tl2).name}`:'No second lock',set);
    if(s.tl2&&ship(s.tl2)&&ship(s.tl2).alive)return nx();set(c.map(ship).sort((a,b)=>remaining(a)-remaining(b))[0])};
  const brannoc=nx=>{if(!pilotHas(s,'brannoc'))return nx();const fr=friendsOf(s).filter(o=>within(o,s,2)&&lockTargets(o).length);if(!fr.length)return nx();
    const pickT=f=>{if(!f)return nx();const ts=lockTargets(f);const go=o=>{if(!o)return nx();mark('brannoc');lg(s.side,`${sname(f)} acquires a lock on ${sname(o)} with ${sname(s)}'s help.`);acquireLock(f,o,nx)};
      if(isHuman(f.side))return askShip(f.side,'brannoc2',f.name,`${f.name} may acquire a target lock on an enemy at range 1-3 of it.`,ts,'No lock',go);go(aiLockPick(f,ts))};
    if(isHuman(s.side))return askShip(s.side,'brannoc',s.name,'Choose another friendly ship at range 1-2: it may acquire a target lock at once.',fr.map(o=>o.id),'Nobody',pickT);
    pickT(fr.sort((a,b)=>(a.tl&&ship(a.tl)&&ship(a.tl).alive?1:0)-(b.tl&&ship(b.tl)&&ship(b.tl).alive?1:0))[0])};
  we(()=>brannoc(()=>hkSeq('locked',k,s,t)))}
