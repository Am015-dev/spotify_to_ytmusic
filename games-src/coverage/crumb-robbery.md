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

### The Midnight Coach (2015, off, one tap on the boxes page (one extra at a time)): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Coach | 1 | 1 | in | rule book of that box |
| Ride cards, one per raccoon | 6 | 6 | in | rule book of that box |
| Guests | 8 | 8 | in | rule book of that box, publisher's card pictures |
| Tickets | 3 | 3 | in | rule book of that box |
| Round cards whose signs are public: 1 for 2 to 4 seats, 4 for 5 and 6, 3 stations | 8 | 8 | in | rule book of that box, pictures of the cards |
| Round cards for 2 to 4 seats without public signs: tired horses, cocoa for the Inspector, angry Goose, one without an event | 4 | 0 | not public: The turn signs of these cards are in none of the publisher's files, rule books or open photos looked at on 30 Dec. They are left out, not guessed. The owner can photograph them from his box. | rule book of that box |
| Round card for 5 and 6 seats without an event | 1 | 0 | not public: The turn signs of these cards are in none of the publisher's files, rule books or open photos looked at on 30 Dec. They are left out, not guessed. The owner can photograph them from his box. | rule book of that box |
| The Goose | 1 | 1 | in | rule book of that box |
| Horses | 6 | 6 | in | rule book of that box |
| Cake Tin | 1 | 1 | in | rule book of that box |
| Cocoa flasks | 5 | 5 | in | rule book of that box |
| Old cocoa flask | 1 | 1 | in | rule book of that box |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up: coach beside the engine, tin and Goose on it, a hidden flask in each car, one guest fewer than seats, 3 more tickets | adds: Set-up | in | boxes/x1-test.js: set-up 2 to 6 |
| Start: seats 1, 3, 5 in the last car, the others one car on | replaces: Everybody chooses in secret on horseback, car by car from the tail; the last one picks a car; not the engine; horses stay there; the first seat is one of those furthest back | in | boxes/x1-test.js: arrival |
| Round cards | adds: The box's cards are mixed with those of the base box | in | boxes/x1-test.js: its round cards are drawn only with the box |
| Ride card: a horse beside the car, 0 to 3 cars, end inside, or in the coach; no horse: nothing |  | in | boxes/x1-test.js: ride (6 tests) |
| Horse as a step between coach and the car beside it, it stays |  | in | boxes/x1-test.js: ride: step over |
| Coach inside: by climbing down from its roof or by riding; the Inspector never goes there |  | in | boxes/x1-test.js: climb down; the Inspector never enters |
| First time inside: must take one guest, own choice, one each for good |  | in | boxes/x1-test.js: inside: he must take a guest; the last guest |
| Coach roof: one step of a dash from the roof beside it |  | in | boxes/x1-test.js: dash roof to coach roof; dash from the coach roof back |
| Pop and Shove: inside of the coach is next to the car beside it |  | in | boxes/x1-test.js: pop inside; shove from the coach; shoved into the coach |
| Pop between the coach roof and every roof of the train |  | in | boxes/x1-test.js: pop from the coach roof; pop at the coach roof |
| Kickback does not push to or from the coach |  | in | boxes/x1-test.js: Kickback pushes nobody |
| The Goose guards the tin; a Shove sends her to the roof beside the coach for the rest of the game |  | in | boxes/x1-test.js: the tin cannot be taken; shove the Goose |
| Dimple or the Goose in reach: the Goose |  | in | boxes/x1-test.js: Dimple or the Goose |
| Ending on the Goose: ticket and flight to a roof next to it, not into the coach |  | in | boxes/x1-test.js: ending on the Goose; at the end of the train; shoved onto the Goose |
| Running past the Goose: ticket, the run goes on |  | in | boxes/x1-test.js: running past the Goose |
| The Goose cannot be popped and blocks the view along the train |  | in | boxes/x1-test.js: the Goose blocks the view |
| End of a round, after the event: coach and Goose one car on, never past the tail |  | in | boxes/x1-test.js: end of round (3 tests) |
| Guest: a ticket into the cards every round |  | in | boxes/x1-test.js: pup |
| Guest: pays only with a tin |  | in | boxes/x1-test.js: ransoms |
| Guest: one card less each round |  | in | boxes/x1-test.js: owl |
| Guest: no more Shove |  | in | boxes/x1-test.js: goat |
| Guest: no more Ride |  | in | boxes/x1-test.js: hen |
| Guest: one car on roofs, pays per cherry |  | in | boxes/x1-test.js: granny; ransoms |
| Guest: no own power, pays per bag |  | in | boxes/x1-test.js: magpie; ransoms |
| Guest: never face down, Hush neither, pays per cork of others |  | in | boxes/x1-test.js: frog; ransoms |
| Ransoms are added at the end | adds: Guests pay at the end | in | boxes/x1-test.js: the ransom counts as crumbs |
| Flask: loot; two drinks; half full stays half full |  | in | boxes/x1-test.js: a flask holds two drinks; a flask is loot |
| Flask instead of a plan or drawing, plain turns only: draw 3, then lay one |  | in | boxes/x1-test.js: flask (2 tests) |
| Old flask: two plans in a row |  | in | boxes/x1-test.js: old flask |
| All at once: everybody chooses, then all cards are turned, order as usual; drawing is still allowed |  | in | boxes/x1-test.js: all at once |
| Keep sign: one card stays in the hand, it counts for the next hand; not in expert play |  | in | boxes/x1-test.js: the keep sign; expert play has no such sign |
| Event tired horses: 1 leaves with 2 to 4 seats, 2 with 5 and 6 | adds: The publisher corrected the printed numbers (2 and 3) | in | boxes/x1-test.js: tired horses |
| Event cocoa for the Inspector |  | in | boxes/x1-test.js: a drink for the Inspector |
| Event full steam |  | in | boxes/x1-test.js: faster |
| Event angry Goose |  | in | boxes/x1-test.js: the Goose is angry |
| Station: tins are shared in one place |  | in | boxes/x1-test.js: sharing (2 tests) |
| Station: whoever is on the train is caught; ride away or stand on the coach |  | in | boxes/x1-test.js: escape (3 tests) |
| Station: 150 crumbs off for every cork and ticket of the last round |  | in | boxes/x1-test.js: sore round |
| Two raccoons each: each has its own horse and may take a guest |  | in | boxes/x1-test.js: arrival, two each; games of 2 |
| With the second box | combination: Both boxes run together without a fault; the special rules for the pair are not all built, so the page does not offer the pair yet | in | boxes/x1-test.js: with the second box |

### Teams of two (4 or 6 seats), a way to play printed in the rule book of the Midnight Coach (2015, none): not started

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Partners sit side by side, draw a card from each other's cards, score together; the prize goes to the pair |  | missing |  |

### The Inspector Plays (2016, off, one tap on the boxes page (one extra at a time); Skitter alone has a switch of its own): incomplete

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

### Velvet, the charmer (2018, off, one tap on the boxes page (one extra at a time)): complete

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

### Whiff, the archer (2018, off, one tap on the boxes page (one extra at a time)): complete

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

### Fuse, the firecracker (2018, off, one tap on the boxes page (one extra at a time)): complete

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

### Riffle, the gambler (2018, none): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Plan cards | 8 | 0 | missing: not built: the box stays off until the two open values are known; named on the boxes page | BOOK |
| Respect card | 1 | 0 | missing: not built: the box stays off until the two open values are known; named on the boxes page | BOOK |
| Special corks | 6 | 0 | not public: five of six effects are in the sheet (no pop, no climb, no shove, no dash, drop the best loot); the sixth is not public | BOOK |
| Stakes | 6 | 0 | not public: not public: the worth of the six pieces is not printed in the English, French or German sheet, nor in reviews, shop pages or forums that open (searched twice, 30 Dec) | BOOK |
| Extra bag of 250 | 1 | 0 | missing: not built: the box stays off until the two open values are known; named on the boxes page | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| One raccoon is played by the game from its own card pile | adds: adds; base game only, never with another box: the seat with the respect card decides for it; special corks bring effects; a card game pauses the run | missing: rules known from the sheet; off because of the two open values |  |

### Moth, the cake hunter (2018, off, one tap on the boxes page (one extra at a time)): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Plan cards | 8 | 8 | in | BOOK |
| Royal Cake worth 1500 | 1 | 1 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up | replaces: sits to the first player's right, no bag; the Royal Cake stands on the engine instead of the first tin; base box only | in | boxes/x7-test.js: set-up |
| Planning | adds: its turn: the top card of its own pile; its first card of each round lies face down | in | boxes/x7-test.js: first card of each round |
| Dash | replaces: always nearer to the cake or to who has it; on the roof two cars, one if the cake is one away | in: in the same car on the other floor it stays, our reading: it cannot come nearer | boxes/x7-test.js: Run |
| Grab | replaces: only the Royal Cake, from the place where it stands | in | boxes/x7-test.js: Grab: takes |
| Either-or cards | adds: beside the cake, or with it: the upper plan (grab, shove); else the lower one (run, climb) | in | boxes/x7-test.js: Grab or Climb / Shove or Run |
| Pop | replaces: hits everybody in sight, nobody is spared; tickets when its corks are gone | in | boxes/x7-test.js: Pop hits / no corks left |
| Pop at who has the cake | adds: the cake falls where that raccoon stands | in | boxes/x7-test.js: Pop hits |
| Shove | replaces: hits everybody there: cake, tin, cherry, bag; one car to the tail if possible | in | boxes/x7-test.js: Shove: tin before cherry |
| Climb and Pop | adds: one card, in that order | in | boxes/x7-test.js: Climb and Pop |
| Whistle | replaces: the Inspector walks away from the cake if possible | in: in the same car the sheet gives no side: he goes to the front, from the engine to car 1, our reading | boxes/x7-test.js: Shoo |
| Inspector and events | exception: it flees and takes tickets like everybody | in | boxes/x7-test.js: flees from the Inspector |
| Corks on it | adds: lie in front; three or more cancel its next card | in | boxes/x7-test.js: three corks |
| End | replaces: with the cake it wins and all others lose; without it the richest player wins; the prize goes to a player | in | boxes/x7-test.js: end: with the cake |

### Bramble, the outlaw (2018, off, one tap on the boxes page (one extra at a time)): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Plan cards | 8 | 8 | in | BOOK |
| Extra corks | 6 | 6 | in: with the six of the base box: twelve | BOOK |
| Wanted pieces worth 500 | 6 | 6 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up | replaces: sits to the first player's right, no bag, twelve corks, one poster for each other raccoon; base box only | in: the French sheet counts raccoons, the English one players: the same with one raccoon each | boxes/x8-test.js: set-up |
| Planning | adds: its turn: the top card of its own pile | in | boxes/x8-test.js: set-up |
| Dash | replaces: towards the part of the train with most raccoons, front on a tie | in: the sheet gives no distance: one car inside, up to three on a roof, as for any raccoon | boxes/x8-test.js: Run |
| Pop | replaces: hits everybody in sight and through the roof, nobody is spared; tickets after twelve corks | in | boxes/x8-test.js: Pop |
| Shove | replaces: hits everybody there: tin, cherry, bag; one car to the tail | in | boxes/x8-test.js: Shove |
| Whistle | replaces: the Inspector walks away from it if possible | in: in the same car the sheet gives no side: to the front, from the engine to car 1, our reading | boxes/x8-test.js: Shoo |
| Swap | adds: it and the Inspector change places | in: in the same car nothing happens: the Inspector never climbs | boxes/x8-test.js: Swap |
| Meeting the Inspector by somebody's plan | replaces: no ticket; a poster for whoever caused it, one for each raccoon | in: a poster won cannot be shoved out again: the sheet lists it in no order of loot | boxes/x8-test.js: a whistle / a shove |
| Meeting him by its own plan | adds: no poster is lost | in | boxes/x8-test.js: its own run |
| Every meeting | replaces: it moves to the engine; met on the engine, to the last car | in | boxes/x8-test.js: its own run |
| Events | adds: hit it like everybody | in | boxes/x8-test.js: 200 games |
| Corks on it | adds: lie in front; three or more cancel its next card | in | boxes/x8-test.js: three corks |
| End | replaces: 250 for each cork popped, at most 3000, and 500 for each poster left; never the prize; posters won count for the players; the richest wins | in | boxes/x8-test.js: end: 250 |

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
