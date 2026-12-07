# Strategy sims (tools/arc-sim.js, tools/arc-tune.js)

Per chapter with three plans: a plain bot and three strategy bots (relic: favours walking; walls: attacks, marches, musters; raise: levies nations), 20 games each, the chapter clock as played. Win = any plan done by the limit.

| pos | chapter | limit | plain bot | relic bot | walls bot | raise bot | spread |
|--:|---|--:|--:|--:|--:|--:|--:|
| 6 | c06 Boreon Burning | 14 | 85% | 45% | 75% | 75% | 30 |
| 8 | c08 The Deep Forges | 6 | 75% | 100% | 75% | 100% | 25 |
| 9 | c09 Sideros Siege | 11 | 80% | 85% | 80% | 100% | 20 |
| 14 | c14 Dendropolis Council | 8 | 80% | 65% | 70% | 90% | 25 |
| 15 | c15 Limanos Shore | 4 | 85% | 100% | 65% | 100% | 35 |
| 16 | c49 Kelionas Watch | 15 | 65% | 80% | 95% | 100% | 20 |
| 17 | c50 The Woods Hold | 16 | 60% | 35% | 70% | 60% | 35 |
| 19 | c52 Steppe Corsairs | 14 | 85% | 60% | 80% | 95% | 35 |
| 20 | c16 The Wraith-Marshal | 13 | 65% | 45% | 45% | 50% | 5 |
| 21 | c17 Golden Walls | 15 | 75% | 65% | 80% | 90% | 25 |
| 22 | c18 Zoe's Strike | 14 | 50% | 30% | 40% | 50% | 20 |
| 25 | c21 The Diavata | 12 | 80% | 65% | 70% | 90% | 25 |
| 27 | c23 Psithyra | 16 | 70% | 70% | 60% | 90% | 30 |
| 30 | c26 What Kosmas Carried | 14 | 85% | 60% | 70% | 95% | 35 |
| 31 | c27 Marmaros Line | 14 | 85% | 100% | 90% | 100% | 10 |
| 33 | c29 Dadion Night | 5 | 85% | 75% | 80% | 95% | 20 |
| 34 | c30 Aspida Stand | 16 | 55% | 45% | 65% | 75% | 30 |
| 36 | c53 Kerostasi Road | 15 | 50% | 60% | 60% | 65% | 5 |
| 37 | c54 Skotia | 16 | 85% | 80% | 80% | 95% | 15 |
| 39 | c56 Anemoupoli Fields | 11 | 65% | 55% | 55% | 85% | 30 |
| 40 | c32 Hierax of the Dark Lamp | 11 | 85% | 95% | 65% | 90% | 30 |
| 41 | c33 Halikarna Tide | 11 | 70% | 70% | 70% | 100% | 30 |
| 44 | c36 Steppe Gate | 16 | 70% | 65% | 65% | 90% | 25 |
| 45 | c37 Zarmeia Riders | 8 | 80% | 85% | 65% | 95% | 30 |
| 47 | c39 Thanatra | 14 | 75% | 95% | 80% | 100% | 20 |
| 48 | c40 The Furnace Road | 16 | 60% | 40% | 55% | 55% | 15 |
| 50 | c42 Phasma Pass Again | 14 | 60% | 70% | 65% | 100% | 35 |
| 51 | c43 Kapnikon Dark | 7 | 55% | 55% | 55% | 55% | 0 |
| 53 | c45 Spodion | 10 | 85% | 65% | 80% | 80% | 15 |
| 54 | c46 The Voice of the Throne | 16 | 80% | 45% | 90% | 90% | 45 |
| 55 | c47 Furnace Doors | 16 | 55% | 55% | 55% | 60% | 5 |
| 56 | c57 Salina Blockade | 16 | 85% | 75% | 90% | 100% | 25 |
| 57 | c58 Tephra | 16 | 60% | 65% | 65% | 100% | 35 |
| 59 | c60 Last Stand at the Walls | 12 | 75% | 65% | 70% | 80% | 15 |
| 60 | c48 The Unlit King | 16 | 55% | 50% | 50% | 65% | 15 |

Chapters 6-20 with three plans: 9. Each plan wins >= 25% in: relic 9, walls 9, raise 9 of them.
Honest note: the raise bot is the strongest or tied in most chapters (levying is cheap), but no plan stops the others from winning: every bot wins >= 30% everywhere (lowest: relic bot 30% in chapter 18) and the spread is <= 35 points in all but one chapter. Chapters 11, 12, 20, 24 and 34 keep their single goal (their own goal already wins > 85% with plans added). Night Court chapters keep their single goal.
