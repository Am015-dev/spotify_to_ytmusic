# BOX-CHECK: Hoardbreakers against the published box

Read on 22 Dec. Counts of ours: script over `src/data.js`; `d:` = line in src/data.js, `e:` = line in src/engine.js (22 Dec, before any later edit). `#n` = number printed on the
published card (1 to 200), so every card can be found again without its name.

**Sources.** BOOK = the published rule book (16 pages, PDF). BOOK-T = the published adventure book, read in two fan translations that agree except where noted. LIST = public card index,
one page per card, checked for completeness: numbers 1 to 195 are all there (196 to 200 are the turn reminders). NOT FOUND = no public source; nothing guessed.
Marks: same / different / fewer / missing. "Same" = same function and numbers.

## 00. State after slices 3 and 5 to 9 (22 Dec, evening)
This block is newer than the tables below; they stay as the list of what the box holds. Published function, printed numbers, own names. Tests: `node road-test.js` (one check a rule), `node box-test.js`.
| Slice | Built | Where |
|---|---|---|
| 3 villains | storm caller = `caller`, floating eye = `eye` with its five rays (`D.RAYS`), swamp maw = `maw`; printed cards for captain, two-stage beast (`statue`, armour 13 then 15) and dragon (12 hit points, 6 experience, 2 x 2, may lean over walls); push, pull, blown along the arrow, lost treasure; only the small warlord and the dragon go for most hit points | data.js `D.MON`, engine.js `moved`, `E.order` |
| 5 things | altar and gate stand as figures with 5 hit points and armour 12, any blow counts; tokens on spaces, taken from the space or the next one at any time; heroes leave one by one (`h.off`); five candles; 33 treasure tokens; prices | `gain`, `leave`, `E.mayLeave`, `D.TOKENS`, `D.GOLD` |
| 6 chambers | all 14 published cards. Families draw once more, villain on the gate tile, tunnel or ladder behind a room | `D.ROOMS`, `chamber` |
| 7, 8, 9 adventures | all 13, full stack of 22, goal at tile 9 to 12 (No 1: tile 7, No 9: tunnel as tile 13, No 12: first gate at 1 to 8); villagers with their die; both campaigns with tokens, market, six boons, second chance, change of powers | `D.ROADS`, `folkAct`, camp.js, `D.BOON` |

Readings where the source leaves room, all in one place:
- "Drawn once more": the first monster goes away, the second one stays, whatever it is.
- Lightning of the storm caller: damage only, no blowing. A blown hero stays when the arrow side has no way through, or the tile has no arrow (ways in, rooms).
- Two guards in the vault: two cards for the hero who finds it (one of the two translations says one card).
- From the alarm in No 3 on: exactly one encounter every villain phase, also after a white arrow.
- A boon against a family is offered when such a monster has been put down; used, figure and card go away and nobody comes instead.
- A first loss in No 13: the same chamber again with one surge; the surges stay at one from then on.
- The laid door tiles in No 5 and all layouts are ours, as everything in section 13.

Prices: 31 of 33 from search summaries of a public card index, not seen on the cards or the pages themselves; one of them is disputed. The prices of #134 and #149 are ours. Numbers of villager #189: ours.
Slices 1, 2 and 4 (22 Dec, night): encounters 53 / 53, adventure encounters 4 / 4, treasures 33 / 33, powers 50 / 50 the same by function (`node count.js`, checked card number by card number). Sections 4 to 6 below list what was missing before.
| Slice | Built | Where |
|---|---|---|
| 1 encounters | six missing, three different; off the board (`h.off`: pit, time, away) | `ACT`, `vanish`, `comeBack` |
| 2 treasures | five missing, six different; one price list | `D.ITEMS`, `D.GOLD` |
| 4 powers | 25 missing, the half of #7, personal card fixed; tacks and thorns on spaces (`G.pins`), fire ball, eye | `D.POW`, `E.kind`, `E.rolls` |
| ours | "The Attic Box", off by default | `D.EXTRA` |

## 0. Result in one table
| Part | Published | Same | Different | Missing in ours |
|---|--:|--:|--:|--:|
| Heroes | 5 | 5 | 0 | 0 |
| Power cards | 50 | 24 | 1 | 25 |
| Monster kinds (3 cards, 3 figures each) | 10 | 10 | 0 | 0 |
| Villains | 7 | 1 | 3 | 3 |
| Encounters | 53 | 44 | 3 | 6 |
| Adventure encounters | 4 | 0 | 4 | 0 |
| Treasure kinds (33 cards) | 29 | 18 | 6 | 5 |
| Chamber cards | 14 | 3 | 5 | 6 |
| Boon cards | 6 | 0 | 0 | 6 |
| Villager cards | 5 | 0 | 0 | 5 |
| Adventures | 13 | 0 | 7 | 6 |
| Dungeon tiles (with the way in) | 41 | 41 by kind | layouts are ours | 0 |

The deck sizes in rules-notes.md all match, but size is not content: where something is missing, a card of our own sits in its place. `node count.js` cannot see that.

## 1. Counts
| Line | Published | Source | Ours | Verdict | What to do |
|---|---|---|---|---|---|
| Heroes; monster figures and cards | 5; 30 = 10 kinds x 3 | BOOK, LIST | 5, d:6-10; 10 kinds x 3, e:76 | same | - |
| Villain figures | 7, on 4 cards (two-sided) | BOOK | 7, d:79-86 | same number | section 3 |
| Normal tiles | 22 | BOOK | 22, d:94-101 | same | - |
| - long halls among them | number NOT FOUND | - | 2, d:101 | not checkable | keep |
| - black / white arrows | NOT FOUND | - | 10 / 12 | not checkable | owner can count his tiles |
| - with a door sign | at least 2, those white | BOOK-T | 7, five white | not checkable | owner can count |
| Special tiles | start tile (double, counts as two); 2 gates, each with 4 rooms + 1 large; 3 other ways in (battlefield, one for each gate set); 2 ways out (tunnel, ladder); 1 vault | BOOK | the same, d:102-111 | same | - |
| Extra tile | none | BOOK | bell cave, d:112 | ours extra | keep for our first game |
| Tile names | only the special ones are named in the books | BOOK | all named | ours | the names of plain tiles: NOT FOUND |
| Encounter cards | 53 | BOOK | 53, d:116-168 | same number | section 4 |
| - events that attack | 14 | LIST | 14 | 13 same, 1 different | " |
| - events | 18 | LIST | 18 | 16 same, 1 different, 1 missing | " |
| - curses | 8 | LIST | 8 | 6 same, 2 missing | " |
| - environments | 6 | LIST | 6 | 5 same, 1 missing | " |
| - hazards | 3 | LIST | 3 | 1 same, 1 different, 1 missing | " |
| - traps | 4 | LIST | 4 | 3 same, 1 missing | " |
| Adventure encounters | 4 | BOOK | 4, d:208-209 | all different | section 4 |
| Treasure cards | 33, items only (no blessings, no fortunes in this box) | BOOK, LIST | 33, items only | same number | section 5 |
| - three copies / two copies | healing x3 / charm x2, cure x2 | LIST | the same, d:190-192 | same | - |
| - price on every item | 300 to 2,000 gold | LIST | none | missing | slice 5 |
| Power cards | 50, ten a hero | BOOK | 50, d:14-64 | same number | section 6 |
| - at will / once / helping | 15 / 17 / 18 (two of the 17 are the personal cards #11, #41) | LIST | 20 / 15 / 15 | different | slice 4 |
| Chamber cards | 14 | BOOK | 14, d:177-181 | same number | section 7 |
| Boon cards | 6 | BOOK | 6, d:283-287 | other effects | section 8 |
| Villager cards | 5 | BOOK | 0 | missing | section 8 |
| Adventures | 13 | BOOK-T | 13, d:220-261 | 7 different, 6 missing | section 10 |
| Everything else outside the box | 3 free bonus adventures, 1 promo monster | LIST | 0 | see section 12 | after the box |

### Tokens (BOOK: component list, page 2)
| Token | Published | Ours | Verdict |
|---|--:|---|---|
| Hit points | in use, number NOT FOUND (not in the list) | number on the figure | same function |
| Surges | 5 | 1 to 3, one more by a gift, d:205 | same function |
| Conditions | 10, and only two kinds: poisoned, dazed | both, e:123 | same. Slowed and immobilized do not exist in this box |
| Encounter markers | 9 | 7 hazards and traps can lie | fewer: the spreading trap (#100) needs more than one of its own |
| Monster tokens | 7; at least some show a villain and are drawn blind for #180 | 0 | missing. What the others show: NOT FOUND |
| Treasure tokens | 33: gold from 100 to 500, five say "treasure card" (LIST) | 0 | missing. How many of each value: NOT FOUND |
| Closed doors | 8 | 8, d:173 | same. Split into open / trapped / locked: NOT FOUND, ours 3 / 2 / 3 |
| Villagers | 5 | 0 (lost miners are loads, d:213) | missing |
| Lost pack | 1 | 0 | missing |
| Time | 5 | 0 | missing |
| Shields (who belongs to the chamber) | 10 | flag `room`, e:158 | same function |
| Large gate marker | 1, with 5 hit points and armour 12 | Red Gate, d:215 | different: ours has no armour and no hit points |
| Altar marker | 1, with 5 hit points and armour 12 | 0 | missing |
| Item marker (flying carpet) | 1 | 0 | missing, see #145 |
| Caltrops | 3, each on one space | 3 uses on a whole tile, d:171 | different |
| Hero's shield 1, mirror images 3 | 4 | both, e:242, d:37 | same |
| Blades 5, fire ball stack 3, scout eye 1 | 9 | 0 | missing, see #5, #45, #50 |

## 2. Heroes and monsters
**Heroes** (LIST, d:6-10): armour, hit points, speed, surge value and the special gift of all five: same. Level 2 (+1 armour, +2 hit points, +1 surge value, one more once-only card, natural 20
does 1 more): same, e:55-57, e:224, e:239.
Set of cards at level 1 (LIST): one personal card, always there, + 1 helping + 2 at will + 1 once. Ours: same number, but e:234 lets a player leave the personal card out. **Different**: fix it
(personal: lunch, hymn, palm, fury, ember).

**Monsters** (LIST; armour, hit points, experience, each order in printed order, each blow, miss and condition): all ten **same**.
Claws at all, leap that dazes (#104-106) = bear d:77. Hammer guard that opens tiles (#107-109) = digger d:73. Babbler (#110-112) = murmur d:75. Floater with bite and grab (#113-115) = jelly d:74.
Poisoned dagger (#116-118) = cultist d:72. Small guard that opens tiles (#119-121) = newt d:69. Three at once (#122-124) = fiend d:76. Archer (#125-127) = archer d:70. Heavy club (#128-130) = brute d:71.
Poison bite (#131-133) = viper d:78.

## 3. Villains (LIST)
Armour / hit points / experience. The published hit points are the same for every number of heroes; ours are tuned per adventure (`hp:` in d:220-262). Use the printed ones in the published adventures.
| Published function | Ours | Verdict | What to do |
|---|---|---|---|
| Small warlord 17/6/5. Next to: +8, 2, then goes to any space within 1 tile. Within 1: steps up, +8, 2. Else 1 tile to the hero with most hit points | chief d:79 | same | - |
| Captain 16/8/5. Next to: +8, 1 and pushes 1 tile away. Within 1: thrown quills +8, 1 and poison, then steps up. Else closer | captain d:81: 17/6/5, +9 for 2, +7 for 1 and dazed | different | take the printed card |
| Two-stage beast 13/6/5. Next to: +8, 1, pushed 1 tile. Within 1: steps up, +10, 1 and dazed. At 6 damage it turns over: armour 15, beaten at 10 damage in all; within 1: steps up, all next to it +10, 2, thrown 2 tiles; within 2: runs up, +12, 3 and dazed; else 2 tiles closer | statue d:84: turns at the same point, armour 16 for both sides, other blows, 1 tile | different | take the printed card, second armour |
| Large dragon 16/12/6. Next to more than one hero: tail at each, +10, 1, pushed 1 tile. Within 1: bites the FARTHEST hero there, +10, 1, dazed, pulled next to it. Else 1 tile to the hero with most hit points. Brings its breath card (#184) into the next three encounters. May stand over walls if its middle is on floor | dragon d:86: 17/12/10, all on the tile +10 for 2, all within 1 +8 for 2, walks 2 | different | take the printed card |
| **Storm caller** 14/7/5. Within 1 tile of a tile with more than one hero: wind at each of them, +8, 1, blown 1 tile the way the tile's arrow points. One hero within 1: lightning, the same numbers. Else closer | witch d:83 has another job | **missing** | new card; the witch stays in our own adventures |
| **Floating eye** 17/9/6. A die picks the ray: 1-4 +8, 1 and a treasure is lost; 5-8 +8, 2, miss 1; 9-12 +8, 1 and dazed; 13-16 +8, 1 and poison; 17-20 +8, 1 and pushed 1 tile. Next to a hero: ray, then backs off. Within 3 tiles: ray at the hero with most hit points. Else closer | shade d:85 has another job | **missing** | new card with the ray table |
| **Swamp maw** 14/10/5. Next to: bites the hero with most hit points, +12, 3, miss 1. Within 2 tiles: arm, +10, 2, dazed, pulled next to it. Else closer | ogre d:82 has another job | **missing** | new card with a pull |
Also: ours sends EVERY villain to the hero with most hit points (e:250). Published: only the small warlord and the dragon; the other five go to the closest hero. Fix.

## 4. Encounters (LIST)
**Same function and numbers (44).** Attacks: bolt 117, blast 118, tremor 119, quake 120, spores 121, lurker 122, grasp 123, arrow 124, steam 125, reek 126, wire 127, spray 128, dream 129.
Events: ghost 130, fester 131, leap 132, heat 133, stray 134, swap 135, hurry 136, mend 137, thief 138, lost 139, call-deep / -tusk / -scale / -odd 140-143, scream 144, seen 145.
Curses: strap 148, jinx 149, rage 150, dread 151, shakes 152, marked 153. Environments: snipers 156, alarm 157, ring 158, glowwall 159, oiled 160. Hazard: cavein 162 (its text says "and each
turn", but it strikes once: shorten). Traps: darts 165, boulder 166, blades 167. (All d:)
Published choices that ours makes for the player: which card (ghost), which monster (hurry, mend, scream), which treasure (thief), which edge (stray). Low priority.

**Different (3)**
| # | Published | Ours | What to do |
|---|---|---|---|
| 83 | dazing bomb within 1 tile, then every guard (the two that open tiles) goes 1 tile towards the closest open edge | bomb d:116, first half only | add the second half |
| 70 | a treasure lies on any tile WITHOUT a hero; then one more encounter | pack d:146: lies on my own tile, no second card | put it on another tile, `more: 1` |
| 99 | poison for who walks in or starts there | vapour d:163, and also poisons everybody there at once (e:266) | drop the instant poison |

**Missing (6): function, and the card of ours that sits in its place**
| # | Kind | Published function | In its place |
|---|---|---|---|
| 73 | event | the bottom tile is laid at the closest open edge, a monster and a treasure lie on it | trade d:147 |
| 54 | curse | cage: -2 armour, you cannot move; you or a hero on your tile opens it with 10 or more instead of an attack | lead d:154 |
| 57 | curse | thrown out of time: your figure leaves the board, a monster stands in its space; at the start of your next turn you come back on any tile | loud d:155 |
| 59 | environment | poor finds: whoever finds treasure draws two and keeps the worse one | lamps d:161 |
| 98 | hazard | pit: +10, 2 damage to all on the tile, who is hit lies in it; 10 or more at the start of the turn gets him out, else he skips his hero phase | floor d:164 |
| 100 | trap | lava: each turn it spreads to one neighbour tile; everybody on a lava tile loses 1; disabling it removes all of it | pipe d:168 |

**The four adventure encounters.** None can be bought off (ours the same, `sure`). Effects all **different**:
| # | Published | Ours |
|---|---|---|
| 181 | the dragon lands on the tile with an open edge closest to the active hero; one more encounter | comes d:209: two noises |
| 184 | all within 1 tile of the dragon: +9, 3, miss 1; then goes back among the top three cards | breath d:209: +8, 2, miss 1, not shuffled back |
| 182 | one time token leaves the gate, the last one loses the game; one more encounter; then back on TOP of the deck (comes every time) | song d:208: one more push needed |
| 183 | a monster of the odd family appears beside the gate; back among the top three cards | flare d:208: 1 damage near the gate |

## 5. Treasures (LIST)
**Same (18 kinds, 20 cards)**: sword1 d:187, sword2 187, amulet 188, banner 188, buckler 188, boots 189, bracers 189, gloves 189, hammer 190, salve x3 191, tonic 192, swift 193, ringstar 193,
staff 194, book 194, edge 195, fang 195, picks 196 (ours also helps with locks and seals: published only traps).
**Different (6 kinds, 8 cards)**
| # | Published | Ours | What to do |
|---|---|---|---|
| 139 | three caltrops on three spaces of your tile, each hurts the monster that ends its move on it for 1 | tacks d:198: first three that enter the tile | place on spaces, or accept as a phone simplification |
| 147-148 | throw ANY die again | charm d:190: only my own missed attack | offer it for saves, traps, monster rolls |
| 149 | turns up a used power OR ITEM, then is itself used | pearl d:191: only powers | add items |
| 153-154 | ends a condition at any time | salts d:192: only in the own hero phase | offer it when poison or daze would bite |
| 162 | +2 armour, and every turn a free throw +6, 1 damage, 2 tiles | discus d:197: +1 armour, one throw | take the printed numbers |
| 166 | instead of an attack: a monster within 2 TILES becomes another; card is turned, can come back | frogs d:198: only on my tile, free action, gone after use | take the printed rule |

**Missing (5): function, and what sits in its place**
| # | Published function | In its place |
|---|---|---|
| 141 | quick crossbow: instead of MOVING, +4, 1 damage within 1 tile | flask d:200 |
| 144 | cloak: before you draw a monster for a new tile, the next player draws and keeps it instead | cloak d:201 (makes a hit miss) |
| 145 | carpet: a marker on a tile; instead of moving it flies 1 tile with everybody on it | rug d:199 (+2 speed) |
| 158 | scroll: a monster of your turn does not act; you place it within 1 tile and it strikes a monster next to it, +9, 1 | helm d:199 |
| 165 | wand: instead of an attack, all monsters on a tile within 1 go up to 2 tiles away; card is turned | horn d:201 |

## 6. Power cards (LIST)
**Same (24)**: cleric hymn, ward, glow, word (#1, 2, 4, 9); fighter lunch, rush, sure, grit, again (#11, 12, 14, 15, 18); paladin palm, dare, stand, oath, clear (#21, 22, 24, 27, 30);
rogue fury, jab, lucky, whirl, roll (#31, 32, 33, 37, 40); wizard ember, arc, frost, ball, mirror (#41, 42, 44, 46, 49). Small gaps: jab also shoves the monster 1 space; whirl ends with a free
place on the tile; word may also send villains away; ward and glow let the player pick the hero.
**Different (1)**: #7 thunder d:21, second half missing: one monster on your tile goes over to the player on the right.
**Missing (25): function.** In their place stand the 25 cards of our own, d:40-64.
| Hero | # | Kind | Published function |
|---|---|---|---|
| cleric | 3 | will | +6, 1; hit or miss: a hero on your tile walks 2 spaces |
| | 5 | once | five blades on five spaces of a tile within 2; each does 1 to a monster that stops there |
| | 6 | once | each friend on a tile within 1 who stands next to a monster strikes at will with +2; then the monsters are sent up to 2 tiles away |
| | 8 | help | at the start of any villain phase a hero within 2 tiles leaves the board; back on ANY tile at his next turn |
| | 10 | help | buying off an encounter costs 1 less for each hero on your tile |
| fighter | 13 | will | two blows at the same monster, +4, 1 each (ours: twice d:41, two dice, the better counts) |
| | 16 | once | jump next to a hero within 2 tiles, then +7, 3, miss 1 |
| | 17 | once | move, pull a monster from up to 2 tiles, +8, 3, miss 1 |
| | 19 | help | when any player draws an encounter: it counts as yours |
| | 20 | help | when a monster is placed: you and a hero on your tile may move |
| paladin | 23 | will | +8, 1; 1 more if you began the turn next to it |
| | 25 | once | one or two monsters next to you, +9, 3, miss 1 |
| | 26 | once | trade places with a hero within 2 tiles, then +8, 3, miss 1 |
| | 28 | help | when a monster within 1 tile acts: you step next to it and heal 1 |
| | 29 | help | when a blow aims at you and others: only you are hit, as if with a 20 |
| rogue | 34 | will | +7, 1 within 2 tiles; hit or miss: you set the monster on your tile or the next |
| | 35 | once | +7, 2, miss 1; then you stand up to 2 tiles further and strike at will again |
| | 36 | once | trade places with a hero within 1 tile, then +7, 3, miss 1 within 2 tiles |
| | 38 | help | a monster within 3 tiles goes to a tile beside it |
| | 39 | help | a trap or attack event that hits you misses; against a trap also a free try to stop it |
| wizard | 43 | will | move a monster within 1 tile by 1 tile; if it then stands next to another one, it strikes that one, +9, 1 |
| | 45 | once | fire ball of 3 tokens within 1 tile; rolls 1 tile instead of your move; each turn you may spend one for 1 damage to all monsters there |
| | 47 | once | +9, 3, miss 1 within 2 tiles; hit or miss: thrown up to 2 tiles |
| | 48 | help | until your next turn you are never the closest hero; blows at all still hit you |
| | 50 | help | an eye on a tile within 1; it moves 1 tile instead of you, and you may explore from its tile |

## 7. Chamber cards (LIST)
Common rule: the villain first, then every hero, starting with the active one, one monster, empty rooms first (e:150-158): same. No chamber card can be bought off: same.
| # | Published function | Ours | Verdict |
|---|---|---|---|
| 167 | the dragon and one monster a hero; beat the dragon | hoard d:177 | same (its villain differs, section 3) |
| 169 | the captain; beat him | den-captain d:177 | same (his card differs) |
| 171 | two monsters a hero, beat all | horde d:179 | same |
| 174 | small warlord; a monster that is not scaled is drawn once more; beat him | den-chief d:177 | different: no second draw |
| 175 | storm caller; drawn once more if not beast or tusk; beat him | den-witch d:178 | different villain, no second draw |
| 177 | swamp maw on the GATE tile, drawn once more if not odd, tunnel out behind a room; beat it AND leave | den-ogre d:178 | different: villain, place, draw, no way out |
| 178 | two-stage beast; drawn once more if not beast or scaled; beat it | den-statue d:178 | different: no second draw |
| 168 | floating eye; drawn once more if not odd; beat ALL of the chamber | den-shade d:179 | different: villain, draw, goal |
| 170 | elite: whoever draws a monster worth 1 draws once more; beat all | cells d:179 in its place | **missing** |
| 172 | altar, 5 hit points, armour 12; destroy it | camp d:180 | **missing** |
| 173 | ritual at the large gate, 5 hit points, armour 12, five time tokens; #182 on top of the encounters; destroy it in time | bears d:180 | **missing** |
| 176 | captives: each player a villager, the captain on the gate tile; beat all before the last villager dies | choir d:180 | **missing** |
| 179 | treasure token on every room mark, #181 among the next three encounters; leave with 2,000 gold | spoils d:181 | **missing** (players report that 2,000 is often not on the table: set the goal by the tokens laid) |
| 180 | unknown lord: a villain drawn blind; beat him | nest d:181 | **missing** |

## 8. Boons and villagers (LIST, BOOK-T)
Published boons are one use per adventure. Ours are story gifts (d:283-287): other effects, so all six functions are **missing**:
#190 and #195 before the first turn lay the top tile with no monster and no encounter. #191 a drawn monster of the deep folk is thrown away. #193 the same for a scaled one. #194 the same for a tusked one.
#192 between adventures five treasures are for sale instead of three.
Villagers, all **missing**. After each hero phase the player throws a die, it names the villager who acts; for monsters they count as heroes, and in a tie the monster takes the villager.
- #185 (die 1-5), 15 / 2 (armour / hit points): goes to the hero; next to a monster he punches, +2, 1.
- #186 (6-8), 13 / 2: goes to the hero; on a tile with an open edge he opens a tile from the bottom, with a monster; else runs to an open edge.
- #187 (9-12), 14 / 1: goes to the hero, else towards the way out. #188 (13-16), 15 / 2: attacks the nearest monster, +2, 1; else goes to the hero.
- #189 (17-20), numbers NOT FOUND: freezes when a monster is within 1 tile; else goes to the hero.

## 9. Rules
| Rule | Published (source) | Ours | Verdict, what to do |
|---|---|---|---|
| Players | 1 to 5; every adventure also solo with one or with all heroes (BOOK-T) | 1 to 5 heroes, companions | same |
| Start | next to the stairs; one treasure each; two surges (BOOK) | e:69-81 | same. Who starts is free in the book, ours always hero 1: fine |
| Tile stack | all 22, the goal tile shuffled with 3 tiles and put after the 8th: it comes as tile 9 to 12 (BOOK-T) | `size` 11 to 20, goal tile much earlier, d:220-262 | different: full stack in the published adventures |
| Hero phase | move + attack, attack + move, or two moves (BOOK) | e:181-182 | same |
| Moving | diagonal, not between two walls, through heroes, not monsters (BOOK) | e:22, e:44 | same |
| Counting tiles | straight, around walls (BOOK) | e:32 | same |
| Exploring | at an open edge: tile, monster on the mark; a kind I already hold is redrawn (BOOK) | e:128, e:143 | same |
| Long hall | one more tile; an encounter if either arrow is black (BOOK); a monster on both? NOT FOUND | both, e:148 | keep |
| Encounter | no tile laid, or a black arrow (BOOK) | e:193, e:347 | same |
| Villain phase order | encounter, all villains, then my monsters and traps as I got them; every figure of that name acts (BOOK) | e:196 | same |
| Closest hero in a tie | the active player chooses (BOOK) | the game chooses, e:246 | different, keep (less tapping) |
| Buying off | 5 experience, no change given; not later (BOOK) | e:64, e:195 | same |
| Environment | the new one replaces the old; if the new one is bought off the old stays (BOOK) | e:265, e:350 | same |
| Curse | lies on the hero until its line ends it (BOOK) | e:188 | same |
| Hazard, trap | marker on my tile, taken? draw again; acts with my monsters; trap stopped on 10 instead of an attack (BOOK) | e:194, e:257, e:161 | same |
| Poison, daze | 1 damage before the surge check, off on 10; daze: one action, off at the end (BOOK) | e:178, e:181, e:186 | same |
| At 0 | lies down, ignored, no more damage, up when healed; surge at the start of the turn; none left = lost (BOOK) | e:35, e:179 | same |
| Experience pile | the striker's card first, then clockwise (BOOK) | e:168 | same |
| Treasure | one a turn for a beaten monster, may be given away at once (BOOK) | e:172 | same |
| Bonuses | only one attack and one armour bonus from items (BOOK) | e:56, e:59 | same |
| Level 2 | natural 20 on an attack or trap roll, 5 experience (BOOK) | e:232, e:346 | same |
| Villain's experience | goes to the pile and can be spent (BOOK) | e:167 | same |
| Picking things up | from any space NEXT to it, any time in the hero phase, several at once; some adventures: at the end of the phase (BOOK, BOOK-T) | end of a move on the tile, no monster there, e:108 | different: allow "next to it" |
| Destroying a thing | it has armour and hit points, normal blows count, also blows at a whole tile (BOOK) | a die of 8 or 10 instead of a blow, e:163 | **missing**: needed for the altar and the gate |
| Leaving | end the hero phase on the stairs or ladder; from then on no hero phase, no tiles, no encounters, only my monsters act (BOOK) | all must stand on the exit tile together, e:106 | **missing**: single heroes leave |
| Chamber | gate, rooms at every open side, the large room again, card, filling (BOOK) | e:150 | same |
| Doors | token hidden, tried for free from beside it; open / trapped (1 damage to all beside it) / locked (10 instead of an attack) (BOOK); closed counts as wall (LIST) | e:146, e:162, tryDoor | same |
| Treasure tokens | in campaigns a token instead of a treasure card for a beaten monster (BOOK-T) | - | **missing** |
| Market | between campaign games three treasures are for sale at their price; powers may be swapped for the same kind (BOOK-T) | - | **missing** |
| Harder / easier | one / three surges; chosen / random powers (BOOK) | d:205, E.randomDeck | same, plus our own dials |

## 10. The 13 adventures (BOOK-T)
Unless noted: way in = start tile, goal tile = tile 9 to 12, loss = down without a surge. "Partly" = one piece of ours could be reused.
| No, heroes | Published goal | Special rules | Ours today | Verdict |
|---|---|---|---|---|
| 1, solo | find the tunnel out, beat the small warlord there, leave by its stairs | the way out is tile 7 | bell d:220: beat him at the bell, no leaving | different |
| 2, 2-5 | beat 12 monsters | beaten FIGURES are collected; each of the three-at-once counts; a card without figures left is thrown away | tails d:224: 8 to 23 by number of heroes, pairs on black arrows | different |
| 3, 1-5 | a lost pack from the vault | two guards in the vault (one of the two translations says one card); from then on every player draws an encounter at the start of each villain phase; win = guards beaten and pack in hand | none (vault d:247 is a gold hunt) | **missing** |
| 4, 1-5 | the unknown chamber: first gate, a chamber card from the whole deck gives the goal | 14 games in one | engine can draw a card (e:153), no adventure uses the whole deck | **missing** |
| 5, 2-5 | what is behind the doors: beat all in the secret chamber | battlefield start with two door tiles already laid; doors; a door also closes the second gate, the chamber #168 is filled only when it opens | toll d:231: doors, but the captain behind the first gate | different |
| 6, 2-5 | three clans, a small campaign: #169, #174, #175 in random order | treasure tokens instead of treasures; boon #191, #193 or #194 for each clan; market of three; surges refreshed; one loss loses all | none | **missing** |
| 7, 2-5 | beat the elite (#170) behind the second gate, then leave by the ladder | doors; the ladder tile is laid at the chamber | none (smoke d:241 is another game) | **missing** |
| 8, 1-5 | captives (#176): beat all, at least one villager alive | doors; all five villagers are placed; the die moves them | miners d:227: people as loads, no captain, no villager acts | different |
| 9, 2-5 | sneak in, steal the right treasure, one hero brings it out | second gate without a card: two-stage beast and one monster a hero, one hidden token a room (one "treasure", the rest gold); the dragon lands on the start tile at the same moment, #184 among the next three encounters; token taken at the end of the phase, no monster on the tile; tunnel out is tile 13, the start stairs count too | larder d:238: sacks, a hunter, one way out for all | different |
| 10, 2-5 | stop the ritual (#173): beat all there and destroy the gate | five time tokens, #182 on top each time; loss at the last token, then straight on with 11 | gate d:255: pushes on a die, no clock | different |
| 11, 2-5 | the gate is open: all leave by the tunnel | start = first set's start tile with the gate in the middle and rooms around; after every exploration a monster comes at the gate if none stands on that tile; #183 among the top three; second gate = chamber #168 with the tunnel behind it; as a sequel to a lost 10 only one surge | only the idea of monsters from the gate, d:255 | **missing** |
| 12, 2-5 | the dragon | two chambers in one game: first gate among tiles 1 to 8 (unknown lord #180), second gate among tiles 9 to 12 (#167) | dragon d:261: one gate, noises | different |
| 13, 2-5 | campaign of up to 14 games, a chamber each, the dragon among the last four | tokens and market as in 6; boon after win 1 (#190), 3 (#192), 5 (#195) and for each clan; after #170 every encounter is two encounters; a first loss goes on with one surge, a second ends it | the mountain path (13 stops, 5 choices) | **missing** |

Ours without a published twin, good as extra stops: kettle d:234, larder's hunter d:238, smoke d:241, king d:244, vault d:247, lamp d:251, night d:258.

## 11. Build list
Rule for all: published functions go into the 53 / 33 / 50 / 14 decks; our own cards leave these decks (keep them for our own adventures or as an extra pack), so the counts stay right.
Extend `count.js` to compare the list of FUNCTIONS (card number -> our id), not only sizes; that is what would have shown this gap.
1. **Decks right** (small, no new screens): the 6 missing encounters (73, 54, 57, 59, 98, 100), the 3 different ones, the 4 adventure encounters; `off the board` as a state of a hero (57, 98, later 8).
2. **Treasures**: the 5 missing (141, 144, 145, 158, 165), the 6 different ones.
3. **Villains**: storm caller, floating eye, swamp maw; printed cards for captain, two-stage beast and dragon; push, pull, blown along the arrow; only two villains go for most hit points.
   Pictures for three new figures: brief the picture worker now, they take longest.
4. **Powers**: the 25 missing, five a hero, plus half of #7; personal card fixed in the set. Tokens on spaces (blades, caltrops), fire ball, scout eye.
5. **Things and leaving**: objects with armour and hit points (altar, gate), pick up from next to it, heroes leave one by one, time tokens, treasure tokens, prices.
6. **Chambers**: the 6 missing, "draw once more" by family for 5, gate tile as a place for the villain, tunnel or ladder behind a room.
7. **Adventures 1 to 5, 7, 12** with the full stack (goal at tile 9 to 12): needs slices 3, 5, 6.
8. **Villagers and adventures 8, 9, 10, 11** (10 lost leads into 11).
9. **Campaigns 6 and 13**: market, tokens, the six boons, second chance, power swap. Our 13 stops stay as the story road; the published 13 stand beside it as their own list.
10. Then balance: simulate every published adventure with 1 to 5 heroes at printed numbers; keep our tuned numbers only in our own adventures.

## 12. Not in the box, public, for later
A free set of three linked bonus adventures was read in full (LIST: villagers out of a crypt, a witch in her workshop, a caller and his golem; five surges for all three). They need tiles, monsters and
two villains of the older sister box, so they are not possible with this box alone. One promo monster (16/3/4: steps up within 1 tile, +8, 2, miss 1, then its card moves on two players): easy, uses the figure of the small guard.

## 13. Still open (NOT FOUND, only the owner's box can tell)
Black against white arrows and door signs on the 22 tiles, and the plain tile layouts; number of long halls; mix of the 8 doors; values of the 28 gold tokens; what the 7 monster tokens show;
numbers of villager #189 (perhaps none are printed). Ten photos of the tile sheets and tokens settle all of it.
