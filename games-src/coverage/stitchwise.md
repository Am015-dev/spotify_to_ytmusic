# stitchwise: what is in, what is missing (made by scripts/coverage.py)

### The base game (2014, always): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Personal quilt boards, 9x9 | 2 | 2 | in: test R2 | BOOK |
| Time board, 53 spaces after the start (two sides that differ only in looks) | 1 | 1 | in: test R5 | BOOK |
| Regular patches in the ring | 33 | 33 | in: count: test R3; printed values have their own row | BOOK |
| Printed shape, price, time and income of each of the 33 patches | 33 | 33 | in: test R74: equal with a second full public list, 33 of 33; a further public data file and the first source also give the strip of five an income of 1, only a machine-made table said 0; not checked against a box | LIST |
| Leather 1x1 patches | 5 | 5 | in: test R7 | BOOK |
| Income marks on the time board | 9 | 9 | in: test R6 | LIST |
| Leather spaces on the time board | 5 | 5 | in: test R7 | LIST |
| Neutral marker | 1 | 1 | in: test R4, R75 | BOOK |
| Time tokens | 2 | 2 | in: test R5, R76 | BOOK |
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

### The button box (cosmetic promo) (2014, a look the player can choose (Settings: Button box), off by default: it changes no rule): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Blue button tokens replacing the card ones | 50 | 50 | in: blue buttons wherever a button token stands or flies; how many you have is a number beside it, as in the base game | LIST |
| Black leather patches | 3 | 3 | in: the first three squares sewn on | LIST |
| Grey leather patches | 2 | 2 | in: the last two squares sewn on | LIST |
| Spool of thread | 1 | 1 | in: your marker on the time track; what the spool is for is not said in public, so this use is ours | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Components of the base game | replaces: swapped for nicer pieces; no rule changes | in: a switch for the look; the game stays the same | stitchwise/extras-page-test.js: button box |

### The small ribbon card (promo) (2017, on by default): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Five-by-five bonus card | 1 | 1 | in: test R80 | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Special tile for the first 7x7 | adds: adds a second card: the first player to fill a 5x5 area takes it | in | stitchwise/logic-test.js R80 |
| Offer: three patches clockwise of the marker | exception: the card holder chooses from the first four, for the rest of the game | in | stitchwise/logic-test.js R81 |
| Cover rule for the 7x7 | adds: same for 5x5: squares filled outside the area do not matter | in | stitchwise/logic-test.js R82 |
| Score: the 7x7 tile gives 7 | exception: the 5x5 card gives no points | in | stitchwise/logic-test.js R83 |
| Who gets it | combination: first player only; 7x7 tile unchanged, one player can hold both | in | stitchwise/logic-test.js R84 |

### The paper rival (solo cards) (2018, off by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Solo opponent cards | 24 | 24 | in: test R90; what is printed on them has its own row | BOOK |
| Plain deck (nothing on the backs) | 12 | 12 | in: test R90, R91 | BOOK |
| Planning deck (budget shown on the backs) | 12 | 12 | in: test R90, R91 | BOOK |
| Difficulty levels | 5 | 5 | in: test R92, R100 | BOOK |
| Choice filters on the cards | 4 | 4 | in: test R96 | BOOK |
| Budget, filter order and income printed on each of the 24 cards | 24 | 24 | ours: The full list is not public (rule books in English and German, review pictures, code hosts, web searches). Read in pictures: three whole cards (1, time-buttons-distance, 4 | 8, buttons-time-distance, 0 | 8, size-buttons-distance, 0) and parts of two (4, time-size-distance | ?, buttons-size-distance). These are used as printed. All other values are ours, after the pattern seen there: distance always last, a high budget has a low income; set so that the five levels get harder step by step | PHOTO |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Two players | replaces: one person plays against a card-driven opponent | in | stitchwise/logic-test.js R91, R93 |
| Each player gets a board and 5 buttons | exception: the opponent gets no board and no starting buttons | in | stitchwise/logic-test.js R91 |
| Set-up | adds: pick one deck of 12, shuffle, discard 2 unseen | in | stitchwise/logic-test.js R91 |
| Set-up: difficulty | adds: a button marker goes 1, 9, 12, 15 or 18 spaces before the last space (levels 1 to 5) | in | stitchwise/logic-test.js R92 |
| Start player | replaces: the person always starts | in | stitchwise/logic-test.js R91 |
| Turn: buy a patch for its price | replaces: the opponent reveals a card; its number is a budget for this turn; it never pays real buttons | in | stitchwise/logic-test.js R94 |
| Turn: advance when you cannot or will not buy | exception: it advances only when it can afford none of the three; advancing gives it no per-space buttons; income marks still count | in | stitchwise/logic-test.js R95 |
| Turn: free choice | replaces: exactly one affordable patch: it takes it | in | stitchwise/logic-test.js R94 |
| Turn: free choice | replaces: several affordable: apply the three filters of the card top to bottom until one remains; skip a filter that would leave none | in | stitchwise/logic-test.js R96 |
| Filter: time | adds: keep patches whose time does not put it past your token | in | stitchwise/logic-test.js R96 |
| Filter: buttons | adds: keep the patches with the most button icons | in | stitchwise/logic-test.js R96 |
| Filter: size | adds: keep the patches with the most squares | in | stitchwise/logic-test.js R96 |
| Filter: distance | adds: keep the patch furthest from the marker | in | stitchwise/logic-test.js R96 |
| Turn: place the patch | replaces: it places nothing; it keeps two piles, with and without button icons; marker and token move as normal | in | stitchwise/logic-test.js R94, R97 |
| Card after use | adds: discarded; turn order as in the base game | in | stitchwise/logic-test.js R98 |
| Income: one button per icon | replaces: on passing an income mark it takes the number in the bottom corner of the current card (0 to 5) | in | stitchwise/logic-test.js R95, R97 |
| Empty deck | adds: shuffle the discards, including the two set-up cards, into a new deck | in: corrected 22 Dec: the book does not put two cards aside again | stitchwise/logic-test.js R98 |
| 7x7 tile to the first full square | replaces: it takes the tile when its token reaches or passes the marker, unless you filled 7x7 first; then remove the marker | in | stitchwise/logic-test.js R99 |
| Its score: tile | replaces: all levels: 7 if it holds the tile | in | stitchwise/logic-test.js R100 |
| Its score: level 1 | replaces: nothing else | in | stitchwise/logic-test.js R100 |
| Its score: level 2 | replaces: plus 1 per button it holds | in | stitchwise/logic-test.js R100 |
| Its score: level 3 | replaces: plus 1 per button held and 1 per patch with icons | in | stitchwise/logic-test.js R100 |
| Its score: level 4 | replaces: plus 1 per button held and 1 per icon on its patches | in | stitchwise/logic-test.js R100 |
| Its score: level 5 | replaces: plus 1 per button held, 1 per patch with icons and 1 per icon | in | stitchwise/logic-test.js R100 |
| Win and tie | exception: you win with more points; tie as in the base game | in | stitchwise/logic-test.js R101 |
| Leather patches taken by the opponent | exception: it takes them off the track like any player and scores nothing for them | ours: the book does not say it; what it does not change is played as normal, so the first token to pass takes the patch | stitchwise/logic-test.js R102 |
| With the five-by-five card | combination: only the person can earn the 5x5 card; the opponent always looks at three patches | ours: nothing is published for the pair; it follows from the opponent having no board | stitchwise/logic-test.js R103 |
