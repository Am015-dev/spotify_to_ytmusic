# Nebula Aces: what each expansion changes (written before any code)

Sources: LIST = public squad-builder card list, version 1.0.1 (address: private research repo); `#P12`, `#U40` are its pilot and upgrade ids.
BOOK = a transcribed first-edition rules reference and the huge-ship rules booklet. FORUM = fan wiki / forum / search excerpts: check against a card before building.
Names are ours. F0 = Free Compact, F1 = Iron Armada, F2 = outlaws (third faction, from wave 6). Dice: H hit, C crit, F focus, E evade. R1 = range 1.
Stats are attack/agility/hull/shields. Dials: speed[colour:bearings]; TL turn left, BL bank left, S straight, K K-turn, LL/LR loops, RL/RR half rolls, VL/V/VR reverse, W white G green R red.

Waves 1-3 are in the code already (x1-x3): counts, points, slots, dials and ship stats were compared by script with the list and all match (12 classes, 57 pilots, 57 upgrades).
Card functions were read side by side; differences found are listed under "Base box and waves 1-3: gaps".
Not public anywhere reached: physical token counts per box, mission sheets of each box, promo cards with their own rules (none in the list; alternate-art promos change nothing).

Second public card list (LIST 2, read 23 Dec): the damage decks of all huge ships, bow and stern, names and effects (DAMAGE h_* and HDECK in huge.js). Not in it: copies of each card, energy on the dials, gun arcs.
Epic regulations 1.0 of January 2018 (REG, read 23 Dec): 300 points; huge ships worth 2 to 5 epic points; at most 8 small ships and 4 large ships of a type, 4 copies of a weapon or talent; play area 6 x 3 ft, the long edges belong to the players; 12 obstacles in pairs (the first beyond range 2 of every edge, the second within range 1 of it, not within range 1 of earlier ones); huge ships are placed first, at least part of the base on the own edge, then the others by skill; huge ships and their weapons start with full energy; frigates count 3 epic points, the other three 2. Teams of two: 200 points each, 3 to 6 epic points together (not built).
Ours, because not public: base size of huge ships (two squares of 80 mm), lengths and angles of the huge templates, energy per speed (3, 2, 1, 0), arcs of primary weapons and hardpoints, what a crippled section keeps, containers (like a debris cloud).

## Base box and waves 1-3: gaps (close these first)
- Initiative: closed 23 Dec (the lower total chooses)
- Initiative tie: an attack die decides who chooses: ours. owner decision W391: second-named side, no die
- Edge: closed 23 Dec (the side without initiative picks)
- Harder difficulty wins when two effects conflict: part. Adrenaline overrides after other colour changes; no test
- Free actions remain possible after an overlap or an asteroid: part. not tested
- Several obstacles overlapped: each one has its effect: part. ours rolls one die per maneuver; the later reference applies every obstacle in order
- Barrel roll or boost may not cross an obstacle: part. poseFree not asserted against rocks by a test
- Defender modifies attack dice first, attacker modifies defence dice first: part. order in code, no test
- Damage card effects (13 kinds): part. blinding card: published core card = roll no attack dice on the next attack; ours only forbids modifying
- Both last ships destroyed in one round: part. ours gives it to initiative; the later reference says draw
- Core pilot abilities (5): part. the protector ability lacks the later once-per-game limit of the current card
- Teams: closed 23 Dec, also online
- Optional: round or time limit, score by destroyed points, tie = draw: part. timed 20 min option exists; round limit not offered; no test
- Player counts: closed 23 Dec
- Wave 1, ion: ours removes the action of an ionised ship; the reference keeps actions and the attack (change engine and logic-test.js R125).
- Waves 1-3 cards and ship classes have no per-card asserting test (cover.js forces them into games; unit.js checks some).

## x1: Wave 1 (2012)
Box set: 4 pack(s), 4 ships, 18 pilot and 17 upgrade cards; new: 2 classes, 13 pilots, 10 upgrades.

Rules:
- exception: "Secondary weapons fire in the front arc" -> turret upgrades may fire in any direction [BOOK; built; no test named]
- adds: "Ionised ship: white straight 1, then may act and attack as normal" -> ion weapons put this token on ships; large ships need 2 [BOOK; ours takes away the action (logic-test.js R125 asserts that); rules reference keeps actions and attack]
- adds: "Primary weapons only get range dice" -> missiles and torpedoes: discard on use, some need a lock or focus [BOOK; built; torpedo only tested (R118, R119)]
Set-up, turn order, end and scoring: unchanged unless a line above says so. Players: 2 or two teams.
Cards: see exp.js (in code).

## x2: Wave 2 (2013)
Box set: 4 pack(s), 4 ships, 18 pilot and 34 upgrade cards; new: 4 classes, 18 pilots, 24 upgrades.

Rules:
- adds: "Small ships only" -> large ships: 80 mm base, two ion tokens to ionise (R126), barrel roll with the long side, may overhang the set-up band [BOOK; ion and roll built (R126, unit.js); set-up overhang not checked]
- exception: "Primary weapon needs the front arc" -> turret primary: any direction; secondary weapons still need the arc [BOOK; built; logic-test.js R60]
- adds: "Front arc only" -> rear auxiliary arc for the primary weapon only [BOOK; built; logic-test.js R61]
- adds: "Actions on the bar" -> boost: straight 1 or bank 1 (logic-test.js R52) [BOOK; built; obstacle/table-edge limits not tested]
- adds: "No dropped tokens" -> bombs and mines dropped behind with straight-1; at most one bomb a round; some detonate at end of Activation, mines on overlap [BOOK; built; one-per-round not tested]
- adds: "Upgrades only in printed slots" -> 1 modification per ship without a slot; 1 title; size and ship restrictions [BOOK; built (unit.js: title adds slot)]
- adds: "One-person ships" -> crew upgrades; some unique crew share a pilot name [LIST; built (unit.js)]
Set-up, turn order, end and scoring: unchanged unless a line above says so. Players: 2 or two teams.
Cards: see exp.js (in code).

## x3: Wave 3 (2013)
Box set: 4 pack(s), 4 ships, 16 pilot and 28 upgrade cards; new: 4 classes, 16 pilots, 18 upgrades.

Rules:
- adds: "No system slot" -> system and cannon slots appear [LIST; built; no test per card]
- adds: "Every ship moves" -> stationary speed-0 maneuver counts as a maneuver; needs no template [BOOK; in the shuttle dial; no test]
- exception: "Lock range 1-3" -> one title locks any enemy on the table [LIST; built; no test]
Set-up, turn order, end and scoring: unchanged unless a line above says so. Players: 2 or two teams.
Cards: see exp.js (in code).

## x4: Armada aces pack (2014)
Box set: 1 pack(s), 2 ships, 8 pilot and 12 upgrade cards; new: 0 classes, 5 pilots, 4 upgrades.

Rules:
- exception: "1 modification per ship" -> one title allows 2 different modifications on its ship (pilot skill above 4) [LIST]
Set-up, turn order, end and scoring: unchanged unless a line above says so. Players: 2 or two teams.

Pilots (#id class skill/points [slots] *unique: function):
- #P57 Razor 5/23 [-] *: barrel roll may use bank-1 template instead of straight-1 by taking 1 stress
- #P58 Razor 6/22 [talent]
- #P59 Razor 7/24 [talent] *: a revealed K-turn may be flown at speed 1, 3 or 5
- #P60 Razor 6/24 [-] *: attack at R2-3: may spend 1 evade token to add 1 H
- #P61 Razor 8/26 [talent] *: enemies at R1 cannot do focus/evade actions nor spend those tokens

Upgrades (#id slot points: function):
- #U49 talent 4: defender without focus/evade: may take 1 stress for +1 die (not while stressed)
- #U155 title 0 (Razor only): second modification allowed (skill above 4)
- #U178 modification 2: adds target lock
- #U179 modification 3: +1 hull

## x5: Large ship: transport (2014)
Box set: 1 pack(s), 2 ships, 7 pilot and 24 upgrade cards; new: 1 classes, 5 pilots, 22 upgrades.

Rules:
- adds: "Standard play 100 points, small and large ships" -> Epic play: 300 points, huge ships allowed, 6 x 3 ft table, at most 5 epic points [FORUM]
- exception: "Activation: all ships by pilot skill" -> huge ships activate after all small and large ships [BOOK]
- adds: "Normal templates, dial gives bearing and difficulty" -> huge template for straight and bank; dial also shows energy gained [BOOK]
- adds: "No energy" -> huge ships gain, allocate and use energy each activation; limited per card [BOOK]
- adds: "Actions focus, evade, lock and so on" -> recover (energy into shields), reinforce fore or aft (+1 E, removed in End phase), coordinate (friend at R1-2 does a free action), jam (enemy at R1-2 is filled up to 2 stress) [BOOK]
- exception: "Tokens affect every ship" -> huge ships ignore focus, evade, stress; ion lowers next energy gain by 1 each; no free actions; agility 0 [BOOK]
- replaces: "A ship is one target" -> huge ship: target one section, centre-to-centre line may not cross the middle line; lock names a section [BOOK]
- adds: "Range 1-3" -> ruler extended to 4 and 5 (defender +2, +3 dice for primary) [BOOK]
- replaces: "One attack per round" -> huge ship: primary once and each secondary weapon once [BOOK]
- replaces: "Overlapping ships stop" -> a huge ship destroys small/large ships it ends on (then 1 die per small, 2 per large against its fore); two huge ships each take a faceup card [BOOK]
- replaces: "Asteroid: skip action, 1 die" -> huge ship takes 1 faceup card and removes the obstacle [BOOK]
- replaces: "One damage deck" -> each huge ship section has its own damage deck (20 cards in this box) [BOOK]
- adds: "One copy of a card may be doubled" -> Limited trait: one per ship [BOOK]
- adds: "Obstacles are asteroids" -> optional: a huge ship token as one big obstacle instead of 3 asteroids [BOOK] (built: switch "Drifting wreck", `xw/box-wreck.js`)
Set-up, turn order, end and scoring: unchanged unless a line above says so. Players: 2 or two teams.

Ships:
- Ox transport (F0): -/0/8/4 huge, energy 4, epic points 2; recover, reinforce, coordinate, jam. Dial 1[W:BL,S,BR] 2[W:BL,S,BR] 3[W:S] 4[W:S]

Pilots (#id class skill/points [slots] *unique: function):
- #P62 Ox transport 3/30 [crew,crew,cargo,cargo,cargo]
- #P81 Lancer 8/29 [talent,torpedo,mech] *: after attacking may remove 1 focus, evade or lock from the defender
- #P82 Lancer 7/26 [talent,torpedo,mech] *: on getting stress may remove it and roll 1 attack die; H = 1 facedown damage to self
- #P83 Lancer 5/25 [torpedo,mech] *: on getting or spending a lock may remove 1 stress
- #P84 Lancer 3/23 [torpedo,mech] *: when declared as a target may lock the attacker

Upgrades (#id slot points: function):
- #U50 cargo 4: energy 1: a friend at R1-3 drops all stress and gains 1 focus
- #U51 cargo 7: action: stressed ships at R1-3, 1 energy each = 1 damage
- #U52 cargo 4: 3 energy: force an enemy attack onto this ship
- #U58 torpedo 2: attack 3 R2-3: defender gets 1 stress if hull 4 or less
- #U66 cargo 4 (limited): discard for 3 energy
- #U68 cargo 3 (limited): 1 energy before reveal: white straight 1 (not if it would overlap)
- #U69 mech 2 (unique): on declaring an in-arc target may take 1 stress to stress it too
- #U70 mech 1 (unique): adds a talent slot (not if one exists or skill 2 or less)
- #U76 crew 6 (F0 only, huge only, unique): spend energy: that many enemies at R1-2 lose focus, evade, locks
- #U77 mech 1 (unique): 3+ uncancelled H: may cancel down to 2, 1 stress per cancelled
- #U78 mech 3 (unique): end of Combat may spend focus to recover 1 shield
- #U79 crew 2 (huge only): action: 1 energy discards a facedown damage, 3 energy a faceup
- #U80 crew 3 (F0 only, huge only, unique): discard at start of Activation: all friends skill 12
- #U81 crew 6 (F0 only, huge only, unique): friend at R1 attacking may turn 1 H into C
- #U82 cargo 1 (Ox transport only): faceup damage may come from either section deck, once a round
- #U83 cargo 3 (limited): end of round 1 energy = 1 shield
- #U84 cargo 3 (limited): obstructions by this ship give +3 defence dice
- #U85 cargo 4 (limited): jam also stresses an unstressed enemy at R1 of the target
- #U159 title 5 (Ox transport only, unique): fore reinforce gives 2 E
- #U160 title 4 (Ox transport only, unique): End phase with 0-1 energy: +1 energy
- #U161 title 2 (Ox transport only, unique): jam reaches R1-3
- #U183 modification 10 (Ox transport only, huge only): +2 hull, +1 shield (huge)

## x6: Large ship: frigate (2014)
Box set: 1 pack(s), 2 ships, 2 pilot and 24 upgrade cards; new: 2 classes, 2 pilots, 15 upgrades.

Rules:
- adds: "One ship card" -> a huge ship may have two cards, fore and aft, each with slots, energy, damage and its own action [BOOK]
- replaces: "One action per activation" -> two-card ship: one action from fore, then one from aft [BOOK]
- replaces: "Destroyed at hull" -> a section at hull is crippled (card flipped, fewer slots, cannot be targeted); ship lost when both are [BOOK]
- exception: "Primary range 1-3" -> this primary works at R3-5 only, four side arcs [BOOK]
Set-up, turn order, end and scoring: unchanged unless a line above says so. Players: 2 or two teams.

Ships:
- Bastion frigate, fore (F0): 4/0/8/5 huge, epic points 1.5; coordinate, lock. Dial 1[W:BL,BR] 2[W:BL,S,BR] 3[W:S] 4[W:S]
- Bastion frigate, aft (F0): -/0/8/3 huge, energy 5, epic points 1.5; recover, reinforce. Dial 1[W:BL,BR] 2[W:BL,S,BR] 3[W:S] 4[W:S]

Pilots (#id class skill/points [slots] *unique: function):
- #P79 Bastion frigate, fore 4/50 [crew,hardpoint,hardpoint,team,team,cargo]: primary attack: may spend 1 energy for +1 attack die
- #P80 Bastion frigate, aft 4/40 [crew,hardpoint,team,cargo]

Upgrades (#id slot points: function):
- #U62 crew 4 (F0 only, unique): end of End phase with no shields: recover 1 shield, roll 1 die, H flips a facedown damage
- #U63 crew 3 (F0 only, unique): once a round guess the E count before rolling; right = +1 E
- #U64 hardpoint 8: energy 2: attack 4 R3-5, defender doubles agility, may turn 1 F into H
- #U65 hardpoint 6: energy 1: attack 3 R1-2; on miss may pay 1 more to repeat
- #U67 cargo 4 (limited): energy 5, discard: each ship at R1 takes 1 damage and 1 ion
- #U86 crew 2 (F0 only, unique): spend the lock to turn all F into H
- #U87 crew 4 (F0 only, unique): discard at start of Activation: friends' red maneuvers count white
- #U88 crew 4 (limited): 1 energy: acquire a lock and give it to a friend at R1-2
- #U89 crew 6 (F0 only, huge only, unique): enemy at R1-3: see its dial; if white it gets 1 stress
- #U90 team 4 (limited): once a round 1 energy turns 1 blank into H on a secondary attack
- #U91 team 4: locks reach R1-5
- #U92 team 4 (limited): straight maneuvers give +1 energy
- #U156 title 4 (Bastion frigate, fore only, unique): coordinate picks 2 ships
- #U158 title 4 (Bastion frigate, fore only, unique): fore section +1 crew, +1 team slot
- #U162 title 2 (Bastion frigate, fore only, unique): once an attack may redraw a faceup damage

## x7: Wave 4 (2014)
Box set: 4 pack(s), 4 ships, 16 pilot and 20 upgrade cards; new: 4 classes, 16 pilots, 11 upgrades.

Rules:
- adds: "No cloak" -> cloak action: 1 token, +2 agility, no attacks; token stays through End phase [BOOK]
- adds: "Activation starts with the lowest skill dial" -> before it, each cloaked ship may decloak: barrel roll or boost with straight-2; not a maneuver; allowed while stressed; not onto ships, obstacles or off table [BOOK]
- exception: "Ion weapon gives 1 ion token" -> ion missile gives 2 [LIST]
Set-up, turn order, end and scoring: unchanged unless a line above says so. Players: 2 or two teams.

Ships:
- Midge (F0+F2): 2/2/2/2 small; focus, lock. Dial 1[W:BL,BR G:S] 2[W:TL,TR G:BL,S,BR] 3[W:TL,BL,S,BR,TR R:K] 4[W:S]
- Trident (F1): 3/3/3/3 small; focus, lock, roll. Dial 1[R:TL,TR W:BL,BR] 2[R:TL,TR W:BL,BR G:S] 3[W:TL,BL,BR,TR G:S] 4[G:S W:K] 5[G:S]
- Heron (F0): 3/3/2/3 small; focus, lock, roll, evade. Dial 1[W:BL,BR G:S] 2[W:TL,TR G:BL,S,BR] 3[W:TL,BL,BR,TR G:S R:K] 4[W:S R:K] 5[W:S]
- Shade (F1): 4/2/2/2 small; focus, roll, evade, cloak. Dial 1[W:TL,TR] 2[W:TL,TR G:BL,S,BR] 3[W:TL,BL,BR,TR G:S R:K] 4[W:S R:K]

Pilots (#id class skill/points [slots] *unique: function):
- #P63 Midge 2/12 [missile]
- #P64 Midge 4/13 [missile]
- #P65 Midge 6/17 [talent,missile] *: the attack counts as a hit even if no damage gets through
- #P66 Midge 8/19 [talent,missile] *: after attacking another friend at R1 may do 1 free action
- #P67 Trident 1/30 [cannon,missile]
- #P68 Trident 3/32 [cannon,missile]
- #P69 Trident 6/35 [talent,cannon,missile] *: after rolling, may lock the defender if it already carries a red lock
- #P70 Trident 8/37 [talent,cannon,missile] *: if an attack dealt damage, may spend focus to turn those cards faceup
- #P71 Heron 1/27 [system,torpedo,mech]
- #P72 Heron 3/29 [system,torpedo,mech]
- #P73 Heron 5/32 [talent,system,torpedo,mech] *: enemies in your arc at R1-3: their attacker may turn 1 H into C
- #P74 Heron 8/35 [talent,system,torpedo,mech] *: start of End phase may attack once; no attack next round
- #P75 Shade 3/25 [system,crew]
- #P76 Shade 5/27 [system,crew]
- #P77 Shade 6/30 [talent,system,crew] *: decloak uses bank-2 left/right instead of straight-2
- #P78 Shade 7/32 [talent,system,crew] *: after a hit may take 1 focus token

Upgrades (#id slot points: function):
- #U53 missile 3: attack 3 R2-3 (lock): 1 damage and 2 ion, cancel all dice
- #U54 talent 2: start of Combat remove 1 stress from a friend at R1
- #U55 talent 2: start of Combat swap pilot skill with a friend at R1-2
- #U56 talent 3: defender -1 agility if you are outside its arc
- #U57 talent 3: reroll 1 attack die; up to 2 against skill 2 or less
- #U59 mech 2: once a round spend lock on attacker: it rerolls chosen dice
- #U60 mech 3 (unique): action: lock an enemy at R1-2 whose arc you are in, then free boost
- #U61 crew 2 (limited): after attacking an in-arc ship at R2 it gets 1 stress
- #U180 modification 1: a discard-to-fire weapon is kept if the attack misses
- #U181 modification 2: free evade on cloak or decloak
- #U182 modification 4 (Shade only): free cloak after attacking

## x8: Compact aces pack (2014)
Box set: 1 pack(s), 2 ships, 8 pilot and 13 upgrade cards; new: 0 classes, 4 pilots, 7 upgrades.

Rules:
- adds: "Upgrades cost 0 or more" -> negative-cost upgrade lowers squad total [BOOK]
- exception: "Pilot skill from the card" -> a system sets skill 0 in Activation; latest effect wins [BOOK]
Set-up, turn order, end and scoring: unchanged unless a line above says so. Players: 2 or two teams.

Pilots (#id class skill/points [slots] *unique: function):
- #P85 Needle 7/24 [talent,missile] *: on a focus action or received focus token may free boost or barrel roll
- #P86 Needle 5/22 [missile] *: +1 agility while at R1 of any enemy
- #P87 Keel 7/29 [talent,system,cannon,torpedo,torpedo] *: attacking: may remove 1 stress to turn all F into H
- #P88 Keel 5/26 [talent,system,cannon,torpedo,torpedo] *: torpedoes may target outside the arc

Upgrades (#id slot points: function):
- #U71 system 1: skill counts 0 in Activation
- #U72 missile -2 (Needle only): refit card, costs -2 points
- #U73 missile 3: attack 2 R1 (focus, discard) + up to agility (max 3) dice
- #U74 crew 3 (F0 only, unique): after removing stress gain 1 focus
- #U75 crew 2 (F0 only, unique): once a round a friend's focus may become an evade token (R1-3)
- #U157 title 0 (Needle only): adds a talent slot (skill 2+, no duplicate talent)
- #U184 modification 1 (Keel only): adds a crew slot

## x9: Wave 5 (2014)
Box set: 2 pack(s), 2 ships, 8 pilot and 26 upgrade cards; new: 2 classes, 8 pilots, 17 upgrades.

Rules:
- exception: "Obstacles affect every ship" -> some cards ignore obstacles or shoot from on them [LIST]
- exception: "Large ships block nothing" -> a modification lets a large ship obstruct [LIST]
Set-up, turn order, end and scoring: unchanged unless a line above says so. Players: 2 or two teams.

Ships:
- Drifter (F0): 2/2/5/5 large; focus, lock, roll. Dial 1[W:TL,TR G:BL,S,BR] 2[W:TL,BL,BR,TR G:S] 3[W:TL,BL,S,BR,TR] 4[W:S R:K]
- Anvilhead (F1): 3/0/12/4 large; focus, lock. Dial 1[W:BL,S,BR] 2[W:TL,TR G:BL,S,BR] 3[W:TL,BL,BR,TR G:S] 4[W:S]

Pilots (#id class skill/points [slots] *unique: function):
- #P89 Drifter 7/36 [talent,cannon,missile,crew] *: ignores obstacles in Activation and in actions
- #P90 Anvilhead 8/46 [talent,torpedo,crew,crew,crew,bomb] *: attack at R1-2: may turn 1 F into C
- #P91 Anvilhead 4/42 [talent,torpedo,crew,crew,crew,bomb] *: after a maneuver each enemy touched takes 1 damage
- #P92 Drifter 5/34 [talent,cannon,missile,crew] *: faceup damage: draw 2, resolve 1, discard the other
- #P93 Drifter 3/32 [cannon,missile,crew] *: primary attack on a stressed ship +1 die
- #P94 Anvilhead 6/44 [talent,torpedo,crew,crew,crew,bomb] *: +1 agility with no shields and at least 1 damage card
- #P95 Anvilhead 3/40 [torpedo,crew,crew,crew,bomb]
- #P96 Drifter 2/30 [cannon,missile,crew]

Upgrades (#id slot points: function):
- #U93 crew 3 (F0 only, unique): action: roll 2 defence dice; F give focus, E give evade tokens
- #U94 crew 3 (F1 only, unique): end of Combat each unstressed enemy at R1 gets 1 stress
- #U95 crew 3 (F1 only): action: 1 focus to up to 2 friends at R1-2, take 1 stress
- #U96 talent 2: change to another maneuver of same speed, flown as red
- #U97 crew 2 (F0 only, unique): may attack while on an obstacle; its attacks are never obstructed
- #U98 crew 2 (F0 only, unique): action: free boost, take 1 ion
- #U99 talent 2 (unique): no friends at R1-2: reroll 1 blank (attack/defence)
- #U100 crew 4 (F1 only, unique): start of Combat with no shields and damage: free evade action
- #U101 crew 2 (F1 only, unique): discard a crew card to flip a faceup damage facedown
- #U102 talent 3 (F1 only): after a hit: 1 damage to another ship at R1 of defender (mandatory)
- #U103 talent 2: touching enemies have -1 agility
- #U104 torpedo 5: attack 4 R2-3 (spend lock): 1 ion to defender and all at R1 of it
- #U163 title 5 (Drifter only, unique): with a cannon: no primary; cannon fires all round
- #U164 title 2 (Anvilhead only, unique): after bumping may free action then take 1 stress
- #U185 modification 3 (unique): once a round after an action use an upgrade action free, take 1 stress
- #U186 modification 3 (large only): discard at start of Combat: +1 agility this round, may shed 1 enemy lock
- #U187 modification 1 (large only): ship obstructs enemy attacks

## x10: Wave 6 (2015)
Box set: 4 pack(s), 6 ships, 32 pilot and 45 upgrade cards; new: 3 classes, 28 pilots, 25 upgrades.

Rules:
- adds: "Two factions" -> third faction; a squad still takes one faction; mirror matches allowed [BOOK]
- adds: "Mech slot" -> salvaged mech and illicit slots [LIST]
- adds: "Bearings: straight, bank, turn, K-turn" -> loop: bank path then end facing back (225 degrees); no flip if it overlaps a ship [BOOK]
Set-up, turn order, end and scoring: unchanged unless a line above says so. Players: 2 or two teams.

Ships:
- Adder (F2): 3/3/4/1 small; focus, lock, roll, boost. Dial 1[W:TL,TR G:BL,S,BR] 2[W:TL,BL,BR,TR G:S] 3[W:BL,BR G:S R:LL,LR] 4[W:S]
- Gnat (F2): 2/3/2/1 small; focus, lock, roll, evade. Dial 1[W:TL,TR G:BL,BR] 2[W:TL,TR G:BL,S,BR] 3[W:BL,BR G:S R:K] 4[W:S] 5[R:K]
- Reaver drone (F2): 3/3/4/4 large; focus, lock, boost, evade. Dial 1[W:TL,TR G:BL,S,BR] 2[W:TL,TR G:BL,S,BR] 3[G:BL,S,BR R:LL,LR] 4[R:K]

Pilots (#id class skill/points [slots] *unique: function):
- #P97 Warden 8/39 [talent,cannon,bomb,crew,missile,illicit] *: attack or defence: may reroll 1 die per enemy at R1
- #P98 Adder 7/31 [talent,torpedo] *: a friend at R1 may take 1 uncancelled H or C for you
- #P99 Warden 7/38 [talent,cannon,bomb,crew,missile,illicit] *: +1 attack die on a target in the rear arc
- #P100 Warden 6/36 [cannon,bomb,crew,missile,illicit] *: may drop bombs with turn-3, straight-3 or turn-3 template instead of straight-1
- #P101 Midge 7/17 [talent,missile,illicit] *: +1 attack die with no other friend at R1-2
- #P102 Gnat 8/20 [talent] *: friends at R1 may reroll 1 defence die
- #P103 Reaver drone 6/36 [talent,system,cannon,cannon,bomb,illicit] *: after destroying the defender may recover 1 shield
- #P104 Reaver drone 6/36 [talent,system,cannon,cannon,bomb,illicit] *: once a round, after a miss may attack with a cannon
- #P105 Reaver drone 6/36 [talent,system,cannon,cannon,bomb,illicit] *: after boost may take a free evade action
- #P106 Reaver drone 6/36 [talent,system,cannon,cannon,bomb,illicit] *: may fly loop 3 using the turn-3 template
- #P107 Midge 1/12 [missile,illicit]
- #P108 Midge 3/13 [missile,illicit]
- #P109 Anvil 5/22 [turret,torpedo,torpedo,salvaged mech] *: after spending a lock may take 1 stress to lock again
- #P110 Midge 5/15 [talent,missile,illicit] *: start of Combat may take 1 focus/evade token from another friend at R1-2
- #P111 Anvil 7/24 [talent,turret,torpedo,torpedo,salvaged mech] *: +1 attack die on a target outside the arc
- #P112 Anvil 2/18 [turret,torpedo,torpedo,salvaged mech]
- #P113 Warden 5/35 [talent,cannon,bomb,crew,missile,illicit]
- #P114 Kestrel 7/23 [talent,turret,crew,illicit] *: enemy at R1-3 receiving ion: if unstressed may take 1 stress to deal it 1 damage
- #P115 Kestrel 5/20 [talent,turret,crew,illicit] *: start of Combat may move 1 focus/evade from an enemy at R1-2 to itself
- #P116 Kestrel 3/19 [turret,crew,illicit] *: end of Activation: an enemy at R1-2 has pilot skill 0 until end of Combat
- #P117 Adder 5/30 [talent,torpedo] *: start of Combat with an enemy at R1: may take 1 focus
- #P118 Adder 3/27 [torpedo]
- #P119 Adder 1/25 [torpedo]
- #P121 Gnat 6/18 [-] *: after a miss against it may take 1 evade token
- #P122 Gnat 2/14 [-]
- #P125 Gnat 5/17 [talent]
- #P126 Anvil 4/20 [turret,torpedo,torpedo,salvaged mech]
- #P127 Kestrel 1/16 [turret,crew,illicit]

Upgrades (#id slot points: function):
- #U105 crew 1 (F2 only, unique): first attack and first defence each round: first damage dealt is faceup
- #U106 system 3: cancel all own dice and add 2 H; no further modifying
- #U107 illicit 1: discard: white stop-0 instead of the dial, take 1 stress
- #U108 talent 2 (F2 only, unique): spend focus: a higher-skill friend at R1 gets +1 agility
- #U109 salvaged mech 1: speed-3 maneuvers green
- #U110 salvaged mech 0 (unique): after a maneuver without overlap may drop a (non-action) bomb
- #U111 torpedo 0 (Anvil only, limited): adds a bomb slot (limited)
- #U112 salvaged mech 2: faceup Ship damage may be discarded with this card
- #U113 illicit 2: on destruction each ship at R1 takes 1 damage
- #U114 illicit 2: instead of attacking: take 1 ion and 1 damage, 1 damage to an enemy at R1
- #U115 illicit 3: attack 3 R1-2 any direction, discard
- #U116 turret 2: turret attack 2 R1, H cannot be cancelled by defence dice
- #U117 salvaged mech 2: after spending focus in attack may lock defender
- #U118 salvaged mech 3 (unique): spend lock: defender rerolls chosen defence dice
- #U119 crew 2 (F2 only, limited): after a red maneuver gain 1 focus
- #U120 crew 3 (F2 only): after a green maneuver may lock
- #U123 cannon 2: attack 3 R1-3: 1 damage, +1 stress if unstressed, cancel dice
- #U124 cannon 4: attack 3 R1-3: may turn 1 H into C
- #U125 talent 1: spend focus to turn 1 F into C
- #U165 title 2 (Gnat only): adds cannon, torpedo or missile slot, +1 hull
- #U166 title 0 (F2 only, Reaver drone only): gains abilities of all friends carrying this title
- #U167 title 1 (Adder only, unique): adds system and illicit slots (skill 4+)
- #U168 title 0 (Warden only, unique): two more bomb slots
- #U169 title 0 (Anvil only): no out-of-arc attacks; after primary may also fire the turret
- #U188 modification 2: outside arc or beyond R2: may turn 1 blank into E (boost ships)

## x11: Large ship: raider frigate (2015)
Box set: 1 pack(s), 3 ships, 8 pilot and 32 upgrade cards; new: 2 classes, 6 pilots, 11 upgrades.

Rules:
- adds: "Epic ships of one faction" -> the second faction gets a huge ship; its deck is in the box [LIST]
Set-up, turn order, end and scoring: unchanged unless a line above says so. Players: 2 or two teams.

Ships:
- Marauder frigate, fore (F1): 4/0/8/6 huge, epic points 1.5; recover, reinforce. Dial 1[W:BL,S,BR] 2[W:BL,S,BR] 3[W:S] 4[W:S]
- Marauder frigate, aft (F1): -/0/8/4 huge, energy 6, epic points 1.5; lock, coordinate. Dial 1[W:BL,S,BR] 2[W:BL,S,BR] 3[W:S] 4[W:S]

Pilots (#id class skill/points [slots] *unique: function):
- #P120 Talon Prime 5/25 [talent,missile] *: start of Combat may lock an enemy at R1
- #P123 Marauder frigate, fore 4/50 [hardpoint,team,cargo]: once a round after a primary attack may spend 2 energy for another
- #P124 Marauder frigate, aft 4/50 [crew,crew,hardpoint,hardpoint,team,team,cargo]
- #P128 Talon Prime 3/23 [missile] *: start of End phase may spend a lock to flip 1 of the target's facedown damage faceup
- #P129 Talon Prime 6/26 [talent,missile] *: enemies at R1 get no range bonus when attacking
- #P130 Talon Prime 8/28 [talent,missile] *: may change the revealed maneuver's speed by 1 (min 1)

Upgrades (#id slot points: function):
- #U121 system 5 (Talon Prime only): with lock: add 1 C, then cannot spend locks that attack
- #U122 hardpoint 6: energy 2: attack 4 R2-4: 1 crit damage and 1 ion, cancel dice
- #U126 crew 6 (F1 only, huge only, unique): start of Combat: give or remove 1 focus on a ship at R1-4
- #U127 crew 2 (F1 only, huge only, unique): obstacle overlap: roll 1 die instead of automatic faceup damage
- #U128 crew 2 (F1 only, huge only, unique): remove up to 3 shields for as much energy
- #U129 crew 8 (F1 only, unique): once a round name a die result before a friend rolls; change 1 die to it
- #U143 crew 1 (huge only): recover may spend any part of the energy
- #U170 title 0 (Talon Prime only): adds a system slot; system card costs 4 less
- #U171 title 2 (Marauder frigate, aft only, unique): with reinforce: may turn 1 F into E
- #U172 title 4 (Marauder frigate, aft only, unique): recover gives +1 shield
- #U173 title 3 (Marauder frigate, aft only, unique): after destroying a ship may lock

## x12: Wave 7 (2015)
Box set: 4 pack(s), 4 ships, 17 pilot and 36 upgrade cards; new: 4 classes, 17 pilots, 17 upgrades.

Rules:
- adds: "Attack every round" -> weapons-disabled token: no attacks; removed at End phase [FORUM]
- adds: "Actions never move twice" -> slam: fly another dial maneuver of the same speed as an action, then take weapons-disabled; never as a free action [FORUM; same-speed limit not confirmed here: check the card]
- adds: "A discarded weapon is gone" -> ordnance token: spare use on torpedo, missile, bomb [LIST]
- adds: "Bomb tokens: proton, seismic, mine" -> new tokens: ion (2 ion at R1), net (1 damage, 2 ion, skip action), scatter mines (3 tokens, 2 attack dice each after erratum) [FORUM]
- exception: "Destroyed ship leaves" -> one title launches a new small ship from the wreck [LIST]
Set-up, turn order, end and scoring: unchanged unless a line above says so. Players: 2 or two teams.

Ships:
- Barge (F2): 3/1/6/6 large; focus, lock. Dial 0[R:S] 1[G:BL,S,BR] 2[R:TL,TR W:BL,BR G:S] 3[W:TL,BL,BR,TR G:S] 4[W:S]
- Jackal (F2): 3/2/4/1 small; focus, lock. Dial 1[W:TL,TR G:BL,BR] 2[W:TL,TR G:BL,S,BR] 3[W:BL,S,BR] 4[W:S R:K] 5[R:K]
- Mule (F0): 2/1/5/4 small; focus, lock, slam. Dial 1[G:BL,S,BR] 2[W:TL,BL,BR,TR G:S] 3[W:BL,S,BR]
- Bulwark (F1): 2/1/6/3 small; focus, lock, boost. Dial 1[G:BL,S,BR] 2[R:TL,TR W:BL,BR G:S] 3[W:TL,BL,S,BR,TR] 4[R:K]

Pilots (#id class skill/points [slots] *unique: function):
- #P131 Barge 2/29 [cannon,missile,crew,crew,crew,illicit]
- #P132 Barge 5/33 [cannon,missile,crew,crew,crew,illicit] *: a friend declaring an attack: may spend own lock on the defender to give it -1 agility
- #P133 Barge 7/35 [talent,cannon,missile,crew,crew,crew,illicit] *: on a hit, before damage may cancel 1 C to add 2 H
- #P134 Midge ?/? [-] *: escape pod: has skill and ability of the destroyed mother ship
- #P135 Jackal 2/20 [missile,illicit]
- #P136 Jackal 5/23 [talent,missile,illicit]
- #P137 Jackal 6/25 [missile,illicit] *: +1 defence die if the attacker is in own arc
- #P138 Jackal 9/28 [talent,missile,illicit] *: range bonuses count double (attack and defence)
- #P139 Mule 2/23 [turret,torpedo,torpedo,missile,crew,bomb,bomb]
- #P140 Mule 6/28 [turret,torpedo,torpedo,missile,crew,bomb,bomb] *: a friend at R1-2 attacking may spend this ship's focus tokens
- #P141 Mule 8/29 [turret,torpedo,torpedo,missile,crew,bomb,bomb] *: once a round attacking: spend 1 shield for +1 die, or roll 1 fewer and recover 1 shield
- #P142 Bulwark 7/27 [system,torpedo,torpedo,missile,missile,bomb,bomb] *: may hold 2 locks on the same ship
- #P143 Bulwark 6/26 [system,torpedo,torpedo,missile,missile,bomb,bomb] *: may drop bombs from the front guides; after dropping may free barrel roll
- #P144 Bulwark 2/21 [system,torpedo,torpedo,missile,missile,bomb,bomb]
- #P145 Bulwark 4/23 [system,torpedo,torpedo,missile,missile,bomb,bomb]
- #P146 Barge 6/34 [cannon,missile,crew,crew,crew,illicit] *: cannons may target inside the rear arc
- #P147 Mule 4/25 [turret,torpedo,torpedo,missile,crew,bomb,bomb]

Upgrades (#id slot points: function):
- #U130 illicit 2: discard + stress: all F may become H or E this round
- #U131 crew 2 (F2 only, unique): after a miss when unstressed: take 1 stress, 1 focus, lock the defender
- #U132 title 6 (Barge only, unique): on destruction deploy the escape pod ship
- #U133 talent 1 (small only): discard after a white/green maneuver: turn 180 degrees, then 1 stress
- #U134 bomb 2: ion bomb: see rules (ion bomb token)
- #U135 bomb 4: net token (action), detonates on overlap: see bomb tokens
- #U136 torpedo 3: attack 4 R2-3 (spend lock): after damage remove 1 more shield
- #U137 torpedo 2 (limited): 1 spare ammo token on each torpedo/missile/bomb card (limited)
- #U138 turret 6: turret attack R2-3 performed twice, 1 damage per hit, cancel dice
- #U139 bomb 4: drops 3 scatter mines: see bomb tokens
- #U140 crew 1: may drop bombs with straight-2
- #U141 talent 1: discard: cancel 1 defender E (target in arc)
- #U142 missile 3: attack 3 R2 only (discard): 1 faceup damage, cancel dice
- #U189 modification 2: free action after a clean SLAM
- #U190 modification 1 (Talon Seed/Talon Prime/Talon Brute/Talon Maul/Trident/Talon/Razor/Shade/Bulwark/Talon Ferry/Talon Whisper/Hatchet/Talon II/Talon Ops only): bank maneuvers green (small Talon-family ships)
- #U191 modification 1 (Barge only): a turn may be switched to the same-speed bank
- #U192 modification 2 (large only): enemy bumping you: roll 1 die, H/C = 1 ion

## x13: Second core set (2015)
Box set: 1 pack(s), 3 ships, 13 pilot and 5 upgrade cards; new: 2 classes, 10 pilots, 4 upgrades.

Rules:
- replaces: "Damage deck of the first core set" -> new 33-card deck replaces it; each player uses own deck if two are on the table [BOOK]
- adds: "Two factions of the first core" -> new sub-factions share their side's squad [BOOK]
- adds: "Bearings as before" -> half roll: turn template, then turned 90 degrees at the end (180 total); skipped if it cannot avoid a ship [BOOK]
- adds: "No tech slot" -> tech upgrades [LIST]
- adds: "Obstacles: asteroids" -> debris cloud: take 1 stress after stress check; after action roll 1 die, C = 1 crit; may still attack [BOOK; which box first brought the debris tokens is not confirmed]
Set-up, turn order, end and scoring: unchanged unless a line above says so. Players: 2 or two teams.

Ships:
- Lancer II (F0): 3/2/3/3 small; focus, lock, boost. Dial 1[G:BL,S,BR] 2[W:TL,BL,BR,TR G:S] 3[W:TL,BL,BR,TR G:S R:RL,RR] 4[W:S R:K]
- Talon II (F1): 2/3/3/1 small; focus, lock, roll, evade. Dial 1[W:TL,TR] 2[G:TL,BL,S,BR,TR R:LL,LR] 3[W:TL,BL,BR,TR G:S] 4[W:S R:K] 5[W:S]

Pilots (#id class skill/points [slots] *unique: function):
- #P148 Talon II 6/19 [tech] *: start of Combat removes 1 stress from each friend at R1
- #P149 Talon II 1/15 [tech]
- #P150 Talon II 7/20 [talent,tech] *: may spend focus plus lock on the defender to turn all results into C
- #P152 Talon II 5/18 [talent,tech] *: may barrel roll with the straight-2 template
- #P153 Talon II 3/16 [tech]
- #P154 Talon II 4/17 [talent,tech]
- #P155 Lancer II 2/24 [torpedo,mech,tech]
- #P156 Lancer II 8/31 [talent,torpedo,mech,tech] *: with a focus token may turn 1 F into H or E
- #P158 Lancer II 4/26 [talent,torpedo,mech,tech]
- #P159 Lancer II 5/27 [torpedo,mech,tech] *: may boost with turn-1 templates

Upgrades (#id slot points: function):
- #U144 mech 2 (unique): green reveal: may free barrel roll
- #U145 mech 1 (unique): discard before reveal: ignore obstacles this round
- #U148 talent 1: stressed: may reroll F
- #U150 tech 2: spend focus to turn 1 blank into H

## x14: Wave 8 (2015)
Box set: 6 pack(s), 7 ships, 30 pilot and 53 upgrade cards; new: 5 classes, 25 pilots, 35 upgrades.

Rules:
- adds: "No tractor" -> tractor token: -1 agility each, removed at End phase; on a small ship the opponent may also move it [FORUM; the move effect (roll or boost by the opponent) not confirmed in a source]
- adds: "Every ship deploys separately" -> docking: a small ship rides a mother ship and is deployed after its maneuver [LIST]
- exception: "Cloak only on ships with the icon" -> an illicit upgrade gives cloak, can break at end of round [LIST]
- adds: "Bomb tokens" -> thermal token: 1 damage and 1 stress at R1 [FORUM]
Set-up, turn order, end and scoring: unchanged unless a line above says so. Players: 2 or two teams.

Ships:
- Homestead (F0): 4/0/10/6 large; focus, evade, lock. Dial 1[R:TL,TR W:BL,BR G:S] 2[W:TL,TR G:BL,S,BR] 3[R:TL,TR W:BL,S,BR] 4[W:S] 5[R:K]
- Skiff (F0): 3/2/2/2 small; roll, evade, focus. Dial 1[R:TL,TR G:BL,S,BR] 2[W:TL,BL,BR,TR G:S] 3[R:TL,TR W:BL,S,BR] 4[W:S R:K]
- Scow (F2): 2/2/5/4 large; roll, focus, lock. Dial 1[G:TL,BL,S W:BR,TR] 2[G:TL,BL,S W:BR,TR,LL R:LR] 3[W:BL,S,BR] 4[W:S R:K]
- Lurker (F2): 3/1/4/4 small; evade, focus, lock. Dial 1[R:TL,TR G:BL,S,BR] 2[W:TL,BL,BR,TR G:S] 3[R:BL,BR,K G:S] 4[W:S R:K]
- Talon Seed (F1): 2/3/2/2 small; roll, boost, focus, lock. Dial 1[G:TL,BL,BR,TR] 2[W:TL,BL,BR,TR G:S] 3[W:TL,BL,BR,TR G:S] 4[G:S R:K] 5[W:S]

Pilots (#id class skill/points [slots] *unique: function):
- #P151 Talon II 8/21 [talent,tech] *: enemies you have locked cannot modify dice against you
- #P157 Lancer II 6/29 [torpedo,mech,tech] *: first shield lost each round gives 1 evade token
- #P160 Homestead 7/40 [crew,crew,system,torpedo,torpedo,turret] *: on a green or red reveal may switch to another maneuver of the same difficulty
- #P161 Scow 9/33 [talent,crew,illicit] *: once a round after defending may attack that attacker if it is in own arc
- #P162 Lurker 7/28 [crew,talent,illicit,system] *: may roll +1 attack die; the defender then rolls +1 defence die
- #P163 Talon Seed 8/25 [talent,missile] *: primary attack at R2-3 counts as R1
- #P169 Skiff 4/20 [turret,crew,talent] *: stressed defender may turn up to 2 F into E
- #P170 Talon II 4/17 [tech] *: pilot skill 12 while undamaged
- #P171 Talon II 7/20 [talent,tech] *: unstressed attacker may take 1 stress for +1 die
- #P172 Homestead 4/37 [system,turret,torpedo,torpedo,crew,crew] *: start of Combat each touching enemy gets 1 stress
- #P173 Homestead 5/38 [turret,torpedo,torpedo,system,crew,crew] *: enemy at R1-2 attacking: may spend focus to make it roll 1 die fewer
- #P174 Skiff 7/22 [talent,turret,crew] *: same as P160
- #P175 Skiff 5/21 [turret,crew,talent] *: before revealing may free boost or barrel roll
- #P176 Skiff 3/18 [crew,turret] *: defender may cancel C before H
- #P179 Lancer II 7/30 [mech,talent,tech,torpedo] *: unstressed: half rolls are white
- #P180 Talon Seed 6/22 [talent,missile] *: after defending may do a free action
- #P181 Talon Seed 2/16 [missile]
- #P182 Lurker 6/27 [crew,talent,illicit,system] *: start of End phase may pass 1 stress to a ship at R1
- #P183 Scow 3/25 [crew,talent,illicit]
- #P184 Scow 4/27 [talent,illicit,crew] *: start of Combat may move all its focus, evade and lock tokens to a friend at R1
- #P185 Scow 7/30 [crew,talent,illicit] *: first time it would die: cancel rest, discard all damage, deal 4 facedown
- #P186 Homestead 3/35 [crew,crew,system,torpedo,torpedo,turret]
- #P187 Talon Seed 4/19 [missile,talent]
- #P188 Lurker 5/25 [crew,talent,illicit,system]
- #P189 Lurker 3/23 [illicit,crew,system]

Upgrades (#id slot points: function):
- #U146 talent 1: discard on stress to gain 1 focus or evade
- #U147 talent 2 (small only): with an evade token may turn 1 defender E into F
- #U149 tech 3: at most 1 evade token, kept between rounds
- #U193 modification 0 (Lancer/Lancer II only): discard the mech card instead of taking a damage card
- #U194 title 12 (Scow only, unique): primary weapon +1
- #U195 cannon 1: tractor attack 3 R1-3: 1 tractor token, cancel dice
- #U196 illicit 2 (small only, unique): action cloak; end of round roll 1 die, F breaks it
- #U197 title 0 (Skiff only, unique): docked shuttle: mother ship fires from rear arc and may add a turret attack
- #U198 title 0 (Homestead only, unique): equips and docks the shuttle; may deploy after a maneuver
- #U199 missile 1: attack 3 R1-3 (focus, discard): friends at R1-2 may lock defender, cancel dice
- #U208 title 1 (Talon Seed only): after locking may free evade
- #U209 title 0 (Lurker only, unique): adds barrel roll; must also buy the tractor cannon
- #U210 crew 3 (F0 only, unique): once a round a friend at R1-2 after a white maneuver loses 1 stress
- #U211 crew 1 (F0 only, unique): touching enemies in arc do not count as touching in Combat
- #U212 turret 3: turret attack 2 R1-2, +1 die at R1
- #U213 system 3 (large only): after suffering 3+ damage recover 1 shield
- #U214 mech 2: after a red maneuver may lock
- #U215 crew 3 (F0 only, unique): stressed attacker may turn 1 F into C
- #U216 crew 0 (F0 only, unique): may act while stressed, 1 damage each time
- #U217 crew 1 (F0 only, unique): may reveal and fly red while stressed
- #U218 crew 2 (F0 only, unique): adds bomb slot; before a friendly bomb token is removed 1 enemy at R1 takes 1 damage
- #U229 modification 0: once a round torpedo/missile: turn 1 die into H (C if primary 3+)
- #U230 crew 1 (F2 only, unique): unstressed: take N stress, defender rerolls N dice
- #U231 crew 1 (F2 only, unique): take 1 ion: one defender focus/evade token cannot be spent
- #U232 talent 0: pilot skill -1
- #U233 talent 0: pilot skill +1
- #U234 system 1: may take 1 damage to discard a stress or ion token
- #U235 talent 1: action: 1 focus, 2 stress; reroll up to 3 attack dice this round
- #U236 talent 1 (F2 only): focus or stress gained is copied to other friends with this card
- #U237 salvaged mech 3 (unique): once a round after defending roll 1 die: H 1 damage to attacker, C 1 to both
- #U238 crew 1 (F2 only, unique): if defender got a faceup damage, discard to destroy 1 of its upgrades
- #U239 crew 2 (F2 only, unique): action: store a shield here; action: take it back to the ship
- #U240 crew 3 (F2 only, unique): reroll 1 attack die, 2 against a unique pilot
- #U241 salvaged mech 1: spending focus in Combat may take 1 stress to gain 1 focus
- #U242 bomb 3: thermal bomb: see bomb tokens

## x15: Large ship: brood carrier (2015)
Box set: 1 pack(s), 3 ships, 11 pilot and 28 upgrade cards; new: 1 classes, 5 pilots, 14 upgrades.

Rules:
- adds: "Docking for one small ship" -> carrier holds up to 4 small ships of one type and deploys 2 a round [LIST]
Set-up, turn order, end and scoring: unchanged unless a line above says so. Players: 2 or two teams.

Ships:
- Brood carrier (F1): -/0/9/5 huge, energy 4, epic points 2; coordinate, recover, reinforce, lock. Dial 1[W:BL,S,BR] 2[W:BL,S,BR] 3[W:S] 4[W:S]

Pilots (#id class skill/points [slots] *unique: function):
- #P164 Brood carrier 2/40 [crew,crew,hardpoint,team,cargo,cargo]: after a maneuver may deploy up to 2 docked ships
- #P165 Talon 7/17 [talent] *: +1 attack die on a damaged defender
- #P166 Talon 4/14 [-] *: may cancel all attack dice; if a C was among them deals 1 facedown damage
- #P167 Talon 6/15 [talent] *: friendly small fighters at R1-3 may use the action on its talent card
- #P168 Talon 3/14 [-] *: when a friend at R1 spends focus gains 1 focus

Upgrades (#id slot points: function):
- #U200 crew 2 (F1 only, unique): choose 1 enemy at first round: may turn 1 F into H/E against it
- #U201 team 5 (limited): once a round a friend's torpedo/missile turns 1 blank into H
- #U202 modification 5 (huge only): once a round after another action 1 energy for free recover/reinforce
- #U203 modification 5 (huge only): once a round +2 energy when assigning energy
- #U204 modification 5 (huge only): hardpoints may hold torpedo/missile; those are not discarded
- #U205 cargo 2 (Brood carrier only): adds jam action
- #U206 cargo 0 (Brood carrier only, limited): carry up to 4 small Talon-family ships of one type
- #U207 hardpoint 5 (Brood carrier only): energy 1: turret attack 3 R1-3
- #U223 crew 3 (huge only, limited): recover: 1 energy discards 1 facedown damage
- #U224 crew 3 (F1 only, unique): action: white straight 1
- #U225 cargo 4: discard after defending: every ship at R1 rolls 2 dice and suffers them
- #U226 title 4 (Brood carrier only, unique): deployed ships have skill 8 that round
- #U227 title 2 (Brood carrier only, unique): deploy up to 4 ships
- #U228 title 6 (Brood carrier only, unique): once a round after locking remove 1 focus/evade/lock from the target

## x16: Armada veterans pack (2016)
Box set: 1 pack(s), 2 ships, 8 pilot and 13 upgrade cards; new: 0 classes, 6 pilots, 5 upgrades.

Rules:
- adds: "Costs positive or small refit" -> titles with cost -2 that remove slots [LIST]
- replaces: "Lock at R1-3" -> a modification locks only at R3 and beyond [LIST]
Set-up, turn order, end and scoring: unchanged unless a line above says so. Players: 2 or two teams.

Pilots (#id class skill/points [slots] *unique: function):
- #P177 Talon Maul 8/24 [bomb,talent,torpedo,torpedo,missile,missile] *: once a round a discarded talent card flips back faceup
- #P178 Talon Maul 5/19 [bomb,talent,missile,missile,torpedo,torpedo]
- #P190 Talon Maul 3/17 [bomb,missile,missile,torpedo,torpedo] *: on dial reveal or after an action may use a bomb card's action for free
- #P191 Trident 6/34 [talent,missile,cannon]
- #P192 Trident 7/35 [talent,cannon,missile] *: own faceup damage: draw 3, deal 1
- #P193 Trident 5/34 [cannon,talent,missile] *: may fly a straight as a K-turn

Upgrades (#id slot points: function):
- #U219 title -2 (Trident only): loses cannon and missile slots; speed 3-5 gives free evade; costs -2
- #U220 title 0 (Trident only): after a cannon of cost 3 or less may also fire primary
- #U221 title 0 (Talon Maul only): loses torpedo/missile/bomb slots, gains 2 crew (cost 4 max)
- #U222 modification 0: locks only at R3 and beyond
- #U245 crew 2 (F1 only, limited): after green maneuver a friend at R1 may lock

## x17: Wave 9 (2016)
Box set: 4 pack(s), 4 ships, 18 pilot and 28 upgrade cards; new: 4 classes, 18 pilots, 17 upgrades.

Rules:
- adds: "Turret or fixed rear arc" -> movable arc in one of four quarters, turned by the rotate-arc action [FORUM]
- adds: "Rear arc on one large ship" -> rear arcs on small ships [LIST]
Set-up, turn order, end and scoring: unchanged unless a line above says so. Players: 2 or two teams.

Ships:
- Steadfast (F0): 2/1/6/3 small; focus, lock. Dial 1[G:BL,S,BR] 2[W:TL,TR G:BL,S,BR] 3[R:TL,TR W:BL,S,BR] 4[R:S,K]
- Talon Ops (F1): 2/2/3/3 small; roll, focus, lock. Dial 1[R:TL,TR G:BL,S,BR] 2[W:TL,BL,BR,TR G:S] 3[R:TL,TR,LL,LR W:BL,BR G:S] 4[W:S]
- Duelist (F2): 3/3/4/0 small; roll, boost, focus, lock. Dial 1[W:TL,TR] 2[G:TL,BL,S,BR,TR R:RL,RR] 3[W:TL,BL,BR,TR G:S] 4[W:S R:K] 5[W:S]
- Prowler (F2): 3/2/7/3 large; focus, evade, rotate arc, lock. Dial 1[W:BL,S,BR] 2[W:TL,BL,BR,TR G:S] 3[G:TL,BL,S,BR,TR] 4[G:S] 5[W:S R:K]

Pilots (#id class skill/points [slots] *unique: function):
- #P196 Steadfast 6/28 [crew,talent,torpedo,mech] *: a friend at R1-2 attacking may use this ship's locks
- #P197 Duelist 9/28 [talent,torpedo] *: enemy at R1: may roll 1 extra die (attack or defence)
- #P198 Prowler 5/35 [crew,illicit,illicit] *: defending inside own mobile arc at R1-2 may add 1 F
- #P199 Talon Ops 9/29 [talent,tech,system,missile] *: once a round on losing a shield may make a primary attack
- #P200 Prowler 7/38 [crew,talent,illicit,illicit] *: start of Combat: a ship at R1 inside both arcs gets 1 tractor token
- #P201 Steadfast 3/25 [mech,crew,torpedo] *: after a maneuver may roll 1 die; H/C removes 1 stress
- #P202 Steadfast 4/26 [mech,crew,torpedo] *: after an enemy in arc at R1-3 attacks another friend may free action
- #P203 Steadfast 7/29 [mech,crew,talent,torpedo] *: may spend a lock on the enemy to add 1 F
- #P204 Talon Ops 3/23 [missile,system,tech]
- #P205 Talon Ops 7/27 [talent,missile,system,tech] *: attack into the rear arc may add 1 C
- #P206 Duelist 6/25 [torpedo,talent] *: after a red maneuver gets 2 focus
- #P207 Duelist 5/23 [talent,torpedo]
- #P208 Duelist 3/22 [talent,torpedo]
- #P209 Duelist 7/26 [talent,torpedo] *: start of Combat: enemy at R1 whose arc you are in discards all focus and evade
- #P210 Duelist 1/20 [torpedo]
- #P211 Prowler 6/37 [crew,talent,illicit,illicit] *: start of Combat: a ship at R1-2 in mobile arc gets 1 stress
- #P212 Talon Ops 5/25 [talent,missile,system,tech]
- #P213 Prowler 2/33 [crew,illicit,illicit]

Upgrades (#id slot points: function):
- #U246 title 0 (Steadfast only): +1 attack die front arc; rear arc may turn 1 F into C
- #U247 title 0 (Talon Ops only): +1 die front arc, or an extra rear-arc attack
- #U248 title 1 (Duelist only): in each other's arcs at R1: +1 E on defence
- #U249 title 3 (Prowler only, unique): hit on a target in mobile arc R1-2: may give tractor
- #U250 mech 2: once a round cancel 1 own F to gain 1 evade
- #U251 modification 2 (small only): adds barrel roll
- #U252 crew 2 (limited): rear-arc attack: defender -1 agility
- #U253 system 0: may overlap obstacles in boost/roll/decloak; ignore C from obstacles
- #U254 tech 2: spend focus to turn 1 blank into E
- #U255 talent 1 (F2 only): both in arcs at R1: may add 1 H
- #U256 crew 1 (F2 only, unique): gains abilities of friends with the shared-brain title
- #U257 crew 2 (F2 only, unique): remove 1 stress from attacker to add 1 E
- #U258 crew 1 (F2 only, unique): chosen enemy in arc R1-2 keeps its tractor tokens
- #U259 torpedo 2: action, discard: ships at R1 of a chosen obstacle roll 1 die; obstacle removed
- #U260 illicit 1 (large only): action, discard: drop 1 cargo token
- #U261 modification 2 (Prowler only): after a speed 3-5 round may rotate mobile arc
- #U262 illicit 1: action: stressed enemy R1-2, roll 1 die, H/C: -1 stress, +1 facedown damage

## x18: Compact heroes pack (2016)
Box set: 1 pack(s), 2 ships, 10 pilot and 18 upgrade cards; new: 0 classes, 8 pilots, 12 upgrades.

Rules:
- exception: "Deploy within range 1 of own edge" -> one pilot deploys anywhere beyond range 3 of enemies [LIST]
- exception: "Stressed: no actions" -> a tech allows boost/roll with up to 2 stress [LIST]
- replaces: "Stress check right after the move" -> a tech moves it after the action [LIST]
Set-up, turn order, end and scoring: unchanged unless a line above says so. Players: 2 or two teams.

Pilots (#id class skill/points [slots] *unique: function):
- #P194 Lancer II 9/33 [talent,mech,tech,torpedo] *: same as P156
- #P195 Longhaul 8/45 [crew,crew,talent,missile] *: enemy in arc: may reroll up to 2 blanks (attack or defence)
- #P219 Longhaul 9/46 [talent,crew,crew,missile] *: may set up anywhere beyond R3 of enemies
- #P220 Longhaul 5/42 [crew,crew,talent,missile] *: after a friend at R1-3 is destroyed may attack
- #P221 Lancer II 3/25 [mech,tech,torpedo] *: may reroll 1 die per other friend at R1
- #P222 Lancer II 7/29 [mech,talent,tech,torpedo] *: on stress with an enemy in arc at R1 may discard it
- #P223 Lancer II 6/28 [mech,talent,tech,torpedo] *: after a speed 2-4 maneuver, not touching, may free boost
- #P224 Longhaul 3/38 [crew,crew,missile]

Upgrades (#id slot points: function):
- #U243 title 1 (Longhaul only, unique): after a speed-3 bank, unstressed, not touching: may take 1 stress to turn 180
- #U244 title 1 (Lancer II only, unique): after boost/roll remove 1 enemy lock from a friend at R1 (skill 7+)
- #U273 modification 0 (Longhaul/Drifter only, limited): adds illicit slot and a second modification of cost 3 or less
- #U274 illicit 1 (large only): adds SLAM; discard after using
- #U275 crew 2 (F0 only, unique): store focus at End, take back at start of Combat
- #U276 crew 5 (F0 only, unique): enemy in arc: may add 1 blank die (attack or defence)
- #U277 tech 1 (small only): boost/roll allowed with up to 2 stress
- #U278 tech 2: stress check may happen after the action
- #U279 talent 2: attack 2 R1 right after an enemy moves, no modifying, no other attack that phase
- #U280 mech 3 (unique): your locked ship's attack: force 1 reroll; may lock friends
- #U281 crew 4: attacker/defender must spend focus
- #U282 talent 0: obstructed attack +1 die

## x19: Wave 10 (2016)
Box set: 5 pack(s), 5 ships, 22 pilot and 43 upgrade cards, 4 condition cards; new: 4 classes, 22 pilots, 27 upgrades.

Rules:
- adds: "No condition cards" -> condition cards assigned by a card to any ship, removed as they say [LIST]
- adds: "Ships move forward" -> reverse maneuvers (straight and banks) on one dial [LIST; how the template is laid: not public (web search)]
- adds: "One face per upgrade" -> two-faced upgrades flipped during play [LIST]
- exception: "Set-up in own band" -> some cards place friends anywhere near one ship or change placing order [LIST]
- exception: "Attack on your turn only" -> one talent lets an ally spend the lock, one card guesses enemy dials [LIST]
Set-up, turn order, end and scoring: unchanged unless a line above says so. Players: 2 or two teams.

Ships:
- Tall shuttle (F1): 4/1/6/6 large; coordinate, focus, lock. Dial 0[R:S] 1[R:TL,TR W:BL,BR G:S] 2[W:TL,TR G:BL,S,BR] 3[R:TL,TR W:BL,S,BR]
- Grappler (F2): 2/2/5/0 small; roll, focus. Dial 1[W:TL,S,TR R:VL,V,VR] 2[W:TL,TR G:BL,S,BR R:LL,LR] 3[W:BL,BR G:S]
- Hatchet (F1): 3/2/4/0 small; roll, evade, focus. Dial 1[W:TL,TR G:BL,S,BR] 2[W:TL,BL,BR,TR G:S R:K,LL,LR] 3[W:BL,BR G:S]
- Dropship (F0): 3/1/4/4 large; lock, focus. Dial 0[R:S] 1[G:BL,S,BR] 2[W:TL,TR G:BL,S,BR] 3[W:BL,S,BR] 4[W:S]

Pilots (#id class skill/points [slots] *unique: function):
- #P214 Talon 5/15 [talent] *: as P175
- #P215 Tall shuttle 6/34 [talent,system,crew,crew,tech,tech] *: first time it is hit each round gives condition K0 to the other ship (list text says defender; reads as attacker: check)
- #P216 Grappler 3/17 [bomb,crew,illicit,tech] *: end of Activation: each touching ship gets 1 tractor token
- #P217 Dropship 6/27 [crew,crew,talent,system,torpedo] *: start of Activation may remove 1 stress from another friend at R1-2
- #P218 Hatchet 8/23 [talent] *: may ignore the forced move of its Adaptive-wing title
- #P225 Talon 7/17 [talent] *: start of Combat may spend focus: a friend at R1 does a free action
- #P226 Talon 4/14 [-] *: after attacking give the defender condition K2 (suppressed)
- #P227 Dropship 2/23 [crew,crew,system,torpedo]
- #P228 Tall shuttle 4/32 [crew,crew,system,tech,tech] *: may count friends at R2-3 as R1 for its actions and upgrades
- #P229 Tall shuttle 3/31 [crew,crew,system,tech,tech] *: friends may set up anywhere at R1-2 of it
- #P230 Tall shuttle 2/30 [crew,crew,system,tech,tech]
- #P231 Dropship 4/25 [system,torpedo,crew,crew] *: a friend's lock may target any enemy at R1-3 of any friend
- #P232 Dropship 3/24 [system,crew,crew,torpedo] *: after an enemy bumps it may free action
- #P233 Grappler 7/19 [bomb,crew,talent,illicit,tech] *: on a reverse maneuver may drop a bomb from the front guides (action bombs too)
- #P234 Grappler 1/15 [bomb,crew,illicit,tech]
- #P235 Hatchet 5/20 [-] *: unstressed defender may take 1 damage and 1 stress to cancel all attack dice
- #P236 Hatchet 6/22 [talent] *: +1 attack die with at most 1 damage card
- #P237 Hatchet 1/17 [-]
- #P239 Hatchet 4/20 [talent]
- #P240 Hatchet 3/18 [-]
- #P241 Talon 3/13 [-] *: defender may cancel C before H
- #P242 Grappler 5/18 [crew,talent,bomb,illicit,tech] *: may defend with dice equal to the speed flown instead of agility

Upgrades (#id slot points: function):
- #U263 title 1 (F0 only, Talon only, unique): adds crew and illicit slots
- #U264 crew 3 (F1 only, unique): action: give condition K0 to an enemy at R1-3
- #U265 crew 1 (F2 only, unique): after bumping may take 1 damage for a free action
- #U266 title 2 (Tall shuttle only, unique): end of Combat an unstressed enemy at R1-2 (or another of theirs) gets 1 stress
- #U267 talent 0 (unique): set-up: mark an enemy with K3; may turn 1 F into C against it
- #U268 crew 2 (F0 only, unique): action: a friend gets 1 focus per enemy in your arc R1-3 (max 3)
- #U269 crew 2 (F0 only, unique): end of Planning guess an enemy's maneuver; if right may change own dial
- #U270 title 0 (Hatchet only): forced white bank-1/straight-1 before the dial when unstressed
- #U271 title 0 (Dropship only): two-sided card: +1 agility side; may flip after a maneuver
- #U272 title 0 (Dropship only): other side: may turn 180 on a stop maneuver
- #U283 illicit 2 (unique): instead of attacking discard: 2 ion on every ship at R1
- #U284 modification 1 (F0 only, Talon only, unique): lower-skill enemies cannot target you until you attack or are alone
- #U285 crew 2 (F0 only, unique): after a miss gain 1 focus
- #U286 crew 5 (F1 only, unique): action: 1 focus to 3 friends, 1 of them gets K1; take 1 stress
- #U287 crew 3 (limited): after a friend's miss give 1 focus to a friend at R1-3 of the attacker
- #U288 tech 3: friends at R1-2 may use your lock on the defender
- #U289 tech 1: set-up: choose skill 0/6/12 for placing; placed friends get focus/evade
- #U290 crew 1 (F0 only, unique): own locks may target any enemy at R1-3 of any friend
- #U291 crew 3 (F0 only, unique): after a miss may attack a different ship
- #U292 crew 1: once a round a friend removing stress removes 1 more
- #U293 illicit 2: restore a discarded weapon/modification after a ship dies; blank discards the crane
- #U294 modification 2 (Grappler only): action: tractor a ship in arc at R1 (own side too)
- #U295 talent 3 (unique): friends with the target in arc give up 1 evade each for +1 die
- #U296 modification 2 (Talon Brute/Talon Maul/Shade/Bulwark/Talon Ferry/Hatchet/Talon Ops only): more attack than defence dice: +1 defence die (agility under 3)
- #U297 talent 4: unstressed: all F into H
- #U298 crew 2 (F0 only, unique): R1-2: may turn 1 H into C
- #U304 crew 2 (unique): touching ship: see its dial, owner must turn it one step

Conditions:
- K0: chosen Pilot damage card waits here and is dealt on the next crit
- K1: no focus on defence; in attack the first changed F cannot be cancelled; gone at End
- K2: 1 die fewer against others than the giver; gone when attacking the giver
- K3: attackers of the marker may turn 1 F into C

## x20: Large ship: trader cruiser (2017)
Box set: 1 pack(s), 2 ships, 7 pilot and 33 upgrade cards; new: 1 classes, 5 pilots, 14 upgrades.

Rules:
- adds: "Bombs are the only dropped tokens" -> container and cargo tokens [LIST; token rules not public (web search)]
- exception: "Upgrades fixed after squad building" -> some crew swap an equipped card during play [LIST]
Set-up, turn order, end and scoring: unchanged unless a line above says so. Players: 2 or two teams.

Ships:
- Trader cruiser (F2): -/0/10/4 huge, energy 4; jam, recover, reinforce, lock. Dial 1[W:BL,S,BR] 2[W:BL,S,BR] 3[W:S] 4[W:S]

Pilots (#id class skill/points [slots] *unique: function):
- #P238 Trader cruiser 1/35 [crew,crew,hardpoint,team,cargo,cargo,cargo]
- #P243 Gnat 7/19 [talent] *: after locking takes focus/evade tokens until it matches the target's counts
- #P244 Gnat 3/15 [talent] *: may spend 1 shield to reroll any dice
- #P245 Gnat 6/18 [talent] *: start of Combat may take a weapons-disabled token to restore a spent torpedo/missile
- #P246 Gnat 1/14 [-] *: once a round if all dice show the same result may add 1 more

Upgrades (#id slot points: function):
- #U299 hardpoint 5 (Trader cruiser only): energy 2: turret attack 4 R2-3
- #U300 crew 0 (F2 only, unique): discard to swap an illicit/cargo card for one of equal or lower cost
- #U301 crew 2 (F2 only, Bastion frigate, fore only, huge only, unique): 1 energy to swap a crew/team card likewise
- #U302 title 2 (Trader cruiser only, unique): +1 crew, +1 team slot, -1 cargo slot
- #U303 title -2 (Gnat only): all damage faceup; banks green; no modifications; costs -2
- #U305 title 5 (Trader cruiser only, unique): reinforce may give +1 E, then discard the token
- #U306 title 1 (Trader cruiser only, unique): recover gives 3 energy
- #U307 cargo 3 (limited): discard for +2 attack dice
- #U308 cargo 2 (Trader cruiser/Ox transport only, limited): discard to place a container token at end of Activation
- #U309 modification 2 (F2 only): take 1 ion to recover 1 shield (shield value 1 only)
- #U310 cannon 2 (F2 only): attack 4 R1, then 1 damage to another ship at R1; card flips to recharging
- #U311 cannon 2 (F2 only): recharge side: take weapons disabled to flip back
- #U316 crew 5 (F2 only, unique): extra illicit use tokens for the squad
- #U321 team 1: may turn 1 H into C

## x21: Wave 11 (2017)
Box set: 3 pack(s), 3 ships, 13 pilot and 22 upgrade cards; new: 3 classes, 13 pilots, 13 upgrades.

Rules:
- adds: "Reinforce only on huge ships" -> small ship reinforce: fore or aft, +1 E against attackers on that side until end of round [FORUM]
- adds: "Bomb tokens" -> bomblet: each ship at R1 rolls 2 attack dice [FORUM]
- adds: "Bombs dropped in play" -> one system places bombs during set-up [LIST]
Set-up, turn order, end and scoring: unchanged unless a line above says so. Players: 2 or two teams.

Ships:
- Bulldog gunship (F0): 3/1/6/3 small; focus, reinforce. Dial 1[G:BL,S,BR] 2[W:TL,BL,BR,TR G:S] 3[W:TL,BL,BR,TR G:S] 4[W:S] 5[R:S]
- Talon Brute (F1): 2/2/4/1 small; roll, focus, lock. Dial 1[W:BL,BR G:S] 2[W:TL,TR G:BL,S,BR] 3[W:TL,BL,BR,TR G:S] 4[W:S R:K]
- Raptor bomber (F0+F2): 3/1/5/5 small; roll, focus, lock. Dial 1[W:BL,BR G:S] 2[W:TL,TR G:BL,S,BR] 3[R:TL,TR,RL,RR W:BL,BR G:S] 4[W:S] 5[R:S]

Pilots (#id class skill/points [slots] *unique: function):
- #P247 Raptor bomber 1/24 [bomb,bomb,crew,missile,torpedo,turret]
- #P248 Talon Brute 2/17 [missile,missile,turret]
- #P249 Bulldog gunship 1/24 [crew,crew]
- #P250 Talon Brute 5/19 [missile,missile,turret]
- #P251 Talon Brute 7/22 [talent,missile,missile,turret] *: may spend focus to cancel all the defender's blanks and F
- #P252 Talon Brute 4/19 [talent,missile,missile,turret] *: once a round after a secondary miss may attack with another weapon
- #P254 Bulldog gunship 5/28 [crew,crew,talent] *: when a friend at R1 defends may spend its reinforce token to give it 1 E
- #P255 Bulldog gunship 7/30 [crew,crew,talent] *: +1 attack die with no shields and damaged
- #P256 Raptor bomber 8/30 [bomb,bomb,crew,talent,missile,torpedo,turret] *: may ignore friendly bombs; friends shot through a friendly bomb token may add 1 E
- #P257 Raptor bomber 8/30 [bomb,bomb,crew,talent,missile,torpedo,turret] *: once a round may stop a friendly bomb detonating
- #P258 Raptor bomber 6/28 [bomb,bomb,crew,talent,missile,torpedo,turret] *: may drop bombs with turn-1 templates
- #P259 Bulldog gunship 3/26 [crew,crew,talent]
- #P260 Raptor bomber 3/26 [bomb,bomb,crew,talent,missile,torpedo,turret]

Upgrades (#id slot points: function):
- #U312 missile 2: attack 3 R1-3 (focus): only focus may modify
- #U313 title 0 (Raptor bomber only, unique): adds system and salvaged-mech slots, loses crew
- #U314 turret 4: turret attack 3 R1-2 (lock): in front arc reroll up to primary value
- #U315 crew 1 (F0 only): may reroll F
- #U317 talent 2 (small only): after boost/roll gain focus or evade, flip the card
- #U318 talent 2 (small only): spend focus/evade at end of Combat to flip back
- #U322 talent 1 (F0 only, small only, unique): discard: take all uncancelled H for a friend at R1
- #U323 crew 1: spend reinforce to flip faceup damage down for the round
- #U324 bomb 3 (unique): bomblet: see bomb tokens
- #U325 crew 2 (F2 only, unique): adds bomb slot; once a round enemy rerolls F and blanks against your bomb
- #U326 system 0: set-up: place own bomb tokens beyond R3 of enemies
- #U327 salvaged mech 1: bomb/torpedo card actions while stressed
- #U328 missile 3: attack 1 R2-3 (lock) + speed flown (max 4) dice

## x22: Outlaw aces pack (2017)
Box set: 1 pack(s), 2 ships, 6 pilot and 12 upgrade cards, 4 condition cards; new: 0 classes, 5 pilots, 4 upgrades.

Rules:
- exception: "One title per ship" -> one title allows a second [LIST]
- adds: "Own pilot ability" -> a condition lends ability or skill [LIST]
Set-up, turn order, end and scoring: unchanged unless a line above says so. Players: 2 or two teams.

Pilots (#id class skill/points [slots] *unique: function):
- #P253 Jackal 7/25 [talent,missile,illicit] *: after defending, unless it rolled exactly 2 dice, attacker gets 1 stress
- #P261 Adder 5/28 [talent,torpedo]
- #P262 Adder 6/30 [talent,torpedo] *: unstressed: may fly a turn, bank or loop as a red half roll on the same template
- #P263 Adder 4/28 [torpedo] *: in set-up marks an enemy with condition K4 (copy ability) or K5 (copy skill)
- #P264 Jackal 4/24 [talent,illicit,missile] *: once a round after a non-defending enemy takes damage may attack it

Upgrades (#id slot points: function):
- #U319 title 0 (Jackal only): upgrades cost 1 less; up to 3 modifications
- #U320 title -3 (Adder only): second title allowed; barrel roll uses bank-1; costs -3
- #U329 illicit 2: pass a received ion to an enemy at R1
- #U330 missile 4: attack 4 R2-3 (lock): on hit assign condition K6

Conditions:
- K4: copy of pilot ability
- K5: copy of pilot skill
- K6: on an uncancelled C others at R1 take 1 damage, then 1 facedown card; on death 1 damage at R1; action to remove (die may hurt)

## x23: Wave 12 (2017)
Box set: 3 pack(s), 3 ships, 12 pilot and 23 upgrade cards; new: 3 classes, 12 pilots, 15 upgrades.

Rules:
- adds: "Discarded ordnance stays discarded" -> reload action: flip discarded torpedo/missile cards back, take weapons-disabled [FORUM]
- adds: "No jam on small ships" -> jam token: removed together with a focus, evade or own lock the ship has or gets [FORUM]
- adds: "Arcs: primary, rear, movable" -> bullseye arc for some cards [LIST; its width is not public in the sources reached]
- exception: "Never attack or lock friends" -> one mech allows both [LIST]
Set-up, turn order, end and scoring: unchanged unless a line above says so. Players: 2 or two teams.

Ships:
- Harbinger gunboat (F1): 2/2/4/3 small; focus, reload, slam, lock. Dial 1[W:BL,BR G:S] 2[W:TL,TR G:BL,S,BR] 3[W:TL,BL,S,BR,TR] 4[R:S]
- Stinger heavy (F2): 3/1/6/2 small; roll, focus, reload, lock. Dial 1[R:TL,TR W:BL,BR G:S] 2[R:TL,TR G:BL,S,BR] 3[W:TL,BL,BR,TR G:S] 4[R:K]
- Cradle shuttle (F0): 2/2/4/1 small; coordinate, focus, lock. Dial 1[W:BL,BR G:S] 2[W:TL,TR G:BL,S,BR] 3[R:TL,TR,K W:BL,BR G:S] 4[R:S]

Pilots (#id class skill/points [slots] *unique: function):
- #P265 Harbinger gunboat 7/26 [talent,missile,torpedo] *: +1 defence die while weapons disabled
- #P266 Stinger heavy 8/27 [talent,illicit,missile,salvaged mech,torpedo] *: after attacking each enemy in bullseye at R1-3 takes 1 damage or drops all focus and evade
- #P267 Cradle shuttle 9/20 [mech,crew,talent] *: enemy in arc at R1-3 about to attack: may take 1 stress so it cannot spend tokens on dice
- #P270 Harbinger gunboat 2/18 [missile,torpedo]
- #P271 Harbinger gunboat 4/21 [talent,missile,torpedo]
- #P272 Harbinger gunboat 5/24 [talent,missile,torpedo] *: may take 1 stress to remove a weapons-disabled token when unstressed
- #P273 Stinger heavy 3/22 [illicit,missile,salvaged mech,torpedo]
- #P274 Stinger heavy 7/25 [illicit,talent,missile,salvaged mech,torpedo] *: start of Combat may lock an enemy in bullseye at R1-3
- #P275 Cradle shuttle 5/17 [mech,crew,talent] *: stressed defender may turn up to 2 F into E
- #P276 Cradle shuttle 3/16 [mech,crew] *: defender may cancel C before H
- #P277 Cradle shuttle 1/15 [mech,crew] *: in coordinate may take 2 stress to remove 1 from the chosen ship
- #P282 Stinger heavy 5/24 [talent,missile,torpedo,illicit,salvaged mech]

Upgrades (#id slot points: function):
- #U331 title 1 (Harbinger gunboat only): +2 cannon slots; cheap cannons usable while weapons disabled
- #U332 title 1 (Stinger heavy only, unique): attacker in bullseye gets 1 stress after you defend
- #U333 title 0 (Homestead only, unique): equips and docks the small shuttle
- #U334 title 0 (Cradle shuttle only, unique): docked: mother ship fires rear; free coordinate at end of Activation
- #U338 title 2 (Harbinger gunboat only): adds torpedo and missile slots; usable on locked targets while weapons disabled
- #U339 cannon 1: attack 3 R1-2: 1 jam token, cancel dice
- #U340 cannon 2 (small only, limited): may reroll 1 die on primary or cannon
- #U341 talent 1: torpedo/missile miss: low-agility ships near defender roll 1 die and suffer it
- #U342 illicit 1: discard + stress: act and fly red while stressed this round
- #U343 crew 3 (F2 only, unique): take N stress for N rerolls; a hit removes 1 stress
- #U344 crew 0 (limited): choose skill 0 or 8 for set-up
- #U345 mech 1 (unique): action: discard another upgrade for 1 shield
- #U346 mech 1: no out-of-arc attacks; with no enemy in arc may free boost/roll after moving
- #U352 missile 2: attack 3 R2-3 (lock): jam to all at R1 of target and target, cancel dice
- #U353 salvaged mech 0 (unique): may lock and attack own ships

## x24: Wave 13 (2017)
Box set: 2 pack(s), 2 ships, 8 pilot and 25 upgrade cards, 2 condition cards; new: 2 classes, 8 pilots, 8 upgrades.

Rules:
- exception: "Bombs dropped behind" -> launch forward with straight-5 (non-action bombs) [LIST]
- adds: "At most one of each bomb card effect" -> a rack title gives 3 spare charges [LIST]
- adds: "No damage from upkeep" -> a condition makes bomb hits worse [LIST]
Set-up, turn order, end and scoring: unchanged unless a line above says so. Players: 2 or two teams.

Ships:
- Talon Whisper (F1): 3/3/4/2 small; roll, boost, focus, lock. Dial 1[W:TL,TR] 2[G:TL,BL,S,BR,TR] 3[W:TL,TR G:BL,S,BR R:RL,RR] 4[G:S R:K] 5[G:S]
- Heavy bomber (F0): 2/1/9/3 large; focus, lock. Dial 0[R:S] 1[R:TL,TR G:BL,S,BR] 2[W:TL,BL,BR,TR G:S] 3[W:BL,S,BR]

Pilots (#id class skill/points [slots] *unique: function):
- #P268 Talon Whisper 9/35 [talent,system,tech] *: as P215
- #P269 Heavy bomber 7/29 [bomb,bomb,system,tech] *: may spend 1 H/C to give the defender condition K7 (rattled)
- #P278 Heavy bomber 1/25 [bomb,bomb,system,tech]
- #P279 Heavy bomber 4/27 [bomb,bomb,system,tech] *: bomb dropped after reveal may be placed anywhere touching the ship
- #P280 Heavy bomber 6/28 [bomb,bomb,system,tech] *: defender at R1 of a bomb token rolls 1 fewer die
- #P281 Talon Whisper 7/31 [talent,system,tech] *: obstructed attack: defender rolls 2 fewer dice
- #P283 Talon Whisper 4/26 [system,tech]
- #P284 Talon Whisper 6/29 [talent,system,tech]

Upgrades (#id slot points: function):
- #U335 bomb 2 (Heavy bomber only): 3 spare ammo tokens on other bomb cards
- #U336 system 1: may launch bombs with straight-5
- #U337 title 2 (Talon Whisper only, unique): only target in arc: reroll 1; discard to reroll all defence dice
- #U347 tech 2: at most 1 focus token, kept between rounds
- #U348 title 2 (Heavy bomber only): friend of the sub-faction near attacker: may add 1 F on defence
- #U349 modification 1 (Heavy bomber only): may ignore friendly bombs; H on a die discards it
- #U350 talent 2 (small only): action: 1 evade per obstacle at R1 (max 2)
- #U351 tech 3 (small only): spend lock when enemy in arc R1-2 activates: free boost/roll

Conditions:
- K7: next bomb damage +1 crit; action roll to remove

## x25: Wave 14 (2018)
Box set: 2 pack(s), 3 ships, 14 pilot and 28 upgrade cards, 2 condition cards; new: 1 classes, 12 pilots, 13 upgrades.

Rules:
- adds: "Ship abilities fixed" -> wing configuration upgrades: flip between open and closed at start of Activation [LIST]
- exception: "Coordinate and jam on huge or few ships" -> crew give coordinate; small ships jam [LIST]
- exception: "Lock stays until replaced" -> a modification may shed an enemy lock when placed [LIST]
Set-up, turn order, end and scoring: unchanged unless a line above says so. Players: 2 or two teams.

Ships:
- Talon Ferry (F1): 3/1/6/2 small; evade, focus, jam. Dial 0[R:S] 1[W:TL,BL,BR,TR G:S R:LL,LR] 2[R:TL,TR G:BL,S,BR] 3[R:BL,BR G:S]

Pilots (#id class skill/points [slots] *unique: function):
- #P285 Lancer 7/26 [mech,talent,torpedo] *: after boost or barrel roll may flip its wing-configuration card
- #P286 Talon Ferry 6/26 [crew,crew,talent] *: defender without focus/evade: may turn 1 blank or F into H
- #P287 Dropship 6/26 [crew,crew,talent,system,torpedo] *: a stressed or damaged friend at R1-2 may reroll 1 attack die
- #P288 Dropship 4/24 [crew,crew,system,torpedo] *: after focus action may give 1 focus to a friend at R1-2
- #P289 Lancer 5/25 [mech,talent,torpedo] *: after boost may take 1 stress for 1 evade
- #P290 Talon Ferry 4/24 [crew,crew,talent] *: +1 E when the attacker is jammed
- #P291 Talon Ferry 1/22 [crew,crew]
- #P292 Talon Ferry 3/23 [crew,crew] *: after a friend's speed-1 maneuver at R1 (no bump) may give it own focus or evade
- #P293 Lancer 1/22 [torpedo,mech,talent]
- #P294 Lancer 4/24 [mech,talent,torpedo] *: on activating with focus may do a free action
- #P295 Dropship 1/22 [crew,crew,system,torpedo]
- #P296 Dropship 5/25 [crew,crew,torpedo,system] *: others attacking a ship at R1-2 of it cannot reroll more than 1 die

Upgrades (#id slot points: function):
- #U354 system 0 (unique): weapons disabled to give condition K8 to a ship at R1-3
- #U355 crew 1 (F0 only, unique): take 1 damage: all F into C
- #U356 crew 5 (F1 only, unique): set-up: give condition K9 to a friendly F1 ship (shields 3 or less)
- #U357 crew 2 (F1 only, unique): when a friend at R1 is attacked and you are in the attacker's arc it gets 1 stress
- #U358 crew 2 (F0 only, unique): after defending may lock the attacker
- #U359 torpedo -2 (Dropship/Lancer only): two modifications; talents cost 1 less; card costs -2
- #U360 modification 0 (Lancer only): wing card open: barrel roll; turn-3 may become red half roll
- #U361 modification 0 (Lancer only): wing card closed: primary -1, boost, bank-2 green
- #U362 title 0 (Talon Ferry only): bank-3 white; forced white bank-1/straight-1 before dial when unstressed
- #U363 crew 2 (F1 only): adds coordinate
- #U364 crew 2 (F1 only): after jam spread 1 jam to a ship at R1 of target
- #U365 modification 1 (small only, unique): on the only enemy lock roll 1 die; E removes it
- #U366 system 1: take 1 stress: cancel own defence dice, take 1 E (hull 4 or less)

Conditions:
- K8: no attack dice changes against the scrambler at R1; gone end of Combat
- K9: +1 shield, may trade a die result for a defender shield

## Combinations
- x1+x2: turret primary ship with turret upgrade: both ignore the arc; large ship needs 2 ion [BOOK]
- x2+x7: a large ion-immune-to-one ship and 2-token ion missile: ionised at once [BOOK]
- x7+x14: tractor lowers agility after the +2 of cloak (all modifiers add up, floor 0) [BOOK]
- x10+x23: loop bearings may be turned into half rolls by one pilot only [LIST]
- x13+base: use one damage deck: the newer one replaces the first [BOOK]
- x5/x6/x11/x15/x20: huge ships only in Epic or missions, never in 100-point play [BOOK]
- x5+x12: bombs and huge ships: an effect that hits both sections, the opponent picks one [BOOK]
- any: a squad never mixes factions; unique names once across pilots and upgrades [BOOK]
