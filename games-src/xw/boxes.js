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
