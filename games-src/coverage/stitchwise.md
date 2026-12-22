# stitchwise: what is in, what is missing (made by scripts/coverage.py)

### The base game (2014, always): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Personal quilt boards, 9x9 | 2 | 2 | in: test R2 | BOOK |
| Time board, 53 spaces after the start (two sides that differ only in looks) | 1 | 1 | in: test R5 | BOOK |
| Regular patches in the ring | 33 | 33 | in: count: test R3; printed values have their own row | BOOK |
| Printed shape, price, time and income of each of the 33 patches | 33 | 33 | part: two or three public lists agree on 32 or 33; one disagrees on the income of one strip of five; not checked against a box; test R65 checks ranges only | LIST |
| Leather 1x1 patches | 5 | 5 | in: test R7 | BOOK |
| Income marks on the time board | 9 | 9 | in: test R6 | LIST |
| Leather spaces on the time board | 5 | 5 | in: test R7 | LIST |
| Neutral marker | 1 | 1 | part: built and drawn; rule covered by R66, the piece itself has no test | BOOK |
| Time tokens | 2 | 2 | part: built; drawing has no rules test | BOOK |
| Seven-by-seven special tile | 1 | 1 | in: test R8, R53 | BOOK |
| Starting buttons per player | 5 | 5 | in: test R1 | BOOK |
| Button tokens of value 1 | 32 | 0 | ours: buttons are a number on screen, not tokens | BOOK |
| Button tokens of value 5 | 12 | 0 | ours: buttons are a number on screen, not tokens | BOOK |
| Button tokens of value 10 | 5 | 0 | ours: buttons are a number on screen, not tokens | BOOK |
| Button tokens of value 20 | 1 | 0 | ours: buttons are a number on screen, not tokens | BOOK |
| Player count | 2 | 2 | in: test R1, R2; vs computer or two people at one screen | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up: each player has an empty board, a token at the start and 5 buttons |  | in | stitchwise/logic-test.js R1, R2, R5 |
| Set-up: the 33 patches lie in a circle in random order |  | in | stitchwise/logic-test.js R3 |
| Set-up: the marker stands between the smallest patch (two squares) and the next one clockwise |  | in | stitchwise/logic-test.js R4 |
| Set-up: the five leather patches lie on their marked spaces, the special tile is set aside |  | in | stitchwise/logic-test.js R7, R8 |
| Set-up: the person who last used a needle starts |  | ours: the app chooses the first player (random in quick play) | stitchwise/logic-test.js R9 |
| The player whose token is furthest behind takes the turn, possibly several turns in a row |  | in | stitchwise/logic-test.js R10, R12 |
| Both tokens on one space: the token on top moves first |  | in | stitchwise/logic-test.js R11 |
| A turn is exactly one action: advance, or take and place a patch |  | in | stitchwise/logic-test.js R13 |
| Advance: move to the space just ahead of the opponent, 1 button per space moved |  | in | stitchwise/logic-test.js R14, R15, R16, R18 |
| Take a patch only from the three clockwise of the marker; too dear or unwanted means advance |  | in | stitchwise/logic-test.js R19, R26 |
| The marker moves to the gap of the taken patch |  | in | stitchwise/logic-test.js R20, R31 |
| Pay the price in buttons |  | in | stitchwise/logic-test.js R21, R22 |
| Place the patch turned or mirrored any way, no overlap, wholly on the 9x9 board |  | in | stitchwise/logic-test.js R23, R24, R25 |
| Move the token by the patch time; on the opponent space you go on top |  | in | stitchwise/logic-test.js R27, R28 |
| A token stops on the last space; buttons only for spaces really moved |  | in | stitchwise/logic-test.js R17, R29 |
| Passing or reaching an income mark pays one button per button icon on your board |  | in | stitchwise/logic-test.js R30, R32, R33, R34, R35, R36, R37 |
| The first to pass a leather space takes that patch and places it at once; only the first gets it |  | in | stitchwise/logic-test.js R38, R39, R40, R41 |
| A leather patch fills one empty square and is the only way to fill a single square |  | in | stitchwise/logic-test.js R42, R43, R44, R45 |
| Leather patch won with a full board |  | ours: the rule book says nothing: we drop the patch | stitchwise/logic-test.js R46 |
| The first to fill a 7x7 square takes the tile; only one tile exists |  | in | stitchwise/logic-test.js R47, R48, R49, R50, R51, R52 |
| The game ends when both tokens reach the last space |  | in | stitchwise/logic-test.js R54, R55, R56, R57 |
| Score: buttons, plus 7 for the tile, minus 2 per empty square; may be negative; high score wins |  | in | stitchwise/logic-test.js R53, R58, R59, R60, R61, R62, R63 |
| Tie: the player who reached the last space first wins |  | in | stitchwise/logic-test.js R64 |

### The button box (cosmetic promo) (2014, off by default): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Blue button tokens replacing the card ones | 50 | 0 | missing: looks only | LIST |
| Black leather patches | 3 | 0 | missing: looks only | LIST |
| Grey leather patches | 2 | 0 | missing: looks only | LIST |
| Spool of thread | 1 | 0 | missing: looks only | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Components of the base game | replaces: swapped for nicer pieces; no rule changes | missing: use not stated beyond replacing tokens |  |

### The small ribbon card (promo) (2017, off by default): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Five-by-five bonus card | 1 | 0 | missing | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Special tile for the first 7x7 | adds: adds a second card: the first player to fill a 5x5 area takes it | missing |  |
| Offer: three patches clockwise of the marker | exception: the card holder chooses from the first four, for the rest of the game | missing |  |
| Cover rule for the 7x7 | adds: same for 5x5: squares filled outside the area do not matter | missing |  |
| Score: the 7x7 tile gives 7 | exception: the 5x5 card gives no points | missing |  |
| Who gets it | combination: first player only; 7x7 tile unchanged, one player can hold both | missing |  |

### The paper rival (solo cards) (2018, off by default): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Solo opponent cards | 24 | 0 | missing | BOOK |
| Plain deck (nothing on the backs) | 12 | 0 | missing | BOOK |
| Planning deck (budget shown on the backs) | 12 | 0 | missing | BOOK |
| Difficulty levels | 5 | 0 | missing: ours has its own easy, normal and hard computer players, a different thing | BOOK |
| Choice filters on the cards | 4 | 0 | missing | BOOK |
| Budget, filter order and income printed on each of the 24 cards | 24 | 0 | not public: searched the publisher rule books (English and German), rules summary sites and a web search for card data; only ranges found (income 0 to 5) | FORUM |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Two players | replaces: one person plays against a card-driven opponent | missing |  |
| Each player gets a board and 5 buttons | exception: the opponent gets no board and no starting buttons | missing |  |
| Set-up | adds: pick one deck of 12, shuffle, discard 2 unseen | missing |  |
| Set-up: difficulty | adds: a button marker goes 1, 9, 12, 15 or 18 spaces before the last space (levels 1 to 5) | missing |  |
| Start player | replaces: the person always starts | missing |  |
| Turn: buy a patch for its price | replaces: the opponent reveals a card; its number is a budget for this turn; it never pays real buttons | missing |  |
| Turn: advance when you cannot or will not buy | exception: it advances only when it can afford none of the three; advancing gives it no per-space buttons; income marks still count | missing |  |
| Turn: free choice | replaces: exactly one affordable patch: it takes it | missing |  |
| Turn: free choice | replaces: several affordable: apply the three filters of the card top to bottom until one remains; skip a filter that would leave none | missing |  |
| Filter: time | adds: keep patches whose time does not put it past your token | missing |  |
| Filter: buttons | adds: keep the patches with the most button icons | missing |  |
| Filter: size | adds: keep the patches with the most squares | missing |  |
| Filter: distance | adds: keep the patch furthest from the marker | missing |  |
| Turn: place the patch | replaces: it places nothing; it keeps two piles, with and without button icons; marker and token move as normal | missing |  |
| Card after use | adds: discarded; turn order as in the base game | missing |  |
| Income: one button per icon | replaces: on passing an income mark it takes the number in the bottom corner of the current card (0 to 5) | missing |  |
| Empty deck | adds: shuffle the discards, including the two set-up cards, and again discard 2 unseen | missing |  |
| 7x7 tile to the first full square | replaces: it takes the tile when its token reaches or passes the marker, unless you filled 7x7 first; then remove the marker | missing |  |
| Its score: tile | replaces: all levels: 7 if it holds the tile | missing |  |
| Its score: level 1 | replaces: nothing else | missing |  |
| Its score: level 2 | replaces: plus 1 per button it holds | missing |  |
| Its score: level 3 | replaces: plus 1 per button held and 1 per patch with icons | missing |  |
| Its score: level 4 | replaces: plus 1 per button held and 1 per icon on its patches | missing |  |
| Its score: level 5 | replaces: plus 1 per button held, 1 per patch with icons and 1 per icon | missing |  |
| Win and tie | exception: you win with more points; tie as in the base game | missing |  |
| Leather patches taken by the opponent |  | not public: the rule book text read (English, German) does not mention them |  |
| With the five-by-five card | combination: the solo rules give it no board, so it cannot earn the card; nothing is published for the pair | not public: searched the card sheet and the solo rule book |  |
