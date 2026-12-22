# sands-of-qamar: what is in, what is missing (made by scripts/coverage.py)

### The base game (2014, always): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Hamlet tiles, blue, value 5 | 5 | 5 | in | PHOTO |
| Shrine tiles, blue (all values together) | 7 | 7 | in | PHOTO |
| Shrine tiles with different values (four of 6, one each of 10, 12, 15) | 7 | 7 | in | PHOTO |
| Oasis tiles, red, value 8 | 6 | 6 | in | PHOTO |
| Bazaar Stall tiles, red, value 6 | 8 | 8 | in | PHOTO |
| Grand Bazaar tiles, red, value 4 | 4 | 4 | in | PHOTO |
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
| Turn order track (spots) | 9 | 9 | in | PHOTO |
| Draw bag | 1 | 0 | ours: drawn by the program | BOOK |
| Gold coins (48 of value 5, 48 of value 1) | 96 | 0 | ours: coins are a number per player, no coin pieces | BOOK |
| Player summary sheets | 5 | 0 | ours: replaced by the in-game rules pages and card text | BOOK |
| Score pad | 1 | 0 | ours: result screen adds the score | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Player count 2 to 4; no solo mode and no variants in the book |  | in | rules-ext-test.js B3 |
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
| Promo djinn A (ours Amir): points on the card | 6 | 6 | in | LIST |
| Promo djinn B (ours Majlis): bonus per djinn you own, itself included | 5 | 5 | in | LIST |
| Promo djinn B: points printed on the card | ? | 0 | not public: searched shops, fan listings and web search; no card picture found; ours 0 | LIST |
| Promo djinn C (ours Dukkan): points on the card | 0 | 0 | in | PHOTO |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| 22 djinns in the deck | adds: three more djinn cards, each can be shuffled in | in | rules-ext-test.js X16 |
| Nothing extra when Advisors are taken | adds: holder gets 1 gold when taking Advisors, 2 when a rival does | in | rules-ext-test.js X20 |
| A djinn scores its printed points | adds: every djinn of the holder, this one included, scores 5 more at the end | in | rules-ext-test.js X17 |
| Ending on a market tile affects only the mover | adds: each time a rival ends a move on a market tile the holder takes the top goods card of the pile | in | rules-ext-test.js P3 |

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
| 4-gold market tiles, red, value 10 | 2 | 2 | in | PHOTO |
| Magic item: pipe (pull people to a tile) | 1 | 1 | in | LIST |
| Magic item: rug (long last step) | 1 | 1 | in | LIST |
| New djinn: more for each precious item (ours Jawhar): points on the card | 6 | 6 | in | PHOTO |
| New djinn: more for each Crafter (ours San'a): points on the card | 6 | 6 | in | PHOTO |
| Replaced djinn: protection (ours Sadim): points | 6 | 6 | in | PHOTO |
| Replaced djinn: keep what Shadows remove (ours Sirra): points | 6 | 6 | in | PHOTO |
| Summary sheets and new score pad | 5 | 0 | ours: in-game rules page and result screen instead | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| 2 to 4 players | exception: unchanged by this box alone | in | rules-ext-test.js A2 |
| All 30 tiles in 5 by 6 | replaces: 10 random base tiles plus the 6 new ones form a shuffled 4 by 4 centre, the other 20 go around: 6 by 6 | in | rules-ext-test.js A3 |
| 3 people on every tile | exception: Crafters go into the bag; the Chasm stays empty | in | rules-ext-test.js X5 |
| (no mountains) | adds: each Workshop carries 2 mountains on its printed edges; restart if a tile is closed in | in | rules-ext-test.js A4 |
| Movement between side by side tiles | exception: no step across a mountain; mountains ignored for Shadow range, Mason area and tent area | in | rules-ext-test.js A5, A6 |
| (no tent) | adds: each player gets a tent; a claim uses a camel or the tent | in | rules-ext-test.js X5, X30 |
| A held tile scores its value | adds: the tent tile also scores 1 per red tile around it, itself included | in | rules-ext-test.js X10 |
| Camels | adds: the tent counts as a camel in every respect | in | rules-ext-test.js A7, X30 |
| Game ends on the last camel | replaces: all camels AND the tent must be placed | in | rules-ext-test.js X30 |
| No sixth tribe | adds: Crafter action: keep them, draw as many items as Crafters taken, keep 1 face down, discard the rest face up | in | rules-ext-test.js A8 |
| (no majority score) | adds: a Crafter scores 3 if no rival has more, else 2 | in | rules-ext-test.js X7 |
| Shadows may remove Advisors and Sages | adds: Crafters too, on the board or in front of a rival | in | rules-ext-test.js A9 |
| (no Workshop) | adds: Workshop, optional: 1 Crafter or 2 Mystics for the top item | in | rules-ext-test.js A10 |
| Markets sell from the front of the row | adds: 4-gold market, optional: any one card of the row, no refill until clean-up | in | rules-ext-test.js A11 |
| (no magic items) | adds: a magic item may be played at any time in your turn, even the turn you get it, then is discarded | in | rules-ext-test.js A13, A17 |
| (no magic items) | adds: at most one magic item a turn | in | rules-ext-test.js X29 |
| Steps go to a side by side tile | exception: rug: the last person may go to any tile except that of the second to last drop; colour rule stays; mountains ignored | in | rules-ext-test.js A15 |
| Deck of 22 djinns | replaces: 2 new djinns, 2 djinns replaced by new versions (all four show 6) | in | rules-ext-test.js A1, A9, A12 |

### The Cutpurses (mini box) (2015, off by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Cutpurse cards, one per tribe colour | 6 | 6 | in | BOOK |
| Points on a cutpurse card (all six) | 6 | 6 | in | PHOTO |
| New djinn: immune to cutpurses (ours Hafiz): points on the card | 9 | 9 | in | PHOTO |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Djinn deck | adds: one djinn added before shuffling | in | rules-ext-test.js X16 |
| 3 djinns face up | adds: cutpurse pile beside them, top card face up; without the Crafters remove the purple one | in | rules-ext-test.js T2, X15 |
| Shrine buys a djinn | adds: instead of a djinn you may buy the face-up cutpurse at the same price; keep it until used | in | rules-ext-test.js T3 |
| Tribe action, then tile action | adds: right after a tribe action of its colour you may use the cutpurse | in | rules-ext-test.js T4, T5 |
| (no cutpurse) | adds: never in the turn you bought it; used cards leave the game | in | rules-ext-test.js T4 |
| (no cutpurse) | adds: effects go clockwise from the player on your left | in | rules-ext-test.js T6 |
| (no cutpurse) | adds: green: each rival discards 2 goods cards of their choice; you take 2 of them | in | rules-ext-test.js T7 |
| (no cutpurse) | adds: gold: each rival discards 1 Advisor; you keep 1 | in | rules-ext-test.js T8 |
| (no cutpurse) | adds: white: each rival discards 1 djinn of their choice; you keep 1 | in | rules-ext-test.js T9 |
| A claimed tile never changes owner | exception: red: each rival takes a camel back from a tile of their choice; you put your camel on one of those tiles | in | rules-ext-test.js T10 |
| Palms and palaces stay where built | exception: blue: each rival discards 1 palm or palace from their tiles; you place one of them on any tile you hold | in | rules-ext-test.js T11 |
| (no cutpurse) | adds: purple: each rival discards 1 item face up; you take 1 face down | in | rules-ext-test.js T12 |
| (no cutpurse) | exception: a rival who cannot give all of it gives what they can | in | rules-ext-test.js T7 |
| Clean-up refills goods and djinns | adds: third step: if no cutpurse is face up, turn one up | in | rules-ext-test.js T3 |
| Djinn points | adds: unused cutpurses add their points to your djinn points at the end | in | rules-ext-test.js T1 |
| Effects on djinns | exception: cutpurses are not djinns: djinn effects do not apply to them | in | rules-ext-test.js T9 |
| With the Crafters | combination: the purple cutpurse is in only with the Crafters | in | rules-ext-test.js T2 |
| (silent) a red cutpurse sends back the last camel that ended the game | exception: the round still ends the game | ours: no text found; written on the rules page |  |

### Wonder Cities (2017, off by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Wonder City tiles, blue, value 5 | 3 | 3 | in | BOOK |
| Wonder City tiles, red, value 5 | 2 | 2 | in | BOOK |
| Great Lake tile | 1 | 1 | in | BOOK |
| Extra people, 3 of each of the five base colours | 15 | 15 | in | BOOK |
| Fifth player: camels | 8 | 8 | in | BOOK |
| 5-player turn order track (spots) | 12 | 12 | in | PHOTO |
| Fifth player: turn marker | 1 | 1 | in | BOOK |
| Fifth player: tent | 1 | 1 | in | BOOK |
| 5-player bid order track | 1 | 1 | in | BOOK |
| Wish cards in all | 22 | 22 | in | PHOTO |
| Wish cards: own 2 of one common good (3 kinds), 10 gold | 3 | 3 | in | PHOTO |
| Wish card: hold a Bazaar Stall and a Grand Bazaar, 15 | 1 | 1 | in | PHOTO |
| Wish card: 2 palaces on your tiles, 10 | 1 | 1 | in | PHOTO |
| Wish card: 2 palms on your tiles, 10 | 1 | 1 | in | PHOTO |
| Wish card: hold 3 touching tiles in one straight line, 15 | 1 | 1 | in | PHOTO |
| Wish card: hold a corner tile of the board, 10 | 1 | 1 | in | PHOTO |
| Wish card: 2 other wish cards fulfilled, 10 | 1 | 1 | in | PHOTO |
| Wish card: hold 3 djinns, 15 | 1 | 1 | in | PHOTO |
| Wish card: one Mason action worth 15 gold or more, 15 | 1 | 1 | in | PHOTO |
| Wish card: keep 4 Advisors, 10 | 1 | 1 | in: counted again 22 Dec on the publisher's summary sheet: three whole figures and one half covered, set out evenly around the middle of the card, so 4 (the first count said 5) | PHOTO |
| Wish card: keep 3 Sages, 10 | 1 | 1 | in | PHOTO |
| Wish card: hold 2 Shrines, 15 | 1 | 1 | in | PHOTO |
| Wish card (Crafters): hold a Workshop, 10 | 1 | 1 | in | PHOTO |
| Wish card (Crafters): own 3 precious items, 15 | 1 | 1 | in | PHOTO |
| Wish cards: your Shadows remove a yellow, white or green person, 5 gold | 3 | 3 | in | PHOTO |
| Wish card: your Shadows remove a red person, 10 | 1 | 1 | in | BOOK |
| Wish card: your Shadows remove a blue person | 1 | 1 | not public: the card is in and works; its gold is covered on the English, French and German summary sheets, not in the booklet, shop pictures or reviews. Ours pays 5 like the three other plain ones; a photo of the card settles it (data.js WISHES pub:0) | PHOTO |
| Wish card (Crafters): your Shadows remove a Crafter | 1 | 1 | not public: the card is in and works; its gold is covered on the English, French and German summary sheets, not in the booklet, shop pictures or reviews. Ours pays 5 like the three other plain ones; a photo of the card settles it (data.js WISHES pub:0) | PHOTO |
| New djinn: gold for pushing and being pushed on the track (card worth 5) | 1 | 1 | in | PHOTO |
| New djinn: gold for wish cards (card worth 6) | 1 | 1 | in | PHOTO |
| Gold coins of value 5 | 42 | 0 | ours: coins are a number | BOOK |
| Summary sheet and score pad | 2 | 0 | ours: in-game rules page and result screen instead | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| 2 to 4 players | adds: up to 5; five needs the tracks and pieces of this box plus at least one box that adds tiles | in | rules-ext-test.js X3, B3, W27 |
| Turn order track 18 12 8 5 3 1 0 0 0 | replaces: 5 players only: 18 12 8 5 5 3 3 1 1 0 0 0 | in | rules-ext-test.js X3 |
| Only the free spots are shared | exception: on the 5-player track the prices 1, 3 and 5 hold two markers: the later bidder pushes the earlier one up and plays first | in | rules-ext-test.js W24 |
| 30 tiles in 5 by 6 | replaces: without the Crafters: all 36 tiles shuffled into 6 by 6 | in | rules-ext-test.js X11 |
| 3 people on every tile | exception: 15 more people in the bag; the lake stays empty | in | rules-ext-test.js X11 |
| (nothing) | adds: restart the set-up if any tile is cut off by lake, chasm or mountains | in | rules-ext-test.js A4 |
| (no wish cards) | adds: set-up: without the Crafters remove the 3 Crafter cards; shuffle; 1 face up on each city | in | rules-ext-test.js W3, W4 |
| (no wish cards) | adds: ending your move on a city: take its card if it has one; no card, nothing | in | rules-ext-test.js W5 |
| Clean-up | adds: put a new face-up card on every city without one | in | rules-ext-test.js W4 |
| (no wish cards) | adds: if already met, reveal at once and take the gold; else keep it in hand and reveal when met (action cards: at the moment of the action) | in | rules-ext-test.js W6, W16, W22, W23 |
| (no wish cards) | adds: cards still in hand at the end are discarded: no points, no penalty | in | rules-ext-test.js W7 |
| A tile scores its value | exception: cities: 5 / 20 / 45 / 80 / 125 IN ALL for holding 1 to 5 (each city tile is worth 5 times the number you hold) | in | rules-ext-test.js X12 |
| (no cities) | adds: 3 cities count as blue and 2 as red, for Masons and tent only | in | rules-ext-test.js W1 |
| A palm scores 3, a palace 5 | exception: doubled on every tile touching the lake, also diagonally (6 and 10) | in | rules-ext-test.js X13 |
| All tiles can be walked | adds: the lake cannot be entered or crossed and never holds people | in | rules-ext-test.js W2 |
| Deck of djinns | adds: 2 more djinns | in | rules-ext-test.js X16 |
| Sharing a spot costs nothing to anyone | adds: the push djinn: 1 gold when you push a rival, 2 when a rival pushes you, on any track, so also with 2 to 4 players | in | rules-ext-test.js W25 |
| (no wish cards) | adds: the wish djinn: 1 gold for each card you get, 2 for each a rival gets | in | rules-ext-test.js W26 |
| With the Crafters: 6 by 6 | combination: 30 base and 6 new tiles shuffled, 14 drawn, plus the 6 Crafter tiles: 4 by 5 centre; 22 around: 6 by 7 | in | rules-ext-test.js X14 |
| With the Crafters | combination: all 22 wish cards used; people of both boxes in the bag; lake and chasm stay empty; a 5th tent is used | in | rules-ext-test.js W3, W27 |
| Wish cards in the hand are hidden | exception: ours lie open: everybody saw them on the city | ours: coins are open in ours as well |  |
| (silent) a person the Shadow-keeper keeps after a removal | combination: fulfils a Shadow wish card: the booklet of x2 calls it a removal | in | rules-ext-test.js W22 |
