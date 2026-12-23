# The 25 published adventures: what is public, what our engine lacks (22 Dec 2026)

> **Built on 22 Dec 2026.** All 25 are in: data `src/pub.js`, rules engine `src/pubrules.js`, campaign and events `src/pubcamp.js` + `src/pubevents.js`, tests `test/pub.test.js` + `test/pubcamp.test.js`.
> What is published, what is ours and what is still open: `coverage.json`. Corrected since this plan was written: chest 14 is 3 coins (not "loot 3"); the 32 goal conditions and most adventure goals ARE public;
> one lost ward lamp loses adventure 24 (player report; the open data says 2); foes that arrive always act the same round (rule book p. 17, 25).

For the next task. The numbers below were written out by a script from the public data files; foes carry OUR ids (src/foes.js). Names, story, wording and
pictures are to be written by us. `n` = normal, `e` = elite; three values = 2 / 3 / 4 heroes. C = number of heroes, L = adventure level.

## What is public and what is not
| Part | Public? |
|---|---|
| Foes per room and party size, hit points of things to break, chests by number, rewards, which adventure opens which | yes, below |
| Rules that place foes, open rooms, or lose the adventure | yes, below (as numbered rules) |
| Chest contents (16) | yes, below |
| Foe variants and the small starter decks | yes, below |
| City events: 22 cards, 2 choices each, effects by kind and amount | yes, in the same data folder; not copied here |
| Goal of each adventure | 23 Dec: 17, 18, 23, 24, 25 found in the forum and built; 10, 13, 14, 16 found nowhere, see coverage.json. Before: a win is only stated for 12 and 20. The others are ours to read off the rooms; ask or look them up, do not guess silently |
| Maps: tile shape, hexes, where foes, doors, traps, obstacles, coins and marks (A, B, C, sections 1, 2) lie | NOT in the data. Only room order is known. Find a public picture per map or draw our own and say so |
| Traps, hazards, difficult ground: number and place | NOT in the data |
| Section texts (what happens at marks 1, 2, 3) | NOT in the data, only the foes that appear |
| Special rules in words beyond the list below | NOT complete in the data |
| Battle goals: 32 cards, each worth 1 check | names and value only; the conditions are not in the data (ours: 5 public kinds, 27 our own) |

7 and 8 both open 9 when won.

## What the engine lacks
| Needed by | Missing | Nearest thing we have |
|---|---|---|
| 1 to 3 | starter decks: one card for the first fight, then 4-card decks (below); starter foes without extras | `D.MON[k].deck`, 8 cards; needs a deck per adventure |
| 1, 2 | no level bonus for gold / XP | none |
| 5, 7, 8 | a boss that starts hurt (C x 4 or C x 2) and the adventure is LOST when it is healed to full | event `bosshp` fires going down only |
| 4, 12, 15, 21 | rule "when thing X breaks, place foes at mark Y", per party size | event `obj` counts broken things, `spawn` places ONE foe, same for every party size |
| 11, 12, 15, 16 | rule "room opens when ..." instead of by a door | `gate` opens a barred door |
| 13, 15, 17, 24 | foes that come every round while a thing or foe stands, or on odd / even rounds | `reinf` (hold-out goals only), event `round` fires once |
| 16, 23, 24 | waves: the next group comes when the board is empty | none; `kills` counts single foes |
| 18 | chest opened -> a foe comes; C chests opened -> two more | event `chest` + `spawn`, one foe |
| 20 | 12 spots to search, each with its own result; win when 5 goods are found | `loot` goal with chests; no result per chest |
| 21 | a room that hurts for L/2 per hex; foes with a high shield until another foe falls | brine and candle rules by region |
| 22 | a boss that loses C/2 hit points a round and is shared by both sides' plans; foes that cannot move | none |
| 10 | traps that walk each round | none |
| 14 | a foe next to another kind turns into a third kind | none |
| 11, 13, 25 | lost when ANY hero is exhausted; 14, 22, 24: lost when ONE named hero is | our goals end when ALL are out |
| 24 | lost when 2 of 3 things of OURS are broken; foes attack things | `protect` guards a figure |
| 16 | foes that leave another foe behind when they die (variants C1, C2) | `boomN` hurts neighbours only |
| all | hit points of things as a formula of C and L | `obj` has `hp + per x C`, no L |
| after 3 | one city event after every won adventure, 22 cards by the public effects | 22 events of our own, same rhythm |
| all | rewards by the list (shop groups after 2, 9, 15 are in: `D.SHOP_AT`) | our own reward list; `D.SHOP_START` opens i01 to i13 from the start, published: after 2 |
| 14, 19, 20, 22 to 25 | side adventures bound to one hero | `unlockIf` flags |

Proposal: one small rule table per adventure, `rules: [{when, foes, place, open, end}]`, read by one function next to `W.fire` in src/regions.js; it covers every row that says "place" or "open".
Our 34 own adventures stay: put them behind "House adventures", like the two house heroes.

## Chests
1: 10 XP. 2: i31. 3: 15 XP. 4, 7, 9, 12, 13: 5 gold. 5, 15: a goal check. 6: 10 gold. 8: 3 damage and Poison. 10: i27. 11: i30. 14: loot 3. 16: i14.

## Foe variants and starter decks (number: what it does; * = shuffle)
- First fight, bandit: 50* m+0 a+0.
- Starter bandit: 85* push 1 every neighbour, a+1 r2; 36 m+0 a-1 r2; 59 a+0 r2 two targets; 50 m+0 a+0. Four texts of extra help on these cards are not in the numbers.
- Starter acolyte: 46 a+1 r2 Muddle; 19 m+0 a-1 Curse; 77 m-1 a-1 Poison; 27* heal self 1, m+1, a-1 r2.
- Starter spider: 33 jump m+1, a+0 two targets; 18 jump m+1, a-1 with its bonus for friends beside the target; 58 m-1 a+1 Stuck; 43* jump m+1, a-1 every neighbour.
- Spider, variant A (21): normal spider with lower hit points (1 2 3 3 4 5 6 9, elite 2 4 6 7 10 12 13 17), Shield L+2, and whoever attacks it takes L damage.
- Bandit, variant B (22): does not move. 85* push 1 every neighbour, a+1 r2; 36 a-1 r4; 59 a+0 r3 two targets; 50 a+0 r3; 30* heal self 3; 70 a-1 r3 Disarm; 77 a+0 r3 Wound; 20 a+0 r4 and a trap.
- Mother, variant C1 (16): when it dies a normal bat stands there. C2: bursts as usual and an elite hush stands there. Hit points and attack as the plain one.

## The adventures
### 1
- Opens: 2. Reward: no level bonus for gold and XP.
- Room 1 (start): bandit (first-fight deck) 3n+1e / 5n+1e / 2n+4e
### 2
- Opens: 3. Reward: 25 gold each, shop gets i1–i13, no level bonus for XP.
- Room 1 (start): bandit (starter deck) 3n / 3n+1e / 4n+1e; leads to 2
- Room 2: bandit (starter deck) 2n / 3n / 2n+1e; chest 14
### 3
- Opens: 4. Reward: 1 perk, city events begin (cards 1 to 22).
- Room 1 (start): acolyte (starter deck) 2n / 1n+1e / 1n+1e; leads to 2
- Room 2 [section 1]: spider (starter deck) 2n, acolyte (starter deck) 1n / 2n / 2n+1e; chest 10; leads to 3
- Room 3 [section 2]: spider (starter deck) 1e, acolyte (starter deck) 1n / 2n / 1n+1e
### 4
- Opens: 5. Reward: item i14.
- Room 1 (start): ogre 1n / 2n / 2n, acolyte 2n+1e / 1n+2e / 2n+3e; things: 4 standing stone; chest 16
- Things to break: 4 x standing stone C+1 HP
- Rule 1: at once, 2 x standing stone gone: place acolyte 1n at mark B; acolyte 1e at mark B; acolyte 0 / 2n / 0 at mark C; acolyte 0 / 0 / 1n at mark C; acolyte 0 / 0 / 1e at mark C
- Rule 2: at once, standing stone gone: place ogre 1n at mark A; acolyte 2n at mark A; ogre 0 / 1n / 1n at mark B; acolyte 0 / 0 / 1e at mark C
### 5
- Opens: 6. Reward: 25 XP each.
- Room 1 (start): thrall 2n / 3n / 2n+1e; leads to 2
- Room 2: thrall 1n / 2n / 1n+1e, acolyte 1e; chest 9; leads to 3
- Room 3 [section 1]: BOSS engine 1, acolyte 2n / 1n+1e / 2e
- Rule 1: at once, BOSS engine on the board: BOSS engine starts with / takes C x 4 damage
- Rule 2: at once, after the rule above (1) and BOSS engine at full hit points on the board: **lost**
### 6
- Opens: 7, 8. Reward: 1 goal check.
- Room 1 (start): ooze 2n / 1n+1e / 2e, mother 2n+1e / 2n+2e / 2n+3e; things: 4 growth; leads to 2
- Room 2: ooze 2n / 1n+1e / 2e, mother 1n+1e / 2n+1e / 2n+2e; things: 3 growth
- Things to break: 7 x growth (1+L) x C HP
### 7
- Opens: nothing; closes 8. Reward: 20 XP each.
- Room 1 (start): rat 1n+1e / 1n+2e / 3n+2e, acolyte 1e / 1n+1e / 2e; leads to 2
- Room 2: rat 2n+1e / 2n+2e / 2n+3e, acolyte 2n / 1n+1e / 2e; chest 12; leads to 3
- Room 3 [section 1]: BOSS engine 1, acolyte 2n / 1n+1e / 2e
- Rule 1: at once, BOSS engine on the board: BOSS engine starts with / takes C x 2 damage
- Rule 2: at once, after the rule above (1) and BOSS engine at full hit points on the board: **lost**
### 8
- Opens: nothing; closes 7. Reward: 20 XP each.
- Room 1 (start): thrall 2n / 3n / 4n, acolyte 2n+1e / 2n+2e / 4e; chest 4; leads to 2
- Room 2 [section 1]: BOSS engine 1, acolyte 2n / 1n+1e / 2e
- Rule 1: at once, BOSS engine on the board: BOSS engine starts with / takes C x 2 damage
- Rule 2: at once, after the rule above (1) and BOSS engine at full hit points on the board: **lost**
### 9
- Opens: 10. Reward: 20 XP each, shop gets i15–i20.
- Room 1 (start): BOSS abbot 1, acolyte 2n / 1n+1e / 2e; leads to 2
- Room 2: acolyte 1n / 2n / 2n; leads to 3
- Room 3: acolyte 1e / 1n+1e / 2n+1e; leads to 4
- Room 4: acolyte 1n+1e / 2n+1e / 2n+2e; chest 1
### 10
- Opens: 11, 12. Reward: 15 XP each.
- Room 1 (start): ooze 3n+1e / 4n+2e / 2n+4e; leads to 2
- Room 2 [section 1]: ogre 1n+1e / 2n+1e / 2n+2e; leads to 3
- Room 3 [section 2]: ooze 1n+1e / 2e / 2e, thrall 1n / 2n / 3n; chest 8
- Rule 1: round start, room 2 open: traps at one mark move one hex down the map
- Rule 2: round start, room 3 open: traps at the other mark move one hex toward the nearest hero
### 11
- Opens: 13, 19; closes 12. Reward: item i28.
- Room 1 (start): ooze 1n / 1n / 1e, spider 2n+1e / 3n+2e / 2n+3e; leads to 2
- Room 2: ooze 1e / 3n / 2n+1e, spider 2n / 2n+1e / 2n+2e, rat 1e; leads to 3
- Room 3 [section 1]: rat 2n+2e / 3n+3e / 2n+5e; leads to 4
- Room 4 [section 2]: no foes
- Rule 1: at once, room 4 open: place spider 1n / 1n / 1e at mark B; spider 1n / 1n / 1e at mark B; spider 1n / 1e / 1e at mark C; spider 1n / 1e / 1e at mark C
- Rule 2: at once, any time a hero exhausted: **lost**
### 12
- Opens: 14, 18; closes 11. Reward: item i28.
- Room 1 (start): no foes; things: 1 pillar, left A, 1 pillar, right A, 1 pillar, left B, 1 pillar, right B
- Room 2 [section 1]: wight 2n / 3n / 4n, monk 4n / 2n+2e / 4e; things: 1 pillar, left C, 1 pillar, right C
- Things to break: 4 x pillar (1+L) x C HP; 2 x pillar (3+L) x C HP
- Rule 1: at once, pillar, left A gone: place wight 1n / 1e / 1e at mark A
- Rule 2: at once, pillar, right A gone: place wight 1n / 1e / 1e at mark A
- Rule 3: at once, pillar, left B gone: place wight 1n / 1n / 1e at mark B
- Rule 4: at once, pillar, right B gone: place wight 1n / 1n / 1e at mark B
- Rule 5: at once, pillar, left A gone and pillar, right A gone and pillar, left B gone and pillar, right B gone: open room 2
- Rule 6: room 2 open and pillar, left C gone and pillar, right C gone: **won**
### 13
- Opens: 15. Reward: 1 goal check.
- Room 1 (start): ooze 2n / 1n+1e / 2e, bat 2e / 3e / 4e; leads to 2
- Room 2: bat 2n+1e / 2n+2e / 4e, acolyte 1n+1e / 3n+1e / 2n+2e; chest 5; leads to 3
- Room 3 [section 1]: ooze 1n+1e / 2n+1e / 2n+2e, acolyte 2n / 1n+1e / 2e
- Rule 1: round start, ooze A on the board: place bat 1n / 1e / 1e at mark A
- Rule 2: at once, any time a hero exhausted: **lost**
### 14
- Opens: 15. Reward: 1 goal check.
- Room 1 (start): spider 2n+1e / 3e / 4e, acolyte 1e / 1n+1e / 2e; leads to 2
- Room 2: spider 2n+2e / 1n+5e / 8e, acolyte 2n+1e / 1n+2e / 3e; chest 15
- Rule 1: round start, round after 1: place bat 1e; a new elite bat for each normal, two for each elite spider next to an acolyte; that spider dies
- Rule 2: at once, any time one named hero (ringer) exhausted: **lost**
### 15
- Opens: 16. Reward: 10 gold each, shop gets i21–i26.
- Room 1 (start): acolyte 1n / 1e / 1e; things: 1 table C; leads to 2
- Room 2: acolyte 3n / 2n+1e / 3e; things: 2 table A, 1 table B; leads to 3
- Room 3 [section D]: acolyte 2n / 1n+1e / 2e; things: 2 table A, 1 table B, 1 table C
- Things to break: 6 x table round up ((2+L) x C/2) HP
- Rule 1: round start, table A on the board: place hush 1n for each one still standing at mark A
- Rule 2: round start, table B on the board: place hush 0 / 1n / 1n for each one still standing at mark B
- Rule 3: round start, table C on the board: place hush 0 / 0 / 1n for each one still standing at mark C
- Rule 4: at once, room 2 open and table A gone and table B gone: open room 3
- Rule 5: acolyte on the board: place bat 1e; one for each hush within 3 of an acolyte; that hush is stunned
### 16
- Opens: 17. Reward: 15 XP each, item i29.
- Room 1 (start): no foes; leads to 2
- Room 2 [section 1]: no foes; leads to 3
- Room 3 [section 2]: no foes
- Rule 1: round start, round 2: place mother 0 / 3n / 3e at mark A; mother 4n / 4e / 4n at mark B; mother 2e / 0 / 2e at mark C; mother 0 / 1n / 1e at mark D
- Rule 2: round start, round after 2 and every foe gone: open room 2
- Rule 3: at once, room 2 open: place mother (variant C1) 0 / 3e / 3n at mark A; mother (variant C1) 4n / 0 / 4e at mark B; mother (variant C1) 0 / 2n / 0 at mark C; mother (variant C1) 1e / 1n / 1n at mark D
- Rule 4: round start, room 2 open and every foe gone: open room 3
- Rule 5: at once, room 3 open: place mother (variant C2) 0 / 3n / 3n at mark A; mother (variant C2) 4n / 4n / 4e at mark B; mother (variant C2) 2n / 2e / 2e at mark C; mother (variant C2) 1e / 1n / 1n at mark D
### 17
- Opens: nothing. Reward: 30 gold each, 25 XP each.
- Room 1 (start): ghoul 2n+1e / 2n+2e / 4e; leads to 2
- Room 2 [section A]: bat 2n / 1n+1e / 2e, ghoul 1e / 1n+1e / 2n+1e; leads to 3
- Room 3 [section 1]: BOSS unlit 1; chest 3
- Rule 1: round start, round odd and room 3 open: place ghoul 1n / 1n / 1e at mark C
- Rule 2: round start, round even and room 3 open: place ghoul 1n / 1e / 1e at mark C
### 18
- Opens: nothing. Reward: 10 XP each.
- Room 1 (start): no foes; leads to 2, 3, 4, 5
- Room 2: no foes; chest 7
- Room 3: no foes; chest 6
- Room 4: no foes; chest 2
- Room 5: no foes; chest 13
- Rule 1: at once, chest 2 opened: place ogre 1e at mark A
- Rule 2: at once, chest 6 opened: place ogre 1e at mark A
- Rule 3: at once, chest 7 opened: place ogre 1e at mark A
- Rule 4: at once, chest 13 opened: place ogre 1e at mark A
- Rule 5: at once, opened chests = C: place ogre 1n / 1n / 1e at mark B; ogre 1n / 1e / 1e at mark B
### 19
- Opens: nothing. Reward: item i31.
- Room 1 (start): bandit 1n, rat 1n+1e / 2n+1e / 2n+3e; leads to 2
- Room 2: mother 2n+1e / 1n+3e / 4e, bandit 1n, rat 0 / 1n / 2e; things: 2 nest; leads to 3
- Room 3: mother 2n+1e / 3n+1e / 4e, bandit 1n, rat 2n / 1n+2e / 3e; things: 1 nest; leads to 4
- Room 4: mother 2n+2e / 3n+3e / 6e; things: 1 nest; leads to 4
- Things to break: 4 x nest (1+L) x C HP
### 20
- Opens: nothing. Reward: 10 gold each.
- Room 1 (start): thrall 2n / 1n+1e / 2n+1e; things: 1 search spot A, 1 search spot B, 1 search spot C, 1 search spot D, 1 search spot E, 1 search spot F, 1 search spot G, 1 search spot H, 1 search spot J, 1 search spot K, 1 search spot L, 1 search spot M
- Things to break: 12 x search spot 1 HP
- Rule 1: round start: a searched spot is used up
- Rule 2: at once, search spot A gone: one of the lost goods is found
- Rule 3: at once, search spot B gone: place mother 2n / 0 / 2e at mark B; mother 0 / 1n / 0 at mark B; mother 0 / 1e / 0 at mark B
- Rule 4: at once, search spot C gone: place ooze 2n / 0 / 2e at mark C; ooze 0 / 1n / 0 at mark C; ooze 0 / 1e / 0 at mark C
- Rule 5: at once, search spot D gone: place spider 3n / 0 / 3e at mark D; spider 0 / 1n / 0 at mark D; spider 0 / 2e / 0 at mark D
- Rule 6: at once, search spot E gone: one of the lost goods is found
- Rule 7: at once, search spot F gone: item i32 is found
- Rule 8: at once, search spot G gone: place mother 2n / 0 / 2e at mark G; mother 0 / 1n / 0 at mark G; mother 0 / 1e / 0 at mark G
- Rule 9: at once, search spot H gone: one of the lost goods is found
- Rule 10: at once, search spot J gone: one of the lost goods is found
- Rule 11: at once, search spot K gone: place ooze 2n / 0 / 2e at mark K; ooze 0 / 1n / 0 at mark K; ooze 0 / 1e / 0 at mark K
- Rule 12: at once, search spot L gone: place thrall 1n / 1e / 1e at mark L
- Rule 13: at once, search spot M gone: one of the lost goods is found
- Rule 14: at once, search spot A gone and search spot E gone and search spot H gone and search spot J gone and search spot M gone: **won**
### 21
- Opens: nothing. Reward: 15 gold each.
- Room 1 (start): no foes; leads to 2, 3, 4
- Room 2 [section 1]: no foes; things: 5 table
- Room 3 [section 2]: thrall 1n / 1n / 1e; leads to 5
- Room 4 [section 3]: thrall 1n / 1n / 1e, spider (variant A) 2e / 3e / 4e
- Room 5: thrall 1n / 1e / 1e; chest 11
- Things to break: 5 x table (2 x C)-1 HP
- Rule 1: at once, room 2 open and table gone: place thrall 1n / 1e / 1e; the new thrall stands where the last table broke
- Rule 2: at once, room 4 open and thrall 3 gone: spider (variant A) becomes a plain spider
- Rule 3: round start, room 5 open and thrall A on the board: in the room of thrall A heroes take half the level (rounded down) for each hex they enter
### 22
- Opens: nothing. Reward: item i33.
- Room 1 (start): spider 2e / 4n+1e / 2n+3e, BOSS matron 1, bandit (variant B) 2n / 1n+1e / 2e
- Rule 1: round start, round after 1: BOSS matron starts with / takes round down (C/2) damage; place spider 2n / 0 / 2e; spider 0 / 1n / 0; spider 0 / 1e / 0
- Rule 2: at once, any time one named hero (warden) exhausted: **lost**
### 23
- Opens: nothing. Reward: item i34.
- Room 1 (start): mother 2n+2e
- Rule 1: round start, mother gone: place spider 2n at mark C; bandit 1e at mark B
- Rule 2: round start, after the rule above (1) and spider gone and bandit gone: place ogre 1e at mark D
### 24
- Opens: nothing. Reward: item i35.
- Room 1 (start): hush 2n / 3n / 4n, thrall 2n / 3n / 2n+1e; things: 3 lamp ward
- Things to break: 3 x lamp ward (2xL)+4 HP
- Rule 1: at once, 2 x lamp ward gone: **lost**
- Rule 2: round start, every foe gone: place hush 2n / 2n / 2e at mark A; hush 2n / 2e / 2e at mark B; thrall 1n / 1e / 1e at mark C
- Rule 3: round start, after the rule above (2) and thrall gone: place thrall 1n / 1e / 1e at mark C; thrall 2n / 2n / 2e at mark D
- Rule 4: at once, any time one named hero (lamp) exhausted: **lost**
### 25
- Opens: nothing. Reward: item i36.
- Room 1 (start): monk 1n / 2n / 2n; things: 2 pillar; leads to 2
- Room 2: monk 1n / 1n / 2n, bandit 1n / 2n / 2n, rat 2n+1e / 5n / 2n+3e; things: 4 pillar; leads to 3
- Room 3: monk 1e / 1n+1e / 2n+1e; things: 2 pillar; leads to 4
- Room 4: monk 1n / 1n / 2n, rat 2n+1e / 1n+3e / 4e; things: 4 pillar
- Things to break: 12 x pillar L+C HP
- Rule 1: at once, any time a hero exhausted: **lost**
