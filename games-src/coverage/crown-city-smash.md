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
| Shrink tokens | 12 | 12 | part: unlimited counter, no 12 limit | BOOK |
| Poison tokens | 12 | 12 | part: unlimited counter, no 12 limit | BOOK |
| Power cards in the deck | 66 | 66 | in | BOOK |
| Keep cards (logic-test R95-R144; 47 different, one twice) | 48 | 48 | in: split and card list from an online implementation (rules-notes.md), not re-checked against a second list | LIST |
| Use-at-once cards (logic-test R75-R94; 17 different, one twice) | 18 | 18 | in: same source as the keep cards | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up: each monster starts at 10 hearts, 0 stars |  | in | logic-test.js R1 |
| Set-up: three power cards face up, rest is a face-down deck |  | in | logic-test.js R3,R4 |
| 2-4 monsters use one city place; 5-6 use both |  | in | logic-test.js R5,R6,R7 |
| First player: everyone rolls the black dice, most claws starts, ties roll again |  | ours: random seat instead of the claw roll-off |  |
| Play goes clockwise |  | in | logic-test.js R72,R73 |
| Roll up to three times; set aside and re-roll any die, also one kept before |  | in | logic-test.js R10,R11,R12,R13,R14 |
| Extra dice are rolled only when a card gives them |  | in | logic-test.js R109 |
| Dice are resolved in any order, all must be resolved |  | ours: stars and energy resolve first on their own; only hearts against claws is asked (rules-test.js) |  |
| Three equal numbers score that number, each extra equal die +1 |  | in | logic-test.js R16,R17,R18,R19,R20,R21,R22,R23 |
| Energy dice give energy which is kept until spent |  | in | logic-test.js R24,R25 |
| Hearts heal outside the city, up to 10 |  | in | logic-test.js R26,R27 |
| Hearts on dice do nothing in the city; card healing still works |  | in | logic-test.js R28,R85 |
| Nobody goes above 10 hearts unless a keep card says so |  | in | logic-test.js R27,R108 |
| Claws from outside hit only monsters in the city |  | in | logic-test.js R29,R30 |
| Claws from the city hit all monsters outside, never each other |  | in | logic-test.js R31,R32,R47 |
| At 0 hearts a monster is out; its keep cards are discarded |  | in | logic-test.js R53,R54,R55,R56 |
| A monster that is out also loses its energy |  | part: no test |  |
| Empty city after dice: you must move in, +1 star (so the first player always does) |  | in | logic-test.js R34,R40,R41 |
| Only a monster hit by claws may leave; it still loses the hearts |  | in | logic-test.js R37,R38,R39,R42 |
| Heart loss from cards never lets the city monster leave |  | part: no test |  |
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
| Neighbour-burn card with 2 players: the opponent loses only 1 |  | part: code uses a set of neighbours; no test | no test |
| Two buy-first cards (by copy): first monster clockwise from the active one goes first |  | part: no test |  |
| Copy card acts as if the card were just played, with its tokens or counters; stops when the source is discarded; moved at turn start for 1 energy |  | part: ours does not copy when-bought effects or counters (house choice in rules-notes.md): differs from the book | logic-test.js R142 |
| Poison and shrink tokens stay after the card is gone; removed by hearts, only outside the city |  | part: removal and staying have no test | logic-test.js R128,R129 |
| Sell-keep-cards card: end step, full printed cost |  | in | logic-test.js R122 |
| Two monsters, variant: energy instead of stars for entering and starting in the city |  | in | variant-test.js (two monsters: 4 checks) |
| Player count 2 to 6 |  | in | logic-test.js R5,R6,R7 |

### Gift cards of the first year (2011, not built): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Gift card: use at once, cost 6, gain 4 stars | 1 | 0 | missing: seller listing only; wording to check against a photo | LIST |
| Gift card: cost 2 (effect not public) | 1 | 0 | missing: seller listing only; wording to check against a photo | LIST |
| Gift card: keep, cost 5, gain 1 heart whenever you make others lose hearts | 1 | 0 | missing: seller listing only; wording to check against a photo | LIST |
| Gift card: keep, cost 3, monsters you hurt in the city must leave | 1 | 0 | missing: seller listing only; wording to check against a photo | LIST |
| Gift card: keep, cost 4, when out you return at 10 hearts and lose your stars | 1 | 0 | missing: seller listing only; wording to check against a photo | LIST |
| Gift card: keep, cost 6, whoever makes you lose hearts loses 1 | 1 | 0 | missing: seller listing only; wording to check against a photo | LIST |
| Gift card: keep, cost 3, spend 3 energy for 1 star | 1 | 0 | missing: seller listing only; wording to check against a photo | LIST |
| Gift card: keep, cost 4, pay 1 energy to stop 1 heart loss each turn | 1 | 0 | missing: seller listing only; wording to check against a photo | LIST |
| Gift card: keep, cost 4, +2 stars on a turn you take 3 or more hearts | 1 | 0 | missing: seller listing only; wording to check against a photo | LIST |
| Gift card: keep, cost 3, after you score big others roll fewer dice (exact trigger not certain) | 1 | 0 | missing: seller listing only; wording to check against a photo | LIST |
| Gift card: keep, cost 3, swap cards with the monster that takes the city from you | 1 | 0 | missing: seller listing only; wording to check against a photo | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Power deck holds the base cards only | adds: these 11 cards are shuffled into the power deck; no other rule changes | missing |  |

### Secret powers (2012, off by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Secret power cards of Glacyx (5 permanent, 3 one-shot) | 8 | 8 | part: right number; no per-card test; texts not checked one by one against printed cards | LIST |
| Secret power cards of Squidrik (5 permanent, 3 one-shot) | 8 | 8 | part: right number; no per-card test; texts not checked one by one against printed cards | LIST |
| Secret power cards of Voltusk (4 permanent, 4 one-shot) | 8 | 8 | part: right number; no per-card test; texts not checked one by one against printed cards | LIST |
| Secret power cards of Shroomhulk (4 permanent, 4 one-shot) | 8 | 8 | part: right number; no per-card test; texts not checked one by one against printed cards | LIST |
| Secret power cards of Magmaw (4 permanent, 4 one-shot) | 8 | 8 | part: right number; no per-card test; texts not checked one by one against printed cards | LIST |
| Secret power cards of Boltbox (5 permanent, 3 one-shot) | 8 | 8 | part: right number; no per-card test; texts not checked one by one against printed cards | LIST |
| Extra monster of this box (board and figure) | 1 | 0 | missing | BOOK |
| Secret power cards of that extra monster | 8 | 0 | missing: card functions not public in the rule book | BOOK |
| The two monsters of the older printing, with board art | 2 | 0 | missing: boards are in older base printings | LIST |
| Secret power cards of those two monsters | 16 | 0 | missing: functions not public in the rule book | BOOK |
| Tokens of this box | 8 | 8 | part: symbols lost in the public text; ours uses counters on the cards; no test | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| No secret cards in the base game | adds: each monster gets its own face-down deck of its 8 cards; unused monsters stay in the box | part: no test |  |
| Set-up | adds: draw 2, keep 1 in hand; the other is shuffled back into your deck | part: ours puts the other card in the discard (follows an online version), differs from the book; no test |  |
| Turn: resolve dice | adds: after resolving, 3 or more hearts: draw 2, keep 1, discard the other; once per turn; hearts still do their normal work | part: no test |  |
| Hearts do nothing in the city | exception: they still count for drawing a card while in the city | part: no test |  |
| Deck | adds: an empty personal deck is refilled from its discard | part: no test |  |
| Timing | adds: cards are hidden and may be played at any time, also in others' turns, unless the card says when | part: ours offers them at fixed moments only; no test |  |
| Two card types | adds: one-shot: discard after use; permanent: stays face up like a keep card | part: no test |  |
| Power cards that speak of cards | exception: they never apply to secret cards (copy, buy-from-others, sell) | part: no test |  |
| Set-up: draw 2 keep 1 | replaces: optional variant: deal 8 cards from all monsters in play to each, draft one at a time passing left, shuffle your 8 into your deck | missing |  |
| With the older printing | combination: the newer box also serves the two older monsters | part: those two monsters are missing |  |

### Costume Party (2013, off by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Costume cards | 12 | 12 | part: costs and functions from an online version; no test | LIST |
| Special dice set (same faces, new colour) | 6 | 0 | missing: looks only | LIST |
| Extra monster: lantern-head (board and figure) | 1 | 0 | missing | BOOK |
| Extra monster: bedtime bogey (board and figure) | 1 | 0 | missing | BOOK |
| Secret power cards of the lantern-head | 8 | 0 | missing: functions not public | BOOK |
| Secret power cards of the bedtime bogey | 8 | 0 | missing: one gift card example public: its holder rolls 1 die fewer | BOOK |
| Promo card for another game of the family | 1 | 0 | not public: belongs to a different game, not needed here | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Power deck | adds: the 12 costumes are shuffled into the power deck and bought like keep cards | part: no test |  |
| Set-up | adds: optional rule: each monster starts with 1 random costume, rest shuffled into the deck | ours: ours deals 2 and you keep 1 |  |
| Number of keep cards | adds: no limit on costumes | part: no test |  |
| Claws | adds: if your roll ends with 3 or more claws you may buy any costume from each monster you damage, paying that monster its cost; as many as you can pay; the damage still counts | part: no test |  |
| Secret cards: two types | adds: a third type, the gift card: once shown you may pass it to a monster you damage; it works on the holder; it stays owned by who first played it | missing |  |
| Secret power cards need the Secret powers box | combination: without that box the two monsters play without cards | missing |  |
| Secret powers optional rules | combination: any of them may be used instead of the set-up here | part: only the normal draw is built; no test |  |

### Cult pack (2016, off by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Double-sided tiles (cult side used here; other side only in the sister game) | 15 | 15 | part: ours is an unlimited counter; no test | BOOK |
| Madness tokens | 12 | 0 | missing: one shop text says 16 | BOOK |
| Pack monster (board and figure) | 1 | 0 | missing | BOOK |
| Its secret power cards for this game | 8 | 0 | missing: functions not public in the rule sheet | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Turn: after resolving | adds: four identical faces: take a cult tile | part: ours gives one per face shown 4 or more times; no test |  |
| Any time | adds: discard a tile for 1 heart, 1 energy or 1 extra roll | part: ours only on your own turn, and uses them by itself to survive; no test |  |
| Turn: start | adds: roll one die per madness token, set them aside: they cannot be re-rolled; resolve them with the rest after rolling | missing |  |
| Hearts | adds: a heart die may remove a madness token instead of healing 1 | missing |  |
| Parts can be used apart | combination: tiles without the monster, or the monster without tiles; but its secret cards require the tiles | part: tiles without monster built; no test |  |
| Monster cards | combination: need the Secret powers box | missing |  |

### Spire pack (2017, off by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Spire with 3 levels | 3 | 3 | part: level bonuses are printed on the pieces; ours: level 1 = 1 heart, level 2 = 1 heart and 1 energy at turn start (to check by photo); no test | BOOK |
| Two-sided sweetheart card | 1 | 0 | missing | BOOK |
| Pack monster (board and figure) | 1 | 0 | missing | BOOK |
| Its secret power cards for this game | 8 | 0 | missing: functions not public | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Numbers score stars | adds: in the city, four 1s also claim a spire level; the dice still score as normal | part: no test |  |
| Claiming | adds: always from the bottom: take the lowest level you do not have, from its owner if needed | part: no test |  |
| Turn: start | adds: holders of lower levels get their bonuses | part: no test |  |
| Winning | adds: holding the two lower levels and claiming the top wins at once | part: no test |  |
| Sweetheart card | adds: set aside until the pack monster plays its matching card; effect depends on holder; returns if the holder is out; removed if the pack monster is out | missing |  |
| Used with or without the pack monster | combination: the spire works alone; monster cards need the Secret powers box; the card only with that monster | part: spire alone is built; no test |  |

### Curse pack (2018, off by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Curse cards | 24 | 24 | part: texts from an online version; no per-card test | LIST |
| Four-sided omen die | 1 | 1 | part: no test | BOOK |
| Golden beetle card | 1 | 1 | part: no test | BOOK |
| Pack monster (board and figure) | 1 | 0 | missing | BOOK |
| Its secret power cards for this game | 8 | 0 | missing: functions not public | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up | adds: shuffle curses, show one: it affects everyone until replaced; only one at a time | part: no test |  |
| Set-up | adds: the beetle goes to the player who plays last | part: no test |  |
| Roll | adds: the omen die is rolled and re-rolled with the other dice | part: no test |  |
| Keep cards that change dice | exception: neither keep cards nor secret cards affect the omen die | part: no test |  |
| Resolve any order | exception: the omen die is resolved first: eye = next curse, water = nothing, snake = punishment, ankh = blessing | part: no test |  |
| Conflicting effects | exception: between curse, power and secret cards the forbidding one wins | part: no test |  |
| Parts can be used apart | combination: curses and die without the monster; monster without curses; die also without secret cards | part: curses without monster built; no test |  |

### Rampage pack (2019, off by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Rampage die | 1 | 1 | part: faces from an online version; no test | LIST |
| Rampage tokens | 6 | 6 | part: a flag per monster; no test | BOOK |
| Two-form monster (board) | 1 | 0 | missing | BOOK |
| Its figures, one per form | 2 | 0 | missing | BOOK |
| Form card (two sides) | 1 | 0 | missing | BOOK |
| Its secret power cards for this game | 8 | 0 | missing: one example public: a permanent start-of-turn tail hit on the city | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Claws | adds: 4 or more claws: take a rampage token | part: no test |  |
| Roll | adds: while on a rampage you also roll the rampage die on your turn; re-roll or keep it like the others | part: no test |  |
| Die face for pain | adds: you lose 1 heart | part: no test |  |
| Healing | adds: healing yourself ends the rampage | part: no test |  |
| Buy step (form monster) | adds: once per turn pay 1 energy before buying to flip the form card; the new form applies at once; starts in the first form; only with secret cards | missing |  |
| Form effects | exception: one form can buy power cards; the other gets 1 extra re-roll and cannot buy (card text not in the rule sheet) | missing |  |
| Secret powers variant (draft) | combination: when drafting, every monster takes a form card | missing |  |
| Used with or without the pack monster | combination: die and tokens work alone | part: built alone; no test |  |

### Anniversary crate (2021, not built): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Young lizard monster (board, figure, counter) | 1 | 0 | missing | LIST |
| Its secret power cards | 8 | 0 | missing: functions not public (searched rule books on two hosts, shops, wiki) | LIST |
| Extra power cards only in this crate | 11 | 0 | missing: names and effects not public (searched shops, reviews) | LIST |
| Dice tray | 1 | 0 | missing: looks only | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Box | adds: bundles the base game, Secret powers and Costume Party with one more monster and 11 more power cards shuffled into the deck | missing |  |

### Menace gauge (2022, off by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Gauge board | 1 | 1 | part: no test | BOOK |
| Monster counters for the gauge | 15 | 9 | part: one per our monster; no test | BOOK |
| Tile faces, first side (4 at level 3, 4 at level 6, 2 at level 10) | 10 | 10 | part: texts from an online version; no per-tile test | LIST |
| Tile faces, second side | 10 | 0 | missing: partly public: see EXPANSION-RULES.md; several texts are pictures only | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Numbers score stars | adds: each three 1s also gives 2 points, each three 2s gives 1 point; gauge ends at 10 | part: no test |  |
| Reaching 3, 6, 10 | adds: you may take any one free tile of that level and keep it to the end | part: no test |  |
| Limit | adds: at most one tile per level | part: no test |  |
| Tile sides | adds: choose first side (first game), second side, or a mix at set-up; a tile is never flipped during play | missing |  |
| Discard all cards effects | exception: tiles are removed too where an effect says so (see clarifications) | missing |  |

### Mask pack (2025, not built): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Masks with clips | 6 | 0 | missing | BOOK |
| Challenge cards | 18 | 0 | missing: single card values not public beyond examples | BOOK |
| Challenge token | 1 | 0 | missing | BOOK |
| Pack monster (board and figure) | 1 | 0 | missing | BOOK |
| Its secret power cards for this game | 8 | 0 | missing: one example public: a die combination adds a bonus | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up | adds: each monster puts on 1 mask; shuffle challenge cards, each player draws 1 in secret | missing |  |
| City monster stays after a hit | adds: the attacker may challenge it; with 5-6 only if both city monsters stayed, attacker picks one | missing |  |
| Challenge | adds: both play a card face down; challenger then champion may each call one volunteer ally; reveal together or keep hidden | missing |  |
| Challenge result | adds: strength plus the ally bonus; higher wins, tie goes to champion; loser gives 1 mask; if only one side reveals it wins but gets no mask; none reveal: nothing | missing |  |
| Rewards | adds: winner gets the card reward, ally the team reward; a winning challenger takes the city | missing |  |
| Upkeep | adds: all involved discard their challenge card and draw anew; reshuffle when empty | missing |  |
| Stars | adds: each mask beyond the worn one is worth 2 stars; lose spare masks first; no mask to lose: lose 2 stars | missing |  |
| Monster knocked out | adds: whoever knocks it out takes all its masks | missing |  |
| Used with or without the pack monster and secret cards | combination: masks and challenges work alone | missing |  |

### Brainjack (2025, off by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Brainjack monster Cortexa: board and figure | 1 | 1 | part: no test | LIST |
| Brainjack monster Clampede: board and figure | 1 | 1 | part: no test | LIST |
| Brainjack monster Bramblebat: board and figure | 1 | 1 | part: no test | LIST |
| Secret power cards of Cortexa | 8 | 8 | part: no test | LIST |
| Secret power cards of Clampede | 8 | 8 | part: no test | LIST |
| Secret power cards of Bramblebat | 8 | 8 | part: no test | LIST |
| New keep cards | 3 | 3 | part: no test | LIST |
| New use-at-once cards | 4 | 4 | part: no test | LIST |
| New one-use keyword cards | 17 | 17 | part: no test | LIST |
| Brainjack tokens | 8 or 10 | None | part: shops disagree; ours is a counter; no test | LIST |
| Gauge counters for the three monsters | 3 | 3 | part: no test | LIST |
| Player aid cards | 6 | 0 | missing: our rules page instead | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up | adds: every monster starts with 1 token | part: no test |  |
| After another monster's last roll | replaces: in seat order others may spend a token; the first to do so resolves that roll as its own | part: no test |  |
| Brainjacker turn | adds: does its own enter and buy steps, no end step | part: no test |  |
| Brainjacked monster | replaces: rolls again from scratch and plays the rest of its turn, no second start bonus | part: no test |  |
| Keywords | adds: lock-on: your claws go to one chosen monster; slink: others lose stars equal to your number score; venom: attacker loses as much as you; hardened: lose nothing; encore: extra turn with a drawback | part: no test |  |
| One-use cards | adds: bought like other cards, kept, used once, discarded | part: no test |  |
| Card mix | combination: new cards shuffled into the base deck, or only the new cards | part: no test |  |
| Secret powers box | combination: the three monsters need it for their cards; keyword secret cards act like one-use cards | part: no test |  |
| Official rule text | exception: full rule book to check every line above | not public: maker page answered 503, fan site refused (403) |  |

### Stray gifts (later promo cards and monsters) (2019, not built): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Gift card: keep, cost 5, 3 or more claws: draw 2 secret cards, keep 1 (needs Secret powers) | 1 | 0 | missing | LIST |
| Gift card from another game bundle | 1 | 0 | not public: effect not found (search, shops) | LIST |
| Gift monsters with board only, no cards | not public | 0 | not public: several names listed by shops; no complete list | FORUM |
| Video game edition gift monster (board and figure) | 1 | 0 | missing | LIST |
| Its secret power cards | 8 | 0 | not public: functions not found | LIST |
| Small later card sets | not public | 0 | not public: shop listings mention two more gift cards without text | FORUM |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Gift monsters | adds: play like base monsters; no own secret cards | missing |  |
