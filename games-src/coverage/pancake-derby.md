# pancake-derby: what is in, what is missing (made by scripts/coverage.py)

### The base game (2018, always): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| What Play starts: 4 seats (you and 3 rivals), the whole game | 1 | 1 | in | BOOK, PHOTO |
| Track spaces | 16 | 16 | in | BOOK, PHOTO |
| Pancakes | 5 | 5 | in | BOOK, PHOTO |
| Waffles | 2 | 2 | in | BOOK, PHOTO |
| Pancake dice | 5 | 5 | in | BOOK, PHOTO |
| Waffle die | 1 | 1 | in | BOOK |
| Leg tickets | 20 | 20 | in | BOOK, PHOTO |
| Shake coins | 5 | 5 | in | BOOK, PHOTO |
| Finish cards | 40 | 40 | in | BOOK, PHOTO |
| Napkins | 8 | 8 | in | BOOK, PHOTO |
| Partner cards | 8 | 8 | in | BOOK, PHOTO |
| Coins | 80 | 80 | in | BOOK, PHOTO |
| Shaker and starter marker | 2 | 2 | in | BOOK, PHOTO |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up for 3 to 8 seats |  | in | rules-test.js: set-up for 3 to 8 |
| Stacks, riding along, landing on top |  | in | rules-test.js: who lies on top rides along; a unit lands on top |
| Which waffle runs, two exceptions |  | in | rules-test.js: the waffles, 6 tests |
| Napkin: coin, syrup, crumbs, waffles the other way round |  | in | rules-test.js: the napkin, 8 tests |
| Where a napkin may lie, moving it |  | in | rules-test.js: where it may lie; lay it, move it |
| Tickets 5, 3, 2, 2 |  | in | rules-test.js: tickets come 5, 3, 2, 2 |
| Shake: one die out, one stays inside |  | in | rules-test.js: a die leaves the shaker; the leg ends with the fifth die |
| Finish cards 8, 5, 3, 2, 1, wrong -1 |  | in | rules-test.js: finish cards 8, 5, 3, 2, 1, 1 |
| Leg count, second 1, others -1, never under 0 |  | in | rules-test.js: the example of the rule book; nobody falls under 0 |
| Partners from 6 seats |  | in | rules-test.js: partners, 4 tests |
| End by the finish or by a waffle, riders are last |  | in | rules-test.js: through the finish; a waffle over the line |
| A tie is shared |  | in | rules-test.js: a tie is shared |
| Stacks start in any order; which waffle is placed first is a free choice |  | in | rules-test.js: start stacks come in any order |
| The youngest starts (on the screen: by lot, the page knows no ages) |  | in | rules-test.js: set-up for 3 to 8 |
| One action a turn, then the next seat |  | in | rules-test.js: one action, then the next seat |
| Any number of tickets, one colour too |  | in | rules-test.js: one seat may hold several tickets, one colour too |
| Coins lie open; nobody falls under 0 |  | in | rules-test.js: nobody falls under 0 |
| A finish card stays where it was laid; its colour is secret |  | in | rules-test.js: a finish card is played once, for good, and its colour stays secret |
| A crumbs napkin puts the group underneath, waffles the other way round |  | in | rules-test.js: a waffle booed by crumbs goes underneath, one slice back the other way |
| The leg is added up, then paid; debt forgiven on the sum |  | in | rules-test.js: a debt at the leg count is forgiven on the sum, a later napkin coin is kept |
| Finish cards are paid card by card, first pile then last |  | in | rules-test.js: cards are paid one by one: a debt is forgiven before a win |

### The camera (2015, on by default): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Camera | 1 | 1 | in | BOOK |
| Photographer tile (our mark: the owner's face under the camera) | 1 | 1 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Turn actions | adds: a new action: take the camera and set it on an empty slice | in | rules-test.js: camera: only on an empty slice, no napkin there afterwards |
| Who may set it | adds: nobody else while it is held; the holder may move it with a later action | in | rules-test.js: camera: nobody else may take it, the holder may move it |
| A group ends its run on the slice | adds: 1 coin for each pancake of the group that ran, at once; the camera goes back | in | rules-test.js: camera: 1 coin for each pancake of the group that stops there, then it goes back |
| Running over the slice | adds: nothing | in | rules-test.js: camera: running past it gives nothing |
| Napkin places | exception: no napkin on the camera's slice | in | rules-test.js: camera: only on an empty slice, no napkin there afterwards |
| Waffles (the box was made for the older edition without them) | combination: ours: waffles are not counted; a waffle alone leaves the camera where it is | in | rules-test.js: camera: the slice a napkin pushes to counts, waffles are not counted |
| End of a leg | adds: the camera goes back | in | rules-test.js: camera: back to the box when the leg ends |

### Bets on a place (2015, on by default): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Place tiles 2nd to 5th | 4 | 4 | in | BOOK |
| Extra lowest ticket, one a pancake (the newer edition has it in the base box already) | 5 | 5 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Turn actions | adds: a new action: take a place tile and cover a ticket you own, or the lowest ticket of a pile | in | rules-test.js: place bet: a tile covers a ticket I hold, or takes the lowest of a pile |
| One of each tile a leg, one tile on a ticket, it stays on | adds: adds | in | rules-test.js: place bet: each tile once a leg, one tile on a ticket |
| Ticket piles | replaces: a ticket taken from below leaves the pile one shorter | in | rules-test.js: place bet: the pile is shorter from below |
| Leg count | replaces: a covered ticket pays 3 on the exact place, else costs 1; all tiles go back | in | rules-test.js: place bet: 3 on the exact place, else minus 1; all goes back |
| Partners | combination: a partner's covered ticket may be copied | in | rules-test.js: place bet: a partner may copy it |

### The longer track (2015, not offered): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Board piece of 4 more slices | 1 | 0 | missing: the painted table holds 16 slices; needs new table pictures | BOOK |
| Second dice for the pancakes (1 and 2, three times) | 5 | 0 | missing: with the longer track | BOOK |
| Stand for the second dice | 1 | 0 | missing: with the longer track | BOOK |
| Sixth shake coin | 1 | 0 | missing: with the longer track | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Legs | adds: the pancake in last place gets a second die each leg | missing |  |
| Extra move (optional) | adds: after the turn, give back a shake coin to add a second die | missing |  |

### Two more seats and copy partners (2015, not offered): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Two more seats: finish cards | 10 | 0 | missing: 9 and 10 seats need all four parts, the longer track too | BOOK |
| Two more seats: napkins | 2 | 0 | missing: with 9 and 10 seats | BOOK |
| Partner cards | 10 | 8 | part: 8 as in the base box; the 2 more come with 9 and 10 seats | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| 9 and 10 seats | adds: play all four parts together | missing |  |
| Partners | combination: the same as the newer base box from 6 seats, plus copying a place bet | in | rules-test.js: place bet: a partner may copy it |

### The stray (small promo, black figure) (2015, not offered): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Black stray figure | 1 | 0 | missing: promo sheet not read in full; known from shop text only: set each leg on a free slice, a group ending there stands side by side | FORUM |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Three variants on the promo sheet | adds: unknown | not public: searched in English and German (shop, database and forum pages): full text not found |  |
