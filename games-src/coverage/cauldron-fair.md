# cauldron-fair: what is in, what is missing (made by scripts/coverage.py)

### The base game (2018, always): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Pots (player boards), front side with 54 spaces | 4 | 4 | in | BOOK, PHOTO |
| Pots, back side with the row of test tubes: an empty glass and 12 rewards | 4 | 4 | in | BOOK, PHOTO |
| Bags | 4 | 4 | in | BOOK |
| Flasks (full and empty side) | 4 | 4 | in | BOOK |
| Droplets (4 of them for the test-tube side) | 8 | 8 | in | BOOK |
| Rat stones | 4 | 4 | in | BOOK |
| Score markers | 4 | 4 | in | BOOK |
| 0/50 seals (a second lap on the score track) | 4 | 4 | in: our score is a number; it goes past 50 by itself | BOOK |
| Score track of 50 spaces with 23 rat tails, and the day lamps 1 to 9 | 1 | 1 | in | PHOTO |
| Day marker | 1 | 1 | in | BOOK |
| Rubies | 20 | 20 | in: the book gives no rule for running out, so ours do not run out | BOOK |
| Bonus die: 6 faces, 5 of them known (1 point, 2 points, ruby, droplet, orange chip) | 6 | 5 | not public: which face is there twice is printed nowhere; searched: the rule books of 2018 and 2024 in English and German, three rules sites, two fan programs (both guess, and differently). We repeat 1 point. | BOOK |
| White chips: 20 x 1, 8 x 2, 4 x 3 | 32 | 32 | in | BOOK, PHOTO |
| Orange chips: 20 x 1 | 20 | 20 | in | PHOTO |
| Green chips: 15 x 1, 10 x 2, 13 x 4 | 38 | 38 | in | PHOTO |
| Blue chips: 14 x 1, 10 x 2, 10 x 4 | 34 | 34 | in | PHOTO |
| Red chips: 12 x 1, 8 x 2, 10 x 4 | 30 | 30 | in | PHOTO |
| Yellow chips: 13 x 1, 6 x 2, 10 x 4 | 29 | 29 | in | PHOTO |
| Purple chips: 15 x 1 | 15 | 15 | in | PHOTO |
| Black chips: 18 x 1 | 18 | 18 | in | PHOTO |
| Spare white chips | 3 | 0 | ours: spares for lost cardboard; nothing gets lost here | BOOK |
| Orange book | 1 | 1 | in | BOOK, PHOTO |
| Black book: one page for 2 players, one for 3 and 4 | 2 | 2 | in | BOOK |
| Green book pages, sets 1 to 4 | 4 | 4 | in | BOOK |
| Blue book pages, sets 1 to 4 | 4 | 4 | in | BOOK |
| Red book pages, sets 1 to 4 | 4 | 4 | in | BOOK |
| Yellow book pages, sets 1 to 4 | 4 | 4 | in | BOOK |
| Purple book pages, sets 1 to 4 | 4 | 4 | in | BOOK |
| Fortune cards, whole day or end of the day (blue) | 11 | 11 | in: two of the 24 are also seen in the book pictures; the other texts come from one public transcription | LIST |
| Fortune cards, at once (purple) | 13 | 13 | in: as above | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up: bag of 9 chips, droplet on 0, full flask, 1 ruby |  | in | rules-test.js: start: bag 4xW1 |
| Fortune card first; purple at once, blue all day; yellow and purple chips only once their book is out |  | in | rules-test.js: card Fork in the Road |
| Rats from day 2: tails between you and the leader; tied leaders get none; the stone goes past the droplet |  | in | rules-test.js: rats start on round 2 |
| Rat tails hang after 1, 4, 7, 10, 12 and every even number up to 48, again on each lap |  | in | rules-test.js: rat tail |
| A chip goes as many spaces on as its number; gaps stay empty; the first one after droplet or rat |  | in | rules-test.js: a chip is placed as many spaces |
| White above 7 explodes; the last chip stays; no more drawing; powers and cards still count |  | in | rules-test.js: white chips adding to exactly 7 |
| Draw or stop after every chip; an empty bag stops you |  | in | rules-test.js: must draw before stopping |
| Blue, red, yellow act when drawn; every power may be passed up |  | in | rules-test.js: pass up an action |
| Flask: the last chip, if white, goes back; once until refilled; not after an explosion |  | in | rules-test.js: flask puts the last white chip back |
| Scoring space is the one after the last chip, exploded or not |  | in | rules-test.js: scoring space is the space after the last chip |
| A: the die for the furthest pot that did not explode; same space, all roll; everyone on the last space rolls |  | in | rules-test.js: bonus die: only the non-exploded |
| B: black, green, purple powers in turn order |  | in | rules-test.js: black chip, 2 players |
| C: a ruby on the scoring space, exploded or not |  | in | rules-test.js: rubies from the scoring space |
| D and E: points and shopping; an exploded pot takes only one of them |  | in | rules-test.js: an exploded player does not roll |
| E: 1 or 2 chips of different colours, the rest of the coins is lost, sold out is sold out |  | in | rules-test.js: buying rules |
| F: 2 rubies a droplet step, as often as you like; 2 rubies refill the flask |  | in | rules-test.js: rubies: 2 buy a droplet step |
| The last space: 15 points and 35 coins |  | in | rules-test.js: track values |
| Yellow book from day 2, purple book from day 3, one more white 1 before day 6 |  | in | rules-test.js: round 6 adds a white 1 |
| The start player moves on clockwise every day |  | in | rules-test.js: start player passes clockwise |
| Last day: everybody shows draw or stop together |  | in | rules-test.js: day 9 (Stir!) |
| End: 5 coins or 2 rubies are 1 point |  | in | rules-test.js: last round: no shop |
| Most points win; tie: the fuller pot of the last day; still tied: shared |  | in | rules-test.js: tie on points |
| Test-tube side: every droplet step may go to either droplet, the glass pays at once |  | in | rules-test.js: tubes: a fortune step asks |
| Sets 1 to 4, or a free mix of books |  | in | rules-test.js: random book sets |
| Purple book 3 counts by the number printed on the space of the chip |  | in | rules-test.js: purple set 3 |
| Green book 3: whites exactly 7, then the last chip moves on by all green numbers |  | in: the small book picture of 2024 words it as "green counts double"; we follow the long text of the same rule book | rules-test.js: green set 3 |
| Card with a second start after 5 chips: also when the pot exploded within them |  | in | rules-test.js: Do-Over |
| Card that lets you place one of 5 chips after stopping: no risk, no power |  | in | rules-test.js: card Peek and Pick |
| Days 1 to 8 may also be drawn together |  | ours: a wish of the table; ours does it on the last day only |  |

### The Exchange Rack (2018, on by default (never together with the test tubes)): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Rack of glasses, 2 parts, first side: 15 13 11 9 7 6 5 5 4 4 3 3 2 | 13 | 13 | in | PHOTO, LIST |
| A second droplet for each maker (from the base box) | 4 | 4 | in | LIST |
| Second side of the rack, start 12 | 13 | 0 | not public: only the 12 is known; searched 23 Dec: rules pages of two shops and one player, encyclopedia, shop photo (shows the first side only), three review sites, two catalogues (refuse automatic reading) | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| A droplet step moves the droplet in the pot | adds: or a second droplet of yours one glass to the right on the shared rack | in | x1-test.js: a droplet step goes / several steps / 2 rubies / the last glass |
| Pots may be used on either side | exception: only with the front side of the pots: the test tubes and the rack use the same second droplet | in | x1-test.js: never together with the test tubes |
| End scoring: coins and rubies | adds: side 1: add all numbers of your chips, white too, divide by the number of your glass, that many points more, rounded down | in | x1-test.js: end: all own chip numbers / example of the book / the rack points |
| Shopping buys chips only | adds: side 2: coins also buy points, at the price of your glass | not public: the prices on that side are not public (see above) |  |

### The Hedge Aunts (2019, on by default): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Fifth player: pot, bag, flask, 2 droplets, score marker, rat stone, seal | 1 | 1 | in | BOOK |
| White chips for the fifth bag: 5 x 1, 2 x 2, 1 x 3 | 8 | 8 | in | LIST |
| Red chips: 6 x 1, 5 x 2, 5 x 4 | 16 | 16 | in | LIST |
| Yellow chips: 6 x 1, 5 x 2, 5 x 4 | 16 | 16 | in | LIST |
| Green chips: 10 x 1, 5 x 2, 5 x 4 | 20 | 20 | in | LIST |
| Blue chips: 8 x 1, 5 x 2, 5 x 4 | 18 | 18 | in | LIST |
| Purple chips: 8 x 1 | 8 | 8 | in | LIST |
| Black chips: 8 x 1 | 8 | 8 | in | LIST |
| Orange chips: 12 x 1 and 20 x 6 | 32 | 32 | in | LIST |
| Chips of the new teal colour, no number | 25 | 25 | in: the split by colour adds up to 151, the book says 153: two chips are not explained anywhere | LIST |
| Rubies | 20 | 20 | in | BOOK |
| Witch cards, 4 of each of 3 kinds | 12 | 12 | in | BOOK, PHOTO |
| Witch pennies, 3 colours for 5 players | 15 | 15 | in | BOOK |
| Overflow bowls | 5 | 5 | in | BOOK, PHOTO |
| Books: orange with the 6-chip (3 and 22) | 1 | 1 | in | PHOTO |
| Book pages set 5 and 6: blue 8/15/19 and 5/10/18, red 6/11/18 and 7/11/17, yellow 10/14/20 and 8/12/18, green 5/9/16 and 4/8/14, purple 9 and 16, black 10 and 9 | 12 | 12 | in | BOOK, PHOTO |
| Book pages for the teal chip: 8 and 10 | 2 | 2 | in | BOOK, PHOTO |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| 2 to 4 players | replaces: 2 to 5 players | in | x2-test.js: five players: five bags |
| Set-up | adds: each player also takes 3 pennies (one of each colour) and a bowl; one witch of each kind is turned up, the others go back | in | x2-test.js: set-up: three pennies |
| Orange book: only a 1-chip | replaces: the new orange book also sells a 6-chip; orange chips can never be upgraded | in | x2-test.js: prices: sets 5 and 6, orange 3 and 22 |
| Four sets of books, black always the same | adds: sets 5 and 6 too, each with its own black page | in | x2-test.js: free mix: every colour |
| Colours: seven | adds: the teal chip is an eighth colour with its own book and no number | in | x2-test.js: Moonbell 1: rat stone |
| Powers come from chips and cards | adds: a penny calls the witch of its colour, once a game each; 1, 2 or all 3 in one day | in | x2-test.js: an unspent penny is 2 points at the end; more than one |
| The flask cannot undo an explosion | exception: silver 1: with a full flask the exploding white chip goes back; draw on or stop | in | x2-test.js: silver 1: after an explosion |
| Draw one chip at a time | exception: silver 2: draw 6, place any of them in any order with their powers, the rest go back; on the last day the others wait | in | x2-test.js: silver 2: draw 6 |
| White chips stay | exception: silver 3: before an explosion, one or both of the last 2 white chips go back, gaps stay | in | x2-test.js: silver 3: one or both |
| An exploded pot: no die, points or shopping | exception: silver 4: die, points and shopping as if it had not exploded | in | x2-test.js: silver 4: an exploded pot |
| Shopping phase | adds: bronze 1: the last 2 chips, or any one chip, go up one size (not orange, not chips just bought); also after choosing points | in | x2-test.js: bronze 1: the last two chips |
| Coins of the space | exception: bronze 2: double, also for points on the last day | in | x2-test.js: bronze 2: double coins |
| At most 2 chips, different colours | exception: bronze 3: one of the chips just bought a second time, free | in | x2-test.js: bronze 3: one of the chips |
| Coins of the space | exception: bronze 4: 2 more for every ruby you own; you keep the rubies; an exploded maker who took the points may shop with these coins alone (second English print) | in | x2-test.js: bronze 4: 2 more coins; bronze 4: exploded and the points taken |
| Points phase | adds: gold 1: points for colours in the pot without white: 1 to 4 = 3, 5 = 4, 6 = 7, 7 = 10, 8 = 14; also after choosing to shop | in | x2-test.js: gold 1: points for colours |
| Points phase | adds: gold 2: 2 points for every coloured 2, 4 or 6, purple and teal chip still in the bag; also after choosing to shop | in | x2-test.js: gold 2: 2 points |
| A ruby space gives 1 ruby | exception: gold 3: as many rubies as the points on the space; instead of the card that gives an extra ruby, not on top | in | x2-test.js: gold 3: as many rubies |
| 2 rubies for a droplet step or the flask | exception: gold 4: 1 ruby each this evening | in | x2-test.js: gold 4: this evening |
| End scoring | adds: an unused penny is 2 points | in | x2-test.js: an unspent penny is 2 points |
| A full pot: more chips are only stacked on the last space | replaces: they go into the bowl: half of their sum, rounded down, as points; no powers there, white still counts; a power for the next chip is lost; also the chip of the fortune card that draws 5 and red chips added after the stop | in | x2-test.js: bowl: chips after a full pot; bowl: a cover from before / Peek and Pick |
| Blue powers | adds: set 5: points equal to its number if at least that many orange chips are in the pot. Set 6: a ruby for every white 1 among the last 1, 2 or 4 chips | in: the first English print says "no gaps", the second and the card "the chips just before it": we count the last chips | x2-test.js: blue 5: points / blue 6: a ruby |
| Red powers | adds: set 5: moves as far as the highest red in the pot. Set 6: draw one more chip and set it aside; it must be placed this day, before or after the stop, even after an explosion | in | x2-test.js: red 5: moves / red 6: one more chip |
| Yellow powers | adds: set 5: draw another chip, add its number (teal counts 1), put it back. Set 6: pay exactly 1 ruby for 3 more spaces | in | x2-test.js: yellow 5: moves / yellow 6: exactly |
| Green powers | adds: set 5: one chip of the pot, not bigger than the green one, starts the next day in the pot with its power. Set 6: roll the die once for each last or next-to-last green | in: two green chips at the end: the first English print allows one chip in all, the second one for each green chip; ours follows the first | x2-test.js: green 5: a chip / green 6: the bonus die; green 5: a chip in the bowl |
| Purple powers | adds: set 5: add the points printed under the purple chips and shop for that sum, apart from the normal shopping; last day 5 to 1. Set 6: points equal to the number on the next chip | in | x2-test.js: purple 5: shop / purple 6: each purple |
| Black powers | replaces: set 5: a bought or gained black chip goes into the bag on your left and you move the droplet; a ruby for each black chip your left neighbour draws, and the neighbour gets one if it is last or next-to-last. Set 6: furthest black chip a droplet step, second a ruby, ties all | in | x2-test.js: black 5: a bought / black 6: furthest |
| Teal powers | adds: first page: rat stone spaces plus 1, at most 4. Second page: number and power of the last coloured chip, or 1 | in | x2-test.js: Moonbell 1 / Moonbell 2 |
| Cards that upgrade a chip | exception: never orange | in | x2-test.js: orange 6 is sold and moves 6; orange is never swapped |
| Test-tube side | combination: "your droplet" in the new books means either droplet | in | x2-test.js: test tubes and aunts together |

### The Night Distillers (2020, on by default (the 9 fortune cards that are not public are left out and named in the rules)): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Distilling boards, spaces 0 to 10 | 5 | 5 | in | BOOK, PHOTO |
| Essence markers | 5 | 5 | in | BOOK |
| Patient tokens | 8 | 8 | in | BOOK |
| Patient sheets | 8 | 8 | in | BOOK, PHOTO |
| Essence cards, 4 for each player, two-sided: 8 patients, 10 glasses each | 20 | 20 | in: all glasses are readable; the prices on the last patient (3 4 5 6 7 8 10 12 14) come from a small picture | PHOTO |
| Teal book pages: 11, 16, 10, 12 | 4 | 4 | in | BOOK, PHOTO |
| Teal chips | 30 | 30 | in | BOOK |
| White chips: 25 x 1, 10 x 2, 5 x 3 | 40 | 0 | ours: the book: they only replace worn chips; nothing wears out here | BOOK |
| Fortune cards readable in public pictures | 11 | 11 | in | PHOTO |
| Fortune cards with a text that is not public | 9 | 0 | not public: their texts are hidden in every picture; searched 23 Dec: rule book, rules sites, 15 review sites in English, German and French with their photos, two shops, card compendium | FORUM |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up | adds: 3 of 8 patients are drawn; each player picks one of them (the same one is allowed) and lays its essence card on the board | in | x3-test.js: set-up: 3 of 8 patients |
| Fortune deck of 24 | adds: 20 more cards; those with a hat only with x2, those with a flask only with x3, the others also with the base game alone | in: the rule for the marks works; the cards themselves are counted above | x3-test.js: fortune deck: the readable / card The Last Drop to card Strong Drop |
| Colours: seven | adds: a teal book is chosen, any page with any set | in | x3-test.js: Moonbell pages: any page |
| After brewing comes the scoring | adds: first the essence phase for everybody, exploded or not: marker to 0, then one space for each colour in the pot without white, one for whites exactly 7, one for each exploded neighbour (2 players: at most one) | in | x3-test.js: essence: one space for each colour / essence: whites exactly 7 / essence: also for an exploded |
| A lower space | adds: you may stop on any lower space before you take the bonus | in: asked only when a lower glass can be worth it: a rat stone just below, or the prizes of patient 5 | x3-test.js: a lower glass may be taken |
| Bonus of a glass | adds: points at once; a rat stone is 1 space more next day; both on top of the patient | in | x3-test.js: glasses: points at once |
| Last day | exception: no bonus: 1 point for every space reached | in | x3-test.js: last day: no bonus |
| Patient 1 | adds: next day draw 2 to 10 chips first, whites go back, the others lie open and may be placed instead of drawing; not after an explosion | in | x3-test.js: The Jitters: next day / The Jitters: not after |
| Patient 2 | exception: at once draw 1 to 6 more chips into the pot with their powers; they cannot explode it | in | x3-test.js: Stuck Tune: that many |
| Patient 3 | adds: starts with one more orange 1; next day an orange chip may go to the next free ruby space for 2 essence | in | x3-test.js: Root Nose: one more |
| Patient 4 | adds: next day a white chip may move double for 2 essence or go back for 3; not the one that explodes | in | x3-test.js: Kite Ears: a white |
| Patient 5 | adds: ten prizes: ruby, orange 1, a 1 becomes a 2, flask, red 1, 3 rubies, 2 die rolls, 2 droplet steps, a 1 becomes a 4, 4 die rolls | in | x3-test.js: Goose Stare: ten prizes |
| Patient 6 | adds: next day a chip on a ruby space may pay for 2 essence: 1 a ruby; 2 or black a die roll; 3 or purple a yellow 1; 4 or teal 3 points; not for red chips added after the stop | in | x3-test.js: Camel Back: a chip on |
| Patient 7 | adds: starts with one more blue 1 and red 1; next day coloured chips (not white, not teal) may go back for their number in essence | in | x3-test.js: Lost Thread: starts |
| Patient 8 | adds: at once buy one more chip for 3 to 14 coins | in | x3-test.js: Long Tooth: one more |
| Teal powers | adds: 1 space and 1 more essence each; or as many spaces as colours in the pot; or 1 space and a coloured chip may go back; or as many spaces as white in the pot, at least 1 | in | x3-test.js: Moonbell 3: / Moonbell 4: / Moonbell 5: / Moonbell 6: |
| Red book 2 with patients 1, 2 and 6 | combination: red chips laid open are placed only after the stop; a red chip counts as one of the drawn chips; red chips added after the stop pay nothing | in | x3-test.js: The Jitters: not after an explosion; red chips / Stuck Tune with red book 2 / Camel Back: red chips |
| With x2 | combination: may be mixed; the book advises to learn this box alone first; 5 players then too | in | x3-test.js: both boxes: five makers |
