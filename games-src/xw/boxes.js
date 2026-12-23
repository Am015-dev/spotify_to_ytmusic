// ---------- expansion boxes from 2014 on, each behind its own switch (EXPS key x4, x7 ...), off by default. Numbers and functions follow the published cards; names, characters, words and looks are ours. ----------
// the powers are built where the rule lives: engine.js and exp.js ask pilotHas / up for the keys below
EXPS.push({k:'x4',n:'Razor aces',d:'Five Razor pilots, a bare airframe that takes two modifications, a target scanner and a stronger hull.'});
function addBox(ex,pilots,ups){for(const k in pilots){const P=pilots[k];P.ex=ex;P.u.push('Mo');if(SHIPS[P.ship].title)P.u.push('Ti');PILOTS[k]=P}for(const k in ups){ups[k].ex=ex;UPGRADES[k]=ups[k]}}
// a class that gets its first title card from a box: its older pilots gain the slot too (it stays empty while the box is off)
function titleSlot(ship){SHIPS[ship].title=1;for(const k in PILOTS)if(PILOTS[k].ship===ship&&!PILOTS[k].u.includes('Ti'))PILOTS[k].u.push('Ti')}
titleSlot('razor');
addBox('x4',{
  lira:{n:'Lira Quent',ship:'razor',ps:5,pts:23,u:[],uniq:1,ab:'lira',t:'You may barrel roll along a bank instead of a straight. If you do, take 1 stress token.'},
  cinder:{n:'Cinder Flight Veteran',ship:'razor',ps:6,pts:22,u:['T']},
  dace:{n:'Dace Murrow',ship:'razor',ps:7,pts:24,u:['T'],uniq:1,ab:'dace',t:'When you reveal a K-turn, you may fly it at speed 1, 3 or 5.'},
  vika:{n:'Vika Strand',ship:'razor',ps:6,pts:24,u:[],uniq:1,ab:'vika',t:'When attacking at range 2-3, you may spend 1 evade token to add 1 hit.'},
  corvane:{n:'Major Corvane',ship:'razor',ps:8,pts:26,u:['T'],uniq:1,ab:'corvane',t:'Enemies at range 1 cannot take focus or evade actions, and cannot spend focus or evade tokens.'}},{
  u_prey:{n:'Easy Prey',slot:'T',pts:4,t:'When you attack a ship with no focus and no evade token, you may take 1 stress to roll 1 more attack die. Not while stressed.'},
  t_bare:{n:'Bare Airframe',slot:'Ti',pts:0,ship:'razor',minPs:5,addSlot:'Mo',t:'You may carry a second, different modification. Pilot skill 5 or higher only.'},
  m_scan:{n:'Target Scanner',slot:'Mo',pts:2,addAct:'TL',t:'Your action bar gains target lock.'},
  m_hull:{n:'Hull Bracing',slot:'Mo',pts:3,onAdd:s=>{s.hull++},t:'+1 hull value.'}});
// ---------- x7: the cloaking wave ----------
EXPS.push({k:'x7',n:'Cloaks and strike craft',d:'Midge, Trident, Heron and the cloaking Shade. Ion missiles, jammers and tricks for all.'});
Object.assign(SHIPS,{
  midge:{n:'Midge patrol fighter',model:'midge',ex:'x7',fac:0,atk:2,agi:2,hull:2,sh:2,acts:['F','TL'],dial:dialFrom([[0,0,0,0,0,0],[0,1,2,1,0,0],[1,2,2,2,1,0],[1,1,1,1,1,3],[0,0,1,0,0,0]])},
  trident:{n:'Trident assault fighter',model:'trident',ex:'x7',fac:1,atk:3,agi:3,hull:3,sh:3,acts:['F','TL','BR'],dial:dialFrom([[0,0,0,0,0,0],[3,1,0,1,3,0],[3,1,2,1,3,0],[1,1,2,1,1,0],[0,0,2,0,0,1],[0,0,2,0,0,0]])},
  heron:{n:'Heron long-range fighter',model:'heron',ex:'x7',fac:0,atk:3,agi:3,hull:2,sh:3,acts:['F','TL','BR','E'],dial:dialFrom([[0,0,0,0,0,0],[0,1,2,1,0,0],[1,2,2,2,1,0],[1,1,2,1,1,3],[0,0,1,0,0,3],[0,0,1,0,0,0]])},
  shade:{n:'Shade infiltrator',model:'shade',ex:'x7',fac:1,atk:4,agi:2,hull:2,sh:2,acts:['F','BR','E','CL'],dial:dialFrom([[0,0,0,0,0,0],[1,0,0,0,1,0],[1,2,2,2,1,0],[1,1,2,1,1,3],[0,0,1,0,0,3]])}});
addBox('x7',{
  fenrun:{n:'Fen Patrol Pilot',ship:'midge',ps:2,pts:12,u:['Ms']},
  fenvet:{n:'Fen Patrol Veteran',ship:'midge',ps:4,pts:13,u:['Ms']},
  odile:{n:'Odile Marsh',ship:'midge',ps:6,pts:17,u:['T','Ms'],uniq:1,ab:'odile',t:'Your attacks always count as hits, even when no damage gets through.'},
  harlan:{n:'Harlan Reed',ship:'midge',ps:8,pts:19,u:['T','Ms'],uniq:1,ab:'harlan',t:'After you attack, another friendly ship at range 1 may take 1 free action.'},
  prong:{n:'Prong Squadron Pilot',ship:'trident',ps:1,pts:30,u:['Ca','Ms']},
  barb:{n:'Barb Squadron Pilot',ship:'trident',ps:3,pts:32,u:['Ca','Ms']},
  ysolde:{n:'Ysolde Karr',ship:'trident',ps:6,pts:35,u:['T','Ca','Ms'],uniq:1,ab:'ysolde',t:'Right after you roll attack dice, you may lock the defender if an enemy lock is already on it.'},
  maddox:{n:'Ilya Maddox',ship:'trident',ps:8,pts:37,u:['T','Ca','Ms'],uniq:1,ab:'maddox',t:'After your attack deals damage cards, you may spend 1 focus token to flip those cards faceup.'},
  stilt:{n:'Stilt Squadron Pilot',ship:'heron',ps:1,pts:27,u:['Sy','Tp','M']},
  wader:{n:'Wader Squadron Pilot',ship:'heron',ps:3,pts:29,u:['Sy','Tp','M']},
  ansel:{n:'Ansel Thorpe',ship:'heron',ps:5,pts:32,u:['T','Sy','Tp','M'],uniq:1,ab:'ansel',t:'When an enemy in your firing arc at range 1-3 is attacked, the attacker may change 1 hit to a crit.'},
  corinne:{n:'Corinne Hale',ship:'heron',ps:8,pts:35,u:['T','Sy','Tp','M'],uniq:1,ab:'corinne',t:'At the start of the End phase you may attack once. If you do, you cannot attack next round.'},
  veil:{n:'Veil Squadron Pilot',ship:'shade',ps:3,pts:25,u:['Sy','C']},
  gloam:{n:'Gloam Squadron Pilot',ship:'shade',ps:5,pts:27,u:['Sy','C']},
  sidle:{n:'"Sidle"',ship:'shade',ps:6,pts:30,u:['T','Sy','C'],uniq:1,ab:'sidle',t:'When you decloak, move along a bank 2 instead of a straight 2.'},
  murk:{n:'"Murk"',ship:'shade',ps:7,pts:32,u:['T','Sy','C'],uniq:1,ab:'murk',t:'After an attack that hits, you may take 1 focus token.'}},{
  u_ionmiss:{n:'Ion Burst Missiles',slot:'Ms',pts:3,t:'Attack (target lock): discard this card, keep the lock. Attack 3, range 2-3. On a hit: 1 damage and 2 ion tokens, then cancel all dice.',wpn:WPN(3,[2,3],{need:'TL',discard:1,ion:2})},
  u_calm:{n:'Calm Voice',slot:'T',pts:2,t:'At the start of combat, remove 1 stress token from another friendly ship at range 1.'},
  u_swap:{n:'Trading Places',slot:'T',pts:2,t:'At the start of combat, you may swap pilot skill with a friendly ship at range 1-2 until the phase ends.'},
  u_flank:{n:'Blind Side',slot:'T',pts:3,t:'When you attack a ship in your firing arc and you are not in its arc, its agility is 1 lower.'},
  u_hunter:{n:'Rookie Hunter',slot:'T',pts:3,t:'When attacking, you may reroll 1 attack die, or up to 2 if the defender has pilot skill 2 or lower.'},
  u_echo:{n:'Mech "Echo"',slot:'M',pts:2,t:'Once per round when defending, you may spend your lock on the attacker: it rerolls the attack dice you choose.'},
  u_dodge:{n:'Mech "Dodger"',slot:'M',pts:3,uniq:1,t:'Action: choose an enemy at range 1-2. If you are in its firing arc, you may lock it. Then you may take a free boost.'},
  u_glare:{n:'Searchlight Crew',slot:'C',pts:2,t:'After you attack a ship in your firing arc at range 2, it gets 1 stress token.'},
  m_catch:{n:'Launch Safety',slot:'Mo',pts:1,t:'A weapon you must discard to fire stays with you if the attack does not hit.'},
  m_veil:{n:'Veil Tuning',slot:'Mo',pts:2,t:'After you cloak or decloak, you may take a free evade action.'},
  m_shroud:{n:'Quick Shroud',slot:'Mo',pts:4,ship:'shade',t:'After you attack, you may take a free cloak action.'}});
// ---------- x8: Compact aces ----------
EXPS.push({k:'x8',n:'Compact aces',d:'Two Needle and two Keel aces, a refit that saves points, close-burst rockets and new crew.'});
titleSlot('needle');
addBox('x8',{
  perrin:{n:'Perrin Locke',ship:'needle',ps:7,pts:24,u:['T','Ms'],uniq:1,ab:'perrin',t:'After you take a focus action or receive a focus token, you may take a free boost or barrel roll.'},
  junia:{n:'Junia Vale',ship:'needle',ps:5,pts:22,u:['Ms'],uniq:1,ab:'junia',t:'Your agility is 1 higher while an enemy is at range 1.'},
  halden:{n:'Halden Rusk',ship:'keel',ps:7,pts:29,u:['T','Sy','Ca','Tp','Tp'],uniq:1,ab:'halden',t:'When attacking, you may remove 1 stress token to change all focus results to hits.'},
  nell:{n:'Nell Arrow',ship:'keel',ps:5,pts:26,u:['T','Sy','Ca','Tp','Tp'],uniq:1,ab:'nell',t:'You can fire torpedoes at enemies outside your firing arc.'}},{
  u_lull:{n:'Delay Circuit',slot:'Sy',pts:1,t:'Your pilot skill counts as 0 during the Activation phase.'},
  u_refit:{n:'Stripped Racks',slot:'Ms',pts:-2,ship:'needle',t:'Costs -2 points: your squad gets cheaper, and the missile slot is gone.'},
  u_rockets:{n:'Close-Burst Rockets',slot:'Ms',pts:3,t:'Attack (focus): discard this card, keep the focus. Attack 2, range 1. Roll extra dice equal to your agility, up to 3.',wpn:WPN(2,[1,1],{need:'F',discard:1,agiDice:3})},
  u_koa:{n:'Engineer Koa',slot:'C',pts:3,uniq:1,fac:0,t:'After you remove a stress token from your ship, you may take a focus token.'},
  u_ferro:{n:'Decoy Officer Ferro',slot:'C',pts:2,uniq:1,fac:0,t:'Once per round, when a friendly ship at range 1-3 gets a focus token, you may give it an evade token instead.'},
  t_proof:{n:'Proving Flight',slot:'Ti',pts:0,ship:'needle',minPs:2,addSlot:'T',t:'Your upgrade bar gains a talent slot. Two different talents only, pilot skill 2 or higher.'},
  m_seat:{n:'Second Seat',slot:'Mo',pts:1,ship:'keel',addSlot:'C',t:'Your upgrade bar gains a crew slot.'}});
// ---------- x9: Heavy movers ----------
EXPS.push({k:'x9',n:'Heavy movers',d:'The nimble Drifter and the massive Anvilhead, two large ships that bend the rules on rocks and bumps.'});
Object.assign(SHIPS,{
  drifter:{n:'Drifter hauler',model:'drifter',ex:'x9',fac:0,base:'L',arc:'T',atk:2,agi:2,hull:5,sh:5,acts:['F','TL','BR'],title:1,dial:dialFrom([[0,0,0,0,0,0],[1,2,2,2,1,0],[1,1,2,1,1,0],[1,1,1,1,1,0],[0,0,1,0,0,3]])},
  anvilhead:{n:'Anvilhead siege barge',model:'anvilhead',ex:'x9',fac:1,base:'L',arc:'T',atk:3,agi:0,hull:12,sh:4,acts:['F','TL'],title:1,dial:dialFrom([[0,0,0,0,0,0],[0,1,1,1,0,0],[1,2,2,2,1,0],[1,1,2,1,1,0],[0,0,1,0,0,0]])}});
addBox('x9',{
  mirel:{n:'Mirel Sandoz',ship:'drifter',ps:7,pts:36,u:['T','Ca','Ms','C'],uniq:1,ab:'mirel',t:'You ignore asteroids while ships move and when you take actions.'},
  bex:{n:'Bex Tolliver',ship:'drifter',ps:5,pts:34,u:['T','Ca','Ms','C'],uniq:1,ab:'bex',t:'When you are dealt a faceup damage card, draw 2, resolve the one you choose and discard the other.'},
  rukh:{n:'Rukh Amadi',ship:'drifter',ps:3,pts:32,u:['Ca','Ms','C'],uniq:1,ab:'rukh',t:'Your primary weapon rolls 1 more attack die against a stressed ship.'},
  longroad:{n:'Long Road Pilot',ship:'drifter',ps:2,pts:30,u:['Ca','Ms','C']},
  harrow:{n:'Keth Harrow',ship:'anvilhead',ps:8,pts:46,u:['T','Tp','C','C','C','Bo'],uniq:1,ab:'harrow',t:'When attacking at range 1-2, you may change 1 focus result to a crit.'},
  osei:{n:'Brandt Osei',ship:'anvilhead',ps:6,pts:44,u:['T','Tp','C','C','C','Bo'],uniq:1,ab:'osei',t:'Your agility is 1 higher while you have no shields and at least 1 damage card.'},
  grane:{n:'Ulla Grane',ship:'anvilhead',ps:4,pts:42,u:['T','Tp','C','C','C','Bo'],uniq:1,ab:'grane',t:'After you fly a maneuver, each enemy you touch suffers 1 damage.'},
  siege:{n:'Siege Wing Pilot',ship:'anvilhead',ps:3,pts:40,u:['Tp','C','C','C','Bo']}},{
  u_sparks:{n:'Tinkerer Sparks',slot:'C',pts:3,uniq:1,fac:0,t:'Action: roll 2 defense dice. Take a focus token for each focus and an evade token for each evade.'},
  u_dread:{n:'The Pale Warden',slot:'C',pts:3,uniq:1,fac:1,t:'At the end of combat, each enemy at range 1 without stress gets 1 stress token.'},
  u_relay:{n:'Fleet Signaller',slot:'C',pts:3,fac:1,t:'Action: up to 2 friendly ships at range 1-2 take a focus token. Then take 1 stress token.'},
  u_swerve:{n:'Last-Second Swerve',slot:'T',pts:2,t:'When you reveal a maneuver, you may switch to another one of the same speed. It counts as red.'},
  u_steady:{n:'Gunner Steadfast',slot:'C',pts:2,uniq:1,fac:0,t:'You may attack while on an asteroid, and your attacks are never obstructed.'},
  u_burn:{n:'Reckless Engineer',slot:'C',pts:2,uniq:1,fac:0,t:'Action: take a free boost, then 1 ion token.'},
  u_lone:{n:'Lone Hunter',slot:'T',pts:2,uniq:1,t:'When attacking or defending with no other friendly ship at range 1-2, you may reroll 1 blank.'},
  u_hold:{n:'Damage Officer Hold',slot:'C',pts:4,uniq:1,fac:1,t:'At the start of combat, with no shields and at least 1 damage card, you may take a free evade action.'},
  u_scape:{n:'Unlucky Lieutenant',slot:'C',pts:2,uniq:1,fac:1,t:'When you are dealt a faceup damage card, you may discard this or another crew card to flip it facedown at once.'},
  u_ruin:{n:'Collateral',slot:'T',pts:3,fac:1,t:'After your attack hits, choose another ship at range 1 of the defender, not yourself: it suffers 1 damage. You must.'},
  u_crowd:{n:'Crowding',slot:'T',pts:2,t:'Enemies you are touching have 1 less agility.'},
  u_iontorp:{n:'Ion Torpedoes',slot:'Tp',pts:5,t:'Attack (target lock): spend your lock and discard this card. Attack 4, range 2-3. On a hit, the defender and every ship at range 1 of it get 1 ion token.',wpn:WPN(4,[2,3],{need:'TL',spend:'TL',discard:1,ionAll:1})},
  t_open:{n:'Open Road',slot:'Ti',pts:5,uniq:1,ship:'drifter',t:'While you carry a cannon you cannot fire your primary weapon, and your cannons fire in every direction.'},
  t_ram:{n:'Battering Ram',slot:'Ti',pts:2,uniq:1,ship:'anvilhead',t:'After a maneuver that makes you bump a ship, you may take 1 free action. Then take 1 stress token.'},
  m_quick:{n:'Quick Hands',slot:'Mo',pts:3,uniq:1,t:'Once per round, after an action, you may take a free action printed on one of your cards. Then take 1 stress token.'},
  m_flares:{n:'Flare Launcher',slot:'Mo',pts:3,large:1,t:'At the start of combat you may discard this card: +1 agility this round, and you may remove 1 enemy lock from you.'},
  m_bulk:{n:'Interposing Bulk',slot:'Mo',pts:1,large:1,t:'Your ship obstructs enemy attacks that cross it.'}});

// ---------- x10: Rim Outlaws, the third side ----------
EXPS.push({k:'x10',n:'Rim Outlaws',d:'A third side: Adder, Gnat and the big Reaver drone, five old hulls under a new flag, loops, salvaged mechs and illicit gear.'});
FACTIONS.push({n:'Rim Outlaws',col:2});Object.assign(SLOTN,{Il:'Illicit',SM:'Salvaged mech',Wp:'Cannon, torpedo or missile'});
// dial columns 7 and 8 are the loops, left and right
Object.assign(SHIPS,{
  adder:{n:'Adder assault fighter',model:'adder',ex:'x10',fac:2,atk:3,agi:3,hull:4,sh:1,acts:['F','TL','BR','BO'],title:1,dial:dialFrom([[0,0,0,0,0,0],[1,2,2,2,1,0],[1,1,2,1,1,0],[0,1,2,1,0,0,3,3],[0,0,1,0,0,0]])},
  gnat:{n:'Gnat interceptor',model:'gnat',ex:'x10',fac:2,atk:2,agi:3,hull:2,sh:1,acts:['F','TL','BR','E'],title:1,dial:dialFrom([[0,0,0,0,0,0],[1,2,0,2,1,0],[1,2,2,2,1,0],[0,1,2,1,0,3],[0,0,1,0,0,0],[0,0,0,0,0,3]])},
  reaver:{n:'Reaver drone',model:'reaver',ex:'x10',fac:2,base:'L',atk:3,agi:3,hull:4,sh:4,acts:['F','TL','BO','E'],title:1,dial:dialFrom([[0,0,0,0,0,0],[1,2,2,2,1,0],[1,2,2,2,1,0],[0,2,2,2,0,0,3,3],[0,0,0,0,0,3]])}});
titleSlot('anvil');
{const F2=o=>{for(const k in o)o[k].fac=2;return o};addBox('x10',F2({
  dorn:{n:'Dorn Falk',ship:'warden',ps:8,pts:39,u:['T','Ca','Bo','C','Ms','Il'],uniq:1,ab:'dorn',t:'When attacking or defending, you may reroll 1 of your dice for each enemy ship at range 1.'},
  selka:{n:'Selka Rune',ship:'warden',ps:7,pts:38,u:['T','Ca','Bo','C','Ms','Il'],uniq:1,ab:'selka',t:'When attacking a ship in your rear arc, roll 1 more attack die.'},
  tovik:{n:'Tovik Brant',ship:'warden',ps:6,pts:36,u:['Ca','Bo','C','Ms','Il'],uniq:1,ab:'tovik',t:'You may drop bombs along a turn 3 or a straight 3 instead of a straight 1.'},
  gunhand:{n:'Rim Gunhand Pilot',ship:'warden',ps:5,pts:35,u:['T','Ca','Bo','C','Ms','Il']},
  vesna:{n:'Vesna Kyl',ship:'adder',ps:7,pts:31,u:['T','Tp'],uniq:1,ab:'vesna',t:'When defending, a friendly ship at range 1 may suffer 1 uncancelled hit or crit instead of you.'},
  ilsa:{n:'Ilsa Vane',ship:'adder',ps:5,pts:30,u:['T','Tp'],uniq:1,ab:'ilsa',t:'At the start of combat, with an enemy at range 1, you may take 1 focus token.'},
  coilvet:{n:'Coil Squadron Guard',ship:'adder',ps:3,pts:27,u:['Tp']},
  coil:{n:'Venom Squadron Pilot',ship:'adder',ps:1,pts:25,u:['Tp']},
  ophel:{n:'Ophel Tarn',ship:'gnat',ps:8,pts:20,u:['T'],uniq:1,ab:'ophel',t:'When another friendly ship at range 1 defends, it may reroll 1 defense die.'},
  pip:{n:'"Pip"',ship:'gnat',ps:6,pts:18,u:[],uniq:1,ab:'pip',t:'After an attack against you misses, you may take 1 evade token.'},
  gnatvet:{n:'Hive Squadron Veteran',ship:'gnat',ps:5,pts:17,u:['T']},
  gnatling:{n:'Swarmling Squadron Pilot',ship:'gnat',ps:2,pts:14,u:[]},
  reava:{n:'Alpha Reaver',ship:'reaver',ps:6,pts:36,u:['T','Sy','Ca','Ca','Bo','Il'],uniq:1,ab:'reava',t:'After your attack destroys the defender, you may recover 1 shield.'},
  reavb:{n:'Beta Reaver',ship:'reaver',ps:6,pts:36,u:['T','Sy','Ca','Ca','Bo','Il'],uniq:1,ab:'reavb',t:'Once per round, after your attack misses, you may attack with one of your cannons.'},
  reavg:{n:'Gamma Reaver',ship:'reaver',ps:6,pts:36,u:['T','Sy','Ca','Ca','Bo','Il'],uniq:1,ab:'reavg',t:'After you take a boost action, you may take a free evade action.'},
  reavd:{n:'Delta Reaver',ship:'reaver',ps:6,pts:36,u:['T','Sy','Ca','Ca','Bo','Il'],uniq:1,ab:'reavd',t:'When you reveal a loop 3, you may fly it along the turn 3 instead of the bank 3.'},
  nils:{n:'Nils Harrak',ship:'midge',ps:7,pts:17,u:['T','Ms','Il'],uniq:1,ab:'nils',t:'When attacking with no other friendly ship at range 1-2, roll 1 more attack die.'},
  maro:{n:'Maro Quell',ship:'midge',ps:5,pts:15,u:['T','Ms','Il'],uniq:1,ab:'maro',t:'At the start of combat, you may take 1 focus or evade token from another friendly ship at range 1-2.'},
  marauder:{n:'Dusk Squadron Marauder',ship:'midge',ps:3,pts:13,u:['Ms','Il']},
  bandit:{n:'Bandit Squadron Pilot',ship:'midge',ps:1,pts:12,u:['Ms','Il']},
  kessa:{n:'Kessa Thorn',ship:'anvil',ps:7,pts:24,u:['T','Tu','Tp','Tp','SM'],uniq:1,ab:'kessa',t:'When attacking a ship outside your firing arc, roll 1 more attack die.'},
  hesta:{n:'Hesta Drey',ship:'anvil',ps:5,pts:22,u:['Tu','Tp','Tp','SM'],uniq:1,ab:'hesta',t:'After you spend a target lock, you may take 1 stress token to acquire a target lock.'},
  syndic:{n:'Syndicate Squadron Pilot',ship:'anvil',ps:4,pts:20,u:['Tu','Tp','Tp','SM']},
  scrapper:{n:'Scrapper Squadron Pilot',ship:'anvil',ps:2,pts:18,u:['Tu','Tp','Tp','SM']},
  orla:{n:'Orla Finch',ship:'kestrel',ps:7,pts:23,u:['T','Tu','C','Il'],uniq:1,ab:'orla',t:'When an enemy at range 1-3 gets an ion token, if you have no stress, you may take 1 stress token: that ship suffers 1 damage.'},
  pella:{n:'Pella Wick',ship:'kestrel',ps:5,pts:20,u:['T','Tu','C','Il'],uniq:1,ab:'pella',t:'At the start of combat, you may move 1 focus or evade token from an enemy at range 1-2 to yourself.'},
  morrow:{n:'Quint Morrow',ship:'kestrel',ps:3,pts:19,u:['Tu','C','Il'],uniq:1,ab:'morrow',t:'At the end of the Activation phase, choose an enemy at range 1-2: its pilot skill is 0 until the end of combat.'},
  cutter:{n:'Moonless Runner',ship:'kestrel',ps:1,pts:16,u:['Tu','C','Il']}}),{
  u_quickdraw:{n:'Quickdraw Partner',slot:'C',pts:1,uniq:1,fac:2,t:'The first time you attack and the first time you defend each round, the first damage card dealt is dealt faceup.'},
  u_corr:{n:'Shot Corrector',slot:'Sy',pts:3,t:'When attacking, you may cancel all of your dice and add 2 hits. Your dice cannot be changed again in this attack.'},
  u_brake:{n:'Dead Stop Drive',slot:'Il',pts:1,t:'When you reveal your maneuver, you may discard this card to stand still instead (white, speed 0). Then take 1 stress token.'},
  u_cover:{n:'Covering Call',slot:'T',pts:2,uniq:1,fac:2,t:'At the start of combat, you may spend a focus token: a friendly ship at range 1 with higher pilot skill has +1 agility this round.'},
  u_loose:{n:'Salvaged Mech "Loose Wire"',slot:'SM',pts:1,t:'All your speed 3 maneuvers count as green.'},
  u_tumble:{n:'Salvaged Mech "Tumbler"',slot:'SM',pts:0,uniq:1,t:'You may drop a bomb after your maneuver instead of when you reveal it, unless you overlapped a ship.'},
  u_load:{n:'Bomb Rack',slot:'Tp',pts:0,ship:'anvil',addSlot:'Bo',lim:1,t:'Your upgrade bar gains a bomb slot.'},
  u_buffer:{n:'Salvaged Mech "Buffer"',slot:'SM',pts:2,t:'When you are dealt a faceup Ship damage card, you may discard it before it takes effect. Then discard this card.'},
  u_deadman:{n:'Last Word Charge',slot:'Il',pts:2,t:'When you are destroyed, each ship at range 1 suffers 1 damage.'},
  u_feed:{n:'Feedback Rig',slot:'Il',pts:2,t:'In combat, instead of attacking, you may take 1 ion token and suffer 1 damage: 1 enemy at range 1 suffers 1 damage.'},
  u_hotshot:{n:'Hot Shot Pistol',slot:'Il',pts:3,t:'Attack: discard this card. Attack 3, range 1-2, any direction.',wpn:WPN(3,[1,2],{arc:'T',discard:1})},
  u_autotur:{n:'Rapid Turret',slot:'Tu',pts:2,t:'Attack 2, range 1, any direction. Your hits cannot be cancelled by defense dice.',wpn:WPN(2,[1,1],{arc:'T',hard:1})},
  u_agro:{n:'Salvaged Mech "Follow-Up"',slot:'SM',pts:2,t:'When attacking, after you spend a focus token, you may lock the defender.'},
  u_rattle:{n:'Salvaged Mech "Rattler"',slot:'SM',pts:3,uniq:1,t:'When attacking, you may spend your lock on the defender and choose defense dice: the defender must reroll them.'},
  u_cutcrew:{n:'Outlaw Mechanic',slot:'C',pts:2,fac:2,lim:1,t:'After you fly a red maneuver, take 1 focus token.'},
  u_tally:{n:'Security Droid',slot:'C',pts:3,fac:2,t:'After you fly a green maneuver, you may acquire a target lock.'},
  u_shard:{n:'Shard Cannon',slot:'Ca',pts:2,t:'Attack 3, range 1-3. On a hit: 1 damage, and 1 stress token if the defender has none. Then cancel all dice.',wpn:WPN(3,[1,3],{shard:1})},
  u_mangle:{n:'Mangler Cannon',slot:'Ca',pts:4,t:'Attack 3, range 1-3. You may change 1 hit to a crit.',wpn:WPN(3,[1,3],{h2c:1})},
  u_calc:{n:'Cold Calculation',slot:'T',pts:1,t:'When attacking, you may spend a focus token to change 1 focus result to a crit.'},
  t_heavy:{n:'Heavy Gnat',slot:'Ti',pts:2,ship:'gnat',addSlot:'Wp',onAdd:s=>{s.hull++},t:'+1 hull value, and your upgrade bar gains a cannon, torpedo or missile slot.'},
  t_link:{n:'Shared Mind',slot:'Ti',pts:0,ship:'reaver',fac:2,t:'You also have the pilot ability of every other friendly ship with Shared Mind.'},
  t_errand:{n:'Night Errand',slot:'Ti',pts:1,ship:'adder',uniq:1,minPs:4,addSlots:['Sy','Il'],t:'Your upgrade bar gains a system slot and an illicit slot. Pilot skill 4 or higher only.'},
  t_hold:{n:'Deep Hold',slot:'Ti',pts:0,ship:'warden',uniq:1,addSlots:['Bo','Bo'],t:'Your upgrade bar gains two more bomb slots.'},
  t_trigger:{n:'Second Trigger',slot:'Ti',pts:0,ship:'anvil',t:'You cannot attack outside your firing arc. After a primary weapon attack you may attack once more with a turret card.'},
  m_reflex:{n:'Reflex Thrusters',slot:'Mo',pts:2,needAct:'BO',t:'When defending beyond range 2 or outside the attacker\'s firing arc, you may change 1 blank to an evade. Only for ships with boost on their action bar.'}})}
READY[2]=['dorn','pip','nils','gnatling','bandit'].map(p=>({p,u:[]}));// 100 points

// ---------- x12: Heavy ordnance ----------
EXPS.push({k:'x12',n:'Heavy ordnance',d:'Barge, Jackal, Mule and Bulwark: slams, spare shots, ion bombs, nets, scatter mines and an escape pod.'});
Object.assign(SHIPS,{
  barge:{n:'Barge transport',model:'barge',ex:'x12',fac:2,base:'L',arc:'H',atk:3,agi:1,hull:6,sh:6,acts:['F','TL'],title:1,dial:dialFrom([[0,0,3,0,0,0],[0,2,2,2,0,0],[3,1,2,1,3,0],[1,1,2,1,1,0],[0,0,1,0,0,0]])},
  jackal:{n:'Jackal fighter',model:'jackal',ex:'x12',fac:2,atk:3,agi:2,hull:4,sh:1,acts:['F','TL'],dial:dialFrom([[0,0,0,0,0,0],[1,2,0,2,1,0],[1,2,2,2,1,0],[0,1,1,1,0,0],[0,0,1,0,0,3],[0,0,0,0,0,3]])},
  mule:{n:'Mule attack bomber',model:'mule',ex:'x12',fac:0,arc:'T',atk:2,agi:1,hull:5,sh:4,acts:['F','TL','SA'],dial:dialFrom([[0,0,0,0,0,0],[0,2,2,2,0,0],[1,1,2,1,1,0],[0,1,1,1,0,0]])},
  bulwark:{n:'Bulwark heavy bomber',model:'bulwark',ex:'x12',fac:1,atk:2,agi:1,hull:6,sh:3,acts:['F','TL','BO'],dial:dialFrom([[0,0,0,0,0,0],[0,2,2,2,0,0],[3,1,2,1,3,0],[1,1,1,1,1,0],[0,0,0,0,0,3]])}});
addBox('x12',{
  hulk:{n:'Hulk Squadron Trader',ship:'barge',ps:2,pts:29,u:['Ca','Ms','C','C','C','Il']},
  lorn:{n:'Lorn Tacket',ship:'barge',ps:5,pts:33,u:['Ca','Ms','C','C','C','Il'],uniq:1,ab:'lorn',t:'When a friendly ship attacks, you may spend your lock on the defender: its agility is 1 lower for that attack.'},
  edda:{n:'Edda Morn',ship:'barge',ps:6,pts:34,u:['Ca','Ms','C','C','C','Il'],uniq:1,ab:'edda',t:'Your cannons may also fire at ships in your side arcs.'},
  grosh:{n:'Grosh Varl',ship:'barge',ps:7,pts:35,u:['T','Ca','Ms','C','C','C','Il'],uniq:1,uid:'grosh',ab:'grosh',t:'When your attack hits, before damage is dealt you may cancel 1 crit to add 2 hits.'},
  pod:{n:'Escape Pod',ship:'midge',ps:0,pts:0,u:[],uniq:1,pod:1,fac:2,t:'Has the pilot skill and the ability of the ship it escaped from.'},
  jackcub:{n:'Cartel Squadron Pilot',ship:'jackal',ps:2,pts:20,u:['Ms','Il']},
  jackvet:{n:'Black Moon Squadron Ace',ship:'jackal',ps:5,pts:23,u:['T','Ms','Il']},
  jory:{n:'Jory Pike',ship:'jackal',ps:6,pts:25,u:['Ms','Il'],uniq:1,ab:'jory',t:'When defending, roll 1 more defense die if the attacker is in your firing arc.'},
  talia:{n:'Talia Bron',ship:'jackal',ps:9,pts:28,u:['T','Ms','Il'],uniq:1,ab:'talia',t:'When attacking or defending, the extra dice for range count double.'},
  muler:{n:'Packrat Squadron Loader',ship:'mule',ps:2,pts:23,u:['Tu','Tp','Tp','Ms','C','Bo','Bo']},
  mulevet:{n:'Guardian Squadron Pilot',ship:'mule',ps:4,pts:25,u:['Tu','Tp','Tp','Ms','C','Bo','Bo']},
  esme:{n:'Esme Dorrit',ship:'mule',ps:6,pts:28,u:['Tu','Tp','Tp','Ms','C','Bo','Bo'],uniq:1,ab:'esme',t:'When another friendly ship at range 1-2 attacks, it may spend your focus tokens as its own.'},
  miro:{n:'Miro Tann',ship:'mule',ps:8,pts:29,u:['Tu','Tp','Tp','Ms','C','Bo','Bo'],uniq:1,ab:'miro',t:'Once per round when attacking, spend 1 shield to roll 1 more die, or roll 1 die fewer to recover 1 shield.'},
  cutsq:{n:'Cutlass Squadron Bomber',ship:'bulwark',ps:2,pts:21,u:['Sy','Tp','Tp','Ms','Ms','Bo','Bo']},
  eyesq:{n:'Black Eye Squadron Bomber',ship:'bulwark',ps:4,pts:23,u:['Sy','Tp','Tp','Ms','Ms','Bo','Bo']},
  deke:{n:'"Fuse"',ship:'bulwark',ps:6,pts:26,u:['Sy','Tp','Tp','Ms','Ms','Bo','Bo'],uniq:1,ab:'deke',t:'You may drop bombs in front of your ship. After you drop a bomb, you may take a free barrel roll.'},
  sten:{n:'"Redlight"',ship:'bulwark',ps:7,pts:27,u:['Sy','Tp','Tp','Ms','Ms','Bo','Bo'],uniq:1,ab:'sten',t:'You may keep 2 target locks on the same enemy. Locking a ship gives you both.'}},{
  u_dust:{n:'Star Dust',slot:'Il',pts:2,t:'At the start of combat, you may discard this card and take 1 stress token. This round, all your focus results may become hits or evades.'},
  u_grosh:{n:'Grosh Varl',slot:'C',pts:2,uniq:1,uid:'grosh',fac:2,t:'After your attack misses, if you have no stress, take 1 stress token, 1 focus token and a lock on the defender.'},
  t_pod:{n:'Double Hull',slot:'Ti',pts:6,ship:'barge',uniq:1,t:'When you are destroyed, launch the Escape Pod. It cannot attack this round.'},
  u_flip:{n:'Handbrake Turn',slot:'T',pts:1,small:1,t:'After a white or green maneuver, you may discard this card to turn your ship round. Then take 1 stress token.'},
  u_ionb:{n:'Ion Charges',slot:'Bo',pts:2,t:'When you reveal your dial, you may discard this card to drop an ion charge. At the end of the Activation phase every ship at range 1 gets 2 ion tokens.',bomb:'ionb'},
  u_net:{n:'Snare Net',slot:'Bo',pts:4,t:'Action: discard this card to drop a net. The ship that touches it suffers 1 damage, gets 2 ion tokens and skips its action.',act:'PN',actL:'Drop a snare net'},
  u_strip:{n:'Shield Ripper Torpedoes',slot:'Tp',pts:3,t:'Attack (target lock): spend your lock and discard this card. Attack 4, range 2-3. On a hit, after damage, the defender loses 1 more shield.',wpn:WPN(4,[2,3],{need:'TL',spend:'TL',discard:1,strip:1})},
  u_spare:{n:'Spare Racks',slot:'Tp',pts:2,lim:1,t:'Each torpedo, missile and bomb card on your ship can be used one more time.',onAdd:s=>s.ups.forEach(u=>{if(u.id!=='u_spare'&&['Tp','Ms','Bo'].includes(UPGRADES[u.id].slot))u.spare=1})},
  u_double:{n:'Double Laser Turret',slot:'Tu',pts:6,t:'Attack 3, range 2-3, any direction, twice. Each hit deals 1 damage; then cancel all dice.',wpn:WPN(3,[2,3],{arc:'T',twice:1,one:1})},
  u_scatter:{n:'Scatter Mines',slot:'Bo',pts:4,t:'Action: discard this card to drop 3 small mines. The ship that touches one rolls 2 attack dice and suffers 1 damage for each hit and crit.',act:'PC',actL:'Drop scatter mines'},
  u_bay:{n:'Bay Chief',slot:'C',pts:1,t:'You may drop bombs along a straight 2 instead of a straight 1.'},
  u_crack:{n:'Parting Word',slot:'T',pts:1,t:'When attacking a ship in your firing arc, before dice are compared, you may discard this card to cancel 1 evade result.'},
  u_pierce:{n:'Piercing Missiles',slot:'Ms',pts:3,t:'Attack (target lock): discard this card. Attack 3, range 2. On a hit, deal 1 faceup damage card straight past the shields; then cancel all dice.',wpn:WPN(3,[2,2],{need:'TL',discard:1,face:1})},
  m_slam:{n:'Smooth Slam',slot:'Mo',pts:2,needAct:'SA',t:'After a slam, if you touched no ship and no obstacle, you may take 1 free action.'},
  m_bank:{n:'Twin Ion Mark Two',slot:'Mo',pts:1,ships:['talon','talonx','maul','trident','razor','shade','bulwark','talon2','seed','brute','ferry','whisper','hatchet','talonops'],t:'All your bank maneuvers count as green. Only for small Armada hulls.'},
  m_fins:{n:'Steering Fins',slot:'Mo',pts:1,ship:'barge',t:'When you reveal a turn, you may switch to the bank of the same speed and side.'},
  m_ionbump:{n:'Ion Bumper',slot:'Mo',pts:2,large:1,t:'After an enemy maneuver makes it overlap you, roll 1 attack die: on a hit or crit it gets 1 ion token.'}});

// ---------- x13: The second core box: a new damage deck, debris, half rolls and tech ----------
EXPS.push({k:'x13',n:'Second generation',d:'Lancer II and Talon II, tech cards, half rolls, debris clouds and a new damage deck for everybody.'});
SLOTN.Te='Tech';
// dial columns 9 and 10 are the half rolls, left and right
Object.assign(SHIPS,{
  lancer2:{n:'Lancer II heavy fighter',model:'lancer2',ex:'x13',fac:0,atk:3,agi:2,hull:3,sh:3,acts:['F','TL','BO'],dial:dialFrom([[0,0,0,0,0,0],[0,2,2,2,0,0],[1,1,2,1,1,0],[1,1,2,1,1,0,0,0,3,3],[0,0,1,0,0,3]])},
  talon2:{n:'Talon II light fighter',model:'talon2',ex:'x13',fac:1,atk:2,agi:3,hull:3,sh:1,acts:['F','TL','BR','E'],dial:dialFrom([[0,0,0,0,0,0],[1,0,0,0,1,0],[2,2,2,2,2,0,3,3],[1,1,2,1,1,0],[0,0,1,0,0,3],[0,0,1,0,0,0]])}});
addBox('x13',{
  ashw:{n:'Ash Squadron Pilot',ship:'lancer2',ps:2,pts:24,u:['Tp','M','Te']},
  corsq:{n:'Coral Squadron Veteran',ship:'lancer2',ps:4,pts:26,u:['T','Tp','M','Te']},
  brisa:{n:'"Brisa"',ship:'lancer2',ps:5,pts:27,u:['Tp','M','Te'],uniq:1,ab:'brisa',t:'When you boost, you may use the turn 1 templates.'},
  rafe:{n:'Rafe Dunmore',ship:'lancer2',ps:8,pts:31,u:['T','Tp','M','Te'],uniq:1,uid:'rafe',ab:'rafe',t:'While you have a focus token, you may change 1 of your focus results to a hit or an evade in every attack.'},
  zedsq:{n:'Zed Squadron Pilot',ship:'talon2',ps:1,pts:15,u:['Te']},
  epsq:{n:'Eclipse Squadron Pilot',ship:'talon2',ps:3,pts:16,u:['Te']},
  omsq:{n:'Omen Squadron Pilot',ship:'talon2',ps:4,pts:17,u:['T','Te']},
  slide:{n:'"Longstep"',ship:'talon2',ps:5,pts:18,u:['T','Te'],uniq:1,ab:'slide',t:'When you barrel roll, you may use the straight 2 template.'},
  muster:{n:'"Muster"',ship:'talon2',ps:6,pts:19,u:['Te'],uniq:1,ab:'muster',t:'At the start of combat, remove 1 stress token from each friendly ship at range 1, yourself included.'},
  omend:{n:'"Omen"',ship:'talon2',ps:7,pts:20,u:['T','Te'],uniq:1,ab:'omend',t:'When attacking, you may spend a focus token and your lock on the defender to change all your results to crits.'}},{
  u_roller:{n:'Mech "Roller"',slot:'M',pts:2,uniq:1,t:'When you reveal a green maneuver, you may take a free barrel roll.'},
  u_sweep:{n:'Mech "Sweeper"',slot:'M',pts:1,uniq:1,t:'Before you reveal your maneuver, you may discard this card to ignore obstacles until the end of the round.'},
  u_wired:{n:'Live Nerves',slot:'T',pts:1,t:'When attacking or defending while stressed, you may reroll any of your focus results.'},
  u_guide:{n:'Weapon Guidance',slot:'Te',pts:2,t:'When attacking, you may spend a focus token to change 1 blank to a hit.'}});
// the second damage deck: 33 cards, 14 kinds. x = copies in the first deck, x2 = copies in the second; four cards are the same in both
Object.assign(DAMAGE,{
  dazzle:{n:'Dazzled Pilot',tr:'Pilot',k:'noatk',t:'You cannot attack. After your next chance to attack, flip this card facedown.',x:0,x2:2},
  deaf:{n:'Dead Sensors',tr:'Ship',k:'noact2',t:'You cannot take any action except those on damage cards. Action: roll 1 attack die; on a hit or crit, flip this card facedown.',x:0,x2:2,fix:'hitcrit'},
  loose:{n:'Loose Fin',tr:'Ship',k:'loose',t:'After you fly a white maneuver, take 1 stress token. Action: flip this card facedown.',x:0,x2:2,fix:'any'},
  bigblast:{n:'Chain Blast',tr:'Ship',k:'major',t:'Roll 1 attack die: on a hit, suffer 1 critical damage. Then flip this card facedown.',x:0,x2:2},
  gash:{n:'Open Gash',tr:'Ship',k:'faceup',t:'From the next round on, every damage card you are dealt is dealt faceup. Action: flip this card facedown.',x:0,x2:2,fix:'any'},
  shaken:{n:'Shaken Pilot',tr:'Pilot',k:'shaken',t:'You cannot choose straight maneuvers on your dial. When you reveal a maneuver, flip this card facedown.',x:0,x2:2},
  warped:{n:'Warped Frame',tr:'Ship',k:'frame',t:'Reduce your agility by 1 (minimum 0). Action: roll 1 attack die; on a hit or crit, flip this card facedown.',x:0,x2:2,fix:'hitcrit'},
  dizzy:{n:'Dizzy Pilot',tr:'Pilot',k:'stunned2',t:'After you fly a maneuver, if you touch another ship or lie on an obstacle, suffer 1 damage.',x:0,x2:2},
  misfire:{n:'Misfiring Guns',tr:'Ship',k:'weak2',t:'When attacking, roll 1 attack die fewer. Action: roll 1 attack die; on a hit or crit, flip this card facedown.',x:0,x2:2,fix:'hitcrit'}});
Object.assign(DAMAGE.rupture,{x2:7});for(const k of ['cfire','canopy','stutter','flare'])DAMAGE[k].x2=2;
// ---------- on by default: every finished wave (owner, 23 Dec). allEx() = all switches on, the ready squadrons of the later waves fly when their boxes are on ----------
const allEx=()=>Object.fromEntries(EXPS.map(e=>[e.k,true]));
const wing=l=>l.map(e=>Array.isArray(e)?{p:e[0],u:e.slice(1)}:{p:e,u:[]});
// the ready squadrons of a battle: both sides fly the same page of this list; with the boxes off (tests, lessons, base box only) always the first one
const READYS=[[{n:'First wing',sq:READY[0]},{n:'New wing',sq:wing(['corinne','brisa',['harlan','u_calm'],'odile'])},{n:'Heavy wing',sq:wing(['mirel','miro','junia','fenvet'])}],
  [{n:'First wing',sq:READY[1]},{n:'New wing',sq:wing(['murk','sidle','omend','slide'])},{n:'Heavy wing',sq:wing(['sten','ysolde','omend','slide'])}],
  [{n:'First wing',sq:READY[2]},{n:'Heavy wing',sq:wing(['edda','jory','orla','pip'])}]];
const sqIn=(sq,ex)=>sq.every(e=>[PILOTS[e.p],...e.u.map(u=>UPGRADES[u])].every(c=>!c.ex||ex[c.ex]));
function readySquad(f,fac,ex,seed){const n=[1,2].filter(i=>fac.every(g=>{const l=READYS[g];return sqIn(l[i%l.length].sq,ex)})).concat(Object.keys(READYX).filter(b=>ex[b]&&fac.some(g=>READYX[b][g]!==READY[g])&&fac.every(g=>sqIn(READYX[b][g],ex)))),l=READYS[f];if(!n.length)return l[0].sq;const i=n[(seed>>>4)%n.length];return READYX[i]?READYX[i][f]:l[i%l.length].sq}
