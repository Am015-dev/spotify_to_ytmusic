# What is in, what is missing (made by scripts/coverage.py, do not edit by hand)

Things and rules: how many are in with the published number and function. A box is complete only when nothing is left in the other columns.

| Game | Box | Things in | Rules in | Part | Our own | Missing | Not public | State |
|---|---|---|---|---|---|---|---|---|
| wildmark | The base game | 10 of 15 | 32 of 47 | 0 | 2 | 18 | 0 | incomplete |
| wildmark | Rare Visitors (small card pack) | 0 of 3 | 0 of 4 | 0 | 0 | 5 | 2 | not started |
| wildmark | Two Strangers (two cards) | 0 of 1 | 0 of 1 | 0 | 0 | 0 | 2 | not started |
| wildmark | Waymarks (the big box) | 0 of 11 | 0 of 31 | 0 | 0 | 42 | 0 | not started |
| wildmark | Far Waymarks (small card pack) | 0 of 2 | 0 of 1 | 0 | 0 | 3 | 0 | not started |

## wildmark

### The base game (2021, always): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Keystone tiles (one land, one animal) | 25 | 25 | in | LIST |
| Tiles with two lands | 60 | 60 | in | LIST |
| Starting triads | 5 | 5 | in | BOOK |
| Animals: 20 each of bear, elk, salmon, hawk, fox | 100 | 100 | in | BOOK |
| Acorns | 25 | 25 | in | BOOK |
| Scoring cards A to D, four per animal | 20 | 20 | in | BOOK, PHOTO |
| Family card (one card for all animals) | 1 | 1 | in | BOOK |
| Middle card (one card for all animals) | 1 | 1 | in | BOOK, PHOTO |
| Scenarios | 15 | 15 | in | BOOK |
| Season goals of the normal game | 25 | 0 | missing | BOOK |
| Rule limits | 10 | 0 | missing | BOOK |
| Trail: steps to walk (15 + 25 + 10) | 50 | 0 | missing | BOOK |
| Trail: names on the way | 6 | 0 | missing | BOOK |
| Trails to fill in, one per player | 5 | 1 | ours: one trail per device: a device has one owner | BOOK |
| Score sheet | 1 | 1 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up: 20 tiles per player and 3 more; solo as for two |  | in | logic-test.js R9 |
| Set-up: one of four cards drawn per animal, the A cards for a first game |  | in | gate-a-test.js |
| Set-up: one starting triad each |  | in | logic-test.js R8 |
| Set-up: four tiles open, each with an animal |  | in | logic-test.js R10 |
| First player: whoever saw one of the animals last, or by lot |  | ours: you begin; the computer players sit after you |  |
| Four alike are swept away at once, again and again |  | in | logic-test.js R50-R51 |
| Three alike may be swept once per turn |  | in | logic-test.js R44-R49 |
| Swept animals go back to the bag only after the new ones are drawn |  | in | logic-test.js R38 |
| Take a tile and its animal |  | in | logic-test.js R13-R14 |
| Acorn: any tile with any animal |  | in | logic-test.js R35-R36 |
| Acorn: sweep any number of animals |  | in | logic-test.js R37 |
| No limit on acorns in a turn |  | in | logic-test.js R118 |
| Tile and animal may be laid in any order |  | in | logic-test.js R15-R18 |
| A tile touches one of your tiles, never lies on one, never moves |  | in | logic-test.js R15-R17 |
| Lands need not match |  | in | logic-test.js R19-R20 |
| An animal goes on an empty tile that shows it, or back to the bag |  | in | logic-test.js R21-R25 |
| An animal on a keystone brings an acorn |  | in | logic-test.js R26-R29 |
| Only the empty places of the market are filled |  | in | logic-test.js R31 |
| Everybody has 20 turns |  | in | logic-test.js R52-R53 |
| Bears: groups may not touch, exact size |  | in | logic-test.js R65-R67, R105-R107 |
| Elk: each in one group, best reading counts |  | in | logic-test.js R68-R72, R108-R110 |
| Salmon: runs, each touching at most two |  | in | logic-test.js R73-R76, R111-R113 |
| Hawks: sight is stopped only by a hawk |  | in | gate-a-test.js |
| Foxes: what is beside them |  | in | logic-test.js R79-R81, R116-R117 |
| Lands: largest joined group, one point per tile |  | in | logic-test.js R82-R90 |
| Bonus for two: 2, tied 1 each |  | in | logic-test.js R92-R95 |
| Bonus for three and four: 3 and 1, ties 2 or 1 each, tied second nothing |  | in | logic-test.js R96-R101 |
| Bonus solo: 2 for a group of 7 or more |  | in | logic-test.js R102-R103 |
| Acorns: one point each |  | in | logic-test.js R43 |
| Tie: most acorns, then shared |  | in | logic-test.js R57-R58 |
| Solo: the far pair leaves the game, the rest slides |  | in | logic-test.js R59-R64 |
| Solo: a word for the score from 60 to 110 |  | missing |  |
| Family and Middle game: one card for all; the bonus may be left out |  | in | gate-a-test.js |
| Scenario: all goals met, alone or with rivals, no win needed |  | in | gate-a-test.js |
| Goals: the winner of a game with rivals ticks at most one |  | missing |  |
| Limit: one per game, the winner ticks it |  | missing |  |
| Limit 1: one edge must match |  | missing |  |
| Limit 2: no matching edges, lands do not score |  | missing |  |
| Limit 3: groups of exactly three score three |  | missing |  |
| Limit 4: groups need five |  | missing |  |
| Limit 5: three pairs in the market |  | missing |  |
| Limit 6: two sets of cards, each picks |  | missing |  |
| Limit 7: two random tiles instead of the triad |  | missing |  |
| Limit 8: acorn powers cost two |  | missing |  |
| Limit 9: not on the tile just laid |  | missing |  |
| Limit 10: one secret card each, open once an acorn is spent |  | missing |  |
| Every tick is one step on the trail |  | missing |  |

### Rare Visitors (small card pack) (2021, off by default): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Card P: salmon, hawk, fox | 3 | 0 | missing | PHOTO |
| Card P: bear, elk | 2 | 0 | not public: only the first line of each table can be seen; searched shops, publisher, databases, reviews | PHOTO |
| Rule sheet | 1 | 0 | not public: only its front is pictured | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| One of four cards is drawn per animal | adds: one more card for salmon, hawk and fox joins the draw | missing |  |
| Salmon score by the length of the run | replaces: a run of 3+ scores the groups of other animals beside it: 1, 3, 5 | missing |  |
| Hawks score by number or sight | replaces: free spaces beside all hawks, each counted once | missing |  |
| Foxes score what is beside them | replaces: a single, a pair and a triple of one kind: 1, 2, 2 | missing: players ask whether the last number is a misprint; we use the printed one |  |

### Two Strangers (two cards) (2022, not built): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Card for the bear, card for the hawk | 2 | 0 | not public: the idea is described, the points are nowhere: publisher, shops, databases searched | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| One of four cards is drawn per animal | adds: one more card for bear and hawk | not public: no points known |  |

### Waymarks (the big box) (2023, off by default): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Tiles | 45 | 0 | missing: number, keystones and splits as published; no public list; counts and split fit the book and the pictures; about 30 of the animals on them are ours | BOOK, PHOTO |
| of these keystones | 15 | 0 | missing | BOOK |
| Starting triads | 5 | 0 | missing | BOOK |
| Animals, 7 of each | 35 | 0 | missing | BOOK |
| Acorns | 15 | 0 | missing | BOOK |
| Scoring cards E, F, G | 15 | 0 | missing | BOOK, PHOTO |
| Waymark pieces, 6 per land | 30 | 0 | missing | BOOK |
| Waymark cards, 12 per land | 60 | 0 | missing: 56 seen or fixed by the book, 4 follow from the pattern of the others | BOOK, PHOTO |
| Scenarios | 20 | 0 | missing | BOOK |
| Season goals with waymarks | 20 | 0 | missing | BOOK |
| Trail: steps to walk | 40 | 0 | missing | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| One to four players | replaces: one to six; 103 and 123 tiles | missing |  |
| A keystone has one land | exception: some show three lands; still one animal and an acorn | missing |  |
| A tile has two halves | exception: also 4 edges to 2, or three lands of 2 edges | missing |  |
| One of four cards per animal | adds: E, F and G join the draw | missing |  |
| Card bear E | adds: lone bears at the edge, 3 each | missing |  |
| Card bear F | adds: groups of 3+ that meet all other animals, 12 | missing |  |
| Card bear G | adds: pairs with forest: 5 12 20 29 | missing |  |
| Card elk E | adds: half rings of three: 10 21 33 | missing |  |
| Card elk F | adds: triangle 13, minus 1 per neighbour | missing |  |
| Card elk G | adds: shapes with meadow: 3 6 10 14 | missing |  |
| Card salmon E | adds: zig-zag: 2 5 9 13 17 21 | missing |  |
| Card salmon F | adds: run 1 3 7 10 13 17 22 and 1 per bear | missing |  |
| Card salmon G | adds: run 2 4 7 10 14 and 1 per salmon on river | missing |  |
| Card hawk E | adds: pairs that see only each other, 7 | missing |  |
| Card hawk F | adds: hawks that see a fox: 2 5 8 10 15 18 25 | missing |  |
| Card hawk G | adds: pairs over three lands: 7 14 22 30 | missing |  |
| Card fox E | adds: six around it 4, four or five 2 | missing |  |
| Card fox G | adds: lands at its edges, 1 each | missing |  |
| Card fox F | adds: exactly two kinds around it: 4 | missing: the card says 4, the text of the book 3 |  |
| Set-up of the stack | adds: one more tile per player | missing |  |
| Set-up of the valley | adds: an extra keystone each, last player picks first | missing |  |
| Set-up of the table | adds: per land as many cards and pieces as players, solo two cards | missing |  |
| Laying a tile | adds: a group of 5+ lets you put that waymark on this tile and take a card, one per land | missing |  |
| Any fitting tile takes an animal | exception: not one with a waymark | missing |  |
| A keystone brings an acorn | exception: not for a waymark | missing |  |
| End scoring | adds: points of the waymark cards | missing |  |
| Largest group of a land and its bonus | exception: cards I and J make it bigger, also for the bonus | missing |  |
| 20 turns each | replaces: quick rules: 15 turns and five own pairs between the turns | missing |  |
| What an acorn does | adds: swaps two animals of your own row | missing |  |
| Scenarios 11 to 20: a card taken is gone | exception: two players may take the same one | missing |  |
| Goals: one tick for the winner | replaces: with waymarks everybody who reaches a goal may tick one, solo too | missing |  |

### Far Waymarks (small card pack) (2024, off by default, needs Waymarks): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Waymark cards P1 | 5 | 0 | missing: the meadow card is half hidden in every picture | PHOTO |
| Waymark cards P2, P3 | 10 | 0 | missing: text seen for forest, taken over for the other lands | PHOTO |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| 12 waymark cards per land | adds: up to 3 more join each pile | missing: 14 of 15 built |  |
