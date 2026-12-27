# crown-city-smash: what is in, what is missing (made by scripts/coverage.py)

### The base game (2016, always): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| City board with two places (Downtown, Harbor) | 1 | 1 | in | BOOK |
| Monster boards with star and heart dials | 6 | 6 | in: shown as score chips | BOOK |
| Monster figures with stands | 6 | 6 | in | BOOK |
| Black dice | 6 | 6 | in | BOOK |
| Green extra dice (only with cards) | 2 | 2 | in | BOOK |
| Die faces: 1, 2, 3, energy, claw, heart | 6 | 6 | in | BOOK |
| Energy cubes | not public | None | not public: rule book gives no number; fan lists say 48, one shop says 50; ours is an unlimited counter | BOOK |
| Smoke counters (use of one card) | 3 | 3 | in | BOOK |
| Copy token | 1 | 1 | in: shown on the card | BOOK |
| Shrink tokens | 12 | 12 | in | BOOK |
| Poison tokens | 12 | 12 | in | BOOK |
| Power cards in the deck | 66 | 66 | in | BOOK |
| Keep cards (logic-test R95-R144; 47 different, one twice) | 48 | 48 | in: split and card list from an online implementation (rules-notes.md), not re-checked against a second list | LIST |
| Use-at-once cards (logic-test R75-R94; 17 different, one twice) | 18 | 18 | in: same source as the keep cards | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up: each monster starts at 10 hearts, 0 stars |  | in | logic-test.js R1 |
| Set-up: three power cards face up, rest is a face-down deck |  | in | logic-test.js R3,R4 |
| 2-4 monsters use one city place; 5-6 use both |  | in | logic-test.js R5,R6,R7 |
| First player: everyone rolls the black dice, most claws starts, ties roll again |  | in: the seats are dealt at random first, so the rolls are thrown until seat 1 wins them: the same chances, and seat 1 starts | box-test.js B1,B2 |
| Play goes clockwise |  | in | logic-test.js R72,R73 |
| Roll up to three times; set aside and re-roll any die, also one kept before |  | in | logic-test.js R10,R11,R12,R13,R14 |
| Extra dice are rolled only when a card gives them |  | in | logic-test.js R109 |
| Dice are resolved in any order, all must be resolved |  | ours: stars and energy resolve first on their own, which never costs a player anything; hearts against claws is asked when it matters, or always (rules-test.js) |  |
| Three equal numbers score that number, each extra equal die +1 |  | in | logic-test.js R16,R17,R18,R19,R20,R21,R22,R23 |
| Energy dice give energy which is kept until spent |  | in | logic-test.js R24,R25 |
| Hearts heal outside the city, up to 10 |  | in | logic-test.js R26,R27 |
| Hearts on dice do nothing in the city; card healing still works |  | in | logic-test.js R28,R85 |
| Nobody goes above 10 hearts unless a keep card says so |  | in | logic-test.js R27,R108 |
| Claws from outside hit only monsters in the city |  | in | logic-test.js R29,R30 |
| Claws from the city hit all monsters outside, never each other |  | in | logic-test.js R31,R32,R47 |
| At 0 hearts a monster is out; its keep cards are discarded |  | in | logic-test.js R53,R54,R55,R56 |
| A monster that is out also loses its energy |  | in | box-test.js B3 |
| Empty city after dice: you must move in, +1 star (so the first player always does) |  | in | logic-test.js R34,R40,R41 |
| Only a monster hit by claws may leave; it still loses the hearts |  | in | logic-test.js R37,R38,R39,R42 |
| Heart loss from cards never lets the city monster leave |  | in | box-test.js B4 |
| Starting your turn in the city: +2 stars |  | in | logic-test.js R36,R74 |
| Harbor: must be entered when Downtown is taken and it is free; same effects |  | in | logic-test.js R44,R45,R46,R48,R49,R50 |
| At 4 or fewer monsters the Harbor is left at once (move to Downtown if empty) |  | in | logic-test.js R51,R52 |
| Buy one or more face-up cards; each is replaced at once |  | in | logic-test.js R63,R64,R65,R70 |
| Pay 2 energy to replace all three face-up cards, as often as you can pay |  | in | logic-test.js R68,R69 |
| Keep cards stay; use-at-once cards act and are discarded |  | in | logic-test.js R66,R67 |
| End-of-turn card effects happen in the end step |  | in | logic-test.js R107,R116,R135 |
| Win with 20 stars (the book says at the end of the round/turn) |  | in | logic-test.js R9,R58,R59,R60,R62 |
| Win as the last monster standing |  | in | logic-test.js R57 |
| You must survive your own turn to win |  | in | logic-test.js R147 |
| All monsters out together: nobody wins |  | in | logic-test.js R61 |
| Neighbour-burn card with 2 players: the opponent loses only 1 |  | in | box-test.js B5,B6 |
| Two buy-first cards (by copy): first monster clockwise from the active one goes first |  | in | box-test.js B7 |
| Copy card acts as if the card were just played, with its tokens or counters; stops when the source is discarded; moved at turn start for 1 energy |  | in | logic-test.js R142; box-test.js B8,B9,B10,B11,B12 |
| Poison and shrink tokens stay after the card is gone; removed by hearts, only outside the city |  | in | logic-test.js R128,R129; box-test.js B15,B16,B17 |
| Sell-keep-cards card: end step, full printed cost |  | in | logic-test.js R122 |
| Two monsters, variant: energy instead of stars for entering and starting in the city |  | in | variant-test.js (two monsters: 4 checks) |
| Player count 2 to 6 |  | in | logic-test.js R5,R6,R7 |

### Gift cards of the first year (2011, on by default): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Gift card: use at once, cost 6: gain 4 stars | 1 | 1 | in | LIST |
| Gift card: use at once, cost 2: 1 star and 1 heart lost for each card you have | 1 | 1 | in: the printed line can also be read as 1 star in all; ours gives 1 star for each card | LIST |
| Gift card: keep, cost 5: gain 1 heart when you make others lose hearts | 1 | 1 | in | LIST |
| Gift card: keep, cost 3: monsters you hurt in the city must leave | 1 | 1 | in | LIST |
| Gift card: keep, cost 4: when a monster knocks you out, back to 10 hearts without stars, and you win and fall with it | 1 | 1 | in | LIST |
| Gift card: keep, cost 6: who makes you lose hearts loses 1 | 1 | 1 | in | LIST |
| Gift card: keep, cost 3: 3 energy buy 1 star | 1 | 1 | in | LIST |
| Gift card: keep, cost 4: once a turn 1 energy saves 1 heart | 1 | 1 | in | LIST |
| Gift card: keep, cost 4: 2 stars on a turn others lose 3 or more hearts | 1 | 1 | in | LIST |
| Gift card: keep, cost 3: gain 4 stars in a turn and all roll 1 die fewer until your next turn | 1 | 1 | in | LIST |
| Gift card: keep, cost 3: when you yield, take a card from the monster that moves in and give it this one | 1 | 1 | in | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Power deck holds the base cards only | adds: these 11 cards are shuffled into the power deck; no other rule changes | in | box-test.js x1.1 |

### Secret powers (2012, on by default): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Secret power cards of Glacyx (5 permanent, 3 one-shot) | 8 | 8 | in: every text compared with a second public list (22 Dec): one freeze card, one copy card and two wound cards corrected | LIST |
| Secret power cards of Squidrik (5 permanent, 3 one-shot) | 8 | 8 | in: every text compared with a second public list (22 Dec): one freeze card, one copy card and two wound cards corrected | LIST |
| Secret power cards of Voltusk (4 permanent, 4 one-shot) | 8 | 8 | in: every text compared with a second public list (22 Dec): one freeze card, one copy card and two wound cards corrected | LIST |
| Secret power cards of Shroomhulk (4 permanent, 4 one-shot) | 8 | 8 | in: every text compared with a second public list (22 Dec): one freeze card, one copy card and two wound cards corrected | LIST |
| Secret power cards of Magmaw (4 permanent, 4 one-shot) | 8 | 8 | in: every text compared with a second public list (22 Dec): one freeze card, one copy card and two wound cards corrected | LIST |
| Secret power cards of Boltbox (5 permanent, 3 one-shot) | 8 | 8 | in: every text compared with a second public list (22 Dec): one freeze card, one copy card and two wound cards corrected | LIST |
| Extra monster of this box, Pangolash (board and figure) | 1 | 1 | in | BOOK |
| Secret power cards of that extra monster | 8 | 8 | in | LIST |
| The two monsters of the older printing, Tidemaw and Gizmole, with board art | 2 | 2 | in | LIST |
| Secret power cards of those two monsters | 16 | 16 | in | LIST |
| Tokens of this box | 8 | 8 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| No secret cards in the base game | adds: each monster gets its own face-down deck of its 8 cards; unused monsters stay in the box | in | box-test.js x2.1 |
| Set-up | adds: draw 2, keep 1 in hand; the other is shuffled back into your deck | in | box-test.js x2.2 |
| Turn: resolve dice | adds: after resolving, 3 or more hearts: draw 2, keep 1, discard the other; once per turn; hearts still do their normal work | in | box-test.js x2.3,x2.4 |
| Hearts do nothing in the city | exception: they still count for drawing a card while in the city | in | box-test.js x2.5 |
| Deck | adds: an empty personal deck is refilled from its discard | in | box-test.js x2.6 |
| Timing | adds: cards are hidden and may be played at any time, also in others' turns, unless the card says when | in | box-test.js x2.7,x2.8 |
| Two card types | adds: one-shot: discard after use; permanent: stays face up like a keep card | in | box-test.js x2.9 |
| Power cards that speak of cards | exception: they never apply to secret cards (copy, buy-from-others, sell) | in | box-test.js x2.10 |
| Set-up: draw 2 keep 1 | replaces: optional variant: deal 8 cards from all monsters in play to each, draft one at a time passing left, shuffle your 8 into your deck | in | box-test.js x2.11 |
| With the older printing | combination: the newer box also serves the two older monsters | in | box-test.js x2.12 |

### Costume Party (2013, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Costume cards | 12 | 12 | in | LIST |
| Special dice set (same faces, new colour) | 6 | 6 | in: orange, on the table with the two monsters of this box | LIST |
| Extra monster: Wickerwraith (board and figure) | 1 | 1 | in | BOOK |
| Extra monster: Nightnip (board and figure) | 1 | 1 | in | BOOK |
| Promo card for another game of the family | 1 | 0 | not public: belongs to a different game, not needed here | BOOK |
| Wickerwraith: secret power cards with a public text (2 gifts) | 2 | 2 | in: one from the rule book, one from a review | BOOK |
| Wickerwraith: the other secret power cards | 6 | 6 | in: printed effects, content/x3.json | PHOTO |
| Nightnip: secret power card with a public text (gift) | 1 | 1 | in | FORUM |
| Nightnip: the other secret power cards | 7 | 7 | in: printed effects, content/x3.json | PHOTO |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Power deck | adds: the 12 costumes are shuffled into the power deck and bought like keep cards | in | box-test.js x3.2 |
| Set-up | adds: each monster draws 2 costumes and keeps 1, the rest is shuffled into the power deck | in | box-test.js x3.1 |
| Number of keep cards | adds: no limit on costumes | in | box-test.js x3.2 |
| Claws | adds: if your roll ends with 3 or more claws you may buy any costume from each monster you damage, paying that monster its cost; as many as you can pay; the damage still counts | in | box-test.js x3.3,x3.4,x3.5 |
| Secret cards: two types | adds: a third type, the gift card: once shown you may pass it to a monster you damage; it works on the holder; it stays owned by who first played it | in | box-test.js x3.7,x3.8,x3.9,x3.10 |
| Secret power cards need the Secret powers box | combination: without that box the two monsters play without cards | in | box-test.js x3.11 |
| Secret powers optional rules | combination: any of them may be used instead of the set-up here | in | box-test.js x2.11 |
| Power cards that copy or sell keep cards | exception: they do not work on costumes | in | box-test.js x3.6 |

### Cult pack (2016, on by default): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Double-sided tiles (cult side used here; other side only in the sister game) | 15 | 15 | in | BOOK |
| Madness tokens | 16 | 16 | in: two shops say 12; the rule sheet says 16 | BOOK |
| Pack monster: Dreadmurk (board and figure) | 1 | 1 | in | BOOK |
| Its secret power cards for this game | 8 | 8 | in: 7 from a photo of the cards, 1 from a review | PHOTO |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Turn: after resolving | adds: four identical faces: take one cult tile | in | box-test.js x4.1,x4.2 |
| Any time | adds: discard a tile for 1 heart, 1 energy or 1 extra roll | in | box-test.js x4.3,x4.4,x4.5 |
| Turn: start | adds: roll one die per madness token, set them aside: they cannot be re-rolled; resolve them with the rest after rolling | in | box-test.js x4.6 |
| Hearts | adds: a heart die may remove a madness token instead of healing 1 | in | box-test.js x4.7 |
| Parts can be used apart | combination: tiles without the monster, or the monster without tiles; but its secret cards require the tiles | in | box-test.js x4.9 |
| Monster cards | combination: need the Secret powers box, and bring the cult tiles | in | box-test.js x4.9 |

### Spire pack (2017, on by default): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Spire with 3 levels | 3 | 3 | in | PHOTO |
| Two-sided sweetheart card: the Darling | 1 | 1 | in | PHOTO |
| Pack monster: Cragback (board and figure) | 1 | 1 | in | BOOK |
| Cragback: secret power cards with a public function | 2 | 2 | in: from two reviews; whether they are permanent is our reading | FORUM |
| Cragback: the other secret power cards | 6 | 6 | in: printed effects, content/x5.json | PHOTO |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Numbers score stars | adds: in the city, four 1s also claim a spire level; the dice still score as normal | in | box-test.js x5.1,x5.2 |
| Claiming | adds: always from the bottom: take the lowest level you do not have, from its owner if needed | in | box-test.js x5.3,x5.6 |
| Turn: start | adds: holders of lower levels get their bonuses | in | box-test.js x5.4 |
| Winning | adds: holding the two lower levels and claiming the top wins at once | in | box-test.js x5.5 |
| Sweetheart card | adds: set aside until the pack monster plays its matching card; effect depends on holder; returns if the holder is out; removed if the pack monster is out | in | box-test.js x5.7,x5.8,x5.9 |
| Used with or without the pack monster | combination: the spire works alone; monster cards need the Secret powers box; the card only with that monster | in | box-test.js x5.10 |

### Curse pack (2018, on by default): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Curse cards | 24 | 24 | in: all 24 compared with a second public list; one punishment corrected | LIST |
| Four-sided omen die | 1 | 1 | in | BOOK |
| Golden beetle card | 1 | 1 | in | BOOK |
| Pack monster: Sandhowl (board and figure) | 1 | 1 | in | BOOK |
| Sandhowl: secret power card with a public function | 1 | 1 | in | FORUM |
| Sandhowl: the other secret power cards | 7 | 7 | in: printed effects, content/x6.json | PHOTO |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up | adds: shuffle curses, show one: it affects everyone until replaced; only one at a time | in | box-test.js x6.1 |
| Set-up | adds: the beetle goes to the player who plays last | in | box-test.js x6.1 |
| Roll | adds: the omen die is rolled and re-rolled with the other dice | in | box-test.js x6.2 |
| Keep cards that change dice | exception: neither keep cards nor secret cards affect the omen die | in | box-test.js x6.3 |
| Resolve any order | exception: the omen die is resolved first: eye = next curse, water = nothing, snake = punishment, ankh = blessing | in | box-test.js x6.4,x6.5,x6.6 |
| Conflicting effects | exception: between curse, power and secret cards the forbidding one wins | in | box-test.js x6.7 |
| Parts can be used apart | combination: curses and die without the monster; monster without curses; die also without secret cards | in | box-test.js x6.8 |

### Rampage pack (2019, on by default): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Rampage die | 1 | 1 | in | LIST |
| Rampage tokens | 6 | 6 | in | BOOK |
| Two-form monster: Sabervolt (board) | 1 | 1 | in | BOOK |
| Its figures, one per form | 2 | 2 | in | BOOK |
| Form card (two sides) | 1 | 1 | in | PHOTO |
| Sabervolt: secret power cards seen in a photo | 7 | 7 | in | PHOTO |
| Sabervolt: the eighth secret power card | 1 | 1 | in: printed effects, content/x7.json | PHOTO |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Claws | adds: 4 or more claws: take a rampage token | in | box-test.js x7.1 |
| Roll | adds: while on a rampage you also roll the rampage die on your turn; re-roll or keep it like the others | in | box-test.js x7.2 |
| Die face for pain | adds: you lose 1 heart | in | box-test.js x7.3 |
| Healing | adds: healing yourself ends the rampage | in | box-test.js x7.5 |
| Buy step (form monster) | adds: once per turn pay 1 energy before buying to flip the form card; the new form applies at once; starts in the first form; only with secret cards | in | box-test.js x7.7,x7.8 |
| Form effects | exception: upright: buys as usual; on all fours: one die may be rerolled one more time, no power cards bought | in | box-test.js x7.9 |
| Secret powers variant (draft) | combination: when drafting, every monster takes a form card | in | box-test.js x7.10 |
| Used with or without the pack monster | combination: die and tokens work alone | in | box-test.js x7.6 |

### Anniversary crate (2021, on by default): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Young lizard's part: Emberling (board, figure, counter) | 1 | 1 | in | LIST |
| Its secret power cards | 8 | 8 | in | LIST |
| Extra power cards only in this crate | 11 | 11 | in: the rule book calls them gift cards with a sign of their own; a photo of the fan of cards shows the costs of the 11 cards of x1 (23 Dec 2026). They have their own switch | BOOK, PHOTO |
| Dice tray | 1 | 1 | in: the dice always lie in a tray | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Box | adds: bundles the base game, Secret powers and Costume Party with one more monster and 11 more power cards shuffled into the deck | in: every part has its own switch | box-test.js x2.1,x3.1,x1.1 |

### Menace gauge (2022, on by default (first sides; the second and mixed sides stay a switch)): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Gauge board | 1 | 1 | in | BOOK |
| Monster counters for the gauge | 15 | 15 | in: one for each monster sold until 2022; the later monsters of ours have one too | BOOK |
| Tile faces, first side (4 at level 3, 4 at level 6, 2 at level 10) | 10 | 10 | in | LIST |
| Tile faces, second side, text public | 5 | 5 | in: on one of them the icon of what the others lose is covered in the picture (stars, as on a card of the same name) | BOOK |
| Tile faces, second side, text not public | 5 | 5 | in: printed effects, content/x9.json | PHOTO |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Numbers score stars | adds: each three 1s also gives 2 points, each three 2s gives 1 point; three 3s give none; gauge ends at 10 | in | box-test.js x9.1 |
| Reaching 3, 6, 10 | adds: you may take any one free tile of that level and keep it to the end | in | box-test.js x9.2 |
| Limit | adds: at most one tile per level | in | box-test.js x9.2 |
| Tile sides | adds: choose first side (first game), second side, or a mix at set-up; a tile is never flipped during play | in | box-test.js x9.3 |
| Discard all cards effects | exception: tiles are removed too where an effect says so (see clarifications) | in | box-test.js x9.4 |

### Mask pack (2025, Options: Masks and challenges; Suplexor): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Masks with clips | 6 | 6 | in | BOOK |
| Gauge counter of the pack monster | 1 | 1 | in | BOOK |
| Pack monster: Suplexor (board and figure) | 1 | 1 | in | BOOK |
| Challenge card printed in the rule sheet | 1 | 1 | in | BOOK |
| The other challenge cards | 17 | 17 | in: read from the cards in a workshop mod | PHOTO |
| Suplexor: secret power card with a public text | 1 | 1 | in | BOOK |
| Suplexor: the other secret power cards | 7 | 7 | in: read from the cards in a workshop mod | PHOTO |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up | adds: each monster puts on 1 mask; shuffle challenge cards, each player draws 1 in secret | in | box-test.js x10.1 |
| City monster stays after a hit | adds: the attacker may challenge it; with 5-6 only if both city monsters stayed, attacker picks one | in | box-test.js x10.2,x10.3 |
| Challenge | adds: both play a card face down; challenger then champion may each call one volunteer ally; reveal together or keep hidden | in | box-test.js x10.8 |
| Challenge result | adds: strength plus the ally bonus; higher wins, tie goes to champion; loser gives 1 mask; if only one side reveals it wins but gets no mask; none reveal: nothing | in | box-test.js x10.4,x10.5,x10.6,x10.7 |
| Rewards | adds: winner gets the card reward, ally the team reward; a winning challenger takes the city | in | box-test.js x10.4,x10.8 |
| Upkeep | adds: all involved discard their challenge card and draw anew; reshuffle when empty | in | box-test.js x10.9 |
| Stars | adds: each mask beyond the worn one is worth 2 stars; lose spare masks first; no mask to lose: lose 2 stars | in | box-test.js x10.10,x10.11,x10.12 |
| Monster knocked out | adds: whoever knocks it out takes all its masks | in | box-test.js x10.13 |
| Used with or without the pack monster and secret cards | combination: masks and challenges work alone | in | box-test.js x10.14 |

### Brainjack (2025, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Brainjack monster Cortexa: board and figure | 1 | 1 | in | LIST |
| Brainjack monster Clampede: board and figure | 1 | 1 | in | LIST |
| Brainjack monster Bramblebat: board and figure | 1 | 1 | in | LIST |
| Secret power cards of Cortexa | 8 | 8 | in | LIST |
| Secret power cards of Clampede | 8 | 8 | in | LIST |
| Secret power cards of Bramblebat | 8 | 8 | in | LIST |
| New keep cards | 3 | 3 | in | LIST |
| New use-at-once cards | 4 | 4 | in | LIST |
| New one-use keyword cards | 17 | 17 | in | LIST |
| Brainjack tokens | 8 | 8 | in | BOOK |
| Gauge counters for the three monsters | 3 | 3 | in | LIST |
| Player aid cards | 6 | 0 | ours: our rules page and the question at the right moment instead of a paper card | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up | adds: every monster starts with 1 token | in | box-test.js x11.1 |
| After another monster's last roll | replaces: in seat order others may spend a token; the first to do so resolves that roll as its own | ours: the book: who calls first; on a screen the monsters are asked in seat order | box-test.js x11.2,x11.3 |
| Brainjacker turn | adds: does its own enter and buy steps, no end step | in | box-test.js x11.4 |
| Brainjacked monster | replaces: rolls again from scratch and plays the rest of its turn, no second start bonus | in | box-test.js x11.5,x11.7 |
| Keywords | adds: lock-on: your claws go to one chosen monster; slink: others lose stars equal to your number score; venom: attacker loses as much as you; hardened: lose nothing; encore: extra turn with a drawback | in | box-test.js x11.8,x11.9,x11.10,x11.11,x11.12 |
| One-use cards | adds: bought like other cards, kept, used once, discarded | in | box-test.js x11.13 |
| Card mix | combination: new cards shuffled into the base deck, or only the new cards | in | box-test.js x11.14 |
| Secret powers box | combination: the three monsters need it for their cards; keyword secret cards act like one-use cards | in | box-test.js x11.15,evo 614,evo 631,evo 636,evo 637,evo 638 |
| Another turn, effects at the start or end of a turn | exception: not with stolen dice: it is still the turn of the other monster | in | box-test.js x11.4,x11.6 |

### Stray gifts (later promo cards and monsters) (2019, on by default (Wild Mutation and Stray gifts)): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Gift card: keep, cost 5, 3 or more claws: draw 2 secret cards, keep 1 (needs Secret powers) | 1 | 1 | in | LIST |
| Gift card: keep, cost 4: end of turn, every monster loses 1 heart unless 1 energy is paid (2014) | 1 | 1 | in | PHOTO |
| Gift card: keep, cost 3: pay for cards with hearts (2017). Ours: never the last heart | 1 | 1 | in | PHOTO |
| Gift card: keep, cost 4: first time at 0 hearts go on with 12 hearts and no stars (2018) | 1 | 1 | in | PHOTO |
| Gift card: keep, cost 4: sell another monster one more roll for 1 star (2019) | 1 | 1 | in | PHOTO |
| Gift card: keep, cost 1: 1 star for me and for another monster each turn (2022) | 1 | 1 | in | PHOTO |
| Gift card: keep, cost 2: 1 heart more for others, 1 star or heart for me (2022) | 1 | 1 | in | PHOTO |
| Gift card: keep, cost 4: win with a secretly chosen player (2022). Ours: not with two monsters | 1 | 1 | in | PHOTO |
| Gift monsters with board only, no cards | not public | 0 | not public: boards and cards of four more monsters were seen in a workshop mod on 27 Dec, not read and not built yet | FORUM |
| Video game edition gift monster (board and figure) | 1 | 0 | not public: boards and cards of four more monsters were seen in a workshop mod on 27 Dec, not read and not built yet | LIST |
| Its secret power cards | 8 | 0 | not public: boards and cards of four more monsters were seen in a workshop mod on 27 Dec, not read and not built yet | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Power deck | adds: the seven single gift cards are shuffled in; no other rule changes | in | box-test.js x12.2 |
| Gift monsters | adds: play like base monsters; no own secret cards | not public: no complete list of these monsters is public; a monster without cards plays like our own monsters with secret powers off |  |

### Origin cards (2019, Options: Origin cards): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Power card: keep, cost 9: Other monsters lose 1 heart each time they reroll. | 1 | 1 | in | PHOTO |
| Power card: discard, cost 4: Gain 1 star and 2 hearts. | 1 | 1 | in | PHOTO |
| Power card: keep, cost 5: When you roll four of a kind, steal 1 star from the monsters with the most stars. | 1 | 1 | in | PHOTO |
| Power card: keep, cost 3: When you yield the city, the monster taking your place loses 1 heart and you gain 1 energy. | 1 | 1 | in | PHOTO |
| Power card: keep, cost 3: You may buy cards from the discard pile. One-shot cards bought there go to the bottom of the deck. | 1 | 1 | in | PHOTO |
| Power card: keep, cost 4: You may use any of your 2s as a 1. | 1 | 1 | in | PHOTO |
| Power card: discard, cost 7: Gain 5 stars. | 1 | 1 | in | PHOTO |
| Power card: keep, cost 5: When you roll four of a kind, every other monster loses 1 heart. | 1 | 1 | in | PHOTO |
| Power card: keep, cost 4: You may use any of your hearts as energy. | 1 | 1 | in | PHOTO |
| Power card: keep, cost 4: When you take over the city, every other monster loses 1 heart. | 1 | 1 | in | PHOTO |
| Power card: keep, cost 5: When you lose hearts, you may pay 1 energy to lose 1 less. | 1 | 1 | in | PHOTO |
| Power card: keep, cost 4: Gain 1 star when you take over the city. | 1 | 1 | in | PHOTO |
| Power card: discard, cost 5: Every other monster loses 3 stars. | 1 | 1 | in | PHOTO |
| Power card: keep, cost 3: Gain 1 star when you could yield the city and choose to stay. | 1 | 1 | in | PHOTO |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Power deck | adds: the cards are shuffled into the deck; no other rule changes | in | box-test.js or_orb |

### Later single cards (2019, Options: Later single cards): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Power card: keep, cost 4: When you yield the city, you may pick another monster to take your place instead of the attacker. | 1 | 1 | in | PHOTO |
| Power card: keep, cost 4: Gain 1 star when you buy a one-shot card. | 1 | 1 | in | PHOTO |
| Power card: keep, cost 2: After a monster claws you, you may lose 1 more heart to make it lose 1 heart. | 1 | 1 | in | PHOTO |
| Power card: discard, cost 3: Roll 6 dice. Each 1, 2, 3 or heart gives 1 heart, each claw takes 1 heart, each energy die gives 2 energy. | 1 | 1 | in | PHOTO |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Power deck | adds: the cards are shuffled into the deck; no other rule changes | in | box-test.js lt_guide |

### Eight more monsters (?, Options: Eight more monsters): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Secret power: Add a 3 to your roll. | 1 | 1 | in | PHOTO |
| Secret power: Add a 1 to your roll. | 1 | 1 | in | PHOTO |
| Secret power: When you would lose hearts, roll a die for each one. Every heart rolled saves 2 of them. | 1 | 1 | in | PHOTO |
| Secret power: Add a 2 to your roll. | 1 | 1 | in | PHOTO |
| Secret power: Put 3 energy on this card. Once per turn move 1 off it to add a claw. A heart die may put 1 energy back instead of healing you. | 1 | 1 | in | PHOTO |
| Secret power: At the start of your turn with fewer than 8 hearts, gain 1 energy; with fewer than 5, gain 2 instead. | 1 | 1 | in | PHOTO |
| Secret power: Roll 1 extra die this turn. While this card is discarded, three hearts bring it back to your hand. | 1 | 1 | in | PHOTO |
| Secret power: Play when you would lose hearts: you lose no hearts until the end of this turn. | 1 | 1 | in | PHOTO |
| Secret power: Play before your first reroll: this turn you may use a 1 as energy, and energy as a 1 or a claw. | 1 | 1 | in | PHOTO |
| Secret power: When you drop to 0 hearts: go back to 4 hearts, gain 2 energy and play on. | 1 | 1 | in | PHOTO |
| Secret power: Once per turn you may turn one 1 or 2 into energy. | 1 | 1 | in | PHOTO |
| Secret power: If you roll at least two energy, add a claw. | 1 | 1 | in | PHOTO |
| Secret power: Play while outside the city: gain 2 stars, and the monsters in the city must yield. | 1 | 1 | in | PHOTO |
| Secret power: If your claws make two or more monsters lose hearts, gain 1 energy for each of them. | 1 | 1 | in | PHOTO |
| Secret power: Every monster outside the city, you too, loses 2 hearts. | 1 | 1 | in | PHOTO |
| Secret power: When another monster claws you, you may pay 1 energy to lose 1 heart less. | 1 | 1 | in | PHOTO |
| Secret power: Each set of three of a face you roll: the monsters on your left and right lose 1 heart. | 1 | 1 | in | PHOTO |
| Secret power: When another monster yields the city, it loses 1 heart. | 1 | 1 | in | PHOTO |
| Secret power: When you drop to 0 hearts, roll 3 dice. With a heart among them you stay in, on 2 hearts. | 1 | 1 | in | PHOTO |
| Secret power: Use it when you like on your turn: discard it, and every other monster discards one secret power from its hand or table. | 1 | 1 | in | PHOTO |
| Secret power: If you roll three 1s, then at the end of your turn every other monster loses 1 heart for each star you gained this turn. | 1 | 1 | in | PHOTO |
| Secret power: Collect all energy from all monsters, then deal it out one at a time, clockwise from you. | 1 | 1 | in | PHOTO |
| Secret power: Every other monster loses 2 hearts. | 1 | 1 | in | PHOTO |
| Secret power: Each 2 you roll this turn also adds a claw. | 1 | 1 | in | PHOTO |
| Secret power: If you roll four of a kind, add 2 claws. | 1 | 1 | in | PHOTO |
| Secret power: Play while in the city: each heart you roll this turn gains 1 star. | 1 | 1 | in | PHOTO |
| Secret power: Once per turn you may turn one claw into a 1 or a 2. | 1 | 1 | in | PHOTO |
| Secret power: A monster you claw that does not yield the city loses 2 more hearts. | 1 | 1 | in | PHOTO |
| Secret power: Play before resolving: pick up all your dice and roll them three times again. | 1 | 1 | in | PHOTO |
| Secret power: If you roll at least three hearts, every other monster loses 1 heart. | 1 | 1 | in | PHOTO |
| Secret power: If you roll at least three claws, roll a die. 1: take a power card. 2: gain 1 star. 3: lose 1 heart. Claw: add a claw. Heart: draw a secret power. Energy: gain 2 energy. | 1 | 1 | in | PHOTO |
| Secret power: Play when you roll two 1s, two 2s and two 3s: gain 5 stars. | 1 | 1 | in | PHOTO |
| Secret power: Play when another monster would wound you: gain 1 star instead and lose no hearts. | 1 | 1 | in | PHOTO |
| Secret power: At the start of your turn you may roll 1 die fewer and make a monster yield the city. | 1 | 1 | in | PHOTO |
| Secret power: Your claws also wound the monsters on your left and right. | 1 | 1 | in | PHOTO |
| Secret power: Play when another monster would wound you: roll 6 dice. With a claw you lose nothing, and the attacker loses 1 heart per claw. | 1 | 1 | in | PHOTO |
| Secret power: If you roll exactly one 1, gain 1 star. | 1 | 1 | in | PHOTO |
| Secret power: At the start of your turn, every other monster in the city loses 1 heart. | 1 | 1 | in | PHOTO |
| Secret power: Play before resolving: your claws wound all other monsters. | 1 | 1 | in | PHOTO |
| Secret power: A monster that claws you gets this poster. The next claws that wound it pay the attacker 1 energy per heart; you get 1 energy and the poster back. | 1 | 1 | in | PHOTO |
| Secret power: Hang it on a monster you wound. To enter or leave the city it must pay 3 in energy or hearts; then the anchor is yours again. | 1 | 1 | in | PHOTO |
| Secret power: On your turn with at least 3 stars: lose 3 stars and gain 5 in any mix of hearts and energy. | 1 | 1 | in | PHOTO |
| Secret power: If you wound just one monster and it loses at least 2 hearts, every other rival loses 1 heart. | 1 | 1 | in | PHOTO |
| Secret power: Play after your dice, outside the city: the monsters in the city lose 1 heart and yield, then you take the city. | 1 | 1 | in | PHOTO |
| Secret power: Put 3 energy on this card. Each one you take off stops 1 heart of loss. You may pay 3 energy to put 1 back. | 1 | 1 | in | PHOTO |
| Secret power: If you would lose exactly 2 hearts, you lose none. | 1 | 1 | in | PHOTO |
| Secret power: This turn each heart you roll heals 1 extra, past 10 and up to 12. | 1 | 1 | in | PHOTO |
| Secret power: Play after a monster in the city wounds you: it swaps places with another monster, you if you like. | 1 | 1 | in | PHOTO |
| Secret power: When any monster, you too, gains 2 or more energy at once, 1 of it goes on this card. Discard the card to take it all. | 1 | 1 | in | PHOTO |
| Secret power: Two or more 1s: steal 1 star from the monster with the most. Two or more 2s: steal 1 heart from the healthiest. | 1 | 1 | in | PHOTO |
| Secret power: Play before rolling: every energy you roll this turn is taken at once and that die is rolled again for free. | 1 | 1 | in | PHOTO |
| Secret power: Add a 1 or a 2 to your roll. | 1 | 1 | in | PHOTO |
| Secret power: This turn gain 1 energy for every star you gain. | 1 | 1 | in | PHOTO |
| Secret power: Play before your turn starts: skip it, gain 3 hearts and 3 energy and draw a secret power. | 1 | 1 | in | PHOTO |
| Secret power: Play before rolling: take two turns in a row, each with a single roll. | 1 | 1 | in | PHOTO |
| Secret power: If you roll at least two energy, add a claw. | 1 | 1 | in | PHOTO |
| Secret power: When wounded you may discard this and draw a secret power. If it is Ambush Bite, the attacker loses 3 hearts. Then shuffle your discards back. Once per turn. | 1 | 1 | in | PHOTO |
| Secret power: Once per turn you may turn a 1 into a claw. | 1 | 1 | in | PHOTO |
| Secret power: When you claw a monster in the city you may name a price in energy. If it pays you, it loses no hearts but must yield. | 1 | 1 | in | PHOTO |
| Secret power: At the start of your turn you may lend 3 energy and this card to a monster in the city. Each of its turns it pays you 6 energy or loses 1 heart; paying returns the card. | 1 | 1 | in | PHOTO |
| Secret power: When wounded you may discard this and draw a secret power. If it is Ambush Bite, the attacker loses 3 hearts. Then shuffle your discards back. Once per turn. | 1 | 1 | in | PHOTO |
| Secret power: Roll 1 extra die. You cannot win with stars. | 1 | 1 | in | PHOTO |
| Secret power: Each 1 you roll this turn gains 1 extra star. | 1 | 1 | in | PHOTO |
| Secret power: In your buy step you may pay 2 energy to turn up 3 more cards for you. Those you leave are discarded at the end of the turn. | 1 | 1 | in | PHOTO |
