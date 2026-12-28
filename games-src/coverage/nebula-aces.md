# nebula-aces: what is in, what is missing (made by scripts/coverage.py)

### The base game (2012, always): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Ship models in the box (1 heavy fighter, 2 light fighters) | 3 | 3 | in: logic-test.js R10-R11; core duel in data.js | LIST |
| Ship classes | 2 | 2 | in: stats, actions, dials match the list; logic-test.js R10, R11, R13, R14 | LIST |
| Maneuver dials (physical; 2 kinds) | 3 | 3 | in: digital: one dial per ship; logic-test.js R13, R14 | FORUM |
| Pilot cards (10 different) | 13 | 13 | in: 10 different, copies are unlimited in the game; logic-test.js R12 | LIST |
| Upgrade cards | 5 | 5 | in: logic-test.js R118-R124 | LIST |
| Damage cards (14 kinds) | 33 | 33 | in | LIST |
| Maneuver templates (straight 1-5, bank 1-3, turn 1-3) | 11 | 11 | in: drawn by the engine; logic-test.js R22-R25 | FORUM |
| Range ruler | 1 | 1 | in: logic-test.js R55-R56 | BOOK |
| Attack dice (3 hit, 1 crit, 2 focus, 2 blank) | 3 | 3 | in: faces logic-test.js R62; digital, no dice shortage | FORUM |
| Defence dice (3 evade, 2 focus, 3 blank) | 3 | 3 | in: logic-test.js R62 | FORUM |
| Asteroid obstacles placed per game | 6 | 6 | in: logic-test.js R5 | BOOK |
| Ship tokens, ID tokens, pegs, bases | not public | 0 | not public: forum lists disagree or omit counts; searched forum archive, fan wiki (blocked), web search | FORUM |
| Focus, evade, stress, lock, shield, critical and mission tokens (counts) | not public | 0 | not public: same search; digital tokens are unlimited here | FORUM |
| Missions of the core booklet | 3 | 3 | in: missions-test.js | BOOK |
| Three missions of the core rulebook | 3 | 3 | in: set-up, special rules, reinforcements and win conditions compared with the 28-page rulebook (27 Dec): same | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Play area 3 ft square; small base, range bands |  | in | logic-test.js R1 |
| Squad cost is pilots plus upgrades; 100 points standard |  | in | logic-test.js R2 |
| Upgrade slots, unique names once per squad, one faction per squad |  | in | unit.js (unique character pilot+crew) |
| Initiative: lower total has it |  | in: asked in every game set up from Play or online; lessons, the first game and the story skip the question | place-test.js fewer points chooses |
| Initiative tie: an attack die decides who chooses |  | ours: owner decision W391: second-named side, no die | logic-test.js R4 |
| Six obstacles, players in turn, beyond range 1 of each other and range 1-2 of edges |  | in | logic-test.js R5, R6 |
| After the obstacles the player without initiative chooses the edge |  | in: the far edge turns the asteroid field half round, the same thing on the table | place-test.js picks its edge |
| Deploy in ascending pilot skill within range 1 of own edge |  | in | logic-test.js R7, R8 |
| Shields set to shield value, no tokens at start |  | in | logic-test.js R9 |
| Planning: one secret dial per ship |  | in | logic-test.js R16, R17 |
| Activation ascending pilot skill, initiative breaks ties |  | in | logic-test.js R18, R19 |
| Move, then stress check, then one action |  | in | logic-test.js R20, R21, R28-R30 |
| Straight, bank, turn, K-turn movement |  | in | logic-test.js R22-R27 |
| Stressed ship with a red maneuver: opponent picks a non-red one |  | in | logic-test.js R31 |
| Stressed ship: no actions, not even free ones |  | in | logic-test.js R32, R33 |
| Harder difficulty wins when two effects conflict |  | in | cards-test.js the harder colour wins |
| Overlap: back along the template, touch, skip action, no rotation on K-turn |  | in | logic-test.js R34-R36 |
| Free actions remain possible after an overlap or an asteroid |  | in | cards-test.js a ship that bumped |
| Touching ships cannot attack each other |  | in | logic-test.js R37 |
| Leaving the play area destroys the ship |  | in | logic-test.js R38, R39 |
| Asteroid: skip action, roll 1 die; no attack while on it |  | in | logic-test.js R41, R43, R44 |
| Several obstacles overlapped: each one has its effect |  | in | logic-test.js R42; rules-test.js |
| Actions: focus, evade, lock at range 1-3, one lock at a time |  | in | logic-test.js R45-R49 |
| Barrel roll with straight-1; not onto ships or off the table |  | in | logic-test.js R50, R51 |
| Barrel roll or boost may not cross an obstacle |  | in | cards-test.js no boost or roll |
| Each action once per round, only those on the action bar |  | in | logic-test.js R53, R54 |
| Range measured closest point to closest point, inside arc |  | in | logic-test.js R55-R59 |
| Combat descending pilot skill, one attack each |  | in | logic-test.js R78, R79, R104 |
| Simultaneous attack at equal pilot skill |  | in | logic-test.js R105, R106 |
| Attack dice = weapon value, range 1 +1 attack, range 3 +1 defence, primary only |  | in | logic-test.js R63-R67 |
| Defender modifies attack dice first, attacker modifies defence dice first |  | in | cards-test.js the defender changes; boxes-test.js u_echo |
| Focus, evade, lock spending; a die rerolls once |  | in | logic-test.js R68-R72 |
| Evades cancel hits before crits; hit if anything remains |  | in | logic-test.js R73, R76 |
| Obstructed attack +1 defence die |  | in | logic-test.js R77 |
| Shields first, then facedown / faceup cards; destroyed at hull |  | in | logic-test.js R74, R75, R81-R86 |
| Empty damage deck reshuffles the discard pile |  | in | logic-test.js R87 |
| Damage card effects (13 kinds) |  | in | logic-test.js R88-R103 |
| End phase removes focus and evade; stress, locks, damage stay |  | in | logic-test.js R107-R109 |
| Win by destroying every enemy ship |  | in | logic-test.js R110, R112 |
| Both last ships destroyed in one round |  | in | logic-test.js R111; unit.js |
| Core pilot abilities (5) |  | in | logic-test.js R113-R117 |
| Core upgrade functions (5) |  | in | logic-test.js R118-R124 |
| Missions: three scenarios with own objectives |  | in | missions-test.js |
| Optional: teams of players, each plans own ships |  | in: on one screen and online; a partner's dial stays secret; a partner covers for a pilot who leaves | net-test.js three, teams; place-test.js partners |
| Optional: round or time limit, score by destroyed points, tie = draw |  | in | cards-test.js timed game |
| Player counts: 2, or two teams |  | in: 2, 3 or 4 people, online or on one screen, or against the computer | net-test.js duel, three, teams |

### Wave 1 (2012, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| New ship classes (model, stats): Anvil, Talon Prime | 2 | 2 | in | LIST |
| Ship models in the box set | 4 | 4 | in | LIST |
| New maneuver dials (one kind per new class) | 2 | 2 | in | LIST |
| New pilot cards, Lancer | 2 | 2 | in | LIST |
| New pilot cards, Anvil | 4 | 4 | in | LIST |
| New pilot cards, Talon | 3 | 3 | in | LIST |
| New pilot cards, Talon Prime | 4 | 4 | in | LIST |
| New turret upgrade cards | 1 | 1 | in | LIST |
| New mech upgrade cards | 4 | 4 | in | LIST |
| New talent upgrade cards | 3 | 3 | in | LIST |
| New missile upgrade cards | 2 | 2 | in | LIST |
| Pilot and upgrade cards printed in the box set, reprints and copies included | 35 | 23 | ours: every different card is in once and may be fielded as often as the rules allow; paper copies are not needed; every card compared with the card list and, where one exists, its picture (content/cards.json, card-list-test.js, 27 Dec) | LIST |
| Tokens, templates and mission sheets of the box | not public | 0 | not public: tokens and templates: digital ones are unlimited. Mission sheets: see content/todo.md | FORUM |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Secondary weapons fire in the front arc | exception: turret upgrades may fire in any direction | in | cards-test.js u_ionturret |
| Ionised ship: white straight 1, then may act and attack as normal | adds: ion weapons put this token on ships; large ships need 2 | in | logic-test.js R125 |
| Primary weapons only get range dice | adds: missiles and torpedoes: discard on use, some need a lock or focus | in | cards-test.js secondary weapons, u_hplasma |

### Wave 2 (2013, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| New ship classes (model, stats): Needle, Longhaul, Razor, Warden | 4 | 4 | in | LIST |
| Ship models in the box set | 4 | 4 | in | LIST |
| New maneuver dials (one kind per new class) | 4 | 4 | in | LIST |
| New pilot cards, Razor | 6 | 6 | in | LIST |
| New pilot cards, Needle | 4 | 4 | in | LIST |
| New pilot cards, Longhaul | 4 | 4 | in | LIST |
| New pilot cards, Warden | 4 | 4 | in | LIST |
| New talent upgrade cards | 7 | 7 | in | LIST |
| New missile upgrade cards | 2 | 2 | in | LIST |
| New crew upgrade cards | 6 | 6 | in | LIST |
| New cannon upgrade cards | 2 | 2 | in | LIST |
| New bomb upgrade cards | 2 | 2 | in | LIST |
| New title upgrade cards | 2 | 2 | in | LIST |
| New modification upgrade cards | 3 | 3 | in | LIST |
| Pilot and upgrade cards printed in the box set, reprints and copies included | 52 | 42 | ours: every different card is in once and may be fielded as often as the rules allow; paper copies are not needed; every card compared with the card list and, where one exists, its picture (content/cards.json, card-list-test.js, 27 Dec) | LIST |
| Tokens, templates and mission sheets of the box | not public | 0 | not public: tokens and templates: digital ones are unlimited. Mission sheets: see content/todo.md | FORUM |
| Missions of the box | 2 | 2 | in: box of each sheet inferred from its ships; content/missions.json, mission-rules-test.js | MOD |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Small ships only | adds: large ships: 80 mm base, two ion tokens to ionise (R126), barrel roll with the long side, may overhang the set-up band | in | logic-test.js R126; place-test.js large ship |
| Primary weapon needs the front arc | exception: turret primary: any direction; secondary weapons still need the arc | in | logic-test.js R60 |
| Front arc only | adds: rear auxiliary arc for the primary weapon only | in | logic-test.js R61 |
| Actions on the bar | adds: boost: straight 1 or bank 1 (logic-test.js R52) | in | logic-test.js R52; cards-test.js no boost or roll |
| No dropped tokens | adds: bombs and mines dropped behind with straight-1; at most one bomb a round; some detonate at end of Activation, mines on overlap | in | cards-test.js one bomb a round, u_mines, u_pbomb |
| Upgrades only in printed slots | adds: 1 modification per ship without a slot; 1 title; size and ship restrictions | in | unit.js; boxes-test.js t_bare |
| One-person ships | adds: crew upgrades; some unique crew share a pilot name | in | unit.js; cards-test.js crew cards |

### Wave 3 (2013, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| New ship classes (model, stats): Kestrel, Herald, Keel, Talon Maul | 4 | 4 | in | LIST |
| Ship models in the box set | 4 | 4 | in | LIST |
| New maneuver dials (one kind per new class) | 4 | 4 | in | LIST |
| New pilot cards, Keel | 4 | 4 | in | LIST |
| New pilot cards, Kestrel | 4 | 4 | in | LIST |
| New pilot cards, Talon Maul | 4 | 4 | in | LIST |
| New pilot cards, Herald | 4 | 4 | in | LIST |
| New torpedo upgrade cards | 1 | 1 | in | LIST |
| New cannon upgrade cards | 1 | 1 | in | LIST |
| New system upgrade cards | 3 | 3 | in | LIST |
| New turret upgrade cards | 1 | 1 | in | LIST |
| New crew upgrade cards | 7 | 7 | in | LIST |
| New bomb upgrade cards | 1 | 1 | in | LIST |
| New talent upgrade cards | 1 | 1 | in | LIST |
| New title upgrade cards | 2 | 2 | in | LIST |
| New modification upgrade cards | 1 | 1 | in | LIST |
| Pilot and upgrade cards printed in the box set, reprints and copies included | 44 | 34 | ours: every different card is in once and may be fielded as often as the rules allow; paper copies are not needed; every card compared with the card list and, where one exists, its picture (content/cards.json, card-list-test.js, 27 Dec) | LIST |
| Tokens, templates and mission sheets of the box | not public | 0 | not public: tokens and templates: digital ones are unlimited. Mission sheets: see content/todo.md | FORUM |
| Missions of the box | 1 | 1 | in: box of each sheet inferred from its ships; content/missions.json, mission-rules-test.js | MOD |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| No system slot | adds: system and cannon slots appear | in | cards-test.js u_early, u_beam |
| Every ship moves | adds: stationary speed-0 maneuver counts as a maneuver; needs no template | in | cards-test.js standing still |
| Lock range 1-3 | exception: one title locks any enemy on the table | in | cards-test.js titles |

### Armada aces pack (2014, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Ship models in the box set | 2 | 2 | in | LIST |
| New pilot cards, Razor | 5 | 5 | in | LIST |
| New talent upgrade cards | 1 | 1 | in | LIST |
| New title upgrade cards | 1 | 1 | in | LIST |
| New modification upgrade cards | 2 | 2 | in | LIST |
| Pilot and upgrade cards printed in the box set, reprints and copies included | 20 | 9 | ours: every different card is in once and may be fielded as often as the rules allow; paper copies are not needed; every card compared with the card list and, where one exists, its picture (content/cards.json, card-list-test.js, 27 Dec) | LIST |
| Tokens, templates and mission sheets of the box | not public | 0 | not public: tokens and templates: digital ones are unlimited. Mission sheets: see content/todo.md | FORUM |
| Missions of the box | 1 | 1 | in: box of each sheet inferred from its ships; content/missions.json, mission-rules-test.js | MOD |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| 1 modification per ship | exception: one title allows 2 different modifications on its ship (pilot skill above 4) | in | boxes-test.js t_bare |

### Large ship: transport (2014, on by default; the huge ship flies in the Epic battle (battle size on the title)): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| New ship classes (model, stats): Ox transport | 1 | 1 | in | LIST |
| Ship models in the box set | 2 | 2 | in | LIST |
| New maneuver dials (one kind per new class) | 1 | 1 | in | LIST |
| New pilot cards, Ox transport | 1 | 1 | in | LIST |
| New pilot cards, Lancer | 4 | 4 | in | LIST |
| New cargo upgrade cards | 9 | 9 | in | LIST |
| New torpedo upgrade cards | 1 | 1 | in | LIST |
| New mech upgrade cards | 4 | 4 | in | LIST |
| New crew upgrade cards | 4 | 4 | in | LIST |
| New title upgrade cards | 3 | 3 | in | LIST |
| New modification upgrade cards | 1 | 1 | in | LIST |
| Pilot and upgrade cards printed in the box set, reprints and copies included | 31 | 27 | ours: every different card is in once and may be fielded as often as the rules allow; paper copies are not needed; every card compared with the card list and, where one exists, its picture (content/cards.json, card-list-test.js, 27 Dec) | LIST |
| Transport damage decks fore and aft | 20 | 20 | in: names and effects from a second public list; the copies of each card are not public: two of each | LIST |
| Tokens, templates and mission sheets of the box | not public | 0 | not public: tokens and templates: digital ones are unlimited. Mission sheets: see content/todo.md | FORUM |
| Campaign missions of the large ship (H1 to H3) | 3 | 3 | in: content/missions.json, mission-big-test.js, campaign-sim.js; with the campaign sheet and both rosters | MOD |
| Single mission of the box | 1 | 1 | in: content/missions.json, mission-big-test.js | MOD |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Standard play 100 points, small and large ships | adds: Epic play: 300 points, huge ships allowed, 6 x 3 ft table, at most 5 epic points | in | huge-test.js epic battle |
| Activation: all ships by pilot skill | exception: huge ships activate after all small and large ships | in | huge-test.js huge ships move after |
| Normal templates, dial gives bearing and difficulty | adds: huge template for straight and bank; dial also shows energy gained | in: lengths and angles of the huge templates and the energy of each speed are not public: ours | huge-test.js maneuver; bank |
| No energy | adds: huge ships gain, allocate and use energy each activation; limited per card | in | huge-test.js energy goes to cards |
| Actions focus, evade, lock and so on | adds: recover (energy into shields), reinforce fore or aft (+1 E, removed in End phase), coordinate (friend at R1-2 does a free action), jam (enemy at R1-2 is filled up to 2 stress) | in | huge-test.js recover; reinforce; jam |
| Tokens affect every ship | exception: huge ships ignore focus, evade, stress; ion lowers next energy gain by 1 each; no free actions; agility 0 | in | huge-test.js no focus, evade or stress |
| A ship is one target | replaces: huge ship: target one section, centre-to-centre line may not cross the middle line; lock names a section | in | huge-test.js one section is the target |
| Range 1-3 | adds: ruler extended to 4 and 5 (defender +2, +3 dice for primary) | in | huge-test.js range 4 and 5 |
| One attack per round | replaces: huge ship: primary once and each secondary weapon once | in | huge-test.js primary at range 3 to 5 |
| Overlapping ships stop | replaces: a huge ship destroys small/large ships it ends on (then 1 die per small, 2 per large against its fore); two huge ships each take a faceup card | in | huge-test.js crushing; two huge ships |
| Asteroid: skip action, 1 die | replaces: huge ship takes 1 faceup card and removes the obstacle | in | huge-test.js an obstacle |
| One damage deck | replaces: each huge ship section has its own damage deck (20 cards in this box) | in: cards from a second public list; copies of each card are not public: two of each | huge-test.js decks; damage cards |
| One copy of a card may be doubled | adds: Limited trait: one per ship | in: one of each card per ship | huge-test.js epic battle |
| Obstacles are asteroids | adds: optional: a huge ship token as one big obstacle instead of 3 asteroids | in: its own switch 'Drifting wreck', on by default; normal battles only (the epic battle sets its rocks out in pairs, missions keep theirs). The table is seeded the same without it | wreck-test.js |

### Large ship: frigate (2014, on by default; the huge ship flies in the Epic battle (battle size on the title)): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| New ship classes (model, stats): Bastion frigate, fore, Bastion frigate, aft | 2 | 2 | in | LIST |
| Ship models in the box set | 2 | 2 | in | LIST |
| New maneuver dials (one kind per new class) | 2 | 2 | in | LIST |
| New pilot cards, Bastion frigate, fore | 1 | 1 | in | LIST |
| New pilot cards, Bastion frigate, aft | 1 | 1 | in | LIST |
| New crew upgrade cards | 6 | 6 | in | LIST |
| New hardpoint upgrade cards | 2 | 2 | in | LIST |
| New cargo upgrade cards | 1 | 1 | in | LIST |
| New team upgrade cards | 3 | 3 | in | LIST |
| New title upgrade cards | 3 | 3 | in | LIST |
| Pilot and upgrade cards printed in the box set, reprints and copies included | 26 | 17 | ours: every different card is in once and may be fielded as often as the rules allow; paper copies are not needed; every card compared with the card list and, where one exists, its picture (content/cards.json, card-list-test.js, 27 Dec) | LIST |
| Damage decks of this huge ship | 20 | 20 | in: card faces and copies read from photos; huge-test.js decks | LIST |
| Tokens, templates and mission sheets of the box | not public | 0 | not public: tokens and templates: digital ones are unlimited. Mission sheets: see content/todo.md | FORUM |
| Campaign missions of the large ship (T1 to T4) | 6 | 6 | in: content/missions.json, mission-big-test.js, campaign-sim.js; with the campaign sheet | MOD |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| One ship card | adds: a huge ship may have two cards, fore and aft, each with slots, energy, damage and its own action | in | huge-test.js two cards |
| One action per activation | replaces: two-card ship: one action from fore, then one from aft | in | huge-test.js two actions |
| Destroyed at hull | replaces: a section at hull is crippled (card flipped, fewer slots, cannot be targeted); ship lost when both are | in: what a crippled section keeps is not public: ours loses its cards | huge-test.js two cards |
| Primary range 1-3 | exception: this primary works at R3-5 only, four side arcs | in | huge-test.js primary at range 3 to 5 |

### Wave 4 (2014, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| New ship classes (model, stats): Midge, Trident, Heron, Shade | 4 | 4 | in | LIST |
| Ship models in the box set | 4 | 4 | in | LIST |
| New maneuver dials (one kind per new class) | 4 | 4 | in | LIST |
| New pilot cards, Midge | 4 | 4 | in | LIST |
| New pilot cards, Trident | 4 | 4 | in | LIST |
| New pilot cards, Heron | 4 | 4 | in | LIST |
| New pilot cards, Shade | 4 | 4 | in | LIST |
| New missile upgrade cards | 1 | 1 | in | LIST |
| New talent upgrade cards | 4 | 4 | in | LIST |
| New mech upgrade cards | 2 | 2 | in | LIST |
| New crew upgrade cards | 1 | 1 | in | LIST |
| New modification upgrade cards | 3 | 3 | in | LIST |
| Pilot and upgrade cards printed in the box set, reprints and copies included | 36 | 27 | ours: every different card is in once and may be fielded as often as the rules allow; paper copies are not needed; every card compared with the card list and, where one exists, its picture (content/cards.json, card-list-test.js, 27 Dec) | LIST |
| Tokens, templates and mission sheets of the box | not public | 0 | not public: tokens and templates: digital ones are unlimited. Mission sheets: see content/todo.md | FORUM |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| No cloak | adds: cloak action: 1 token, +2 agility, no attacks; token stays through End phase | in | boxes-test.js cloak |
| Activation starts with the lowest skill dial | adds: before it, each cloaked ship may decloak: barrel roll or boost with straight-2; not a maneuver; allowed while stressed; not onto ships, obstacles or off table | in | boxes-test.js decloak |
| Ion weapon gives 1 ion token | exception: ion missile gives 2 | in | boxes-test.js ion missile |

### Compact aces pack (2014, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Ship models in the box set | 2 | 2 | in | LIST |
| New pilot cards, Needle | 2 | 2 | in | LIST |
| New pilot cards, Keel | 2 | 2 | in | LIST |
| New system upgrade cards | 1 | 1 | in | LIST |
| New missile upgrade cards | 2 | 2 | in | LIST |
| New crew upgrade cards | 2 | 2 | in | LIST |
| New title upgrade cards | 1 | 1 | in | LIST |
| New modification upgrade cards | 1 | 1 | in | LIST |
| Pilot and upgrade cards printed in the box set, reprints and copies included | 21 | 11 | ours: every different card is in once and may be fielded as often as the rules allow; paper copies are not needed; every card compared with the card list and, where one exists, its picture (content/cards.json, card-list-test.js, 27 Dec) | LIST |
| Tokens, templates and mission sheets of the box | not public | 0 | not public: tokens and templates: digital ones are unlimited. Mission sheets: see content/todo.md | FORUM |
| Missions of the box | 1 | 1 | in: box of each sheet inferred from its ships; content/missions.json, mission-rules-test.js | MOD |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Upgrades cost 0 or more | adds: negative-cost upgrade lowers squad total | in | boxes-test.js u_refit |
| Pilot skill from the card | exception: a system sets skill 0 in Activation; latest effect wins | in | boxes-test.js u_lull |

### Wave 5 (2014, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| New ship classes (model, stats): Drifter, Anvilhead | 2 | 2 | in | LIST |
| Ship models in the box set | 2 | 2 | in | LIST |
| New maneuver dials (one kind per new class) | 2 | 2 | in | LIST |
| New pilot cards, Drifter | 4 | 4 | in | LIST |
| New pilot cards, Anvilhead | 4 | 4 | in | LIST |
| New crew upgrade cards | 7 | 7 | in | LIST |
| New talent upgrade cards | 4 | 4 | in | LIST |
| New torpedo upgrade cards | 1 | 1 | in | LIST |
| New title upgrade cards | 2 | 2 | in | LIST |
| New modification upgrade cards | 3 | 3 | in | LIST |
| Pilot and upgrade cards printed in the box set, reprints and copies included | 34 | 25 | ours: every different card is in once and may be fielded as often as the rules allow; paper copies are not needed; every card compared with the card list and, where one exists, its picture (content/cards.json, card-list-test.js, 27 Dec) | LIST |
| Tokens, templates and mission sheets of the box | not public | 0 | not public: tokens and templates: digital ones are unlimited. Mission sheets: see content/todo.md | FORUM |
| Missions of the box | 2 | 2 | in: box of each sheet inferred from its ships; content/missions.json, mission-rules-test.js | MOD |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Obstacles affect every ship | exception: some cards ignore obstacles or shoot from on them | in | boxes-test.js mirel, u_steady |
| Large ships block nothing | exception: a modification lets a large ship obstruct | in | boxes-test.js m_bulk |

### Wave 6, third side (2015, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| New ship classes (model, stats): Adder, Gnat, Reaver drone | 3 | 3 | in | LIST |
| Ship models in the box set | 6 | 6 | in | LIST |
| New maneuver dials (one kind per new class) | 3 | 3 | in | LIST |
| New pilot cards, Warden | 4 | 4 | in | LIST |
| New pilot cards, Adder | 4 | 4 | in | LIST |
| New pilot cards, Midge | 4 | 4 | in | LIST |
| New pilot cards, Gnat | 4 | 4 | in | LIST |
| New pilot cards, Reaver drone | 4 | 4 | in | LIST |
| New pilot cards, Anvil | 4 | 4 | in | LIST |
| New pilot cards, Kestrel | 4 | 4 | in | LIST |
| New crew upgrade cards | 3 | 3 | in | LIST |
| New system upgrade cards | 1 | 1 | in | LIST |
| New illicit upgrade cards | 4 | 4 | in | LIST |
| New talent upgrade cards | 2 | 2 | in | LIST |
| New salvaged mech upgrade cards | 5 | 5 | in | LIST |
| New torpedo upgrade cards | 1 | 1 | in | LIST |
| New turret upgrade cards | 1 | 1 | in | LIST |
| New cannon upgrade cards | 2 | 2 | in | LIST |
| New title upgrade cards | 5 | 5 | in | LIST |
| New modification upgrade cards | 1 | 1 | in | LIST |
| Pilot and upgrade cards printed in the box set, reprints and copies included | 77 | 53 | ours: every different card is in once and may be fielded as often as the rules allow; paper copies are not needed; every card compared with the card list and, where one exists, its picture (content/cards.json, card-list-test.js, 27 Dec) | LIST |
| Tokens, templates and mission sheets of the box | not public | 0 | not public: tokens and templates: digital ones are unlimited. Mission sheets: see content/todo.md | FORUM |
| Mission for three players | 1 | 1 | in: built: mission-three.js / mission-trade.js (41 checks pass, 28 Dec) | MOD |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Two factions | adds: third faction; a squad still takes one faction; mirror matches allowed | in | boxes-test.js third side, side-bound cards |
| Mech slot | adds: salvaged mech and illicit slots | in | boxes-test.js side-bound cards, u_loose, u_hotshot |
| Bearings: straight, bank, turn, K-turn | adds: loop: bank path then end facing back (225 degrees); no flip if it overlaps a ship | in | boxes-test.js loop (3 tests) |

### Large ship: raider frigate (2015, on by default; the huge ship flies in the Epic battle (battle size on the title)): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| New ship classes (model, stats): Marauder frigate, fore, Marauder frigate, aft | 2 | 2 | in | LIST |
| Ship models in the box set | 3 | 3 | in | LIST |
| New maneuver dials (one kind per new class) | 2 | 2 | in | LIST |
| New pilot cards, Talon Prime | 4 | 4 | in | LIST |
| New pilot cards, Marauder frigate, fore | 1 | 1 | in | LIST |
| New pilot cards, Marauder frigate, aft | 1 | 1 | in | LIST |
| New system upgrade cards | 1 | 1 | in | LIST |
| New hardpoint upgrade cards | 1 | 1 | in | LIST |
| New crew upgrade cards | 5 | 5 | in | LIST |
| New title upgrade cards | 4 | 4 | in | LIST |
| Pilot and upgrade cards printed in the box set, reprints and copies included | 40 | 17 | ours: every different card is in once and may be fielded as often as the rules allow; paper copies are not needed; every card compared with the card list and, where one exists, its picture (content/cards.json, card-list-test.js, 27 Dec) | LIST |
| Damage decks of this huge ship | 20 | 20 | in: card faces and copies read from photos; huge-test.js decks | LIST |
| Tokens, templates and mission sheets of the box | not public | 0 | not public: tokens and templates: digital ones are unlimited. Mission sheets: see content/todo.md | FORUM |
| Campaign missions of the large ship (R1 to R4) | 5 | 5 | in: content/missions.json, mission-big-test.js, campaign-sim.js; with the campaign sheet | MOD |
| Single mission of the box | 1 | 1 | in: content/missions.json, mission-big-test.js; needs the box Old hands, too | MOD |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Epic ships of one faction | adds: the second faction gets a huge ship; its deck is in the box | in | huge-test.js five ships |

### Wave 7 (2015, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| New ship classes (model, stats): Barge, Jackal, Mule, Bulwark | 4 | 4 | in | LIST |
| Ship models in the box set | 4 | 4 | in | LIST |
| New maneuver dials (one kind per new class) | 4 | 4 | in | LIST |
| New pilot cards, Barge | 4 | 4 | in | LIST |
| New pilot cards, Midge | 1 | 1 | in | LIST |
| New pilot cards, Jackal | 4 | 4 | in | LIST |
| New pilot cards, Mule | 4 | 4 | in | LIST |
| New pilot cards, Bulwark | 4 | 4 | in | LIST |
| New illicit upgrade cards | 1 | 1 | in | LIST |
| New crew upgrade cards | 2 | 2 | in | LIST |
| New title upgrade cards | 1 | 1 | in | LIST |
| New talent upgrade cards | 2 | 2 | in | LIST |
| New bomb upgrade cards | 3 | 3 | in | LIST |
| New torpedo upgrade cards | 2 | 2 | in | LIST |
| New turret upgrade cards | 1 | 1 | in | LIST |
| New missile upgrade cards | 1 | 1 | in | LIST |
| New modification upgrade cards | 4 | 4 | in | LIST |
| Pilot and upgrade cards printed in the box set, reprints and copies included | 53 | 34 | ours: every different card is in once and may be fielded as often as the rules allow; paper copies are not needed; every card compared with the card list and, where one exists, its picture (content/cards.json, card-list-test.js, 27 Dec) | LIST |
| Tokens, templates and mission sheets of the box | not public | 0 | not public: tokens and templates: digital ones are unlimited. Mission sheets: see content/todo.md | FORUM |
| Missions of the box | 1 | 1 | in: box of each sheet inferred from its ships; content/missions.json, mission-rules-test.js | MOD |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Attack every round | adds: weapons-disabled token: no attacks; removed at End phase | in | boxes-test.js slam |
| Actions never move twice | adds: slam: fly another dial maneuver of the same speed as an action, then take weapons-disabled; never as a free action | in: later references and players agree on the same speed; the first printed card was not seen | boxes-test.js slam, m_slam |
| A discarded weapon is gone | adds: ordnance token: spare use on torpedo, missile, bomb | in | boxes-test.js u_spare |
| Bomb tokens: proton, seismic, mine | adds: new tokens: ion (2 ion at R1), net (1 damage, 2 ion, skip action), scatter mines (3 tokens, 2 attack dice each after erratum) | in: effects match the public card texts of the tokens | boxes-test.js u_ionb, u_net, u_scatter |
| Destroyed ship leaves | exception: one title launches a new small ship from the wreck | in: where the pod is placed is not public: ours starts where the mother ship was | boxes-test.js t_pod |

### Second core set (2015, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| New ship classes (model, stats): Lancer II, Talon II | 2 | 2 | in | LIST |
| Ship models in the box set | 3 | 3 | in | LIST |
| New maneuver dials (one kind per new class) | 2 | 2 | in | LIST |
| New pilot cards, Talon II | 6 | 6 | in | LIST |
| New pilot cards, Lancer II | 4 | 4 | in | LIST |
| New mech upgrade cards | 2 | 2 | in | LIST |
| New talent upgrade cards | 1 | 1 | in | LIST |
| New tech upgrade cards | 1 | 1 | in | LIST |
| Pilot and upgrade cards printed in the box set, reprints and copies included | 18 | 14 | ours: every different card is in once and may be fielded as often as the rules allow; paper copies are not needed; every card compared with the card list and, where one exists, its picture (content/cards.json, card-list-test.js, 27 Dec) | LIST |
| Replacement damage deck (14 kinds) | 33 | 33 | in | LIST |
| Tokens, templates and mission sheets of the box | not public | 0 | not public: tokens and templates: digital ones are unlimited. Mission sheets: see content/todo.md | FORUM |
| Missions of the box | 3 | 3 | in: box of each sheet inferred from its ships; content/missions.json, mission-rules-test.js | MOD |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Damage deck of the first core set | replaces: new 33-card deck replaces it; each player uses own deck if two are on the table | in: one deck for both sides, the newer one | boxes-test.js second damage deck and one test per new card |
| Two factions of the first core | adds: new sub-factions share their side's squad | in | boxes-test.js x13 numbers; unit.js |
| Bearings as before | adds: half roll: turn template, then turned 90 degrees at the end (180 total); skipped if it cannot avoid a ship | in | boxes-test.js half roll |
| No tech slot | adds: tech upgrades | in | boxes-test.js u_guide |
| Obstacles: asteroids | adds: debris cloud: take 1 stress after stress check; after action roll 1 die, C = 1 crit; may still attack | in: which box first brought the debris tokens is not confirmed: here they come with this one, three of the six obstacles | boxes-test.js debris |

### Wave 8 (2015, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| New ship classes (model, stats): Homestead, Skiff, Scow, Lurker, Talon Seed | 5 | 5 | in: the turret arc of the Scow is ours: the card list names no arcs | LIST |
| Ship models in the box set | 7 | 7 | in | LIST |
| New maneuver dials (one kind per new class) | 5 | 5 | in | LIST |
| New pilot cards, Talon II | 3 | 3 | in | LIST |
| New pilot cards, Lancer II | 2 | 2 | in | LIST |
| New pilot cards, Homestead | 4 | 4 | in | LIST |
| New pilot cards, Scow | 4 | 4 | in | LIST |
| New pilot cards, Lurker | 4 | 4 | in | LIST |
| New pilot cards, Talon Seed | 4 | 4 | in | LIST |
| New pilot cards, Skiff | 4 | 4 | in | LIST |
| New talent upgrade cards | 6 | 6 | in | LIST |
| New tech upgrade cards | 1 | 1 | in | LIST |
| New modification upgrade cards | 2 | 2 | in | LIST |
| New title upgrade cards | 5 | 5 | in | LIST |
| New cannon upgrade cards | 1 | 1 | in | LIST |
| New illicit upgrade cards | 1 | 1 | in | LIST |
| New missile upgrade cards | 1 | 1 | in | LIST |
| New crew upgrade cards | 11 | 11 | in | LIST |
| New turret upgrade cards | 1 | 1 | in | LIST |
| New system upgrade cards | 2 | 2 | in | LIST |
| New mech upgrade cards | 1 | 1 | in | LIST |
| New salvaged mech upgrade cards | 2 | 2 | in | LIST |
| New bomb upgrade cards | 1 | 1 | in | LIST |
| Pilot and upgrade cards printed in the box set, reprints and copies included | 83 | 60 | ours: every different card is in once and may be fielded as often as the rules allow; paper copies are not needed; every card compared with the card list and, where one exists, its picture (content/cards.json, card-list-test.js, 27 Dec) | LIST |
| Tokens, templates and mission sheets of the box | not public | 0 | not public: tokens and templates: digital ones are unlimited. Mission sheets: see content/todo.md | FORUM |
| Missions of the box | 2 | 2 | in: box of each sheet inferred from its ships; content/missions.json, mission-rules-test.js | MOD |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| No tractor | adds: tractor token: -1 agility each, removed at End phase; on a small ship the opponent may also move it | in: agility, the End phase and the drag along a straight 1 (sideways or ahead) are in forum and wiki excerpts of the reference card; the die for a ship pulled onto a rock is our reading | box-x14-test.js tractor (5 tests) |
| Every ship deploys separately | adds: docking: a small ship rides a mother ship and is deployed after its maneuver | in: rear edge and any maneuver of its dial: FORUM. Mother ship destroyed: the shuttle comes free with 1 crit, our reading (not public) | box-x14-test.js docking, launch, mother ship destroyed, t_pup |
| Cloak only on ships with the icon | exception: an illicit upgrade gives cloak, can break at end of round | in | box-x14-test.js u_mantle |
| Bomb tokens | adds: thermal token: 1 damage and 1 stress at R1 | in | box-x14-test.js u_thermal |

### Large ship: brood carrier (2015, on by default; the huge ship flies in the Epic battle (battle size on the title)): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| New ship classes (model, stats): Brood carrier | 1 | 1 | in | LIST |
| Ship models in the box set | 3 | 3 | in | LIST |
| New maneuver dials (one kind per new class) | 1 | 1 | in | LIST |
| New pilot cards, Brood carrier | 1 | 1 | in | LIST |
| New pilot cards, Talon | 4 | 4 | in | LIST |
| New crew upgrade cards | 3 | 3 | in | LIST |
| New team upgrade cards | 1 | 1 | in | LIST |
| New modification upgrade cards | 3 | 3 | in | LIST |
| New cargo upgrade cards | 3 | 3 | in | LIST |
| New hardpoint upgrade cards | 1 | 1 | in | LIST |
| New title upgrade cards | 3 | 3 | in | LIST |
| Pilot and upgrade cards printed in the box set, reprints and copies included | 39 | 19 | ours: every different card is in once and may be fielded as often as the rules allow; paper copies are not needed; every card compared with the card list and, where one exists, its picture (content/cards.json, card-list-test.js, 27 Dec) | LIST |
| Damage decks of this huge ship | 20 | 20 | in: card faces and copies read from photos; huge-test.js decks | LIST |
| Tokens, templates and mission sheets of the box | not public | 0 | not public: tokens and templates: digital ones are unlimited. Mission sheets: see content/todo.md | FORUM |
| Campaign missions of the large ship (G1 to G3) | 4 | 4 | in: content/missions.json, mission-big-test.js, campaign-sim.js; with the campaign sheet and roster | MOD |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Docking for one small ship | adds: carrier holds up to 4 small ships of one type and deploys 2 a round | in | huge-test.js brood |

### Armada veterans pack (2016, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Ship models in the box set | 2 | 2 | in | LIST |
| New pilot cards, Talon Maul | 3 | 3 | in | LIST |
| New pilot cards, Trident | 3 | 3 | in | LIST |
| New title upgrade cards | 3 | 3 | in | LIST |
| New modification upgrade cards | 1 | 1 | in | LIST |
| New crew upgrade cards | 1 | 1 | in | LIST |
| Pilot and upgrade cards printed in the box set, reprints and copies included | 21 | 11 | ours: every different card is in once and may be fielded as often as the rules allow; paper copies are not needed; every card compared with the card list and, where one exists, its picture (content/cards.json, card-list-test.js, 27 Dec) | LIST |
| Tokens, templates and mission sheets of the box | not public | 0 | not public: tokens and templates: digital ones are unlimited. Mission sheets: see content/todo.md | FORUM |
| Missions of the box | 1 | 1 | in: box of each sheet inferred from its ships; content/missions.json, mission-rules-test.js | MOD |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Costs positive or small refit | adds: titles with cost -2 that remove slots | in | box-x16-test.js t_x7, t_shut |
| Lock at R1-3 | replaces: a modification locks only at R3 and beyond | in | box-x16-test.js m_long |

### Wave 9 (2016, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| New ship classes (model, stats): Steadfast, Talon Ops, Duelist, Prowler | 4 | 4 | in: which hulls fire to the rear and that the Prowler has the turning arc: FORUM, the card list names no arcs | LIST |
| Ship models in the box set | 4 | 4 | in | LIST |
| New maneuver dials (one kind per new class) | 4 | 4 | in | LIST |
| New pilot cards, Steadfast | 4 | 4 | in | LIST |
| New pilot cards, Duelist | 6 | 6 | in | LIST |
| New pilot cards, Prowler | 4 | 4 | in | LIST |
| New pilot cards, Talon Ops | 4 | 4 | in | LIST |
| New title upgrade cards | 4 | 4 | in | LIST |
| New mech upgrade cards | 1 | 1 | in | LIST |
| New modification upgrade cards | 2 | 2 | in | LIST |
| New crew upgrade cards | 4 | 4 | in | LIST |
| New system upgrade cards | 1 | 1 | in | LIST |
| New tech upgrade cards | 1 | 1 | in | LIST |
| New talent upgrade cards | 1 | 1 | in | LIST |
| New torpedo upgrade cards | 1 | 1 | in | LIST |
| New illicit upgrade cards | 2 | 2 | in | LIST |
| Pilot and upgrade cards printed in the box set, reprints and copies included | 46 | 35 | ours: every different card is in once and may be fielded as often as the rules allow; paper copies are not needed; every card compared with the card list and, where one exists, its picture (content/cards.json, card-list-test.js, 27 Dec) | LIST |
| Tokens, templates and mission sheets of the box | not public | 0 | not public: tokens and templates: digital ones are unlimited. Mission sheets: see content/todo.md | FORUM |
| Missions of the box | 1 | 1 | in: box of each sheet inferred from its ships; content/missions.json, mission-rules-test.js | MOD |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Turret or fixed rear arc | adds: movable arc in one of four quarters, turned by the rotate-arc action | in | box-x17-test.js the turning arc, the arc is chosen at the start |
| Rear arc on one large ship | adds: rear arcs on small ships | in | box-x17-test.js rear arcs on small ships |

### Compact heroes pack (2016, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Ship models in the box set | 2 | 2 | in | LIST |
| New pilot cards, Lancer II | 4 | 4 | in | LIST |
| New pilot cards, Longhaul | 4 | 4 | in | LIST |
| New title upgrade cards | 2 | 2 | in | LIST |
| New modification upgrade cards | 1 | 1 | in | LIST |
| New illicit upgrade cards | 1 | 1 | in | LIST |
| New crew upgrade cards | 3 | 3 | in | LIST |
| New tech upgrade cards | 2 | 2 | in | LIST |
| New talent upgrade cards | 2 | 2 | in | LIST |
| New mech upgrade cards | 1 | 1 | in | LIST |
| Pilot and upgrade cards printed in the box set, reprints and copies included | 28 | 20 | ours: every different card is in once and may be fielded as often as the rules allow; paper copies are not needed; every card compared with the card list and, where one exists, its picture (content/cards.json, card-list-test.js, 27 Dec) | LIST |
| Tokens, templates and mission sheets of the box | not public | 0 | not public: tokens and templates: digital ones are unlimited. Mission sheets: see content/todo.md | FORUM |
| Missions of the box | 1 | 1 | in: box of each sheet inferred from its ships; content/missions.json, mission-rules-test.js | MOD |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Deploy within range 1 of own edge | exception: one pilot deploys anywhere beyond range 3 of enemies | in | box-x18-test.js hal |
| Stressed: no actions | exception: a tech allows boost/roll with up to 2 stress | in | box-x18-test.js u_warm |
| Stress check right after the move | replaces: a tech moves it after the action | in | box-x18-test.js u_record |

### Wave 10 (2016, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| New ship classes (model, stats): Tall shuttle, Grappler, Hatchet, Dropship | 4 | 4 | in | LIST |
| Ship models in the box set | 5 | 5 | in | LIST |
| New maneuver dials (one kind per new class) | 4 | 4 | in | LIST |
| New pilot cards, Talon | 4 | 4 | in | LIST |
| New pilot cards, Tall shuttle | 4 | 4 | in | LIST |
| New pilot cards, Grappler | 4 | 4 | in | LIST |
| New pilot cards, Dropship | 4 | 4 | in | LIST |
| New pilot cards, Hatchet | 6 | 6 | in | LIST |
| New title upgrade cards | 5 | 5 | in | LIST |
| New crew upgrade cards | 12 | 12 | in | LIST |
| New talent upgrade cards | 3 | 3 | in | LIST |
| New illicit upgrade cards | 2 | 2 | in | LIST |
| New modification upgrade cards | 3 | 3 | in | LIST |
| New tech upgrade cards | 2 | 2 | in | LIST |
| New condition cards | 4 | 4 | in: four conditions, functions from the card list | LIST |
| Pilot and upgrade cards printed in the box set, reprints and copies included | 65 | 49 | ours: every different card is in once and may be fielded as often as the rules allow; paper copies are not needed; every card compared with the card list and, where one exists, its picture (content/cards.json, card-list-test.js, 27 Dec) | LIST |
| Tokens, templates and mission sheets of the box | not public | 0 | not public: tokens and templates: digital ones are unlimited. Mission sheets: see content/todo.md | FORUM |
| Missions of the box | 1 | 1 | in: box of each sheet inferred from its ships; content/missions.json, mission-rules-test.js | MOD |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| No condition cards | adds: condition cards assigned by a card to any ship, removed as they say | in | box-x19-test.js Dark Omen, Blind Faith, Pinned Down, Unpaid Debt |
| Ships move forward | adds: reverse maneuvers (straight and banks) on one dial | in: how the template is laid is our reading: at the rear edge, mirrored, the ship keeps looking ahead (not public) | box-x19-test.js reverse |
| One face per upgrade | adds: two-faced upgrades flipped during play | in | box-x19-test.js t_wingup, t_wingdn |
| Set-up in own band | exception: some cards place friends anywhere near one ship or change placing order | in | box-x19-test.js dorne, u_hyper |
| Attack on your turn only | exception: one talent lets an ally spend the lock, one card guesses enemy dials | in | box-x19-test.js u_sync, u_tamor |

### Large ship: trader cruiser (2017, on by default; the huge ship flies in the Epic battle (battle size on the title)): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| New ship classes (model, stats): Trader cruiser | 1 | 1 | in | LIST |
| Ship models in the box set | 2 | 2 | in | LIST |
| New maneuver dials (one kind per new class) | 1 | 1 | in | LIST |
| New pilot cards, Trader cruiser | 1 | 1 | in | LIST |
| New pilot cards, Gnat | 4 | 4 | in | LIST |
| New hardpoint upgrade cards | 1 | 1 | in | LIST |
| New crew upgrade cards | 3 | 3 | in | LIST |
| New title upgrade cards | 4 | 4 | in | LIST |
| New cargo upgrade cards | 2 | 2 | in | LIST |
| New modification upgrade cards | 1 | 1 | in | LIST |
| New cannon upgrade cards | 2 | 2 | in | LIST |
| New team upgrade cards | 1 | 1 | in | LIST |
| Pilot and upgrade cards printed in the box set, reprints and copies included | 40 | 19 | ours: every different card is in once and may be fielded as often as the rules allow; paper copies are not needed; every card compared with the card list and, where one exists, its picture (content/cards.json, card-list-test.js, 27 Dec) | LIST |
| Damage decks of this huge ship | 20 | 20 | in: card list and copies: shop list and fan list; huge-test.js decks | LIST |
| Tokens, templates and mission sheets of the box | not public | 0 | not public: tokens and templates: digital ones are unlimited. Mission sheets: see content/todo.md | FORUM |
| Campaign missions of the large ship (C1 to C3) | 4 | 4 | in: built: mission-three.js / mission-trade.js (41 checks pass, 28 Dec) | MOD |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Bombs are the only dropped tokens | adds: container and cargo tokens | in: token rules are not public: ours works like a debris cloud | huge-test.js u_container |
| Upgrades fixed after squad building | exception: some crew swap an equipped card during play | in | huge-test.js u_quarter; box-x20-test.js u_fence |

### Wave 11 (2017, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| New ship classes (model, stats): Bulldog gunship, Talon Brute, Raptor bomber | 3 | 3 | in: the wide arc of the Bulldog, and that one captain flies the Raptor for the Free Compact and all others for the outlaws: not in the card list, ours | LIST |
| Ship models in the box set | 3 | 3 | in | LIST |
| New maneuver dials (one kind per new class) | 3 | 3 | in | LIST |
| New pilot cards, Raptor bomber | 5 | 5 | in | LIST |
| New pilot cards, Talon Brute | 4 | 4 | in | LIST |
| New pilot cards, Bulldog gunship | 4 | 4 | in | LIST |
| New missile upgrade cards | 2 | 2 | in | LIST |
| New title upgrade cards | 1 | 1 | in | LIST |
| New turret upgrade cards | 1 | 1 | in | LIST |
| New crew upgrade cards | 3 | 3 | in: Forest Commandos may need two crew slots on the printed card: not confirmed, built with one as in the list | LIST |
| New talent upgrade cards | 3 | 3 | in | LIST |
| New bomb upgrade cards | 1 | 1 | in: the Bomblet Rack may need two bomb slots on the printed card: not confirmed, built with one as in the list | LIST |
| New system upgrade cards | 1 | 1 | in | LIST |
| New salvaged mech upgrade cards | 1 | 1 | in | LIST |
| Pilot and upgrade cards printed in the box set, reprints and copies included | 35 | 26 | ours: every different card is in once and may be fielded as often as the rules allow; paper copies are not needed; every card compared with the card list and, where one exists, its picture (content/cards.json, card-list-test.js, 27 Dec) | LIST |
| Tokens, templates and mission sheets of the box | not public | 0 | not public: tokens and templates: digital ones are unlimited. Mission sheets: see content/todo.md | FORUM |
| Missions of the box | 1 | 1 | in: box of each sheet inferred from its ships; content/missions.json, mission-rules-test.js | MOD |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Reinforce only on huge ships | adds: small ship reinforce: fore or aft, +1 E against attackers on that side until end of round | in | box-x21-test.js brace |
| Bomb tokens | adds: bomblet: each ship at R1 rolls 2 attack dice | in | box-x21-test.js bomblet |
| Bombs dropped in play | adds: one system places bombs during set-up | in | box-x21-test.js u_mapper |

### Outlaw aces pack (2017, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Ship models in the box set | 2 | 2 | in | LIST |
| New pilot cards, Jackal | 2 | 2 | in | LIST |
| New pilot cards, Adder | 3 | 3 | in | LIST |
| New title upgrade cards | 2 | 2 | in | LIST |
| New illicit upgrade cards | 1 | 1 | in | LIST |
| New missile upgrade cards | 1 | 1 | in | LIST |
| New condition cards | 3 | 3 | in | LIST |
| Pilot and upgrade cards printed in the box set, reprints and copies included | 18 | 9 | ours: every different card is in once and may be fielded as often as the rules allow; paper copies are not needed; every card compared with the card list and, where one exists, its picture (content/cards.json, card-list-test.js, 27 Dec) | LIST |
| Tokens, templates and mission sheets of the box | not public | 0 | not public: tokens and templates: digital ones are unlimited. Mission sheets: see content/todo.md | FORUM |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| One title per ship | exception: one title allows a second | in | box-x22-test.js t_mk2 |
| Own pilot ability | adds: a condition lends ability or skill | in | box-x22-test.js mimic |

### Wave 12 (2017, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| New ship classes (model, stats): Harbinger gunboat, Stinger heavy, Cradle shuttle | 3 | 3 | in | LIST |
| Ship models in the box set | 3 | 3 | in | LIST |
| New maneuver dials (one kind per new class) | 3 | 3 | in | LIST |
| New pilot cards, Harbinger gunboat | 4 | 4 | in | LIST |
| New pilot cards, Stinger heavy | 4 | 4 | in | LIST |
| New pilot cards, Cradle shuttle | 4 | 4 | in | LIST |
| New title upgrade cards | 5 | 5 | in | LIST |
| New cannon upgrade cards | 2 | 2 | in | LIST |
| New talent upgrade cards | 1 | 1 | in | LIST |
| New illicit upgrade cards | 1 | 1 | in | LIST |
| New crew upgrade cards | 2 | 2 | in | LIST |
| New mech upgrade cards | 2 | 2 | in | LIST |
| New missile upgrade cards | 1 | 1 | in | LIST |
| New salvaged mech upgrade cards | 1 | 1 | in | LIST |
| Pilot and upgrade cards printed in the box set, reprints and copies included | 35 | 27 | ours: every different card is in once and may be fielded as often as the rules allow; paper copies are not needed; every card compared with the card list and, where one exists, its picture (content/cards.json, card-list-test.js, 27 Dec) | LIST |
| Tokens, templates and mission sheets of the box | not public | 0 | not public: tokens and templates: digital ones are unlimited. Mission sheets: see content/todo.md | FORUM |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Discarded ordnance stays discarded | adds: reload action: flip discarded torpedo/missile cards back, take weapons-disabled | in | box-x23-test.js reload |
| No jam on small ships | adds: jam token: removed together with a focus, evade or own lock the ship has or gets | in | box-x23-test.js jam |
| Arcs: primary, rear, movable | adds: bullseye arc for some cards | in: 15 mm wide, the gap between the front guides, to range 3 | box-x23-test.js lane |
| Never attack or lock friends | exception: one mech allows both | in | box-x23-test.js u_rogue5 |

### Wave 13 (2017, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| New ship classes (model, stats): Talon Whisper, Heavy bomber | 2 | 2 | in | LIST |
| Ship models in the box set | 2 | 2 | in | LIST |
| New maneuver dials (one kind per new class) | 2 | 2 | in | LIST |
| New pilot cards, Talon Whisper | 4 | 4 | in | LIST |
| New pilot cards, Heavy bomber | 4 | 4 | in | LIST |
| New bomb upgrade cards | 1 | 1 | in | LIST |
| New system upgrade cards | 1 | 1 | in | LIST |
| New title upgrade cards | 2 | 2 | in | LIST |
| New tech upgrade cards | 2 | 2 | in | LIST |
| New modification upgrade cards | 1 | 1 | in | LIST |
| New talent upgrade cards | 1 | 1 | in | LIST |
| New condition cards | 1 | 1 | in | LIST |
| Pilot and upgrade cards printed in the box set, reprints and copies included | 33 | 16 | ours: every different card is in once and may be fielded as often as the rules allow; paper copies are not needed; every card compared with the card list and, where one exists, its picture (content/cards.json, card-list-test.js, 27 Dec) | LIST |
| Tokens, templates and mission sheets of the box | not public | 0 | not public: tokens and templates: digital ones are unlimited. Mission sheets: see content/todo.md | FORUM |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Bombs dropped behind | exception: launch forward with straight-5 (non-action bombs) | in | box-x24-test.js u_lob |
| At most one of each bomb card effect | adds: a rack title gives 3 spare charges | in | box-x24-test.js u_silos |
| No damage from upkeep | adds: a condition makes bomb hits worse | in | box-x24-test.js Rattled |

### Wave 14 (2018, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| New ship classes (model, stats): Talon Ferry | 1 | 1 | in | LIST |
| Ship models in the box set | 3 | 3 | in | LIST |
| New maneuver dials (one kind per new class) | 1 | 1 | in | LIST |
| New pilot cards, Lancer | 4 | 4 | in | LIST |
| New pilot cards, Talon Ferry | 4 | 4 | in | LIST |
| New pilot cards, Dropship | 4 | 4 | in | LIST |
| New system upgrade cards | 2 | 2 | in | LIST |
| New crew upgrade cards | 6 | 6 | in | LIST |
| New torpedo upgrade cards | 1 | 1 | in | LIST |
| New modification upgrade cards | 3 | 3 | in | LIST |
| New title upgrade cards | 1 | 1 | in | LIST |
| New condition cards | 2 | 2 | in | LIST |
| Pilot and upgrade cards printed in the box set, reprints and copies included | 42 | 25 | ours: every different card is in once and may be fielded as often as the rules allow; paper copies are not needed; every card compared with the card list and, where one exists, its picture (content/cards.json, card-list-test.js, 27 Dec) | LIST |
| Tokens, templates and mission sheets of the box | not public | 0 | not public: tokens and templates: digital ones are unlimited. Mission sheets: see content/todo.md | FORUM |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Ship abilities fixed | adds: wing configuration upgrades: flip between open and closed at start of Activation | in | box-x25-test.js Folding Wings |
| Coordinate and jam on huge or few ships | exception: crew give coordinate; small ships jam | in: reach of the small ship jam: range 1-2, from common knowledge | box-x25-test.js Jam; u_tacoff |
| Lock stays until replaced | exception: a modification may shed an enemy lock when placed | in | box-x25-test.js m_baffler |

### Combinations of expansions (2018, some of them play already, with the boxes that are on): incomplete

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Combination x1+x2 | combination: turret primary ship with turret upgrade: both ignore the arc; large ship needs 2 ion | in: built; R126 | logic-test.js R126; boxes-test.js x1+x2 |
| Combination x2+x7 | combination: a large ion-immune-to-one ship and 2-token ion missile: ionised at once | in | boxes-test.js ion missile |
| Combination x7+x14 | combination: tractor lowers agility after the +2 of cloak (all modifiers add up, floor 0) | in | box-x14-test.js tractor counts after the +2 of a cloak |
| Combination x10+x23 | combination: loop bearings may be turned into half rolls by one pilot only | in: the pilot comes with x22 | box-x22-test.js ecke |
| Combination x13+base | combination: use one damage deck: the newer one replaces the first | in | boxes-test.js second damage deck |
| Combination x5/x6/x11/x15/x20 | combination: huge ships only in Epic or missions, never in 100-point play | in | huge-test.js epic battle; ready-test.js |
| Combination x5+x12 | combination: bombs and huge ships: an effect that hits both sections, the opponent picks one | in | huge-test.js a bomb hits one section |
| Combination any | combination: a squad never mixes factions; unique names once across pilots and upgrades | in | boxes-test.js third side; unit.js unique character |
