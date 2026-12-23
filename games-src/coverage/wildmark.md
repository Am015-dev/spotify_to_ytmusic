# wildmark: what is in, what is missing (made by scripts/coverage.py)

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
| Season goals of the normal game | 25 | 25 | in | BOOK |
| Rule limits | 10 | 10 | in | BOOK |
| Trail: steps to walk (15 + 25 + 10) | 50 | 50 | in | BOOK |
| Trail: names on the way | 6 | 6 | in | BOOK |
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
| Solo: a word for the score from 60 to 110 |  | in | base-box-test.js: solo words |
| Family and Middle game: one card for all; the bonus may be left out |  | in | gate-a-test.js |
| Scenario: all goals met, alone or with rivals, no win needed |  | in | gate-a-test.js |
| Goals: the winner of a game with rivals ticks at most one |  | in | base-box-test.js: one tick |
| Limit: one per game, the winner ticks it |  | in | base-box-test.js: limit tick |
| Limit 1: one edge must match |  | in | base-box-test.js: limit 1 |
| Limit 2: no matching edges, lands do not score |  | in | base-box-test.js: limit 2 |
| Limit 3: groups of exactly three score three |  | in | base-box-test.js: limit 3 |
| Limit 4: groups need five |  | in | base-box-test.js: limit 4 |
| Limit 5: three pairs in the market |  | in | base-box-test.js: limit 5 |
| Limit 6: two sets of cards, each picks |  | in | base-box-test.js: limit 6 |
| Limit 7: two random tiles instead of the triad |  | in | base-box-test.js: limit 7 |
| Limit 8: acorn powers cost two |  | in | base-box-test.js: limit 8 |
| Limit 9: not on the tile just laid |  | in | base-box-test.js: limit 9 |
| Limit 10: one secret card each, open once an acorn is spent |  | in | base-box-test.js: limit 10 |
| Every tick is one step on the trail |  | in | base-box-test.js: trail |

### Rare Visitors (small card pack) (2021, on by default (the elk card is not public: left out and named on its rule page)): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Card P: bear, salmon, hawk, fox | 4 | 4 | in | PHOTO |
| Card P: elk | 1 | 0 | not public: pairs by direction, 1 pair = 5; the other numbers and shapes are hidden in every picture; searched 23 Dec: 8 shops, publisher, two catalogues, reviews | PHOTO |
| Rule sheet | 1 | 0 | not public: only its front is pictured | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| One of four cards is drawn per animal | adds: one more card for bear, salmon, hawk and fox joins the draw | in | x-test.js: x1 draw |
| Bears score by groups | replaces: groups of 1, 2, 3, 4: 2, 5, 9, 13 each; only the best single group size | in | x-test.js: bear P |
| Salmon score by the length of the run | replaces: a run of 3+ scores the groups of other animals beside it: 1, 3, 5 | in | x-test.js: salmon P |
| Hawks score by number or sight | replaces: free spaces beside all hawks, each counted once | in | x-test.js: hawk P |
| Foxes score what is beside them | replaces: a single, a pair and a triple of one kind: 1, 2, 2 | in: players ask whether the last number is a misprint; the printed one counts here | x-test.js: fox P |

### Two Strangers (two cards) (2022, on by default): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Card for the bear, card for the hawk | 2 | 2 | in | PHOTO |
| Rule card | 1 | 1 | in: its text is our rule page | PHOTO |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| One of four cards is drawn per animal | adds: one more card for bear and hawk | in | x-test.js: x2 draw |
| Bears score by groups | replaces: bears beside a salmon and beside no other bear, 1 to 7: 3 6 9 13 17 22 27 | in | x-test.js: bear T table / bear T: a salmon beside |
| Hawks score by number or sight | replaces: hawks that see an elk and a fox in a line, 1 to 7: 3 6 9 13 17 22 27; only a hawk blocks | in | x-test.js: hawk T table / hawk T: both |

### Waymarks (the big box) (2023, on by default; quick rules = another way to play, offered in the set-up, off): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Tiles | 45 | 45 | not public: no list of the 45 tiles is public. Number, keystones and splits are as published and all 45 are in the game; about 30 of the animals on them are ours | BOOK, PHOTO |
| of these keystones | 15 | 15 | in | BOOK |
| Starting triads | 5 | 5 | in | BOOK |
| Animals, 7 of each | 35 | 35 | in | BOOK |
| Acorns | 15 | 15 | in | BOOK |
| Scoring cards E, F, G | 15 | 15 | in | BOOK, PHOTO |
| Waymark pieces, 6 per land | 30 | 30 | in | BOOK |
| Waymark cards, 12 per land | 60 | 60 | not public: all 12 kinds and 60 cards are in the game; which animals stand on 8 of the 60 (meadow B D, marsh C D, river B C D, forest D) is hidden in every picture and follows the pattern of the others | BOOK, PHOTO |
| Scenarios | 20 | 20 | in | BOOK |
| Season goals with waymarks | 20 | 20 | in | BOOK |
| Trail: steps to walk | 40 | 40 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| One to four players | replaces: one to six; 103 and 123 tiles | in | x-test.js: six players |
| A keystone has one land | exception: some show three lands; still one animal and an acorn | in | x-test.js: keystones |
| A tile has two halves | exception: also 4 edges to 2, or three lands of 2 edges | in | x-test.js: splits |
| One of four cards per animal | adds: E, F and G join the draw | in | x-test.js: x3 draw |
| Card bear E | adds: lone bears at the edge, 3 each | in | x-test.js: card bear E |
| Card bear F | adds: groups of 3+ that meet all other animals, 12 | in | x-test.js: card bear F |
| Card bear G | adds: pairs with forest: 5 12 20 29 | in | x-test.js: card bear G |
| Card elk E | adds: half rings of three: 10 21 33 | in | x-test.js: card elk E |
| Card elk F | adds: triangle 13, minus 1 per neighbour | in | x-test.js: card elk F |
| Card elk G | adds: shapes with meadow: 3 6 10 14 | in | x-test.js: card elk G |
| Card salmon E | adds: zig-zag: 2 5 9 13 17 21 | in | x-test.js: card salmon E |
| Card salmon F | adds: run 1 3 7 10 13 17 22 and 1 per bear | in | x-test.js: card salmon F |
| Card salmon G | adds: run 2 4 7 10 14 and 1 per salmon on river | in | x-test.js: card salmon G |
| Card hawk E | adds: pairs that see only each other, 7 | in | x-test.js: card hawk E |
| Card hawk F | adds: hawks that see a fox: 2 5 8 10 16 18 25 | in | x-test.js: card hawk F |
| Card hawk G | adds: pairs over three lands: 7 14 22 30 | in | x-test.js: card hawk G |
| Card fox E | adds: six around it 4, four or five 2 | in | x-test.js: card fox E |
| Card fox G | adds: lands at its edges, 1 each | in | x-test.js: card fox G |
| Card fox F | adds: exactly two kinds around it: 4 | in: the card says 4, the text of the book 3: the card counts here | x-test.js: card fox F |
| Set-up of the stack | adds: one more tile per player | in | x-test.js: way stack |
| Set-up of the valley | adds: an extra keystone each, last player picks first | in | x-test.js: way keystone |
| Set-up of the table | adds: per land as many cards and pieces as players, solo two cards | in | x-test.js: way table |
| Laying a tile | adds: a group of 5+ lets you put that waymark on this tile and take a card, one per land | in | x-test.js: way take |
| Any fitting tile takes an animal | exception: not one with a waymark | in | x-test.js: way blocks |
| A keystone brings an acorn | exception: not for a waymark | in | x-test.js: way blocks |
| End scoring | adds: points of the waymark cards | in | x-test.js: way cards |
| Largest group of a land and its bonus | exception: cards I and J make it bigger, also for the bonus | in | x-test.js: way corridor |
| 20 turns each | replaces: quick rules: 15 turns and five own pairs between the turns | in | x-test.js: quick |
| What an acorn does | adds: swaps two animals of your own row | in | x-test.js: quick |
| Scenarios 11 to 20: a card taken is gone | exception: two players may take the same one | in | x-test.js: scen same card |
| Goals: one tick for the winner | replaces: with waymarks everybody who reaches a goal may tick one, solo too | in | x-test.js: goals |

### Far Waymarks (small card pack) (2024, on by default, needs Waymarks (the meadow card is not public: left out and named on its rule page)): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Waymark cards P1: peak, forest, marsh, river | 4 | 4 | in | PHOTO |
| Waymark card P1: meadow | 1 | 0 | not public: half hidden in every picture; searched 23 Dec: 7 shops, publisher, two catalogues | PHOTO |
| Waymark cards P2, P3: forest | 2 | 2 | in | PHOTO |
| Waymark cards P2, P3: the other four lands | 8 | 8 | not public: in the game with the function of the forest cards for their own land; the texts of these eight are in no picture | PHOTO |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| 12 waymark cards per land | adds: up to 3 more join each pile | in: the cards themselves are counted above | x-test.js: x4 cards |
