# sands-of-qamar: what is in, what is missing (made by scripts/coverage.py)

### The base game (2014, always): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Hamlet tiles, blue, value 5 | 5 | 5 | in | PHOTO |
| Shrine tiles, blue (all values together) | 7 | 7 | in | PHOTO |
| Shrine tiles with different values (four of 6, one each of 10, 12, 15) | 7 | 7 | part: all 30 tiles counted on the set-up picture, same as ours; no test of the value split | PHOTO |
| Oasis tiles, red, value 8 | 6 | 6 | part: count tested (logic-test.js 36); no test of the value | PHOTO |
| Bazaar Stall tiles, red, value 6 | 8 | 8 | part: count tested (logic-test.js 36); no test of the value | PHOTO |
| Grand Bazaar tiles, red, value 4 | 4 | 4 | part: count tested (logic-test.js 36); no test of the value | PHOTO |
| Advisors (yellow people) | 16 | 16 | in | BOOK |
| Sages (white people) | 20 | 20 | in | BOOK |
| Masons (blue people) | 18 | 18 | in | BOOK |
| Traders (green people) | 18 | 18 | in | BOOK |
| Shadows (red people) | 18 | 18 | in | BOOK |
| Camels (two sets of 8, two of 11) | 38 | 38 | in | BOOK |
| Turn markers (2 single, 2 pairs) | 6 | 6 | in | BOOK |
| Bid order track | 1 | 1 | in | BOOK |
| Palm trees | 12 | 12 | in | BOOK |
| Palaces | 10 | 10 | in | BOOK |
| Goods cards: three rare kinds, 2 each | 6 | 6 | in | BOOK |
| Goods cards: three middle kinds, 4 each | 12 | 12 | in | BOOK |
| Goods cards: three common kinds, 6 each | 18 | 18 | in | BOOK |
| Mystic cards | 18 | 18 | in | BOOK |
| Djinn cards (points 5 8 6 6 6 4 8 10 8 8 6 6 6 10 4 6 6 6 6 4 8 4, one power each) | 22 | 22 | in | LIST |
| Turn order track (spots) | 9 | 9 | part: prices seen on the set-up picture; logic-test.js 11 only checks our own table | PHOTO |
| Draw bag | 1 | 0 | ours: drawn by the program | BOOK |
| Gold coins (48 of value 5, 48 of value 1) | 96 | 0 | ours: coins are a number per player, no coin pieces | BOOK |
| Player summary sheets | 5 | 0 | ours: replaced by the in-game rules pages and card text | BOOK |
| Score pad | 1 | 0 | ours: result screen adds the score | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Player count 2 to 4; no solo mode and no variants in the book |  | part: 2-4 work; 5 only with an expansion; computer rivals are our own addition; no single test names the range |  |
| Set-up: camels and markers by player count (8 and 1; two players 11 and 2) |  | in | logic-test.js 8, 9 |
| Set-up: each player starts with 50 gold |  | in | logic-test.js 7 |
| Gold is kept secret until the end |  | ours: coins are open in ours |  |
| Set-up: 30 tiles shuffled into 5 by 6, 12 blue and 18 red |  | in | logic-test.js 1, 2 |
| Set-up: 3 random people on every tile |  | in | logic-test.js 4 |
| Set-up: markers on the bid order track in random order |  | in | logic-test.js 10 |
| Set-up: 9 goods and 3 djinns face up; palms, palaces and gold in the bank |  | in | logic-test.js 5, 6, 9 |
| Bidding in bid order; the spot price is paid to the bank at once |  | in | logic-test.js 12, 19 |
| One marker per paid spot; at most 3 on the free spots, the last to bid free plays first of them |  | in | logic-test.js 13, 14, 16 |
| A player who cannot pay for any free spot |  | ours: the book is silent; ours takes the cheapest spot and pays what is left |  |
| Play order: dearest spot first |  | in | logic-test.js 15 |
| Turn start: marker goes back to the first empty bid order spot |  | in | logic-test.js 17 |
| Two players: two markers each, two turns a round, also back to back |  | in | logic-test.js 18 |
| Move: lift all people of one tile and drop one per tile |  | in | logic-test.js 20, 21 |
| Move: no diagonal step, no immediate step back, loops allowed |  | in | logic-test.js 22, 23, 24 |
| Move: last one lands where its colour already is; empty tiles may be passed, not ended on; drop order free |  | in | logic-test.js 25, 26, 27, 28, 29 |
| A move must be made if one is legal |  | in | logic-test.js 30 |
| Take all of the last colour; claim the tile if left empty; an owner never changes |  | in | logic-test.js 31, 32, 33, 34 |
| No camels left: no claim |  | in | logic-test.js 35 |
| The tribe action happens whether or not the tile was claimed |  | in | logic-test.js 36 |
| Advisors and Sages are kept in front of you |  | in | logic-test.js 37, 38 |
| Traders go back to the bag; take as many cards from the front of the row; no refill yet |  | in | logic-test.js 39, 40, 41 |
| Masons: blue tiles around and including the end tile times Masons; each Mystic spent adds 1 |  | in | logic-test.js 42, 43, 44, 45, 46 |
| Shadows: remove one person within one step per Shadow, or a rival's Advisor or Sage; Mystics add range |  | in | logic-test.js 47, 48, 49, 50, 51, 52, 53, 57 |
| A tile emptied by Shadows is claimed; short of camels the end tile comes first; the second tile gives no action |  | in | logic-test.js 54, 55, 56, 70 |
| Oasis: a palm must be planted (ignored when none are left) |  | in | logic-test.js 58, 60, 61 |
| Hamlet: a palace must be built (ignored when none are left) |  | in | logic-test.js 59, 60, 61 |
| Bazaar Stall: may pay 3 for 1 of the first 3 cards |  | in | logic-test.js 62, 63 |
| Grand Bazaar: may pay 6 for 2 of the first 6; one card left still costs 6 |  | in | logic-test.js 64, 65 |
| Shrine: may pay 2 Sages, or 1 Sage and 1 Mystic, for any face-up djinn |  | in | logic-test.js 66, 67, 68 |
| The end tile's action applies even if not claimed |  | in | logic-test.js 69 |
| Djinn powers: usable at once; paid powers once a turn, only in your own turn |  | in | logic-test.js 119 |
| Sale at the end of your turn, optional: sets of different goods pay 1 3 7 13 21 30 40 50 60; no Mystics; several sets allowed |  | in | logic-test.js 71, 72, 73, 74, 75, 76, 77 |
| Clean-up after all turns: refill goods to 9 and djinns to 3; reshuffle discards if a pile is empty |  | in | logic-test.js 78, 79, 80 |
| End: the round in which somebody places the last camel is played out |  | in | logic-test.js 81, 82; rules-test.js game-ends-after-the-round-of-the-last-camel |
| End: no legal move: only djinn powers from that player on, then score |  | in | logic-test.js 83 |
| Score: gold, Advisors (1 each, +10 per rival with fewer), Sages 2 each, djinns |  | in | logic-test.js 85, 86, 87, 88 |
| Score: tiles you hold, 3 per palm and 5 per palace on them |  | in | logic-test.js 89, 90, 91 |
| Score: goods as sets of different kinds; Mystics nothing |  | in | logic-test.js 92, 93, 94 |
| Highest total wins; a tie is shared |  | in | logic-test.js 95, 96 |

### Three more djinns (promo cards) (2014, off by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Promo djinn A (ours Amir): points on the card | 6 | 5 | part: published 6 (fan database listing), ours 5 marked as a guess; effect tested by X20 | LIST |
| Promo djinn B (ours Majlis): bonus per djinn you own, itself included | 5 | 4 | part: published 5, ours 4; X17 asserts 4 and must change | LIST |
| Promo djinn B: points printed on the card | ? | 0 | not public: searched shops, fan listings and web search; no card picture found | LIST |
| Promo djinn C (ours Dukkan): points on the card | 0 | 0 | part: shop picture of the card shows 0, same as ours; no test | PHOTO |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| 22 djinns in the deck | adds: three more djinn cards, each can be shuffled in | in | rules-ext-test.js X16 |
| Nothing extra when Advisors are taken | adds: holder gets 1 gold when taking Advisors, 2 when a rival does | in | rules-ext-test.js X20 |
| A djinn scores its printed points | adds: every djinn of the holder, this one included, scores 5 more at the end | part: ours adds 4 |  |
| Ending on a market tile affects only the mover | adds: each time a rival ends a move on a market tile the holder takes the top goods card of the pile | part: built; only fired in cover.js, no rule test; whether the 4-gold market of x2 counts is not in any text (ours: yes) |  |

### The Crafters (2015, off by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Workshop tiles, blue, value 5 | 3 | 3 | in | BOOK |
| Chasm tile | 1 | 1 | in | BOOK |
| Crafters (purple people) | 15 | 15 | in | BOOK |
| Tents for 2-4 players | 4 | 4 | in | BOOK |
| Mountains (two per Workshop) | 6 | 6 | in | BOOK |
| Precious items worth 5 | 6 | 6 | in | LIST |
| Precious items worth 7 | 3 | 3 | in | LIST |
| Precious items worth 9 | 2 | 2 | in | LIST |
| Magic item: blade | 1 | 1 | in | LIST |
| Magic item: lamp | 1 | 1 | in | LIST |
| Magic item: ring | 1 | 1 | in | LIST |
| Magic item: charm (move a camel) | 1 | 1 | in | LIST |
| Magic item: horn | 1 | 1 | in | LIST |
| 4-gold market tiles, red, value 10 | 2 | 2 | part: count tested (X5), value seen on the publisher tile picture, no test of the value | PHOTO |
| Magic item: pipe (pull people to a tile) | 1 | 1 | part: no test of the effect; playable only before the move, published at any time of your turn | LIST |
| Magic item: rug (long last step) | 1 | 1 | part: no test of the effect; see rules | LIST |
| New djinn: more for each precious item (ours Jawhar): points on the card | 6 | 5 | part: publisher summary sheet shows 6, ours 5 marked as a guess | PHOTO |
| New djinn: more for each Crafter (ours San'a): points on the card | 6 | 5 | part: publisher summary sheet shows 6, ours 5 marked as a guess | PHOTO |
| Replaced djinn: protection (ours Sadim): points | 6 | 6 | part: new text is in engine and card; no test that Crafters are protected | PHOTO |
| Replaced djinn: keep what Shadows remove (ours Sirra): points | 6 | 6 | part: new text is in engine; only the base version is tested (logic-test.js 108) | PHOTO |
| Summary sheets and new score pad | 5 | 0 | ours: in-game rules page and result screen instead | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| 2 to 4 players | exception: unchanged by this box alone | part: five players with this box only (plus the 5th-player pieces of x4) is not offered, see x4 |  |
| All 30 tiles in 5 by 6 | replaces: 10 random base tiles plus the 6 new ones form a shuffled 4 by 4 centre, the other 20 go around: 6 by 6 | part: built; X5 and X6 test size and Workshops in the centre, not the other three new tiles |  |
| 3 people on every tile | exception: Crafters go into the bag; the Chasm stays empty | in | rules-ext-test.js X5 |
| (no mountains) | adds: each Workshop carries 2 mountains on its printed edges; restart if a tile is closed in | part: ours puts them on two random sides (printed edges not given in text); closed-in tiles are avoided (X6) |  |
| Movement between side by side tiles | exception: no step across a mountain; mountains ignored for Shadow range, Mason area and tent area | part: built; no test of blocked steps or of the ignoring |  |
| (no tent) | adds: each player gets a tent; a claim uses a camel or the tent | in | rules-ext-test.js X5, X30 |
| A held tile scores its value | adds: the tent tile also scores 1 per red tile around it, itself included | in | rules-ext-test.js X10 |
| Camels | adds: the tent counts as a camel in every respect | part: charm, end and scoring treat it so; the red cutpurse of x3 only looks at camels |  |
| Game ends on the last camel | replaces: all camels AND the tent must be placed | in | rules-ext-test.js X30 |
| No sixth tribe | adds: Crafter action: keep them, draw as many items as Crafters taken, keep 1 face down, discard the rest face up | part: built; no test |  |
| (no majority score) | adds: a Crafter scores 3 if no rival has more, else 2 | in | rules-ext-test.js X7 |
| Shadows may remove Advisors and Sages | adds: Crafters too, on the board or in front of a rival | part: built; no test |  |
| (no Workshop) | adds: Workshop, optional: 1 Crafter or 2 Mystics for the top item | part: built; no test |  |
| Markets sell from the front of the row | adds: 4-gold market, optional: any one card of the row, no refill until clean-up | part: built; no test |  |
| (no magic items) | adds: a magic item may be played at any time in your turn, even the turn you get it, then is discarded | part: offered in move, tribe, tile and sale steps; pipe only before the move; not while bidding |  |
| (no magic items) | adds: at most one magic item a turn | in | rules-ext-test.js X29 |
| Steps go to a side by side tile | exception: rug: the last person may go to any tile except that of the second to last drop; colour rule stays; mountains ignored | part: ours ignores the long last step when checking earlier drops, so some legal rug walks are not offered; no test |  |
| Deck of 22 djinns | replaces: 2 new djinns, 2 djinns replaced by new versions (all four show 6) | part: the two new ones are 5 in ours |  |

### The Cutpurses (mini box) (2015, off by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Cutpurse cards, one per tribe colour | 6 | 6 | part: count and colours right; no test of any effect | BOOK |
| Points on a cutpurse card (all six) | 6 | 0 | missing | PHOTO |
| New djinn: immune to cutpurses (ours Hafiz): points on the card | 9 | 5 | part: booklet picture shows 9, ours 5 marked as a guess; X21 only reads the source text | PHOTO |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Djinn deck | adds: one djinn added before shuffling | in | rules-ext-test.js X16 |
| 3 djinns face up | adds: cutpurse pile beside them, top card face up; without the Crafters remove the purple one | part: built; X15 tests one face up, not the removal |  |
| Shrine buys a djinn | adds: instead of a djinn you may buy the face-up cutpurse at the same price; keep it until used | part: built; no test |  |
| Tribe action, then tile action | adds: right after a tribe action of its colour you may use the cutpurse | part: ours offers it BEFORE the tribe action |  |
| (no cutpurse) | adds: never in the turn you bought it; used cards leave the game | part: built; no test |  |
| (no cutpurse) | adds: effects go clockwise from the player on your left | part: ours goes by seat number from the first seat |  |
| (no cutpurse) | adds: green: each rival discards 2 goods cards of their choice; you take 2 of them | part: ours chooses for the rival (Mystics first); no test |  |
| (no cutpurse) | adds: gold: each rival discards 1 Advisor; you keep 1 | part: built; no test |  |
| (no cutpurse) | adds: white: each rival discards 1 djinn of their choice; you keep 1 | part: ours takes the rival's cheapest; no test |  |
| A claimed tile never changes owner | exception: red: each rival takes a camel back from a tile of their choice; you put your camel on one of those tiles | part: ours picks the lowest tile; tent not counted; no test |  |
| Palms and palaces stay where built | exception: blue: each rival discards 1 palm or palace from their tiles; you place one of them on any tile you hold | part: ours picks for both sides and places on a tile you do not hold if you hold none; no test |  |
| (no cutpurse) | adds: purple: each rival discards 1 item face up; you take 1 face down | part: ours takes the rival's first item; no test |  |
| (no cutpurse) | exception: a rival who cannot give all of it gives what they can | part: built; no test |  |
| Clean-up refills goods and djinns | adds: third step: if no cutpurse is face up, turn one up | part: built; no test |  |
| Djinn points | adds: unused cutpurses add their points to your djinn points at the end | missing |  |
| Effects on djinns | exception: cutpurses are not djinns: djinn effects do not apply to them | part: kept in a separate list; no test |  |
| With the Crafters | combination: the purple cutpurse is in only with the Crafters | part: built; no test |  |

### Wonder Cities (2017, off by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Wonder City tiles, blue, value 5 | 3 | 3 | in | BOOK |
| Wonder City tiles, red, value 5 | 2 | 2 | in | BOOK |
| Great Lake tile | 1 | 1 | in | BOOK |
| Extra people, 3 of each of the five base colours | 15 | 15 | in | BOOK |
| Fifth player: camels | 8 | 8 | in | BOOK |
| 5-player turn order track (spots) | 12 | 12 | in | PHOTO |
| Fifth player: turn marker | 1 | 1 | part: built; X3 checks camels and track, not the marker | BOOK |
| Fifth player: tent | 1 | 1 | part: built with the Crafters; no test with 5 | BOOK |
| 5-player bid order track | 1 | 1 | part: built; no test | BOOK |
| Wish cards in all | 22 | 0 | missing | PHOTO |
| Wish cards: own 2 of one common good (3 kinds), 10 gold | 3 | 0 | missing | PHOTO |
| Wish card: hold a Bazaar Stall and a Grand Bazaar, 15 | 1 | 0 | missing | PHOTO |
| Wish card: 2 palaces on your tiles, 10 | 1 | 0 | missing | PHOTO |
| Wish card: 2 palms on your tiles, 10 | 1 | 0 | missing | PHOTO |
| Wish card: hold 3 touching tiles in one straight line, 15 | 1 | 0 | missing | PHOTO |
| Wish card: hold a corner tile of the board, 10 | 1 | 0 | missing | PHOTO |
| Wish card: 2 other wish cards fulfilled, 10 | 1 | 0 | missing | PHOTO |
| Wish card: hold 3 djinns, 15 | 1 | 0 | missing | PHOTO |
| Wish card: one Mason action worth 15 gold or more, 15 | 1 | 0 | missing | PHOTO |
| Wish card: keep 5 Advisors, 10 | 1 | 0 | missing: five are drawn, one partly covered in the picture: check before building | PHOTO |
| Wish card: keep 3 Sages, 10 | 1 | 0 | missing | PHOTO |
| Wish card: hold 2 Shrines, 15 | 1 | 0 | missing | PHOTO |
| Wish card (Crafters): hold a Workshop, 10 | 1 | 0 | missing | PHOTO |
| Wish card (Crafters): own 3 precious items, 15 | 1 | 0 | missing | PHOTO |
| Wish cards: your Shadows remove a yellow, white or green person, 5 gold | 3 | 0 | missing | PHOTO |
| Wish card: your Shadows remove a red person, 10 | 1 | 0 | missing | BOOK |
| Wish card: your Shadows remove a blue person | 1 | 0 | missing: gold covered in the only picture found: not public | PHOTO |
| Wish card (Crafters): your Shadows remove a Crafter | 1 | 0 | missing: gold covered in the only picture found: not public | PHOTO |
| New djinn: gold for pushing and being pushed on the track (card worth 5) | 1 | 0 | missing | PHOTO |
| New djinn: gold for wish cards (card worth 6) | 1 | 0 | missing | PHOTO |
| Gold coins of value 5 | 42 | 0 | ours: coins are a number | BOOK |
| Summary sheet and score pad | 2 | 0 | ours: in-game rules page and result screen instead | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| 2 to 4 players | adds: up to 5; five needs the tracks and pieces of this box plus at least one box that adds tiles | part: ours forces this box on for 5; five with only the Crafters tiles is not offered | rules-ext-test.js X3 |
| Turn order track 18 12 8 5 3 1 0 0 0 | replaces: 5 players only: 18 12 8 5 5 3 3 1 1 0 0 0 | in | rules-ext-test.js X3 |
| Only the free spots are shared | exception: on the 5-player track the prices 1, 3 and 5 hold two markers: the later bidder pushes the earlier one up and plays first | part: play order is built; no test |  |
| 30 tiles in 5 by 6 | replaces: without the Crafters: all 36 tiles shuffled into 6 by 6 | in | rules-ext-test.js X11 |
| 3 people on every tile | exception: 15 more people in the bag; the lake stays empty | in | rules-ext-test.js X11 |
| (nothing) | adds: restart the set-up if any tile is cut off by lake, chasm or mountains | part: ours only checks while placing mountains; lake or chasm alone can cut a tile off |  |
| (no wish cards) | adds: set-up: without the Crafters remove the 3 Crafter cards; shuffle; 1 face up on each city | missing |  |
| (no wish cards) | adds: ending your move on a city: take its card if it has one; no card, nothing | missing |  |
| Clean-up | adds: put a new face-up card on every city without one | missing |  |
| (no wish cards) | adds: if already met, reveal at once and take the gold; else keep it in hand and reveal when met (action cards: at the moment of the action) | missing |  |
| (no wish cards) | adds: cards still in hand at the end are discarded: no points, no penalty | missing |  |
| A tile scores its value | exception: cities: 5 / 20 / 45 / 80 / 125 IN ALL for holding 1 to 5 (each city tile is worth 5 times the number you hold) | part: BUG: ours adds 5/20/45/80/125 on top of the tile value 5, so each city is counted twice; X12 does not catch it |  |
| (no cities) | adds: 3 cities count as blue and 2 as red, for Masons and tent only | part: colours built (X11); no test of Masons or tent with them |  |
| A palm scores 3, a palace 5 | exception: doubled on every tile touching the lake, also diagonally (6 and 10) | in | rules-ext-test.js X13 |
| All tiles can be walked | adds: the lake cannot be entered or crossed and never holds people | part: built; no movement test |  |
| Deck of djinns | adds: 2 more djinns | missing |  |
| Sharing a spot costs nothing to anyone | adds: the push djinn: 1 gold when you push a rival, 2 when a rival pushes you, on any track, so also with 2 to 4 players | missing |  |
| (no wish cards) | adds: the wish djinn: 1 gold for each card you get, 2 for each a rival gets | missing |  |
| With the Crafters: 6 by 6 | combination: 30 base and 6 new tiles shuffled, 14 drawn, plus the 6 Crafter tiles: 4 by 5 centre; 22 around: 6 by 7 | in | rules-ext-test.js X14 |
| With the Crafters | combination: all 22 wish cards used; people of both boxes in the bag; lake and chasm stay empty; a 5th tent is used | part: tiles and people built; no wish cards |  |
