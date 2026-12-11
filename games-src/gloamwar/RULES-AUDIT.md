# Gloamwar rules audit (1 Dec 2026)

Line-by-line check of the rules engine (`src/engine.js`, `src/combat.js`, `src/effects.js`) against `rules-notes.md` and `RULES-CHECKLIST.md`.
Tests: `node rules-test.js` (rules-test), `node cards-test.js` (cards-test), `node fuzz.js 2000 4` (fuzz: AI-vs-AI and random-move games, invariants after every move).
**FIXED** = wrong or missing before this audit, fixed and now tested.

| # | Rule | Where implemented | Test | Status |
|---|---|---|---|---|
| 1 | 104 regions, symmetric adjacency, connected map | map.js | rules-test "regions", "adjacency symmetric", "map connected" | PASS |
| 2 | Strongholds/cities per side 8/4 and 8/2, 2 fortifications, 20/18 VP | map.js, data.js `VP` | rules-test "strongholds and cities", "victory points on the map" | PASS |
| 3 | 5 + 3 nations, political start steps, Greenhold + Gloam awake | data.js `NATIONS` | rules-test "political start steps", "active at start" | PASS |
| 4 | Units 45/30/20 Dawn, 72/18/8 Gloam, per-nation totals | data.js `SETUP`, `REINF` | rules-test "Dawn regulars...", "units per nation"; fuzz unit conservation | PASS |
| 5 | Die faces (Dawn CCMXEW, Gloam CAMXEY), start 4/7, max 6/10 | data.js `FACES`, engine `diceCount` | rules-test "action die faces", "dice start and max", "Gloam dice max 10" | PASS |
| 6 | Turn 1 setup: one card from each deck, Company at Lanternvale hidden, guide Orrin | engine `newGame`, `startTurn` | rules-test "turn 1: one card from each deck" | PASS |
| 7 | Recover dice; Dawn retrieved count recorded | engine `startTurn` (`G.retrieved`) | rules-test "at least 1 hunt die after the Dawn retrieved one" | PASS |
| 8 | Hand limit 6 forces a discard (both sides) | engine `handLimit`, `performPend` discard | rules-test "hand limit 6"; fuzz invariant "hand > 6 only while discarding" | PASS |
| 9 | Company phase: declare within unseen steps, heal 1 + wake in a Dawn city/stronghold | engine `declareTargets`, `declare` | rules-test "declare within the unseen steps", "declared in a Dawn stronghold: heal 1" | PASS |
| 10 | Change guide to a highest-level companion | engine `validMoves` company / `fixGuide` | fuzz (AI uses it); rules-test "Hollow Wretch guides" | PASS |
| 11 | Enter the Ashen Road from Blackgate or Wraithpass | engine `enterRoad` | rules-test "the Ashen Road starts at a gate" | PASS |
| 12 | Hunt allocation 0..companions (min 1 cap), at least 1 after a retrieval | engine `huntRange` | rules-test "hunt allocation", "at least 1 hunt die" | PASS |
| 13 | Gloam Gaze results go to the hunt box | engine `rollDice` | fuzz invariant "huntbox" bounds; cards-test gc05 | PASS |
| 14 | Actions alternate, Dawn first; side with fewer dice may pass; other side finishes | engine `nextActor`, `validMoves` pass | rules-test "a side with fewer dice left may pass", "no pass with as many dice" | PASS |
| 15 | Lamp: once per turn per side; Dawn not to Will, passes to the Gloam | engine `validMoves` lamp, `performMove` lamp | rules-test "a used Lamp...", "one Lamp per turn", "Dawn Lamp: never to Will" | PASS |
| 16 | Night Court Lamp: any face, the Watch included (corrected in row 69); log said "to the Gaze" for every face | engine lamp list + log | rules-test "Night Court Lamp: any face, the Watch included" | **FIXED** |
| 17 | Character die: Company move/hide/separate/companions; riders and minions; army with a leader; character card | engine `dieActions` C | rules-test "Character die moves only an army with a leader" | PASS |
| 18 | Army die: move up to two armies one region, or attack, or army card | engine `dieActions` A, pend `amove` max 2 | rules-test "Army die moves up to two armies" | PASS |
| 19 | Muster die: stir a nation (sleeping stops one short), recruit, minion, muster card | engine `dieActions` M, `polStep`, `recruitSpots` | rules-test "sleeping nation cannot reach war", "awake nation goes to war" | PASS |
| 20 | Muster: 1 elite / 2 regulars / 2 leaders / 1+1, different settlements, nations at war, free settlements | engine `recruitOpts`, `recruitSpots` | rules-test "one elite ends the muster", "second regular or leader, in a different settlement", "no nation at war: no muster" | PASS |
| 21 | Gloamriders recruited only in Throne strongholds | engine `recruitSpots` | rules-test "Gloamriders only in Throne strongholds" | PASS |
| 22 | Event die: draw from either deck or play any card | engine `dieActions` E | rules-test "Event die draws a card"; cards-test (every card played on an Event die) | PASS |
| 23 | Will of the Dawn: any face, or bring Kestrel Crowned / Orrin the Kindled | engine `dieActions` W, `heroOK` | rules-test "Will of the Dawn is any face", "Kestrel ... can be crowned", "Kestrel Crowned adds a Dawn die" | PASS |
| 24 | Minions: entry conditions, each +1 Gloam die | engine `minionOK`, `diceCount` | rules-test "a minion adds a Gloam die", "each minion adds a Gloam die" | PASS |
| 25 | Company move: +1 step, Dawn die into hunt box, hunt roll max 5 dice, 6s hit, -1 need per Dawn die already in the box | engine `companyMove` | rules-test "a company move...", "each Dawn die already in the hunt box makes the hunt need 1 less" | PASS |
| 26 | Hunt roll: a 1 always misses | engine `companyMove` | rules-test "a hunt roll of 1 always misses" | PASS |
| 27 | Hunt re-rolls: Gloam stronghold, Gloam army, Gloamriders in the Company region | engine `rerollReasons` | rules-test "a Gloam army in the Company region gives the Hunt a re-roll" | PASS |
| 28 | Tiles: number = taint, the Gaze = successes, on the road every hunt-box die | engine `tileDamage` | rules-test "the Gaze tile deals one taint per hunt success", "on the Ashen Road the Gaze counts every hunt-box die" | PASS |
| 29 | Reveal tiles reveal the Company; it moves up to its steps, not into Dawn cities | engine `resolveTile`, `revealCompany`, `revealTargets` | rules-test "a reveal tile reveals the Company" | PASS |
| 30 | Damage cut by the guide or a random companion falling (cut = level) | engine `absorb` | rules-test "a companion who falls cuts the damage by his level" | PASS |
| 31 | No companions left: the Hollow Wretch guides | engine `fixGuide` | rules-test "Hollow Wretch guides" | PASS |
| 32 | Ashen Road: every move draws a tile, stop tiles block the step, 5th step wins | engine `companyMove` road, `finishDamage` | rules-test "fifth road step unmakes the Crown"; cards-test gc01-gc04 | PASS |
| 33 | On the road without moving or hiding: +1 taint at the end of the turn | engine `endActions` | rules-test "on the Ashen Road without moving or hiding: +1 taint" | PASS |
| 34 | 16 standard + 4 + 4 special hunt tiles; Gloam special tiles stop a step | data.js | rules-test "standard hunt tiles", "special hunt tiles", "every Gloam special tile stops a step" | PASS |
| 35 | Tile count invariant (was dead code: precedence bug made it never fire) | engine `checkInvariants` | fuzz invariant "tiles" | **FIXED** |
| 36 | Politics: attacked army steps and wakes its nation; captured settlement steps; invasion wakes | engine `attackedNations`, `capture`, `moveArmy` | rules-test "attacked nation wakes and steps toward war" | PASS |
| 37 | Nations not at war: no attack, no dice muster, no entry into other nations' regions | engine `canAttackFrom`, `recruitSpots`, `belligerentOK` | rules-test "nations not at war stay out of other nations", "no nation at war: no muster" | PASS |
| 38 | Stack limit 10 (moves, retreat, recruit) | engine `moveArmyTargets`, `trimStack`, combat `retreatTargets` | rules-test "stack limit 10"; fuzz invariant "stack>10" | PASS |
| 39 | One army object per region: Gloamriders never fly into Dawn pieces; an army entering drives off lone enemy leaders | engine `riderOK`, `evictLone` (moveArmy, retreat, recruit) | rules-test "Gloamriders never fly into a region with Dawn pieces", "an army entering drives lone Gloamriders back"; fuzz invariant "mixed sides" | **FIXED** |
| 40 | Field battle: one die per unit up to 5, hits on 5+, leaders re-roll misses (cap 5) | combat `armyStrength`, `rollSide` | rules-test "field battle: 5s hit", "leader re-rolls capped at 5" | PASS |
| 41 | City / fortification: attacker needs 6s in round 1 | combat `resolveRound` fortBonus | rules-test "city: attacker needs 6 in round 1" | PASS |
| 42 | Stronghold: defender may fall back behind the walls; max 5 units inside | combat `startBattle` choose, `intoWalls` | rules-test "stronghold defender may fall back", "at most 5 units behind the walls" | PASS |
| 43 | Siege: stormer hits on 6, one round unless an elite steps down to press on | combat `resolveRound`, stage extend | rules-test "siege: attacker needs 6", "siege lasts one round unless an elite presses on" | PASS |
| 44 | Sortie: the garrison attacks the besiegers as a field battle | combat `startBattle` sortie | rules-test "sortie is a field battle" | PASS |
| 45 | A garrison comes out when its besieger leaves or is destroyed | engine `releaseSiege` (moveArmy, card hits), combat `endBattle` | rules-test "the garrison comes out when the besieger leaves"; fuzz invariant "siege>5" | **FIXED** |
| 46 | A garrison destroyed by a card: the besieger takes the settlement | effects `effectMove` ehit | rules-test "a garrison destroyed by a card: the besieger takes the settlement" | **FIXED** |
| 47 | Casualties: one hit regular / elite to regular; two hits remove an elite (the owner chooses: row 70) | combat `casOne`, `casAuto` | rules-test "one hit turns an elite into a regular", "two hits remove an elite" | PASS |
| 48 | Dawn losses gone for good, Gloam losses back to reserve | engine `loseUnit` | rules-test "Dawn losses are gone, Gloam losses return to reserve"; fuzz unit conservation | PASS |
| 49 | Leaders and characters fall with their last unit; Dawn leaders alone fall | combat `wipe`, engine `clean` | rules-test "Dawn leaders without units fall" | PASS |
| 50 | After each round: attacker may stop; else defender may retreat to a free neighbour (never into the enemy) | combat `battleMoves` cont/retreat, `retreatTargets` | rules-test "retreat never into the enemy" | PASS |
| 51 | Winner may advance; entering an enemy settlement captures it | combat `advance`, engine `capture` | fuzz (captures every game); rules-test "VP count" | PASS |
| 52 | Combat cards: one per side per round, initiative order (defender first on ties) | combat `cardOps` | cards-test combat halves 96/96 | PASS |
| 53 | "Cancel the enemy combat card" works whatever the initiative (it failed when the other card went first) | combat `cardOps` | rules-test "a cancel card cancels a lower-initiative card too", "two cancels..." | **FIXED** |
| 54 | Siege Ladders (Gloam card) helps only a Gloam stormer (helped Dawn stormers too) | combat `resolveRound` needA | rules-test "Gloam Siege Ladders do not help a Dawn stormer", "Siege Ladders: a Gloam stormer hits on 5" | **FIXED** |
| 55 | "Hit on 5+ in a siege" cards only for the stormer (defender could waste them) | combat `combatOK` | rules-test "hit-on-5 siege card: stormer only", "siege cards not playable in a field battle" | **FIXED** |
| 56 | Card play: die type must match (Event plays any), precondition must hold, table cards stay until their condition | engine `playable`, effects `cardPre`, `tableEndOfTurn` | cards-test 96/96 (each card played from a real state) | PASS |
| 57 | Each of the 96 event cards does what its text says | effects `autoOp`, `effectMove` | cards-test event halves 96/96 | PASS |
| 58 | 96 cards conserved (deck + hand + table + discard + in battle) | engine `checkInvariants` | fuzz invariant "cards" | PASS |
| 59 | Military victory 10 / 4 VP at the end of the turn | engine `checkMilitary` in `endActions` | rules-test "10 VP wins", "Dawn wins at 4 VP" | PASS |
| 60 | Taint 12: Gloam wins at once | engine `checkRingWin` | rules-test "12 taint: Gloam wins" | PASS |
| 61 | Kiln (5th road step): Dawn wins at once | engine `checkRingWin` | rules-test "fifth road step unmakes the Crown" | PASS |
| 62 | Track bounds: taint 0-12, road -1..5, politics 0-3, lamps total 3, reserves >= 0 | engine `checkInvariants` | fuzz (every move) | PASS |
| 63 | Legal-move list never empty unless the game is over (no softlock) | engine `checkInvariants` | fuzz (every move) | PASS |
| 64 | Undo returns the exact state; save/load round-trips exactly (all state in one JSON-safe G) | engine design (no hidden state) | fuzz: snapshot, restore, replay = identical JSON every move | PASS |
| 65 | Hints/coach come from the same rules code (AI.move on a copy, always a legal move, state untouched) | ai.js `AI.move`, ui coach | rules-test "hint move is always a legal move", "hint leaves the game state untouched" | PASS |

| 66 | Standard Watch tiles: Watch x4, 3 x3, 2 x2, 2+reveal, 1 x2, 1+reveal x2, 0+reveal x2 (was 0 x2 without reveal, one 2, two 2+reveal) | data.js `HUNT_STD` | rules-test "standard watch tiles: Watch x4, ..." | **FIXED** (fidelity pass 11 Dec) |
| 67 | Drawn tiles stay out of the cup; Watch tiles and special tiles go back only when the Embassy enters the Furnace Road; an empty cup refills with standard tiles | engine `enterRoad`, `drawTile` | rules-test "drawn Watch tiles stay out at the end of the turn", "Watch tiles come back to the pool on the Furnace Road" | PASS |
| 68 | A revealed Embassy draws one tile for each Court stronghold it leaves, passes through or enters (fewest-stronghold path); was start and end region only | engine `strongPath`, `placeRevealed` | rules-test "revealed path: leaving a Court stronghold counts", "a revealed Embassy leaving a Court stronghold draws one Watch tile" | **FIXED** |
| 69 | Night Court Lamp may turn a die into the Watch (the die goes to the Watch box); the Empire Lamp never makes a plain March face (Empire dice have none) | engine `validMoves` lamp, `performMove` lamp | rules-test "Night Court Lamp: any face, the Watch included", "a Lamp turned to the Watch puts that die in the Watch box", "Empire Lamp: no plain March face" | **FIXED** |
| 70 | Each side chooses its own casualties, attacker first (skutatos, cataphract steps down, or a cataphract for 2 hits); was automatic | combat `casualties`, `casOpts`, tab2 loss tokens | rules-test "casualties: the owner chooses ...", "two hits remove one cataphract when chosen", "one hit steps a cataphract down" | **FIXED** |
| 71 | An army may split when it marches (all, all but one, or half; skutatoi stay behind first); was all or minus one, and the table always moved all | engine `splits`, tab2 split tokens | rules-test "army split: all, all but one, or half march", "skutatoi stay behind first" | **FIXED** |

**Total: 71 / 71 PASS (9 rows fixed in the 1 Dec audit, 5 more in the fidelity pass of 11 Dec, see REAL-GAME-DIFF.md).** Simplifications kept on purpose are listed in rules-notes.md ("Simplified on purpose").
