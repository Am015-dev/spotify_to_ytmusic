# crumb-robbery: what is in, what is missing (made by scripts/coverage.py)

### The base game (2014, always): complete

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
| Set-up for 3, 4, 5, 6 seats |  | in: scenes cars-2 to cars-6, cars-run-2 to cars-run-6 | rules-test.js: set-up 3 to 6 |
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
| Two seats ride a train of 3 cars |  | in: scenes cars-2, cars-run-2 | rules-test.js: two seats: 3 cars |
| Expert play: any hand card may be kept between rounds, a cork or ticket too |  | in: scene keep-dead | rules-test.js: expert: any hand card may be kept |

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

### The Inspector Plays (2016, New game: on by default; Skitter alone has a switch of its own): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Lock-up car | 1 | 1 | in | rule book of that box |
| Cards of the new raccoon | 18 | 18 | in: 10 plans, 6 corks, the riding card (with the first box), the card that shows who it is | rule book of that box |
| Inspector cards | 23 | 23 | in: 10 plans, the riding card (with the first box), two piles of 6 corks | rule book of that box |
| Goal cards | 14 | 14 | in: 7 aims, 7 warrants; the warrants stand here and not twice | rule book of that box |
| Round cards whose turn signs are printed in the rule book: 1 for 2 to 4 raccoons, 3 for 5 to 7, 3 stations | 7 | 7 | in | rule book of that box |
| Round cards nobody shows in public: 4 for 2 to 4 raccoons, 2 for 5 to 7 | 6 | 0 | not public: rule book in two languages, three reviews with photos and two searches, 30 Dec: their turn signs are nowhere to be read. Nothing is made up; the cards of the base box fill the pile | rule book of that box |
| Bag of 250 | 1 | 1 | in | rule book of that box |
| Prisoners | 7 | 7 | in | rule book of that box |
| Bright Idea cards | 7 | 7 | in | rule book of that box |
| Shove prizes: 800, 500, 300 | 3 | 3 | in | rule book of that box |
| Posters, 500 each | 7 | 7 | in | rule book of that box |
| Mail sacks, 200 and 1200 | 2 | 2 | in | rule book of that box |
| Sheets: the Inspector and the new raccoon | 2 | 2 | in | rule book of that box |
| Inspector figure | 1 | 1 | in | rule book of that box |
| Horse for the seventh raccoon, with the first box | 1 | 1 | in | rule book of that box |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Seats | replaces: 3 to 8: two to seven raccoons and the Inspector; a person or the computer may be he | in | boxes/x2-test.js: two to seven raccoons; I may be the Inspector |
| Set-up of the train | replaces: 4 cars (from five raccoons on 5) and the lock-up last; two mail sacks in the engine, no first tin; raccoons in the two cars before the lock-up | in | boxes/x2-test.js: set-up: cars ... |
| First seat by lot | replaces: the Inspector is first, then left of him | in | boxes/x2-test.js: set-up: he starts in the engine and first |
| Whistle | replaces: goes out; each raccoon gets one Bright Idea | in | boxes/x2-test.js: cards: no Whistle |
| Draw three | adds: or look for the Bright Idea, then shuffle | in | boxes/x2-test.js: instead of three cards |
| Bright Idea | adds: copies the last plan of a raccoon; leads out of the cell; frees a prisoner or a raccoon, who pays one piece | in | boxes/x2-test.js: Bright Idea ... (4 tests) |
| Lock-up car | adds: corridor and roof like any car; in the cell nothing works, nobody can be popped or shoved | in | boxes/x2-test.js: in the cell ...; who sits in the cell ...; the lock-up is a car |
| Prisoners | adds: one each; lends the power of his raccoon, the own friend lets you grab two; 200 at the end | in | boxes/x2-test.js: a prisoner lends ...; the own friend; Dimple herself |
| Meeting the Inspector | replaces: no flight and no ticket; he can be popped and shoved | in | boxes/x2-test.js: meeting him; he can be popped |
| Shoving him | adds: 800, 500, 300, then nothing | in | boxes/x2-test.js: shoving him earns |
| Powers work on him too | adds: Kickback, Dimple hides behind him | in | boxes/x2-test.js: Kickback pushes him too |
| His Pop | adds: one raccoon, or two with one cork from each pile; Dimple safe with three in sight or one cork | in | boxes/x2-test.js: he pops two at once; only one; Dimple is safe |
| His corks | adds: six tricks in printed order: no Pop, no Climb, no Shove for the round; prisoner; mail sack; none | in | boxes/x2-test.js: penalty ... (2 tests) |
| Catch | adds: one raccoon beside him to the cell, the poster is his for good | in | boxes/x2-test.js: Catch |
| Plus cards | adds: one more card at once on an open turn, twice too, no draw; plain on special turns | in | boxes/x2-test.js: a plus card ... (2 tests) |
| His goals | replaces: 3 aims and 2 warrants, one more known each round; four of five win the game | in | boxes/x2-test.js: five goals; each is counted as printed; four of five |
| End | replaces: sacks and prisoners left behind count for him; else most crumbs win: loot, prize, poster 500, prisoner 200, shoves | in | boxes/x2-test.js: crumbs: ...; four of five goals |
| Jolt turn | adds: nobody lays Pop or Shove; a Bright Idea may copy one | in | boxes/x2-test.js: jolting turn |
| Keep sign | adds: one card stays in the hand for the next round, not in expert play | in | boxes/x2-test.js: keep sign |
| New events | adds: loot to the roof; a goal is shown; one more card after the run | in | boxes/x2-test.js: event: ... (3 tests) |
| New stations | adds: poorest wins with him; a shove off the roof; nobody in the cell wins | in | boxes/x2-test.js: station ... (3 tests) |
| Changed events of the base box | replaces: Cross Inspector: free Pop, then free walk; Fine: inside and on the roof of his car; the rest does not touch him | in | boxes/x2-test.js: event Cross Inspector; The Fine; events for raccoons |
| Choosing the round cards (printed as optional) | adds: the players pick 7 and 3, then draw | ours: four and one are drawn by lot from all known cards of both boxes; nobody picks, one step less before the start |  |
| The new raccoon | adds: climbs slantwise, not out of the cell; may join the base game as a seventh | in | boxes/x2-test.js: Skitter climbs; Skitter alone |
| With the first box | combination: he gets a riding card, starts in the engine, takes no guest, the goose does not touch him | in | boxes/x2-test.js: with the coach box ... (2 tests) |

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

### Whiff, the archer (2018, on the boxes page): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Plan cards | 8 | 8 | in: four special moves of two kinds; the sheet does not say how many of each, we take two and two | BOOK |
| Stink arrows | 6 | 6 | in | BOOK |
| Perfumes | 6 | 6 | in: numbered by car, one in every car of the train: as many as the train has cars | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up | adds: sits to the first seat's right; a bag of 250, arrows for corks, one perfume in every car; base box only | in | boxes/x4-test.js: set-up |
| Planning | adds: its turn: the top card of its own pile | in | boxes/x4-test.js: it sits to |
| Special move, long | adds: two cars inside, four on a roof, to the crowd, front on a tie; past the Inspector without harm; then one bag from everybody there | in | boxes/x4-test.js: swoop |
| Special move, short | adds: one car inside, two on a roof, then down, then one bag from everybody there | in | boxes/x4-test.js: dive |
| Floor change | adds: up or down | in | boxes/x4-test.js: floor change |
| Robbery | adds: tin, cherry, bag, perfume | in | boxes/x4-test.js: robbery |
| Bow | adds: everybody in sight gets an arrow into his cards; too few arrows for all: no shot | in | boxes/x4-test.js: bow |
| Arrow card | adds: works like a cork: a dead card | in | boxes/x4-test.js: an arrow in the hand |
| Corks on it | adds: lie in front; three or more cancel its next plan | in | boxes/x4-test.js: corks on it |
| Perfume | adds: taken with a grab, knocked loose by a shove | in | boxes/x4-test.js: perfume |
| End of a round | adds: any number of perfumes for as many arrows; arrows go back to it, perfumes to their cars | in | boxes/x4-test.js: end of a round |
| End | adds: a seat with an arrow cannot win; no Top Popper for it; it wins if it is the richest without counting the hit seats | in | boxes/x4-test.js: an arrow left / it wins / all hit |

### Fuse, the firecracker (2018, on the boxes page): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Plan cards | 8 | 8 | in | BOOK |
| Firecrackers | 5 | 5 | in | BOOK |
| Train passes | 12 | 12 | in: two for each seat, the rest stay in the box | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up | adds: third car from the tail, no bag; two passes of 500 for each seat; base box only | in: two raccoons each: one pass for each raccoon, our reading | boxes/x5-test.js: set-up |
| Start of a round | adds: a cracker in its car if none lies there | in | boxes/x5-test.js: start of a round |
| Planning | adds: its turn: the top card of its own pile | in | boxes/x5-test.js: set-up |
| Move | adds: one car inside, two on a roof, to the crowd, front on a tie | in | boxes/x5-test.js: move |
| Fire | adds: a cork for everybody in sight, they slide on, or off the train; tickets when its corks are gone | in | boxes/x5-test.js: fire |
| Punch | adds: everybody there drops tin, cherry, bag and goes one car back, or off the train | in | boxes/x5-test.js: punch |
| Explosion | adds: every car with a cracker: all inside and on the roof fly off, loot changes floor; it and the Inspector stay | in | boxes/x5-test.js: bang |
| Thrown off | adds: a pass goes to it; the next plan only brings the raccoon back inside that car | in | boxes/x5-test.js: who was thrown off |
| Passes | adds: cannot be lost in any other way; count as loot | in | boxes/x5-test.js: a shove never / passes count |
| Corks on it | adds: lie in front; three or more cancel its next plan | in | boxes/x5-test.js: corks on it |
| End | adds: all passes: it wins at once; else if it is the richest; no Top Popper for it | in | boxes/x5-test.js: all passes / passes count |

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
