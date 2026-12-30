# crumb-robbery: what is in, what is missing (made by scripts/coverage.py)

### The base game (2014, always): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| What Play starts: 4 seats (you and 3 rivals), engine and 4 cars, 5 rounds | 1 | 1 | in | rule book |
| Cars | 6 | 6 | in | rule book, photo |
| Engine | 1 | 1 | in | rule book, photo |
| Crumb Bags | 18 | 18 | in | rule book, photo |
| Candied Cherries | 6 | 6 | in | rule book, photo |
| Cake Tins | 2 | 2 | in | rule book, photo |
| Round cards, 2 to 4 seats | 7 | 7 | in | rule book, photo |
| Round cards, 5 and 6 seats | 7 | 7 | in | rule book, photo |
| Station cards | 3 | 3 | in | rule book, photo |
| Raccoons with a power | 6 | 6 | in | rule book, photo |
| Plan cards, 10 per raccoon | 60 | 60 | in | rule book, photo |
| Corks, 6 per raccoon | 36 | 36 | in | rule book, photo |
| Tickets | 13 | 13 | in | rule book |
| Inspector | 1 | 1 | in | rule book |
| Scenery pieces | 10 | 10 | in: no rule uses them; trees, houses and lamps stand along the track | rule book |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up for 3, 4, 5, 6 seats |  | part: engine right; the page has train pictures for 4 cars only, so 5 and 6 seats and three seats with one raccoon each are not offered | rules-test.js: set-up 3 to 6 |
| Turn signs: open, tunnel, double, reverse |  | in | rules-test.js: turn order |
| Lay a card or draw three |  | in | rules-test.js: lay a card or draw three |
| Dash, Climb, Grab, Pop, Shove, Whistle |  | in | rules-test.js: one or more tests each |
| Inspector: roof and a ticket |  | in | rules-test.js: Inspector walks in / walking in on the Inspector |
| Tickets run out |  | in | rules-test.js: too few tickets; tickets run short |
| Six powers |  | in | rules-test.js: Hush, Ledger, Dimple, Quickpaw, Upshot, Kickback |
| Eight events |  | in | rules-test.js: event ... |
| Top Popper, ties |  | in | rules-test.js: Top Popper / richest wins |
| Expert play |  | in | rules-test.js: expert: ... |
| Two raccoons each: teams, 11 cards, choose one card then draw six, start car chosen, cover, prize |  | in | rules-test.js: two each: ... |
| Two seats ride a train of 3 cars |  | part: engine right (tested); the page has no 3-car picture and plays two seats on 4 cars | rules-test.js: two seats: 3 cars |
| Expert play: any hand card may be kept between rounds, a cork or ticket too |  | part: engine right; the page offers only plan cards to keep | rules-test.js: expert: any hand card may be kept |

### First extra box (2015, none): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Coach | 1 | 0 | missing: counted only, not built | rule book of that box |
| Riding cards | 6 | 0 | missing: counted only, not built | rule book of that box |
| Hostages | 8 | 0 | missing: counted only, not built | rule book of that box |
| Tickets | 3 | 0 | missing: counted only, not built | rule book of that box |
| Round cards | 13 | 0 | missing: counted only, not built | rule book of that box |
| Guard | 1 | 0 | missing: counted only, not built | rule book of that box |
| Horses | 6 | 0 | missing: counted only, not built | rule book of that box |
| Cake Tin | 1 | 0 | missing: counted only, not built | rule book of that box |
| Flasks | 6 | 0 | missing: counted only, not built | rule book of that box |

### Second extra box (2016, none): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Jail car | 1 | 0 | missing: counted only, not built | rule book of that box |
| Cards of the new raccoon | 18 | 0 | missing: counted only, not built | rule book of that box |
| Inspector cards | 23 | 0 | missing: counted only, not built | rule book of that box |
| Goal cards | 14 | 0 | missing: counted only, not built | rule book of that box |
| Round cards | 13 | 0 | missing: counted only, not built | rule book of that box |
| Bag of 250 | 1 | 0 | missing: counted only, not built | rule book of that box |
| Prisoners | 7 | 0 | missing: counted only, not built | rule book of that box |
| Idea cards | 7 | 0 | missing: counted only, not built | rule book of that box |
| Brawler cards | 3 | 0 | missing: counted only, not built | rule book of that box |
| Posters | 7 | 0 | missing: counted only, not built | rule book of that box |
| Warrants | 7 | 0 | missing: counted only, not built | rule book of that box |
| Mail sacks | 2 | 0 | missing: counted only, not built | rule book of that box |
| Target pieces | 7 | 0 | missing: counted only, not built | rule book of that box |
| Seat sheets | 2 | 0 | missing: counted only, not built | rule book of that box |
| Inspector figure | 1 | 0 | missing: counted only, not built | rule book of that box |
| Horse | 1 | 0 | missing: counted only, not built | rule book of that box |

### Velvet, the charmer (2018, on by default): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Plan cards | 8 | 8 | in | BOOK |
| Jewels | 7 | 7 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up | adds: sits to the first player's right; a jewel for its bag, one in every car; base box only | in | boxes/x3-test.js: set-up |
| Planning | adds: its turn: the top card of its own pile, nobody chooses | in | boxes/x3-test.js: first player's right |
| Move | adds: towards most jewels on the floor, front on a tie | in: the sheet gives no distance: one car inside, up to three on a roof, as for any raccoon | boxes/x3-test.js: walks / roof |
| Punch | adds: hits everybody there, loot order jewel, tin, bag, pushed to the tail | in | boxes/x3-test.js: punch |
| Robbery | adds: jewel first, then tin, then bag | in | boxes/x3-test.js: takes jewels first |
| Charm | adds: everybody one step towards it | in | boxes/x3-test.js: charm |
| Theft | adds: one jewel from every raccoon there | in | boxes/x3-test.js: theft |
| Inspector | adds: stays with him, no ticket, no flight | in | boxes/x3-test.js: stays with |
| Corks on it | adds: lie in front; three or more cancel its next card | in | boxes/x3-test.js: corks on it |
| End | adds: no Top Popper; wins if richest | in | boxes/x3-test.js: wins when richest |

### Run by the game: the archer (2018, none): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Plan cards | 8 | 0 | missing: not built | BOOK |
| Poisoned arrows | 6 | 0 | missing: not built | BOOK |
| Antidotes | 6 | 0 | missing: not built | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| One raccoon is played by the game from its own card pile | adds: adds; base game only, never with another box: moves to the crowd; arrows replace corks; a poisoned seat cannot win; antidotes remove arrows | missing |  |

### Run by the game: the dynamiter (2018, none): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Plan cards | 8 | 0 | missing: not built | BOOK |
| Dynamite | 5 | 0 | missing: not built | BOOK |
| Thrown-off pieces | 12 | 0 | missing: not built | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| One raccoon is played by the game from its own card pile | adds: adds; base game only, never with another box: places dynamite; a blast throws raccoons off the train, who lose a turn climbing back | missing |  |

### Run by the game: the gambler (2018, none): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Plan cards | 8 | 0 | missing: not built | BOOK |
| Respect card | 1 | 0 | missing: not built | BOOK |
| Special corks | 6 | 0 | missing: not built | BOOK |
| Stakes | 6 | 0 | missing: not built | BOOK |
| Extra bag of 250 | 1 | 0 | missing: not built | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| One raccoon is played by the game from its own card pile | adds: adds; base game only, never with another box: the seat with the respect card decides for it; special corks bring effects; a card game pauses the run | missing |  |

### Run by the game: the hunter of the case (2018, none): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Plan cards | 8 | 0 | missing: not built | BOOK |
| Special case worth 1500 | 1 | 0 | missing: not built | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| One raccoon is played by the game from its own card pile | adds: adds; base game only, never with another box: goes after the case, which replaces the first tin; wins if it holds the case at the end | missing |  |

### Run by the game: the outlaw (2018, none): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Plan cards | 8 | 0 | missing: not built | BOOK |
| Extra corks | 6 | 0 | missing: not built | BOOK |
| Wanted pieces worth 500 | 6 | 0 | missing: not built | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| One raccoon is played by the game from its own card pile | adds: adds; base game only, never with another box: shoots much; meeting the Inspector sends it to the engine; earns by hits | missing |  |

### The second train (2022, none): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Armoured cars with engine, tender, armoury and infirmary | 6 | 0 | missing: not built | BOOK |
| Guns | 2 | 0 | missing: not built | BOOK |
| Round cards | 14 | 0 | missing: not built | BOOK |
| Charge cards | 7 | 0 | missing: not built | BOOK |
| Nudge cards | 9 | 0 | missing: not built | BOOK |
| Extra neutral corks | 10 | 0 | missing: not built | BOOK |
| New raccoons | 2 | 0 | missing: not built | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Everybody plays for themselves | replaces: teams; only loot on the first train or on roofs counts | missing |  |
| Turn signs | adds: diversion turn and keeping one card between rounds | missing |  |
| One train | adds: a second armoured train passes the first round by round | missing |  |

### Small promos and the anniversary box (2024, none): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Time car, extra raccoon promo, promo cards, anniversary box (up to seven seats) | None | None | not public: searched 30 Dec; no rule book or card list read this round, so nothing is made up | FORUM |
