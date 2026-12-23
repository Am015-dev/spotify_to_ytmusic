# redline-rally: what is in, what is missing (made by scripts/coverage.py)

### The base game (2022, always): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Circuits with their corners, limits, laps and rival lines | 4 | 4 | in | BOOK, LIST |
| Circuit cards (which corner has which press letter) | 4 | 4 | in | BOOK |
| Cars, mats and gear sticks in player colours | 6 | 6 | in | BOOK |
| Speed cards 1 to 4, three of each for 6 players | 72 | 72 | in | BOOK |
| Start cards (0, 5, one heat) for 6 players | 18 | 18 | in | BOOK |
| Stress cards in the box | 37 | 37 | in | BOOK |
| Heat cards in the box | 48 | 48 | in | BOOK |
| Regular garage cards (17 kinds, two of each) | 34 | 34 | in | BOOK, LIST |
| Advanced garage cards (31 kinds, two of each) | 62 | 62 | in | BOOK, LIST |
| Garage families | 12 | 12 | in | BOOK |
| Card symbols | 12 | 12 | in | BOOK |
| Weather tokens | 6 | 6 | in | BOOK |
| Road signs (6 kinds, two of each) | 12 | 12 | in | BOOK |
| Automated rival cards | 10 | 10 | in | BOOK, LIST |
| Event cards (3 seasons: 3, 3 and 4 races) | 10 | 10 | in | BOOK, LIST |
| Sponsor cards (5 kinds, 7 of each) | 35 | 35 | in | BOOK, LIST |
| Press markers | 2 | 2 | in | BOOK |
| Score pad (the season table keeps the points) | 1 | 1 | in | BOOK |
| Mats for seasons and automated rivals (piles lie in the race window) | 2 | 2 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up: 12 speed cards, 3 start cards and the stress of the circuit shuffled; heat of the circuit in the engine; gear 1; 7 cards |  | in | logic-test.js R1-R5, R77 |
| Set-up: grid by lot, two cars a row, filled from the front, behind the line |  | in | logic-test.js R7; full-test.js draft |
| An expert may take 1 or 2 of his own heat out |  | in | exp-test.js expert |
| First game: the first circuit, 1 lap |  | in | table-test.js first game |
| All choose gear and cards at the same time; then car by car from the front, each a whole turn |  | in | turn-test.js 2 cards |
| 1 Gear: one step free, two steps 1 heat, never three |  | in | turn-test.js 1 gear |
| 2 Cards: as many as the gear, face down, never heat |  | in | turn-test.js 2 cards |
| 3 Reveal: add up and drive at once; plus and stress flip to the next speed card 1 to 4 |  | in | turn-test.js 3 reveal |
| 3 Two cars a space; a full space pushes back; cars never stop a pass; the inside spot is ahead |  | in | turn-test.js 3 move |
| 4 Last car (last two from 5 cars): 1 further as speed, 1 cooling, never saved |  | in | turn-test.js 4 last car |
| 5 Reactions in any order, each one finished |  | in | full-test.js any order |
| 5 Cooling: 3 in gear 1, 1 in gear 2 |  | in | turn-test.js 5 react |
| 5 Boost once a turn, 1 heat, counts as speed |  | in | turn-test.js 5 react |
| 6 Slipstream: beside or right behind, 2 further, once, no speed, never over the finish line or after it |  | in | turn-test.js 6 slipstream |
| 7 Corners: each line by itself, 1 heat for each point too fast |  | in | turn-test.js 7 corners |
| 7 Spin: pay all, stop before the line, gear 1, 1 or 2 stress |  | in | turn-test.js 7 corners; full-test.js no sponsor after a spin |
| 8 Throw away any card but heat and stress |  | in | turn-test.js 8 discard |
| 9 Played cards away, draw to 7 |  | in | turn-test.js 9 refill |
| Empty deck: shuffle the discard at once, without the cards in play |  | in | logic-test.js R17, R21 |
| Too few cards: fill with heat, no move, gear 1 |  | in | turn-test.js 2 cards: too few |
| Nobody may look through a discard pile |  | in | exp-table-test.js only the top card is open |
| End: first over the line; same round: furthest, then the inside spot; no limits after the line |  | in | rules-test.js finish-tie |
| The race goes on until all are in; help for the last cars by the number that started |  | in | rules-test.js race-continues-until-all-finish |
| Garage: three rounds, one card per driver + 3, back, front, back; leftovers away; start cards stay out |  | in | full-test.js draft |
| Garage quick start: 3 regular cards by chance |  | in | full-test.js whole races, garage deal |
| Garage cards: regular, advanced or both |  | in | full-test.js counts |
| Musts: pay heat, scrap, corner limit, one use; a card that cannot be paid is replaced by a flip |  | in | full-test.js symbols |
| Options: cool, slipstream, drop stress, come back, salvage, quick play, full gas |  | in | full-test.js symbols |
| Brake cards: choose the speed after everything else is seen |  | in | full-test.js value |
| Automated rivals: one card a round; behind their line up to the corner, past it limit + number; never two corners; no heat, no slipstream |  | in | full-test.js rivals |
| Automated rivals count for the last-car bonus and get none |  | in | full-test.js six cars |
| Tougher automated rivals: top speed +1 or +2 |  | in | exp-test.js tougher automated rivals |
| Playing alone against automated rivals |  | in | full-test.js whole races |
| Weather: one token changes heat or stress before the race and acts in weather zones |  | in | full-test.js weather |
| Road signs: one per corner; six effects on a corner or on the part after it |  | in | full-test.js signs |
| Weather and signs are drawn before the garage |  | in | full-test.js season race |
| Season: events in order, one new garage card a race, the last on the grid may swap, leftovers back |  | in | full-test.js season |
| Season: grid by points; level: better place in the last race |  | in | full-test.js next grid |
| Season points 9 6 4 3 2 1; the best total wins |  | in | full-test.js jury, final show |
| Sponsor cards: into the hand, one use, kept for the next race; pile empty: shuffle the used ones |  | in | full-test.js a sponsor card leaves |
| Press corner: by slipstream or 2 over the limit with its sign, once a passage, not after a spin |  | in | full-test.js press |
| Next season: everybody keeps one garage card |  | in | full-test.js new season |
| A season of your own: circuits in any order, a random event on each |  | in | full-test.js whole seasons, own |
| Ten special events |  | in | full-test.js event rules |
| A season can be left and continued |  | in | exp-table-test.js season left and continued |
| Tournament mode: gears stay secret until each car reveals; two gears are paid at the reveal; a mistake is corrected by one card less or one flip more |  | in | exp-test.js tournament |

### The rain box (2024, on by default (circuits in the choice; cards and rules come with their circuit, a full race or a season)): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Circuits | 2 | 2 | in | BOOK |
| Circuit cards | 2 | 2 | in | BOOK, PHOTO |
| Car, mat and gear stick | 1 | 1 | in | BOOK |
| Speed cards | 12 | 12 | in | BOOK |
| Start cards | 3 | 3 | in | BOOK |
| Heat cards | 15 | 15 | in | BOOK |
| Stress cards | 5 | 5 | in | BOOK |
| Advanced garage cards 49 to 54, two of each | 12 | 12 | in | BOOK, LIST |
| Flooded spaces on Storm Bridge | 19 | 19 | in | BOOK, LIST |
| Sponsor cards (one new kind) | 7 | 7 | in | BOOK |
| Event cards | 4 | 4 | in | BOOK, LIST |
| New card symbol | 1 | 1 | in | BOOK |
| Score pad (the season table) | 1 | 1 | in | BOOK |
| Rival lines before the corners | 11 | 11 | in: two of them read from a photo of the board (23 Dec 2026): 5 and 9 spaces | BOOK, PHOTO |
| Arrows for automated rivals on Cactus Bend | 8 | 8 | in: read from a photo of the board (23 Dec 2026) | BOOK, PHOTO |
| Press letters on Cactus Bend | 5 | 0 | not public: its circuit card is in no public picture (publisher, shops, reviews, two more searches on 23 Dec 2026); event Safety Kerbs uses letter C = the limit 4 corner, counted as on the other cards | BOOK, PHOTO |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| One gear down is free, two cost 1 heat | exception: standing on water at the start of the round, any shift down costs 1 heat more: 1 or 2 | in | exp-test.js flooded road |
| 6 heat and 3 stress for each car | replaces: Storm Bridge 7 heat; Cactus Bend 2 stress | in | exp-test.js heat and stress of the circuit |
| Heat comes back to the engine only from the hand | adds: deep cool: up to # heat from the discard, in the reactions, also where cooling is forbidden | in | exp-test.js deep cool |
| The press gives one sponsor card | replaces: event World Tour: two | in | exp-test.js e11 |
| Slipstream in every gear | exception: event Storm Front: only in gear 3 or 4 | in | exp-test.js e12 |
| Heat is never thrown away | exception: event Safety Kerbs: allowed in step 8 | in | exp-test.js e13 |
| The last cars get help | removes: event Cloudburst: no help | in | exp-test.js e14 |
| A race has at most 6 cars | replaces: one car more (tangerine); 7, 8 or 9 with several boxes; still two cars a space and the last two get help | in | exp-test.js 6 to 9 cars |
| One road sign for every corner | exception: a chicane (two lines, same limit) draws one sign: a corner sign counts for both lines, a sign for the part after it starts at the exit | in | exp-test.js chicane sign |
| Each corner line is paid by itself | adds: the same in a chicane; a spin at the exit stops before the exit | in | exp-test.js chicane heat |
| The press stands at a corner | exception: at a chicane always at the exit line | in | exp-test.js press at a chicane |
| Automated rivals never cross two corners at once | exception: starting on a marked space they may cross one more line for each mark; also on Foxmoor Park | in | exp-test.js aggressive rivals |
| A season has 3 or 4 races of the base events | adds: season 4: four new events | in | exp-test.js season 4 |

### The tunnel box (2025, on by default (same as the rain box)): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Circuits | 2 | 2 | in | BOOK |
| Circuit cards | 2 | 2 | in | BOOK, PHOTO |
| Car, mat and gear stick | 1 | 1 | in | BOOK |
| Speed cards | 12 | 12 | in | BOOK |
| Start cards | 3 | 3 | in | BOOK |
| Heat cards | 9 | 9 | in | BOOK |
| Stress cards | 6 | 6 | in | BOOK |
| Advanced garage cards 55 to 60, two of each | 12 | 12 | in | BOOK, LIST |
| Tunnel spaces on Blackrock Pass | 36 | 36 | in | BOOK, LIST |
| Sponsor cards (one new kind) | 7 | 7 | in | BOOK |
| Event cards | 4 | 4 | in | BOOK, LIST |
| New card symbol | 1 | 1 | in | BOOK |
| Score pad (the season table) | 1 | 1 | in | BOOK |
| Arrows for automated rivals on Dune Ring | 6 | 6 | in: photos of the board show no arrows on the spaces that were hidden before (23 Dec 2026) | BOOK, PHOTO |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Cards may be thrown away in step 8 or by a symbol | exception: in a tunnel no card goes from the hand to the discard, whatever allows it; cooling and scrap still work | in | exp-test.js tunnel |
| Extra spaces come from speed or slipstream | adds: draft: up to # spaces over empty road to right behind a car; no speed, no slipstream, may cross the finish line; symbols one by one or added up | in | exp-test.js draft |
| Throw away as many cards as you like | replaces: event White Knuckles: at most one | in | exp-test.js e15 |
| The press likes slipstreams and high speed | replaces: event Wave to the Crowd: only slower than the limit | in | exp-test.js e16 |
| Stress is never thrown away | exception: event Lights Out: allowed in step 8, never in a tunnel | in | exp-test.js e17 |
| Heat stays in the race | replaces: event Boiling Point: one lap more, one heat leaves the race after each lap | in | exp-test.js e18 |
| A race has at most 6 cars | replaces: one car more (orchid); 7, 8 or 9 with several boxes; still two cars a space and the last two get help | in | exp-test.js 6 to 9 cars |
| One road sign for every corner | exception: a chicane (two lines, same limit) draws one sign: a corner sign counts for both lines, a sign for the part after it starts at the exit | in | exp-test.js chicane sign |
| Each corner line is paid by itself | adds: the same in a chicane; a spin at the exit stops before the exit | in | exp-test.js chicane heat |
| The press stands at a corner | exception: at a chicane always at the exit line | in | exp-test.js press at a chicane |
| Automated rivals never cross two corners at once | exception: starting on a marked space they may cross one more line for each mark; also on Foxmoor Park | in | exp-test.js aggressive rivals |
| A season has 3 or 4 races of the base events | adds: season 5: four new events | in | exp-test.js season 5 |

### The gravel box (2026, on by default (same as the rain box)): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Circuits | 2 | 2 | in | BOOK |
| Circuit cards | 2 | 2 | in | BOOK, PHOTO |
| Car, mat and gear stick | 1 | 1 | in | BOOK |
| Speed cards | 12 | 12 | in | BOOK |
| Start cards | 3 | 3 | in | BOOK |
| Heat cards | 15 | 15 | in | BOOK |
| Stress cards | 5 | 5 | in | BOOK |
| Advanced garage cards 61 to 66, two of each | 12 | 12 | in | BOOK, PHOTO |
| Gravel spots on Ochre Valley (9 full spaces, 21 outside spots) | 39 | 39 | in | PHOTO |
| Sponsor cards (one new kind) | 7 | 7 | in | BOOK |
| Event cards | 4 | 4 | in | BOOK, LIST |
| New card symbol | 1 | 1 | in | BOOK |
| Score pad (the season table) | 1 | 1 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Step 9: played cards away, draw | adds: standing on a gravel spot: 1 heat from the engine to the discard, if there is one | in | exp-test.js gravel |
| 6 heat for each car | replaces: Ochre Valley 7, Ironwood Ring 5 | in | exp-test.js heat and stress of the circuit |
| One slipstream a turn | exception: slipstream again: one more for each symbol when the last one ends beside or behind a car; bonuses count again | in | exp-test.js slipstream again |
| Slipstream is 2 + bonuses | replaces: event Narrow Streets: 1 less | in | exp-test.js e19 |
| Stress starts in the deck | replaces: event Easy Start: in the discard | in | exp-test.js e20 |
| Sponsor cards come from the press | adds: event The Crowd Roars: also for the first two cars over corner B in every lap | in | exp-test.js e21 |
| Heat and stress are given | replaces: event Ask the Mechanics: in grid order everybody chooses 1 of each more or 1 of each less | in | exp-test.js e22 |
| A race has at most 6 cars | replaces: one car more (ivory); 7, 8 or 9 with several boxes; still two cars a space and the last two get help | in | exp-test.js 6 to 9 cars |
| One road sign for every corner | exception: a chicane (two lines, same limit) draws one sign: a corner sign counts for both lines, a sign for the part after it starts at the exit | in | exp-test.js chicane sign |
| Each corner line is paid by itself | adds: the same in a chicane; a spin at the exit stops before the exit | in | exp-test.js chicane heat |
| The press stands at a corner | exception: at a chicane always at the exit line | in | exp-test.js press at a chicane |
| Automated rivals never cross two corners at once | exception: starting on a marked space they may cross one more line for each mark; also on Foxmoor Park | in | exp-test.js aggressive rivals |
| A season has 3 or 4 races of the base events | adds: season 6: four new events | in | exp-test.js season 6 |
| Boxes 1 to 3 together | combination: every card on every circuit, piles and stress add up, up to 9 cars; no box prints an exception for another one | in | exp-test.js all boxes |

### The rivals box (2026, on by default (automated rivals in a full race or a season; its sponsor cards in a season)): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Automated rival cards (three packs, 12 colours, with stars) | 36 | 36 | ours: numbers 9 to 20 once for every colour, corner numbers and stars as on nine photographed cards; six of the twelve rows are read, how the other six fall together is ours. The list is not public (EXPANSION-RULES.md) | BOOK, PHOTO |
| Ability cards | 36 | 36 | ours: all abilities of the book; six pairs seen in photos are in; the shares of the other 30 cards are ours. The list is not public | BOOK, PHOTO |
| Sponsor cards | 21 | 21 | in: three kinds, seven of each; firms are our names | BOOK, PHOTO |
| Rival marker cards | 12 | 12 | ours: the names of the two arch-rivals stand in the race info and on their page, instead of a card | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| One pack of rival cards | replaces: six levels made from three packs | in | redline-rally/rivals-test.js: packs of the six levels; stars |
| Automated rivals get no last-car help | replaces: they drive 1 further | in | redline-rally/rivals-test.js: last car |
| Automated rivals only follow their card | adds: a star gives the ability of the round, or 1 space | in | redline-rally/rivals-test.js: star abilities |
| All automated rivals are alike | adds: two named rivals get one more ability; in a season the two best ones from race 2 on | in | redline-rally/rivals-test.js: arch-rivals |
| Automated rivals never slipstream or draft | exception: some abilities allow it: slipstream 2, draft up to 3 | in | redline-rally/rivals-test.js: draft, slipstream, reckless, throttle |
| A full space holds two cars and pushes back | exception: some rivals block a whole space or are never blocked | in | redline-rally/rivals-test.js: impede, nimble |
| At most 5 automated rivals | replaces: up to 12 cars | in | redline-rally/rivals-test.js: up to 12 cars |

### Promo circuits and cards (2026, not public, not offered): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Promo circuits, promo cards | unknown | 0 | not public: none found on the publisher's pages, in shops, reviews or two searches | LIST |
