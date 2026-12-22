# nebula-aces: what is in, what is missing (made by scripts/coverage.py)

### The base game (2012, always): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Ship models in the box (1 heavy fighter, 2 light fighters) | 3 | 3 | in: logic-test.js R10-R11; core duel in data.js | LIST |
| Ship classes | 2 | 2 | in: stats, actions, dials match the list; logic-test.js R10, R11, R13, R14 | LIST |
| Maneuver dials (physical; 2 kinds) | 3 | 3 | in: digital: one dial per ship; logic-test.js R13, R14 | FORUM |
| Pilot cards (10 different) | 13 | 13 | in: 10 different, copies are unlimited in the game; logic-test.js R12 | LIST |
| Upgrade cards | 5 | 5 | in: logic-test.js R118-R124 | LIST |
| Damage cards (14 kinds) | 33 | 33 | part: count, names by function and Ship/Pilot traits match (logic-test.js R15); the blinding Pilot card differs, see rules | LIST |
| Maneuver templates (straight 1-5, bank 1-3, turn 1-3) | 11 | 11 | in: drawn by the engine; logic-test.js R22-R25 | FORUM |
| Range ruler | 1 | 1 | in: logic-test.js R55-R56 | BOOK |
| Attack dice (3 hit, 1 crit, 2 focus, 2 blank) | 3 | 3 | in: faces logic-test.js R62; digital, no dice shortage | FORUM |
| Defence dice (3 evade, 2 focus, 3 blank) | 3 | 3 | in: logic-test.js R62 | FORUM |
| Asteroid obstacles placed per game | 6 | 6 | in: logic-test.js R5 | BOOK |
| Ship tokens, ID tokens, pegs, bases | not public | 0 | not public: forum lists disagree or omit counts; searched forum archive, fan wiki (blocked), web search | FORUM |
| Focus, evade, stress, lock, shield, critical and mission tokens (counts) | not public | 0 | not public: same search; digital tokens are unlimited here | FORUM |
| Missions of the core booklet | 3 | 3 | in: missions-test.js | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Play area 3 ft square; small base, range bands |  | in | logic-test.js R1 |
| Squad cost is pilots plus upgrades; 100 points standard |  | in | logic-test.js R2 |
| Upgrade slots, unique names once per squad, one faction per squad |  | in | unit.js (unique character pilot+crew) |
| Initiative: lower total has it |  | part: the later reference lets the lower player CHOOSE who has it | logic-test.js R3 |
| Initiative tie: an attack die decides who chooses |  | ours: owner decision W391: second-named side, no die | logic-test.js R4 |
| Six obstacles, players in turn, beyond range 1 of each other and range 1-2 of edges |  | in | logic-test.js R5, R6 |
| After the obstacles the player without initiative chooses the edge |  | part: not seen in our set-up; not checked |  |
| Deploy in ascending pilot skill within range 1 of own edge |  | in | logic-test.js R7, R8 |
| Shields set to shield value, no tokens at start |  | in | logic-test.js R9 |
| Planning: one secret dial per ship |  | in | logic-test.js R16, R17 |
| Activation ascending pilot skill, initiative breaks ties |  | in | logic-test.js R18, R19 |
| Move, then stress check, then one action |  | in | logic-test.js R20, R21, R28-R30 |
| Straight, bank, turn, K-turn movement |  | in | logic-test.js R22-R27 |
| Stressed ship with a red maneuver: opponent picks a non-red one |  | in | logic-test.js R31 |
| Stressed ship: no actions, not even free ones |  | in | logic-test.js R32, R33 |
| Harder difficulty wins when two effects conflict |  | part: Adrenaline overrides after other colour changes; no test |  |
| Overlap: back along the template, touch, skip action, no rotation on K-turn |  | in | logic-test.js R34-R36 |
| Free actions remain possible after an overlap or an asteroid |  | part: not tested |  |
| Touching ships cannot attack each other |  | in | logic-test.js R37 |
| Leaving the play area destroys the ship |  | in | logic-test.js R38, R39 |
| Asteroid: skip action, roll 1 die; no attack while on it |  | in | logic-test.js R41, R43, R44 |
| Several obstacles overlapped: each one has its effect |  | part: ours rolls one die per maneuver; the later reference applies every obstacle in order | logic-test.js R42 |
| Actions: focus, evade, lock at range 1-3, one lock at a time |  | in | logic-test.js R45-R49 |
| Barrel roll with straight-1; not onto ships or off the table |  | in | logic-test.js R50, R51 |
| Barrel roll or boost may not cross an obstacle |  | part: poseFree not asserted against rocks by a test |  |
| Each action once per round, only those on the action bar |  | in | logic-test.js R53, R54 |
| Range measured closest point to closest point, inside arc |  | in | logic-test.js R55-R59 |
| Combat descending pilot skill, one attack each |  | in | logic-test.js R78, R79, R104 |
| Simultaneous attack at equal pilot skill |  | in | logic-test.js R105, R106 |
| Attack dice = weapon value, range 1 +1 attack, range 3 +1 defence, primary only |  | in | logic-test.js R63-R67 |
| Defender modifies attack dice first, attacker modifies defence dice first |  | part: order in code, no test |  |
| Focus, evade, lock spending; a die rerolls once |  | in | logic-test.js R68-R72 |
| Evades cancel hits before crits; hit if anything remains |  | in | logic-test.js R73, R76 |
| Obstructed attack +1 defence die |  | in | logic-test.js R77 |
| Shields first, then facedown / faceup cards; destroyed at hull |  | in | logic-test.js R74, R75, R81-R86 |
| Empty damage deck reshuffles the discard pile |  | in | logic-test.js R87 |
| Damage card effects (13 kinds) |  | part: blinding card: published core card = roll no attack dice on the next attack; ours only forbids modifying | logic-test.js R88-R103 |
| End phase removes focus and evade; stress, locks, damage stay |  | in | logic-test.js R107-R109 |
| Win by destroying every enemy ship |  | in | logic-test.js R110, R112 |
| Both last ships destroyed in one round |  | part: ours gives it to initiative; the later reference says draw | logic-test.js R111 |
| Core pilot abilities (5) |  | part: the protector ability lacks the later once-per-game limit of the current card | logic-test.js R113-R117 |
| Core upgrade functions (5) |  | in | logic-test.js R118-R124 |
| Missions: three scenarios with own objectives |  | in | missions-test.js |
| Optional: teams of players, each plans own ships |  | part: two against two on one screen only; no online teams; no test named |  |
| Optional: round or time limit, score by destroyed points, tie = draw |  | part: timed 20 min option exists; round limit not offered; no test |  |
| Player counts: 2, or two teams |  | part: solo against computer and hot seat; teams as above |  |

### Wave 1 (2012, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| New ship classes (model, stats): Anvil, Talon Prime | 2 | 2 | part: number and values match the list; no test | LIST |
| Ship models in the box set | 4 | 4 | part: digital: classes are built; no test | LIST |
| New maneuver dials (one kind per new class) | 2 | 2 | part: number and values match the list; no test | LIST |
| New pilot cards, Lancer | 2 | 2 | part: number and values match the list; no test | LIST |
| New pilot cards, Anvil | 4 | 4 | part: number and values match the list; no test | LIST |
| New pilot cards, Talon | 3 | 3 | part: number and values match the list; no test | LIST |
| New pilot cards, Talon Prime | 4 | 4 | part: number and values match the list; no test | LIST |
| New turret upgrade cards | 1 | 1 | part: number and values match the list; no test | LIST |
| New mech upgrade cards | 4 | 4 | part: number and values match the list; no test | LIST |
| New talent upgrade cards | 3 | 3 | part: number and values match the list; no test | LIST |
| New missile upgrade cards | 2 | 2 | part: number and values match the list; no test | LIST |
| Pilot and upgrade cards printed in the box set, reprints and copies included | 35 | 23 | part: ours holds each card once; no test | LIST |
| Tokens, templates and mission sheets of the box | not public | 0 | not public: searched web and card list | FORUM |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Secondary weapons fire in the front arc | exception: turret upgrades may fire in any direction | part: built; no test named |  |
| Ionised ship: white straight 1, then may act and attack as normal | adds: ion weapons put this token on ships; large ships need 2 | part: ours takes away the action (logic-test.js R125 asserts that); rules reference keeps actions and attack |  |
| Primary weapons only get range dice | adds: missiles and torpedoes: discard on use, some need a lock or focus | part: built; torpedo only tested (R118, R119) |  |

### Wave 2 (2013, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| New ship classes (model, stats): Needle, Longhaul, Razor, Warden | 4 | 4 | part: number and values match the list; no test | LIST |
| Ship models in the box set | 4 | 4 | part: digital: classes are built; no test | LIST |
| New maneuver dials (one kind per new class) | 4 | 4 | part: number and values match the list; no test | LIST |
| New pilot cards, Razor | 6 | 6 | part: number and values match the list; no test | LIST |
| New pilot cards, Needle | 4 | 4 | part: number and values match the list; no test | LIST |
| New pilot cards, Longhaul | 4 | 4 | part: number and values match the list; no test | LIST |
| New pilot cards, Warden | 4 | 4 | part: number and values match the list; no test | LIST |
| New talent upgrade cards | 7 | 7 | part: number and values match the list; no test | LIST |
| New missile upgrade cards | 2 | 2 | part: number and values match the list; no test | LIST |
| New crew upgrade cards | 6 | 6 | part: number and values match the list; no test | LIST |
| New cannon upgrade cards | 2 | 2 | part: number and values match the list; no test | LIST |
| New bomb upgrade cards | 2 | 2 | part: number and values match the list; no test | LIST |
| New title upgrade cards | 2 | 2 | part: number and values match the list; no test | LIST |
| New modification upgrade cards | 3 | 3 | part: number and values match the list; no test | LIST |
| Pilot and upgrade cards printed in the box set, reprints and copies included | 52 | 42 | part: ours holds each card once; no test | LIST |
| Tokens, templates and mission sheets of the box | not public | 0 | not public: searched web and card list | FORUM |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Small ships only | adds: large ships: 80 mm base, two ion tokens to ionise (R126), barrel roll with the long side, may overhang the set-up band | part: ion and roll built (R126, unit.js); set-up overhang not checked |  |
| Primary weapon needs the front arc | exception: turret primary: any direction; secondary weapons still need the arc | part: built; logic-test.js R60 |  |
| Front arc only | adds: rear auxiliary arc for the primary weapon only | part: built; logic-test.js R61 |  |
| Actions on the bar | adds: boost: straight 1 or bank 1 (logic-test.js R52) | part: built; obstacle/table-edge limits not tested |  |
| No dropped tokens | adds: bombs and mines dropped behind with straight-1; at most one bomb a round; some detonate at end of Activation, mines on overlap | part: built; one-per-round not tested |  |
| Upgrades only in printed slots | adds: 1 modification per ship without a slot; 1 title; size and ship restrictions | part: built (unit.js: title adds slot) |  |
| One-person ships | adds: crew upgrades; some unique crew share a pilot name | part: built (unit.js) |  |

### Wave 3 (2013, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| New ship classes (model, stats): Kestrel, Herald, Keel, Talon Maul | 4 | 4 | part: number and values match the list; no test | LIST |
| Ship models in the box set | 4 | 4 | part: digital: classes are built; no test | LIST |
| New maneuver dials (one kind per new class) | 4 | 4 | part: number and values match the list; no test | LIST |
| New pilot cards, Keel | 4 | 4 | part: number and values match the list; no test | LIST |
| New pilot cards, Kestrel | 4 | 4 | part: number and values match the list; no test | LIST |
| New pilot cards, Talon Maul | 4 | 4 | part: number and values match the list; no test | LIST |
| New pilot cards, Herald | 4 | 4 | part: number and values match the list; no test | LIST |
| New torpedo upgrade cards | 1 | 1 | part: number and values match the list; no test | LIST |
| New cannon upgrade cards | 1 | 1 | part: number and values match the list; no test | LIST |
| New system upgrade cards | 3 | 3 | part: number and values match the list; no test | LIST |
| New turret upgrade cards | 1 | 1 | part: number and values match the list; no test | LIST |
| New crew upgrade cards | 7 | 7 | part: number and values match the list; no test | LIST |
| New bomb upgrade cards | 1 | 1 | part: number and values match the list; no test | LIST |
| New talent upgrade cards | 1 | 1 | part: number and values match the list; no test | LIST |
| New title upgrade cards | 2 | 2 | part: number and values match the list; no test | LIST |
| New modification upgrade cards | 1 | 1 | part: number and values match the list; no test | LIST |
| Pilot and upgrade cards printed in the box set, reprints and copies included | 44 | 34 | part: ours holds each card once; no test | LIST |
| Tokens, templates and mission sheets of the box | not public | 0 | not public: searched web and card list | FORUM |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| No system slot | adds: system and cannon slots appear | part: built; no test per card |  |
| Every ship moves | adds: stationary speed-0 maneuver counts as a maneuver; needs no template | part: in the shuttle dial; no test |  |
| Lock range 1-3 | exception: one title locks any enemy on the table | part: built; no test |  |

### Armada aces pack (2014, off by default): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Ship models in the box set | 2 | 0 | missing | LIST |
| New pilot cards, Razor | 5 | 0 | missing | LIST |
| New talent upgrade cards | 1 | 0 | missing | LIST |
| New title upgrade cards | 1 | 0 | missing | LIST |
| New modification upgrade cards | 2 | 0 | missing | LIST |
| Pilot and upgrade cards printed in the box set, reprints and copies included | 20 | 0 | missing | LIST |
| Tokens, templates and mission sheets of the box | not public | 0 | not public: searched web and card list | FORUM |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| 1 modification per ship | exception: one title allows 2 different modifications on its ship (pilot skill above 4) | missing |  |

### Large ship: transport (2014, off by default): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| New ship classes (model, stats): Ox transport | 1 | 0 | missing | LIST |
| Ship models in the box set | 2 | 0 | missing | LIST |
| New maneuver dials (one kind per new class) | 1 | 0 | missing | LIST |
| New pilot cards, Ox transport | 1 | 0 | missing | LIST |
| New pilot cards, Lancer | 4 | 0 | missing | LIST |
| New cargo upgrade cards | 9 | 0 | missing | LIST |
| New torpedo upgrade cards | 1 | 0 | missing | LIST |
| New mech upgrade cards | 4 | 0 | missing | LIST |
| New crew upgrade cards | 4 | 0 | missing | LIST |
| New title upgrade cards | 3 | 0 | missing | LIST |
| New modification upgrade cards | 1 | 0 | missing | LIST |
| Pilot and upgrade cards printed in the box set, reprints and copies included | 31 | 0 | missing | LIST |
| Transport damage decks fore and aft | 20 | 0 | missing | LIST |
| Tokens, templates and mission sheets of the box | not public | 0 | not public: searched web and card list | FORUM |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Standard play 100 points, small and large ships | adds: Epic play: 300 points, huge ships allowed, 6 x 3 ft table, at most 5 epic points | missing |  |
| Activation: all ships by pilot skill | exception: huge ships activate after all small and large ships | missing |  |
| Normal templates, dial gives bearing and difficulty | adds: huge template for straight and bank; dial also shows energy gained | missing |  |
| No energy | adds: huge ships gain, allocate and use energy each activation; limited per card | missing |  |
| Actions focus, evade, lock and so on | adds: recover (energy into shields), reinforce fore or aft (+1 E, removed in End phase), coordinate (friend at R1-2 does a free action), jam (enemy at R1-2 is filled up to 2 stress) | missing |  |
| Tokens affect every ship | exception: huge ships ignore focus, evade, stress; ion lowers next energy gain by 1 each; no free actions; agility 0 | missing |  |
| A ship is one target | replaces: huge ship: target one section, centre-to-centre line may not cross the middle line; lock names a section | missing |  |
| Range 1-3 | adds: ruler extended to 4 and 5 (defender +2, +3 dice for primary) | missing |  |
| One attack per round | replaces: huge ship: primary once and each secondary weapon once | missing |  |
| Overlapping ships stop | replaces: a huge ship destroys small/large ships it ends on (then 1 die per small, 2 per large against its fore); two huge ships each take a faceup card | missing |  |
| Asteroid: skip action, 1 die | replaces: huge ship takes 1 faceup card and removes the obstacle | missing |  |
| One damage deck | replaces: each huge ship section has its own damage deck (20 cards in this box) | missing |  |
| One copy of a card may be doubled | adds: Limited trait: one per ship | missing |  |
| Obstacles are asteroids | adds: optional: a huge ship token as one big obstacle instead of 3 asteroids | missing |  |

### Large ship: frigate (2014, off by default): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| New ship classes (model, stats): Bastion frigate, fore, Bastion frigate, aft | 2 | 0 | missing | LIST |
| Ship models in the box set | 2 | 0 | missing | LIST |
| New maneuver dials (one kind per new class) | 2 | 0 | missing | LIST |
| New pilot cards, Bastion frigate, fore | 1 | 0 | missing | LIST |
| New pilot cards, Bastion frigate, aft | 1 | 0 | missing | LIST |
| New crew upgrade cards | 6 | 0 | missing | LIST |
| New hardpoint upgrade cards | 2 | 0 | missing | LIST |
| New cargo upgrade cards | 1 | 0 | missing | LIST |
| New team upgrade cards | 3 | 0 | missing | LIST |
| New title upgrade cards | 3 | 0 | missing | LIST |
| Pilot and upgrade cards printed in the box set, reprints and copies included | 26 | 0 | missing | LIST |
| Damage decks of this huge ship | not public | 0 | not public: not in the card list; searched web | LIST |
| Tokens, templates and mission sheets of the box | not public | 0 | not public: searched web and card list | FORUM |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| One ship card | adds: a huge ship may have two cards, fore and aft, each with slots, energy, damage and its own action | missing |  |
| One action per activation | replaces: two-card ship: one action from fore, then one from aft | missing |  |
| Destroyed at hull | replaces: a section at hull is crippled (card flipped, fewer slots, cannot be targeted); ship lost when both are | missing |  |
| Primary range 1-3 | exception: this primary works at R3-5 only, four side arcs | missing |  |

### Wave 4 (2014, off by default): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| New ship classes (model, stats): Midge, Trident, Heron, Shade | 4 | 0 | missing | LIST |
| Ship models in the box set | 4 | 0 | missing | LIST |
| New maneuver dials (one kind per new class) | 4 | 0 | missing | LIST |
| New pilot cards, Midge | 4 | 0 | missing | LIST |
| New pilot cards, Trident | 4 | 0 | missing | LIST |
| New pilot cards, Heron | 4 | 0 | missing | LIST |
| New pilot cards, Shade | 4 | 0 | missing | LIST |
| New missile upgrade cards | 1 | 0 | missing | LIST |
| New talent upgrade cards | 4 | 0 | missing | LIST |
| New mech upgrade cards | 2 | 0 | missing | LIST |
| New crew upgrade cards | 1 | 0 | missing | LIST |
| New modification upgrade cards | 3 | 0 | missing | LIST |
| Pilot and upgrade cards printed in the box set, reprints and copies included | 36 | 0 | missing | LIST |
| Tokens, templates and mission sheets of the box | not public | 0 | not public: searched web and card list | FORUM |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| No cloak | adds: cloak action: 1 token, +2 agility, no attacks; token stays through End phase | missing |  |
| Activation starts with the lowest skill dial | adds: before it, each cloaked ship may decloak: barrel roll or boost with straight-2; not a maneuver; allowed while stressed; not onto ships, obstacles or off table | missing |  |
| Ion weapon gives 1 ion token | exception: ion missile gives 2 | missing |  |

### Compact aces pack (2014, off by default): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Ship models in the box set | 2 | 0 | missing | LIST |
| New pilot cards, Needle | 2 | 0 | missing | LIST |
| New pilot cards, Keel | 2 | 0 | missing | LIST |
| New system upgrade cards | 1 | 0 | missing | LIST |
| New missile upgrade cards | 2 | 0 | missing | LIST |
| New crew upgrade cards | 2 | 0 | missing | LIST |
| New title upgrade cards | 1 | 0 | missing | LIST |
| New modification upgrade cards | 1 | 0 | missing | LIST |
| Pilot and upgrade cards printed in the box set, reprints and copies included | 21 | 0 | missing | LIST |
| Tokens, templates and mission sheets of the box | not public | 0 | not public: searched web and card list | FORUM |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Upgrades cost 0 or more | adds: negative-cost upgrade lowers squad total | missing |  |
| Pilot skill from the card | exception: a system sets skill 0 in Activation; latest effect wins | missing |  |

### Wave 5 (2014, off by default): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| New ship classes (model, stats): Drifter, Anvilhead | 2 | 0 | missing | LIST |
| Ship models in the box set | 2 | 0 | missing | LIST |
| New maneuver dials (one kind per new class) | 2 | 0 | missing | LIST |
| New pilot cards, Drifter | 4 | 0 | missing | LIST |
| New pilot cards, Anvilhead | 4 | 0 | missing | LIST |
| New crew upgrade cards | 7 | 0 | missing | LIST |
| New talent upgrade cards | 4 | 0 | missing | LIST |
| New torpedo upgrade cards | 1 | 0 | missing | LIST |
| New title upgrade cards | 2 | 0 | missing | LIST |
| New modification upgrade cards | 3 | 0 | missing | LIST |
| Pilot and upgrade cards printed in the box set, reprints and copies included | 34 | 0 | missing | LIST |
| Tokens, templates and mission sheets of the box | not public | 0 | not public: searched web and card list | FORUM |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Obstacles affect every ship | exception: some cards ignore obstacles or shoot from on them | missing |  |
| Large ships block nothing | exception: a modification lets a large ship obstruct | missing |  |

### Wave 6 (2015, off by default): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| New ship classes (model, stats): Adder, Gnat, Reaver drone | 3 | 0 | missing | LIST |
| Ship models in the box set | 6 | 0 | missing | LIST |
| New maneuver dials (one kind per new class) | 3 | 0 | missing | LIST |
| New pilot cards, Warden | 4 | 0 | missing | LIST |
| New pilot cards, Adder | 4 | 0 | missing | LIST |
| New pilot cards, Midge | 4 | 0 | missing | LIST |
| New pilot cards, Gnat | 4 | 0 | missing | LIST |
| New pilot cards, Reaver drone | 4 | 0 | missing | LIST |
| New pilot cards, Anvil | 4 | 0 | missing | LIST |
| New pilot cards, Kestrel | 4 | 0 | missing | LIST |
| New crew upgrade cards | 3 | 0 | missing | LIST |
| New system upgrade cards | 1 | 0 | missing | LIST |
| New illicit upgrade cards | 4 | 0 | missing | LIST |
| New talent upgrade cards | 2 | 0 | missing | LIST |
| New salvaged mech upgrade cards | 5 | 0 | missing | LIST |
| New torpedo upgrade cards | 1 | 0 | missing | LIST |
| New turret upgrade cards | 1 | 0 | missing | LIST |
| New cannon upgrade cards | 2 | 0 | missing | LIST |
| New title upgrade cards | 5 | 0 | missing | LIST |
| New modification upgrade cards | 1 | 0 | missing | LIST |
| Pilot and upgrade cards printed in the box set, reprints and copies included | 77 | 0 | missing | LIST |
| Tokens, templates and mission sheets of the box | not public | 0 | not public: searched web and card list | FORUM |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Two factions | adds: third faction; a squad still takes one faction; mirror matches allowed | missing |  |
| Mech slot | adds: salvaged mech and illicit slots | missing |  |
| Bearings: straight, bank, turn, K-turn | adds: loop: bank path then end facing back (225 degrees); no flip if it overlaps a ship | missing |  |

### Large ship: raider frigate (2015, off by default): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| New ship classes (model, stats): Marauder frigate, fore, Marauder frigate, aft | 2 | 0 | missing | LIST |
| Ship models in the box set | 3 | 0 | missing | LIST |
| New maneuver dials (one kind per new class) | 2 | 0 | missing | LIST |
| New pilot cards, Talon Prime | 4 | 0 | missing | LIST |
| New pilot cards, Marauder frigate, fore | 1 | 0 | missing | LIST |
| New pilot cards, Marauder frigate, aft | 1 | 0 | missing | LIST |
| New system upgrade cards | 1 | 0 | missing | LIST |
| New hardpoint upgrade cards | 1 | 0 | missing | LIST |
| New crew upgrade cards | 5 | 0 | missing | LIST |
| New title upgrade cards | 4 | 0 | missing | LIST |
| Pilot and upgrade cards printed in the box set, reprints and copies included | 40 | 0 | missing | LIST |
| Damage decks of this huge ship | not public | 0 | not public: not in the card list; searched web | LIST |
| Tokens, templates and mission sheets of the box | not public | 0 | not public: searched web and card list | FORUM |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Epic ships of one faction | adds: the second faction gets a huge ship; its deck is in the box | missing |  |

### Wave 7 (2015, off by default): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| New ship classes (model, stats): Barge, Jackal, Mule, Bulwark | 4 | 0 | missing | LIST |
| Ship models in the box set | 4 | 0 | missing | LIST |
| New maneuver dials (one kind per new class) | 4 | 0 | missing | LIST |
| New pilot cards, Barge | 4 | 0 | missing | LIST |
| New pilot cards, Midge | 1 | 0 | missing | LIST |
| New pilot cards, Jackal | 4 | 0 | missing | LIST |
| New pilot cards, Mule | 4 | 0 | missing | LIST |
| New pilot cards, Bulwark | 4 | 0 | missing | LIST |
| New illicit upgrade cards | 1 | 0 | missing | LIST |
| New crew upgrade cards | 2 | 0 | missing | LIST |
| New title upgrade cards | 1 | 0 | missing | LIST |
| New talent upgrade cards | 2 | 0 | missing | LIST |
| New bomb upgrade cards | 3 | 0 | missing | LIST |
| New torpedo upgrade cards | 2 | 0 | missing | LIST |
| New turret upgrade cards | 1 | 0 | missing | LIST |
| New missile upgrade cards | 1 | 0 | missing | LIST |
| New modification upgrade cards | 4 | 0 | missing | LIST |
| Pilot and upgrade cards printed in the box set, reprints and copies included | 53 | 0 | missing | LIST |
| Tokens, templates and mission sheets of the box | not public | 0 | not public: searched web and card list | FORUM |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Attack every round | adds: weapons-disabled token: no attacks; removed at End phase | missing |  |
| Actions never move twice | adds: slam: fly another dial maneuver of the same speed as an action, then take weapons-disabled; never as a free action | missing: same-speed limit not confirmed here: check the card |  |
| A discarded weapon is gone | adds: ordnance token: spare use on torpedo, missile, bomb | missing |  |
| Bomb tokens: proton, seismic, mine | adds: new tokens: ion (2 ion at R1), net (1 damage, 2 ion, skip action), scatter mines (3 tokens, 2 attack dice each after erratum) | missing |  |
| Destroyed ship leaves | exception: one title launches a new small ship from the wreck | missing |  |

### Second core set (2015, off by default): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| New ship classes (model, stats): Lancer II, Talon II | 2 | 0 | missing | LIST |
| Ship models in the box set | 3 | 0 | missing | LIST |
| New maneuver dials (one kind per new class) | 2 | 0 | missing | LIST |
| New pilot cards, Talon II | 6 | 0 | missing | LIST |
| New pilot cards, Lancer II | 4 | 0 | missing | LIST |
| New mech upgrade cards | 2 | 0 | missing | LIST |
| New talent upgrade cards | 1 | 0 | missing | LIST |
| New tech upgrade cards | 1 | 0 | missing | LIST |
| Pilot and upgrade cards printed in the box set, reprints and copies included | 18 | 0 | missing | LIST |
| Replacement damage deck (14 kinds) | 33 | 0 | missing | LIST |
| Tokens, templates and mission sheets of the box | not public | 0 | not public: searched web and card list | FORUM |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Damage deck of the first core set | replaces: new 33-card deck replaces it; each player uses own deck if two are on the table | missing |  |
| Two factions of the first core | adds: new sub-factions share their side's squad | missing |  |
| Bearings as before | adds: half roll: turn template, then turned 90 degrees at the end (180 total); skipped if it cannot avoid a ship | missing |  |
| No tech slot | adds: tech upgrades | missing |  |
| Obstacles: asteroids | adds: debris cloud: take 1 stress after stress check; after action roll 1 die, C = 1 crit; may still attack | missing: which box first brought the debris tokens is not confirmed |  |

### Wave 8 (2015, off by default): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| New ship classes (model, stats): Homestead, Skiff, Scow, Lurker, Talon Seed | 5 | 0 | missing | LIST |
| Ship models in the box set | 7 | 0 | missing | LIST |
| New maneuver dials (one kind per new class) | 5 | 0 | missing | LIST |
| New pilot cards, Talon II | 3 | 0 | missing | LIST |
| New pilot cards, Lancer II | 2 | 0 | missing | LIST |
| New pilot cards, Homestead | 4 | 0 | missing | LIST |
| New pilot cards, Scow | 4 | 0 | missing | LIST |
| New pilot cards, Lurker | 4 | 0 | missing | LIST |
| New pilot cards, Talon Seed | 4 | 0 | missing | LIST |
| New pilot cards, Skiff | 4 | 0 | missing | LIST |
| New talent upgrade cards | 6 | 0 | missing | LIST |
| New tech upgrade cards | 1 | 0 | missing | LIST |
| New modification upgrade cards | 2 | 0 | missing | LIST |
| New title upgrade cards | 5 | 0 | missing | LIST |
| New cannon upgrade cards | 1 | 0 | missing | LIST |
| New illicit upgrade cards | 1 | 0 | missing | LIST |
| New missile upgrade cards | 1 | 0 | missing | LIST |
| New crew upgrade cards | 11 | 0 | missing | LIST |
| New turret upgrade cards | 1 | 0 | missing | LIST |
| New system upgrade cards | 2 | 0 | missing | LIST |
| New mech upgrade cards | 1 | 0 | missing | LIST |
| New salvaged mech upgrade cards | 2 | 0 | missing | LIST |
| New bomb upgrade cards | 1 | 0 | missing | LIST |
| Pilot and upgrade cards printed in the box set, reprints and copies included | 83 | 0 | missing | LIST |
| Tokens, templates and mission sheets of the box | not public | 0 | not public: searched web and card list | FORUM |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| No tractor | adds: tractor token: -1 agility each, removed at End phase; on a small ship the opponent may also move it | missing: the move effect (roll or boost by the opponent) not confirmed in a source |  |
| Every ship deploys separately | adds: docking: a small ship rides a mother ship and is deployed after its maneuver | missing |  |
| Cloak only on ships with the icon | exception: an illicit upgrade gives cloak, can break at end of round | missing |  |
| Bomb tokens | adds: thermal token: 1 damage and 1 stress at R1 | missing |  |

### Large ship: brood carrier (2015, off by default): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| New ship classes (model, stats): Brood carrier | 1 | 0 | missing | LIST |
| Ship models in the box set | 3 | 0 | missing | LIST |
| New maneuver dials (one kind per new class) | 1 | 0 | missing | LIST |
| New pilot cards, Brood carrier | 1 | 0 | missing | LIST |
| New pilot cards, Talon | 4 | 0 | missing | LIST |
| New crew upgrade cards | 3 | 0 | missing | LIST |
| New team upgrade cards | 1 | 0 | missing | LIST |
| New modification upgrade cards | 3 | 0 | missing | LIST |
| New cargo upgrade cards | 3 | 0 | missing | LIST |
| New hardpoint upgrade cards | 1 | 0 | missing | LIST |
| New title upgrade cards | 3 | 0 | missing | LIST |
| Pilot and upgrade cards printed in the box set, reprints and copies included | 39 | 0 | missing | LIST |
| Damage decks of this huge ship | not public | 0 | not public: not in the card list; searched web | LIST |
| Tokens, templates and mission sheets of the box | not public | 0 | not public: searched web and card list | FORUM |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Docking for one small ship | adds: carrier holds up to 4 small ships of one type and deploys 2 a round | missing |  |

### Armada veterans pack (2016, off by default): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Ship models in the box set | 2 | 0 | missing | LIST |
| New pilot cards, Talon Maul | 3 | 0 | missing | LIST |
| New pilot cards, Trident | 3 | 0 | missing | LIST |
| New title upgrade cards | 3 | 0 | missing | LIST |
| New modification upgrade cards | 1 | 0 | missing | LIST |
| New crew upgrade cards | 1 | 0 | missing | LIST |
| Pilot and upgrade cards printed in the box set, reprints and copies included | 21 | 0 | missing | LIST |
| Tokens, templates and mission sheets of the box | not public | 0 | not public: searched web and card list | FORUM |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Costs positive or small refit | adds: titles with cost -2 that remove slots | missing |  |
| Lock at R1-3 | replaces: a modification locks only at R3 and beyond | missing |  |

### Wave 9 (2016, off by default): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| New ship classes (model, stats): Steadfast, Talon Ops, Duelist, Prowler | 4 | 0 | missing | LIST |
| Ship models in the box set | 4 | 0 | missing | LIST |
| New maneuver dials (one kind per new class) | 4 | 0 | missing | LIST |
| New pilot cards, Steadfast | 4 | 0 | missing | LIST |
| New pilot cards, Duelist | 6 | 0 | missing | LIST |
| New pilot cards, Prowler | 4 | 0 | missing | LIST |
| New pilot cards, Talon Ops | 4 | 0 | missing | LIST |
| New title upgrade cards | 4 | 0 | missing | LIST |
| New mech upgrade cards | 1 | 0 | missing | LIST |
| New modification upgrade cards | 2 | 0 | missing | LIST |
| New crew upgrade cards | 4 | 0 | missing | LIST |
| New system upgrade cards | 1 | 0 | missing | LIST |
| New tech upgrade cards | 1 | 0 | missing | LIST |
| New talent upgrade cards | 1 | 0 | missing | LIST |
| New torpedo upgrade cards | 1 | 0 | missing | LIST |
| New illicit upgrade cards | 2 | 0 | missing | LIST |
| Pilot and upgrade cards printed in the box set, reprints and copies included | 46 | 0 | missing | LIST |
| Tokens, templates and mission sheets of the box | not public | 0 | not public: searched web and card list | FORUM |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Turret or fixed rear arc | adds: movable arc in one of four quarters, turned by the rotate-arc action | missing |  |
| Rear arc on one large ship | adds: rear arcs on small ships | missing |  |

### Compact heroes pack (2016, off by default): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Ship models in the box set | 2 | 0 | missing | LIST |
| New pilot cards, Lancer II | 4 | 0 | missing | LIST |
| New pilot cards, Longhaul | 4 | 0 | missing | LIST |
| New title upgrade cards | 2 | 0 | missing | LIST |
| New modification upgrade cards | 1 | 0 | missing | LIST |
| New illicit upgrade cards | 1 | 0 | missing | LIST |
| New crew upgrade cards | 3 | 0 | missing | LIST |
| New tech upgrade cards | 2 | 0 | missing | LIST |
| New talent upgrade cards | 2 | 0 | missing | LIST |
| New mech upgrade cards | 1 | 0 | missing | LIST |
| Pilot and upgrade cards printed in the box set, reprints and copies included | 28 | 0 | missing | LIST |
| Tokens, templates and mission sheets of the box | not public | 0 | not public: searched web and card list | FORUM |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Deploy within range 1 of own edge | exception: one pilot deploys anywhere beyond range 3 of enemies | missing |  |
| Stressed: no actions | exception: a tech allows boost/roll with up to 2 stress | missing |  |
| Stress check right after the move | replaces: a tech moves it after the action | missing |  |

### Wave 10 (2016, off by default): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| New ship classes (model, stats): Tall shuttle, Grappler, Hatchet, Dropship | 4 | 0 | missing | LIST |
| Ship models in the box set | 5 | 0 | missing | LIST |
| New maneuver dials (one kind per new class) | 4 | 0 | missing | LIST |
| New pilot cards, Talon | 4 | 0 | missing | LIST |
| New pilot cards, Tall shuttle | 4 | 0 | missing | LIST |
| New pilot cards, Grappler | 4 | 0 | missing | LIST |
| New pilot cards, Dropship | 4 | 0 | missing | LIST |
| New pilot cards, Hatchet | 6 | 0 | missing | LIST |
| New title upgrade cards | 5 | 0 | missing | LIST |
| New crew upgrade cards | 12 | 0 | missing | LIST |
| New talent upgrade cards | 3 | 0 | missing | LIST |
| New illicit upgrade cards | 2 | 0 | missing | LIST |
| New modification upgrade cards | 3 | 0 | missing | LIST |
| New tech upgrade cards | 2 | 0 | missing | LIST |
| New condition cards | 4 | 0 | missing | LIST |
| Pilot and upgrade cards printed in the box set, reprints and copies included | 65 | 0 | missing | LIST |
| Tokens, templates and mission sheets of the box | not public | 0 | not public: searched web and card list | FORUM |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| No condition cards | adds: condition cards assigned by a card to any ship, removed as they say | missing |  |
| Ships move forward | adds: reverse maneuvers (straight and banks) on one dial | missing: how the template is laid: not public (web search) |  |
| One face per upgrade | adds: two-faced upgrades flipped during play | missing |  |
| Set-up in own band | exception: some cards place friends anywhere near one ship or change placing order | missing |  |
| Attack on your turn only | exception: one talent lets an ally spend the lock, one card guesses enemy dials | missing |  |

### Large ship: trader cruiser (2017, off by default): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| New ship classes (model, stats): Trader cruiser | 1 | 0 | missing | LIST |
| Ship models in the box set | 2 | 0 | missing | LIST |
| New maneuver dials (one kind per new class) | 1 | 0 | missing | LIST |
| New pilot cards, Trader cruiser | 1 | 0 | missing | LIST |
| New pilot cards, Gnat | 4 | 0 | missing | LIST |
| New hardpoint upgrade cards | 1 | 0 | missing | LIST |
| New crew upgrade cards | 3 | 0 | missing | LIST |
| New title upgrade cards | 4 | 0 | missing | LIST |
| New cargo upgrade cards | 2 | 0 | missing | LIST |
| New modification upgrade cards | 1 | 0 | missing | LIST |
| New cannon upgrade cards | 2 | 0 | missing | LIST |
| New team upgrade cards | 1 | 0 | missing | LIST |
| Pilot and upgrade cards printed in the box set, reprints and copies included | 40 | 0 | missing | LIST |
| Damage decks of this huge ship | not public | 0 | not public: not in the card list; searched web | LIST |
| Tokens, templates and mission sheets of the box | not public | 0 | not public: searched web and card list | FORUM |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Bombs are the only dropped tokens | adds: container and cargo tokens | missing: token rules not public (web search) |  |
| Upgrades fixed after squad building | exception: some crew swap an equipped card during play | missing |  |

### Wave 11 (2017, off by default): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| New ship classes (model, stats): Bulldog gunship, Talon Brute, Raptor bomber | 3 | 0 | missing | LIST |
| Ship models in the box set | 3 | 0 | missing | LIST |
| New maneuver dials (one kind per new class) | 3 | 0 | missing | LIST |
| New pilot cards, Raptor bomber | 5 | 0 | missing | LIST |
| New pilot cards, Talon Brute | 4 | 0 | missing | LIST |
| New pilot cards, Bulldog gunship | 4 | 0 | missing | LIST |
| New missile upgrade cards | 2 | 0 | missing | LIST |
| New title upgrade cards | 1 | 0 | missing | LIST |
| New turret upgrade cards | 1 | 0 | missing | LIST |
| New crew upgrade cards | 3 | 0 | missing | LIST |
| New talent upgrade cards | 3 | 0 | missing | LIST |
| New bomb upgrade cards | 1 | 0 | missing | LIST |
| New system upgrade cards | 1 | 0 | missing | LIST |
| New salvaged mech upgrade cards | 1 | 0 | missing | LIST |
| Pilot and upgrade cards printed in the box set, reprints and copies included | 35 | 0 | missing | LIST |
| Tokens, templates and mission sheets of the box | not public | 0 | not public: searched web and card list | FORUM |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Reinforce only on huge ships | adds: small ship reinforce: fore or aft, +1 E against attackers on that side until end of round | missing |  |
| Bomb tokens | adds: bomblet: each ship at R1 rolls 2 attack dice | missing |  |
| Bombs dropped in play | adds: one system places bombs during set-up | missing |  |

### Outlaw aces pack (2017, off by default): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Ship models in the box set | 2 | 0 | missing | LIST |
| New pilot cards, Jackal | 2 | 0 | missing | LIST |
| New pilot cards, Adder | 3 | 0 | missing | LIST |
| New title upgrade cards | 2 | 0 | missing | LIST |
| New illicit upgrade cards | 1 | 0 | missing | LIST |
| New missile upgrade cards | 1 | 0 | missing | LIST |
| New condition cards | 3 | 0 | missing | LIST |
| Pilot and upgrade cards printed in the box set, reprints and copies included | 18 | 0 | missing | LIST |
| Tokens, templates and mission sheets of the box | not public | 0 | not public: searched web and card list | FORUM |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| One title per ship | exception: one title allows a second | missing |  |
| Own pilot ability | adds: a condition lends ability or skill | missing |  |

### Wave 12 (2017, off by default): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| New ship classes (model, stats): Harbinger gunboat, Stinger heavy, Cradle shuttle | 3 | 0 | missing | LIST |
| Ship models in the box set | 3 | 0 | missing | LIST |
| New maneuver dials (one kind per new class) | 3 | 0 | missing | LIST |
| New pilot cards, Harbinger gunboat | 4 | 0 | missing | LIST |
| New pilot cards, Stinger heavy | 4 | 0 | missing | LIST |
| New pilot cards, Cradle shuttle | 4 | 0 | missing | LIST |
| New title upgrade cards | 5 | 0 | missing | LIST |
| New cannon upgrade cards | 2 | 0 | missing | LIST |
| New talent upgrade cards | 1 | 0 | missing | LIST |
| New illicit upgrade cards | 1 | 0 | missing | LIST |
| New crew upgrade cards | 2 | 0 | missing | LIST |
| New mech upgrade cards | 2 | 0 | missing | LIST |
| New missile upgrade cards | 1 | 0 | missing | LIST |
| New salvaged mech upgrade cards | 1 | 0 | missing | LIST |
| Pilot and upgrade cards printed in the box set, reprints and copies included | 35 | 0 | missing | LIST |
| Tokens, templates and mission sheets of the box | not public | 0 | not public: searched web and card list | FORUM |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Discarded ordnance stays discarded | adds: reload action: flip discarded torpedo/missile cards back, take weapons-disabled | missing |  |
| No jam on small ships | adds: jam token: removed together with a focus, evade or own lock the ship has or gets | missing |  |
| Arcs: primary, rear, movable | adds: bullseye arc for some cards | missing: its width is not public in the sources reached |  |
| Never attack or lock friends | exception: one mech allows both | missing |  |

### Wave 13 (2017, off by default): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| New ship classes (model, stats): Talon Whisper, Heavy bomber | 2 | 0 | missing | LIST |
| Ship models in the box set | 2 | 0 | missing | LIST |
| New maneuver dials (one kind per new class) | 2 | 0 | missing | LIST |
| New pilot cards, Talon Whisper | 4 | 0 | missing | LIST |
| New pilot cards, Heavy bomber | 4 | 0 | missing | LIST |
| New bomb upgrade cards | 1 | 0 | missing | LIST |
| New system upgrade cards | 1 | 0 | missing | LIST |
| New title upgrade cards | 2 | 0 | missing | LIST |
| New tech upgrade cards | 2 | 0 | missing | LIST |
| New modification upgrade cards | 1 | 0 | missing | LIST |
| New talent upgrade cards | 1 | 0 | missing | LIST |
| New condition cards | 1 | 0 | missing | LIST |
| Pilot and upgrade cards printed in the box set, reprints and copies included | 33 | 0 | missing | LIST |
| Tokens, templates and mission sheets of the box | not public | 0 | not public: searched web and card list | FORUM |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Bombs dropped behind | exception: launch forward with straight-5 (non-action bombs) | missing |  |
| At most one of each bomb card effect | adds: a rack title gives 3 spare charges | missing |  |
| No damage from upkeep | adds: a condition makes bomb hits worse | missing |  |

### Wave 14 (2018, off by default): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| New ship classes (model, stats): Talon Ferry | 1 | 0 | missing | LIST |
| Ship models in the box set | 3 | 0 | missing | LIST |
| New maneuver dials (one kind per new class) | 1 | 0 | missing | LIST |
| New pilot cards, Lancer | 4 | 0 | missing | LIST |
| New pilot cards, Talon Ferry | 4 | 0 | missing | LIST |
| New pilot cards, Dropship | 4 | 0 | missing | LIST |
| New system upgrade cards | 2 | 0 | missing | LIST |
| New crew upgrade cards | 6 | 0 | missing | LIST |
| New torpedo upgrade cards | 1 | 0 | missing | LIST |
| New modification upgrade cards | 3 | 0 | missing | LIST |
| New title upgrade cards | 1 | 0 | missing | LIST |
| New condition cards | 2 | 0 | missing | LIST |
| Pilot and upgrade cards printed in the box set, reprints and copies included | 42 | 0 | missing | LIST |
| Tokens, templates and mission sheets of the box | not public | 0 | not public: searched web and card list | FORUM |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Ship abilities fixed | adds: wing configuration upgrades: flip between open and closed at start of Activation | missing |  |
| Coordinate and jam on huge or few ships | exception: crew give coordinate; small ships jam | missing |  |
| Lock stays until replaced | exception: a modification may shed an enemy lock when placed | missing |  |

### Combinations of expansions (2018, off by default): incomplete

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Combination x1+x2 | combination: turret primary ship with turret upgrade: both ignore the arc; large ship needs 2 ion | part: built; R126 |  |
| Combination x2+x7 | combination: a large ion-immune-to-one ship and 2-token ion missile: ionised at once | missing |  |
| Combination x7+x14 | combination: tractor lowers agility after the +2 of cloak (all modifiers add up, floor 0) | missing |  |
| Combination x10+x23 | combination: loop bearings may be turned into half rolls by one pilot only | missing |  |
| Combination x13+base | combination: use one damage deck: the newer one replaces the first | missing |  |
| Combination x5/x6/x11/x15/x20 | combination: huge ships only in Epic or missions, never in 100-point play | missing |  |
| Combination x5+x12 | combination: bombs and huge ships: an effect that hits both sections, the opponent picks one | missing |  |
| Combination any | combination: a squad never mixes factions; unique names once across pilots and upgrades | part: built for two factions (unit.js) |  |
