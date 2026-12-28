# fireside-rings: what is in, what is missing (made by scripts/coverage.py)

### The board, house rules (1876, always): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Discs, two colours of 12 | 24 | 24 | in: rules-test.js C4 | BOOK |
| Pegs | 8 | 8 | in: rules-test.js C2 | ENC |
| Circles | 3 | 3 | in: rules-test.js C1 | BOOK |
| Hole | 1 | 1 | in: rules-test.js R7 R31 | BOOK |
| Quadrants | 4 | 4 | in: rules-test.js R3 R4 | BOOK |
| Ditch | 1 | 1 | in: rules-test.js R24 | BOOK |
| Cards | 0 | 0 | in: rules-test.js none in the box | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| House rules of the box: 2 players, 12 discs each, first to 100 (Play starts the match rules) |  | in | rules-test.js C3 C4 R38 |
| 4 players in pairs, partners opposite, 6 discs each |  | in | rules-test.js R1 C4 |
| Clockwise, one disc a turn, first leader by lot |  | in | rules-test.js R2 R3 |
| Start line and own quadrant |  | in | rules-test.js R4 R5 |
| No rival disc on the board: reach the inner circle |  | in | rules-test.js R7 to R12a |
| Rival disc on the board: hit one, directly, off a peg or with an own disc |  | in | rules-test.js R15 R18 R19 R20 |
| Miss: shot disc and own moved discs leave, no 20 |  | in | rules-test.js R15 R16 R17 R17b |
| 20s set aside for the owner of the disc |  | in | rules-test.js R7 R21 R22 |
| Leaning on the rim is no 20 |  | in | rules-test.js R29 R30 |
| Over the edge or on the start line: ditch |  | in | rules-test.js R24 R25 R28 |
| Back from the wall: out, moved discs stay |  | in | rules-test.js R27 |
| 15, 10, 5; on a line the lower number |  | in | rules-test.js R33 R34 |
| The better side scores the difference |  | in | rules-test.js R35 R35b |
| Next round led by the player to the left |  | in | rules-test.js R37 |
| First to 100 |  | in | rules-test.js R38 |
| Middle rule can be switched off |  | in | rules-test.js R13 |

### Match rules (2026, choice before the game): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Discs each: 8, in pairs 6, youth 6 | 3 | 3 | in: rules-test.js C5 | MATCH, CHAMP |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| 2 points a round, 1 each when level, 4 rounds |  | in | rules-test.js R36 R39 |
| Level after 4: a 5th round |  | in | rules-test.js R39 |
| Race to 9 |  | in | rules-test.js R40 |
| Middle rule: an own moved disc counts too, else all leave |  | in | rules-test.js R12b R12c R12d |
| Over the start line and back by itself: in play |  | in | rules-test.js R26 |
| The disc may stick out over the quadrant line |  | in | rules-test.js R4b |
| Strict middle: wholly inside |  | in | rules-test.js R14 |

### Other ways to play (2026, off, not offered): not started

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Shot with a small stick, 6 or 5 discs |  | missing: switched off: our input is a finger |  |
| Tie-break of 12 shots for the hole only |  | missing: switched off: needs a tournament |  |
| Regional house rule: one chance to knock a disc out of the hole |  | missing: switched off: one source, not built |  |
