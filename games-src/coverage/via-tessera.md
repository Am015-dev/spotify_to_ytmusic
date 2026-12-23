# via-tessera: what is in, what is missing (made by scripts/coverage.py)

### The base game (2013, always): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Starting cards, 7 kinds for 5 players | 35 | 35 | in | LIST |
| Market deck I | 8 | 8 | in | LIST |
| Market deck II | 7 | 7 | in | LIST |
| Market deck III (3+ players) | 6 | 6 | in | LIST |
| Market deck IV (4+ players) | 5 | 5 | in | LIST |
| Market deck V (5 players) | 4 | 4 | in | LIST |
| Laurel, the 7-point end card | 1 | 1 | in | BOOK |
| Grand Governor tile | 1 | 1 | in | BOOK |
| Large map: cities with the capital | 31 | 31 | in | PHOTO |
| Large map: regions | 12 | 12 | in | PHOTO |
| Large map: roads | 44 | 44 | in | PHOTO |
| Large map: sea lanes | 35 | 35 | in | PHOTO |
| Small map: cities with the capital | 26 | 26 | in | PHOTO |
| Small map: regions | 11 | 11 | in | PHOTO |
| Small map: roads | 40 | 40 | in | PHOTO |
| Small map: sea lanes | 23 | 23 | in | PHOTO |
| City tokens (A 7, B 8, C 10, D 5) | 30 | 30 | in | PHOTO |
| Houses per player | 15 | 15 | in | BOOK |
| Carts and ships per player | 6 | 6 | in | BOOK |
| Storehouse spaces | 12 | 12 | in | BOOK |
| Player seats | 5 | 5 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up: one random token of its letter per city |  | in | rules-test.js: one token per lettered city |
| Set-up: each region gets a marker of its dearest good |  | in | rules-test.js: one token per lettered city; gauntlet base |
| Set-up: decks up to the number of players, I on top, 7 face up |  | in | rules-test.js: market: 15 / 21 / 26 / 30 cards |
| Set-up: 2 grain and 1 of each other good, 1 cart and 1 ship in the capital |  | in | rules-test.js: start goods; storehouse starts with 10 of 12 used |
| Start coins 5 to 9 in turn order; the tile starts with the last player |  | in | rules-test.js: coins 5 to 9 in turn order |
| Herald: all cards back, 1 coin per card over 3 |  | in | rules-test.js: Herald: 5 cards back = 2 coins |
| Herald: then 1 new cart or ship in the capital for 1 grain and 1 tool |  | in | rules-test.js: Herald colonist goes to the capital |
| Builder: steps = carts and ships on the map, freely shared |  | in | rules-test.js: Builder steps |
| Builder: roads for carts, lanes for ships, one piece per line, passing allowed |  | in | rules-test.js: cannot stop on an occupied line |
| Builder: house costs, coins times the houses there |  | in | rules-test.js: wine city with 1 house: 8 coins |
| Builder: one own house per city, none in the capital |  | in | rules-test.js: one house per player per city |
| Governor: a region with its good showing makes goods for all, 1 bonus good |  | in | rules-test.js: each house makes 1 |
| Governor: or 1 coin per coin shown, all markers flip back |  | in | rules-test.js: taxes |
| The coin side: 1 for cloth, 2 for all others |  | in | rules-test.js: tax coins: cloth 1, every other good 2 |
| Settler: new pieces in the capital or own cities, 1 grain and 1 tool each |  | in | rules-test.js: Settler places in the capital or own-house cities |
| Settler: or 5 coins and 1 per piece on the map |  | in | rules-test.js: Settler coins |
| Trader: 3 coins (5 if bought), then 2 kinds of goods at fixed prices |  | in | rules-test.js: trade at most 2 kinds |
| Envoy: the top card of any other pile, never an Envoy or an empty pile |  | in | rules-test.js: Envoy can copy the rival top card |
| Patron: up to 2 cards, printed cost and the extra of the place |  | in | rules-test.js: slot 7 costs two extra cloth |
| Censor: 1 card at its printed cost |  | in | rules-test.js: Censor pays only the printed cost |
| Makers: own houses of one good make 1 each |  | in | rules-test.js: Potter: only your brick houses produce |
| Grand Governor: double bonus good, then to the right; not for coins; must be used |  | in | rules-test.js: Grand Governor doubles the bonus good and passes on |
| Storehouse: nothing thrown away, the owner picks what comes in, no space left empty |  | in | rules-test.js: too many goods: the owner picks |
| End: last market card or 15th house takes the Laurel; one last turn each |  | in | rules-test.js: the other player gets exactly one more turn |
| Scoring of the six patrons |  | in | rules-test.js: Hearth; Eagle; Sickle; Wing; Shield; Owl values |
| Tie: holder of the tile, else the one it reaches next |  | in | rules-test.js: tie rule for more than 2 |
| Small map for 2 to 4 players, large map for 3 to 5 |  | in | rules-test.js: 2 players use the small map |
| Option: early scoring at the first Herald, 2 coins and 1 coin |  | in | rules-test.js: early scoring |
| Option: start without goods, 25 coins and up |  | in | rules-test.js: coins, no goods |

### Two northern maps (2014, maps, in the choice and in Surprise me): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Misty Isle map: cities (B 8, C 10, D 5), 2 to 4 players | 23 | 23 | in | PHOTO |
| Misty Isle map: regions | 10 | 10 | in | PHOTO |
| River Forts map: cities, 2 to 5 players | 30 | 30 | in | PHOTO |
| River Forts map: regions | 12 | 12 | in | PHOTO |
| River Forts map: forts with a marker | 10 | 10 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| 30 city tokens in play | replaces: Misty Isle: the A tokens stay in the box | in | rules-test-x.js: misty: 23 cities, letters 0,8,10,5 |
| Everybody starts in the capital | replaces: Misty Isle: the cart starts in one harbour town, the ship in another | in | rules-test-x.js: Misty Isle: cart and ship start in two towns |
| Herald and Settler: new pieces in the capital | replaces: Misty Isle: new carts in the first, new ships in the second start town (Settler: own cities too) | in | rules-test-x.js: Misty Isle: a Herald puts carts in the first, ships in the second town; a Settler also in own cities |
| Bonus markers left over stay in the box | adds: River Forts: the other 12 are mixed, 10 go good side up onto the forts, 2 leave the game | in | rules-test-x.js: River Forts: 10 forts with the markers left over |
| Everybody starts in the capital | replaces: River Forts: cart and ship start in two different towns; new pieces of both kinds go to either | in | rules-test-x.js: River Forts: cart and ship start apart; new pieces of both kinds in either town |
| Herald: cards back, then a new piece | adds: River Forts: a cart on a road that touches a fort may take 1 marker and its good first; it needs room; the good may pay for the new piece | in | rules-test-x.js: River Forts: a Herald beside two forts chooses one; one marker only; no room, no marker |
| Builder: 1 step per piece | replaces: River Forts: every ship gives 2 steps | in | rules-test-x.js: River Forts: a ship gives 2 steps |
| One piece per line | exception: River Forts: any number of ships share a river line; carts still 1 per road | in | rules-test-x.js: River Forts: ships share a river line, carts never a road |
| Houses in cities next to a piece | exception: River Forts: never on a fort | in | rules-test-x.js: River Forts: never a house on a fort |

### Salt and forum (2015, on by default (its two maps are in the choice)): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Salt (good) | 1 | 1 | in | BOOK |
| Salt city tokens (one each A, B, C, D) | 4 | 4 | in | BOOK |
| Forum tiles, blue, stay all game | 13 | 13 | in | BOOK |
| Forum tiles, green, used once | 14 | 14 | in | BOOK |
| Strait map: cities (A 8, B 9, C 11) | 28 | 28 | in | PHOTO |
| Strait map: regions | 10 | 10 | in | PHOTO |
| Strait map: roads | 37 | 37 | in | PHOTO |
| Strait map: sea lanes | 33 | 33 | in | PHOTO |
| Western Coast map: cities (A 8, B 9, D 6) | 23 | 23 | in | PHOTO |
| Western Coast map: regions | 9 | 9 | in | PHOTO |
| Western Coast map: roads | 34 | 34 | in | PHOTO |
| Western Coast map: sea lanes | 24 | 24 | in | PHOTO |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Five goods | adds: Salt is a sixth good: it stands for any other good at any time; it is never bought or sold | in | rules-test-x.js: salt becomes any good at any time; salt is never bought or sold |
| One token of its letter per city | adds: 1 salt city token joins every letter in play; on older maps it takes the place of 1 token of its letter | in | rules-test-x.js: salt tokens: one salt city per letter on every map |
| House cost by good | adds: A salt city costs 1 tool, 1 wine and 5 coins times the houses there | in | rules-test-x.js: salt city: 1 tool, 1 wine, 5 coins |
| Patrons Eagle and Sickle | adds: Salt cities count for both | in | rules-test-x.js: salt city counts for Eagle and Sickle |
| Patron Owl | adds: Each Maker card may count a salt city as one kind of good; with several Makers every card counts the salt cities again | in | rules-test-x.js: a salt city counts for every Maker card |
| Patron Wing | exception: Salt is no kind of good for Wing | in | rules-test-x.js: salt is no kind of good for Wing |
| Set-up | adds: 4 forum tiles lie open; every player starts with 1 blue tile | in | rules-test-x.js: forum set-up |
| Herald | adds: Then take 1 open forum tile: with 4 or 5 cards taken back the first, 6 or 7 one of two, 8 or 9 one of three, 10 any; gaps close, a new tile comes on the right; used green tiles are mixed again when the stack is empty | in | rules-test-x.js: Herald: 4 / 6 / 8 / 10 cards; Herald with 6 cards; the row closes up |
| One card per turn | adds: Any number of forum tiles may be used in a turn; most need their own card | in | rules-test-x.js: green tile: used once; tests of all 27 tiles by name |
| Builder: move, then build | exception: A tile may be used between moving and building, not between two houses | in | rules-test-x.js: a tile may be used between moving and building; no tile between two houses |
| Capital | replaces: Strait and Western Coast: the start town of the map takes the place of the capital | in | rules-test-x.js: start town of the map |
| Salt and forum together | combination: Salt without forum, forum without salt (salt then means any good, salt city any city) or both | in | rules-test-x.js: forum without salt |
| Salt maps without salt | combination: Salt tokens become A tools, B wine, C cloth, D brick | in | rules-test-x.js: salt maps without salt |
| Dealt blue tiles | adds: Option: auction of the blue tiles, bids in points | in | rules-test-x.js: auction |

### Two western maps (2016, maps, in the choice and in Surprise me): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Twin Coasts map: cities (A 7, B 8, C 10) | 25 | 25 | in | PHOTO |
| Twin Coasts map: regions | 10 | 10 | in | PHOTO |
| Twin Coasts map: harbour towns with an anchor | 6 | 6 | in | BOOK |
| Narrow Island map: cities (A 7, B 8, D 5) | 20 | 20 | in | PHOTO |
| Narrow Island map: regions | 8 | 8 | in | PHOTO |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| 30 city tokens in play | replaces: Twin Coasts: no D tokens. Narrow Island: no C tokens | in | rules-test-x.js: coasts: 25 cities, letters 7,8,10,0; narrow: 20 cities, letters 7,8,0,5 |
| Cart and ship start in the capital | replaces: Twin Coasts: the ship waits; it comes into play in the first harbour town you build in | in | rules-test-x.js: Twin Coasts: the cart starts, the ship waits; the first harbour house brings the ship there |
| Carts use roads only | exception: Twin Coasts: a dashed crossing over the strait, 1 step, never stop on it | in | rules-test-x.js: Twin Coasts: carts cross the strait for 1 step, never stop on it |
| Governor: coins on all markers | replaces: Narrow Island: 2 more coins | in | rules-test-x.js: Narrow Island: taxes pay 2 coins more |
| Salt | combination: On both maps 1 token of each letter becomes the salt city of that letter | in | rules-test-x.js: coasts / narrow with salt: 1 salt city per letter |

### Eight more forum tiles (2016, on by default): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Forum tiles, blue | 6 | 6 | in | PHOTO |
| Forum tiles, green | 2 | 2 | in | PHOTO |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Forum: 27 tiles | adds: The 8 tiles are mixed in; they need no other box | in | rules-test-x.js: the small box is mixed in, or used alone |

### Great river and bull island (2017, maps, in the choice and in Surprise me): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Great River map: cities (A 7, C 10, D 5) | 22 | 22 | in | PHOTO |
| Great River map: special squares (incense, gold) | 2 | 2 | in | BOOK |
| Bull Island map: cities (A 7, B 8, D 5) | 20 | 20 | in | PHOTO |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| One piece per line | exception: Great River: any number of ships share a sea lane | in | rules-test-x.js: Great River: ships share a lane |
| Governor: a region produces | adds: Great River: the region with the flood marker gives 1 grain more; the marker moves one region down the river, from the last back to the first | in | rules-test-x.js: Great River: the flood gives 1 grain and moves down the river; from the last region back to the first |
| Ships move everywhere | exception: Great River: the eastern sea is not joined to the river; ships come there only with a Settler | in | rules-test-x.js: Great River: the eastern sea is not joined to the river |
| Pieces stay on lines | adds: Great River: a ship next to the incense or gold square goes onto it at the end of your Builder turn, 1 per player and square, and stays; 7 points each | in | rules-test-x.js: Great River: one ship per player goes onto the incense square, 7 points; never moves again |
| Governor | adds: Great River: a ship on incense brings its owner 5 coins whenever anybody makes one of the three eastern regions produce | in | rules-test-x.js: Great River: incense pays 5 coins when anybody rules a region of the eastern sea |
| Bonus good of a region | replaces: Bull Island: the one-city region gives a bonus good of your choice; its marker lies coin side up until coins are taken | in | rules-test-x.js: Bull Island: a bonus good of your choice; its marker lies there coin side up; taxes take the marker away |
| Governor: coins on all markers | replaces: Bull Island: 2 more coins | in | rules-test-x.js: Bull Island: taxes pay 2 coins more |

### Partners (2018, on by default (solo cards); teams are offered at 4 and 6 players, its maps are in the choice): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Repeat card, 1 per player (solo play) | 5 | 5 | in | BOOK |
| Two-in-one market cards (solo play: decks I to IV) | 4 | 4 | in | BOOK |
| Starting cards for team play, 6 each for 6 seats | 36 | 36 | in | BOOK |
| Market cards for team play | 30 | 30 | in: no public list; pinned down by the printed totals: 42 sale cards are 30 solo, 4 for the plain game and 8 team cards, the 4 Wardens and the 4 two-in-one cards worth 1 | LIST |
| Sixth colour | 1 | 1 | in | BOOK |
| Archipelago map: cities (A 7, B 8, C 10) | 25 | 25 | in | PHOTO |
| Archipelago map: roads and sea lanes | 58 | 58 | in | PHOTO |
| Two Seas map: cities | 30 | 30 | in | PHOTO |
| Two Seas map: roads and sea lanes, 1 crossing, 1 double lane | 77 | 77 | in | PHOTO |
| Copper Island map: cities | 30 | 30 | in | PHOTO |
| Copper Island map: roads and sea lanes | 71 | 71 | in | PHOTO |
| Card display with other extra costs | 1 | 0 | not public: the printed costs are in no rule book, sheet or review found (publisher pages, rule books in two languages, two reviews, two searches) | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Six patrons | adds: A seventh, Rose: 2 points per region with 2 or more of your houses, 14 at most per card | in | rules-test-x.js: Rose: 2 points per region with 2 own houses; 14 at most per card |
| Seven starting cards | adds: Solo play: an eighth card repeats the card you played before, but never a Patron | in | rules-test-x.js: the Scholar is an eighth starting card; the last played card once more; never a Patron |
| One card, one action | adds: Two-in-one cards: choose one of the two | in | rules-test-x.js: four two-in-one cards; only its own two roles |
| Market decks I and II | replaces: Potter moves from deck I to deck II; four cards of decks I to IV become two-in-one cards | in | rules-test-x.js: 7 cards in deck I, 8 in deck II, the Potter has moved |
| Everybody for himself | replaces: Teams of 2: one plays a card, the partner does the same action; points are added | in | rules-test-x.js: teams: the partner does the same action; partners add up their points |
| Own coins only | exception: Teams: missing coins may be taken from the partner, nothing else | in | rules-test-x.js: teams: missing coins come from the partner |
| Patron | replaces: Teams: each partner buys 1 card; refill after both | in | rules-test-x.js: Quaestor: one card each, the market refills after both |
| Censor | replaces: Teams: buy 1 card at its printed price, then the partner plays a card alone | in | rules-test-x.js: Warden: never another Warden; that card is for the partner alone |
| Envoy | exception: Teams: not from the partner, and not the same card twice in a round | in | rules-test-x.js: Envoy in teams: never from the partner; the same card is not copied twice |
| Start in the capital | replaces: Teams: the second partner starts in any city not next to the capital | in | rules-test-x.js: teams: the second partner starts in a town not next to the capital; two ships |
| Start coins 5 to 9 | replaces: Teams: 5, 6 or 7 for both partners | in | rules-test-x.js: teams: 5, 6, 7 coins for both partners |
| Patron Rose in teams | replaces: 1 point per region where both partners have a house | in | rules-test-x.js: Rose in teams: 1 per region where both have a house |
| End: one last turn each | replaces: Teams: one last turn for every other team | in | rules-test-x.js: teams: the other team has one more turn |
| Carts use roads only | exception: Two Seas: one sea crossing for carts, 1 step, never stop on it | in | rules-test-x.js: Two Seas: a cart never stops on the crossing; crossing costs 1 step |
| All cities in play | exception: Two Seas with 2 or 3 players: the B cities may stay out | in | rules-test-x.js: seaseast: 22 cities |
| Card asking the partner | adds: Courier: look at the partner's hand, name a card, he plays any card for both and acts first; it scores for three patrons | in | rules-test-x.js: Courier: the partner sees the wish; acts first; scores for Eagle, Sickle and Rose |
| Forum and teams | combination: Tiles belong to one partner; a Herald gives both a tile from the shared number of cards | in | rules-test-x.js: forum in teams: the partners share the number of cards |

### Fish market (2019, on by default (coast side; the hill side is a switch, only one side can lie on the table; its map is in the choice)): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Fish markers | 35 | 35 | in | BOOK |
| Fish master tile | 1 | 1 | in | BOOK |
| Fish market board, two sides | 2 | 2 | in | PHOTO |
| Three Islands map: cities (A 7, C 10, D 5) | 22 | 22 | in | PHOTO |
| Three Islands map: regions | 9 | 9 | in | PHOTO |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Bonus markers with goods and coins | replaces: 1 fish on every region instead | in | rules-test-x.js: fish: 1 on every region, no markers |
| Governor: a region produces | replaces: You take the 1 or 2 fish there instead of a bonus good; the holder of the fish master takes 1 more and passes it on | in | rules-test-x.js: fish: ruling a region takes its 2 fish instead of a good; Fish Master: 1 fish more, then passed on |
| Governor: coins on all markers | replaces: 1 coin per region without fish and 1 good of your choice; single fish become 2, empty regions get 1 | in | rules-test-x.js: fish taxes: 1 coin per empty region and 1 good; 1 becomes 2, empty regions get 1 |
| Storehouse | adds: A space holds up to 2 fish; fish count 3 coins for Hearth | in | rules-test-x.js: fish: 2 share a space; 3 coins each for Hearth |
| A turn is one card | adds: Before the card you may walk the fish market, paying fish for its stalls, 1 coin on each stall you skip | in | rules-test-x.js: fish market: 1 fish for 1 brick, the turn goes on; 1 coin on each place skipped; the own place again only after a full round |
| Hillside market | exception: One new step per turn, up to two stalls | in | rules-test-x.js: hillside: one step per turn, its second stall may follow |
| Capital | replaces: Three Islands: none; two ships start between the islands; new pieces only in own cities | in | rules-test-x.js: Three Islands: two ships start between the islands; a Herald places in own towns |
| Carts use roads only | exception: Three Islands: a cart may cross a sea lane that holds your own ship, never stop there | in | rules-test-x.js: Ferry: 1 step per lane with an own ship, never a stop |

### Lone rival (2021, a way to play, offered at 1 and 2 players): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Solo cards (7 yours, 5 of the rival, 15 for the market) | 27 | 27 | in | BOOK |
| Team cards against the rival | 38 | 38 | in: his 5, one of each kind and market deck I are read from the rule books; which cards of decks II and III are team cards is our guess | BOOK |
| Special cards | 5 | 5 | in | BOOK |
| Cards for the two-player variant | 2 | 2 | in | BOOK |
| Dice | 4 | 4 | in: 3 faces of each die are in the publisher picture, the other 3 are our guess | PHOTO |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Two or more players | replaces: One player against a rival without hand, goods or coins; every card names his answer | in | rules-test-x.js: solo: 20 points, 6 coins, no Grand Governor tile; the rows Governor to Envoy, one check each |
| Points at 0 | replaces: You start with 20, 10 or 0 points by level; the rival scores during the game | in | rules-test-x.js: Veteran, Strong veteran, Expert; taxes and Makers score for him at once |
| Builder: houses next to your pieces | adds: The rival builds by dice and a fixed order of cities | in | rules-test-x.js: he builds in order of the alphabet; an empty city first; a new region first; he moves a piece beside the city |
| Tie | replaces: The Laurel decides | in | rules-test-x.js: a tie goes to the laurel |
| Two players against the rival | combination: Team play as in Partners, he answers only the first partner | in | rules-test-x.js: coop: both act, he answers once; Courier; Rose for him |
| Campaign | adds: Your start points shrink by a fifth of your lead | in | rules-test-x.js: campaign: 18 points at the start |

### City and volcano (2023, maps, in the choice and in Surprise me): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Seven Quarters map: building sites | 25 | 25 | in | PHOTO |
| Seven Quarters map: ship track sites | 5 | 5 | in | BOOK |
| Volcano map: volcano tiles | 21 | 21 | in | BOOK |
| Volcano map: new bonus markers | 25 | 25 | in | BOOK |
| Volcano map: special markers and no-building markers | 6 | 6 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Ships use sea lanes | replaces: Seven Quarters: ships walk forward on a track, any distance 1 step, and take what the space gives | in | rules-test-x.js: any distance is 1 step; the space pays 3 coins |
| Carts start in the capital | replaces: Seven Quarters: carts enter by a gate of your choice and never leave the city | in | rules-test-x.js: the first step of a cart goes through one of 4 gates, 6 lines |
| Points at the end | adds: Seven Quarters: the last track space scores one patron at once, half if somebody marked it | in | rules-test-x.js: the last space is scored after building; marked by somebody else: half |
| Governor: coins | adds: Seven Quarters: and 1 ship moves on | in | rules-test-x.js: taxes: one ship may move on |
| Herald | adds: Volcano: draw a volcano tile between cards and new piece; it takes the bonus, then building, then all production of a region | in | rules-test-x.js: first to fourth tile: its good; ash; nobody builds there; no Governor and no Maker |
| Coin side of the markers | replaces: Volcano: 1 coin more | in | rules-test-x.js: every marker pays 1 coin more |

### Ships only (2026, maps, in the choice and in Surprise me (not with the lone rival: no rule for it)): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Big side: cities | 30 | 30 | in | BOOK |
| Small side: cities (no A) | 23 | 23 | in: the letters B, C, D per region are too small to read in the picture: our reading | PHOTO |
| Sea regions | 10 | 10 | in | BOOK |
| Bonus spaces for carts | 12 | 12 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Roads and sea lanes | replaces: None: every city lies on one sea region; 1 step per sea border | in | rules-test-x.js: no roads, 10 seas with 12 borders; then 1 step per border |
| Builder | replaces: Up to 2 houses per ship | in | rules-test-x.js: at most 2 houses per ship and turn; two ships in one sea: up to 4 houses |
| Carts use roads | replaces: Carts stand on bonus spaces in 3 boxes, 1 per box and player, and take the bonus of the space they move to | in | rules-test-x.js: a cart in a box stays in it and must change its space; one cart of yours per box; one check per prize A to L |
| Start: 6 goods, 5 to 9 coins | replaces: 1 of each good and 7 coins for everybody | in | rules-test-x.js: start: 7 coins, 1 of each good, a cart in the camp, a ship that waits, 4 pieces in the storehouse |
| New ships in the capital | replaces: In a sea region where you have a house | in | rules-test-x.js: new ship: any sea without a house; with a house: only its sea |
