# Redline Rally: the rules, book beside ours (own words)

BOOK = the publisher's basic rule booklet, version 1.1, read in full on 22 Dec 2026, line by line beside the engine. Page numbers are the booklet's.
"same" = ours already did this before 22 Dec, evening. "fixed" = it did not; it does now. There is no UNSURE row; what the book does not say is listed at the end.

## What the Play button starts
| Book | Ours before | Ours now | |
|---|---|---|---|
| First circuit of the box: 69 spaces, corners 7, 3, 3, 2 (p. 3) | a circuit of our own, 48 spaces, 8 corners | Red Canyon: 69 spaces, corners 7, 3, 3, 2 | fixed |
| 2 laps, as printed on the board (p. 3) | 1 lap | 2 laps | fixed |
| Very first game: the same circuit, 1 lap (p. 3) | a practice loop, then a short circuit | the same circuit in four parts, the last one is the 1 lap race | fixed |
| 1 to 6 drivers (p. 1) | 3 cars, easy | 4 cars, normal; 1 to 5 rivals in the options | fixed |
| Grid behind the line, places by lot, filled from the front (p. 3) | grid on and after the line | behind the line, by lot | fixed |
| Four circuits in the box (p. 2) | behind "Full race" | they are the circuit choice; our three short ones are a named "short practice" | fixed |

## Set-up
| Book | Ours | |
|---|---|---|
| 12 basic cards each: 1, 2, 3, 4, three of each (p. 2, 3) | the same | same |
| 3 start cards each: a 0, a 5 and one Heat, shuffled into the deck (p. 7) | the same, on by default | same |
| 3 Stress cards in the deck, 6 Heat in the engine (p. 3) | the same | same |
| 37 Stress cards in the box (p. 2) | 37 in every race; before, the basic race never ran out | fixed |
| Gear 1, 7 cards in hand (p. 3) | the same | same |
| Tip: experienced drivers may remove 1 or 2 of their own heat (p. 3) | no switch for it: it is advice for a mixed table, the rivals have easy, normal and hard | left out |

## A round
| Step | Book | Ours | |
|---|---|---|---|
| all | Gear and cards at the same time, then car by car from the front, each finishes its whole turn (p. 4) | rivals choose before I can show them anything; cars go one after the other | same |
| all | Two cars on one space: the one on the inside is ahead for all purposes (p. 5) | before, the one who came first was ahead, also from the outside; now the inside spot decides | fixed |
| 1 Shift | One gear free, two gears for 1 Heat, never three (p. 4, 7) | the same | same |
| 2 Play | As many cards as the gear, face down, any card but Heat (p. 4) | the same | same |
| 3 Reveal and move | Add the values and move the car at once (p. 5) | before, the car moved in the engine only after the boost; now it moves on the reveal | fixed |
| 3 | A Stress card flips the deck until a basic card 1 to 4 shows; the others go to the discard (p. 5) | the same; 0, 5, Heat and Stress do not count | same |
| 3 | The spot nearest the race line, if it is free (p. 5) | the inside spot is taken when free | fixed |
| 3 | Cars never stop you from passing. A full space: the first free one behind it (p. 5) | the same, two cars on a space | same |
| 4 Last car | The last car, or the last two with 5 or more cars, gets 1 further (counts as speed) and 1 extra cooling, each if wanted, never saved (p. 5) | before, the cooling came by itself; now two buttons of their own | fixed |
| 5 React | All symbols in ANY order, each done completely (p. 5) | before, cooling by itself, then the boost question, then the last-car question; now one step with all of them and one Done | fixed |
| 5 | Cooling: 3 in gear 1, 1 in gear 2, from the hand to the engine (p. 6) | the same numbers, now my choice | fixed |
| 5 | Boost: once a turn in any gear, 1 Heat, flip to the next basic card, drive on, counts as speed (p. 6) | before, some boosts that would spin me were not offered; now every legal one is | fixed |
| 6 Slipstream | Beside a car or right behind one: 2 spaces further if wanted, once, no speed; if full, the first free space behind (p. 6) | the same; before, one that would spin me was not offered | fixed |
| 7 Corners | Every corner line crossed this turn: pay 1 Heat for each point above its limit, one corner after the other (p. 6) | the same | same |
| 7 | Not enough Heat: pay all, stop before that corner, gear 1, take 1 Stress in gear 1 or 2, 2 Stress in gear 3 or 4 (p. 6) | the same | same |
| 8 Discard | Any cards but Stress and Heat (p. 6) | the same | same |
| 9 Draw | Played cards to the discard, draw to 7 (p. 6) | the same | same |
| any | Deck empty: shuffle the discard at once; cards lying in front of me stay out (p. 6) | the same | same |
| any | Too few cards for the gear: fill with Heat, no move, gear 1, cards to the discard, draw (p. 7) | the same; before, a two-gear shift in such a turn cost no heat, now its 1 Heat is paid first (step 1 comes before step 2) | fixed |

## The end
| Book | Ours | |
|---|---|---|
| First over the line after the last lap; in the same round the one furthest ahead, then the inside spot (p. 7) | the same; the inside spot decides now | fixed |
| No speed limits after the finish line (p. 7) | the same | same |
| No slipstream over the finish line or after it (p. 7) | the same | same |
| Cars that finished leave at the end of the round (p. 7) | the same | same |
| The race goes on until all are in. Help for the last cars goes by the number of cars that started (p. 7) | the same. Once I am home the rivals drive on by the same rules, but I see only the result | same |

## The turn, step by step (22 Dec, evening; `node turn-test.js`, one block of checks per step)
| Step | What differed |
|---|---|
| 1 gear | a two-gear shift was free when the cards then ran short; fixed |
| 2 cards, 3 reveal and move, 4 last car, 5 reactions, 6 slipstream, 7 corners, 8 throw away, 9 refill | nothing |

## How long and how strong (simulated on the real circuits, `node sim-race.js check`)
| | |
|---|---|
| Red Canyon, 2 laps, 4 cars | winner after 18.6 rounds, last car after 20 |
| The others | 63 spaces x 2: 16.2 rounds, 60 x 2: 19.1, 54 x 3: 22.7 (winner; 4 cars, 300 races each, corners on their published spaces) |
| On the clock | 15 to 23 s a round after Ready at the calm pace: about 6 minutes of driving, 8 to 13 with choosing. No race was shortened |
| Gears 1, 2, 3, 4 in % of all turns | careful person 23, 37, 33, 6; normal rivals 15, 37, 33, 15. On the 63-space circuit gear 4 alone is 18 to 24 |
| Careful person against 3 normal rivals (fair 25 %) | Red Canyon 28 %, Foxmoor 21, Riviera 16, Lagoon 16 |
| Against 5 normal rivals (fair 17 %) | 17 % |
| Against 3 easy / 3 hard rivals | 72 % / 14 % |
| Random legal play | 0 % |
| Always the hint | Red Canyon 45 %, Foxmoor 43, Riviera 40, Lagoon 45 |
The careful person is a small player written apart from the rivals' code: it looks one corner ahead and pays for speed when it is worth it.

## What the book does not say, or what is ours
- Names, drawings, drivers. The three short circuits.
- Nothing on the four circuits' spaces: length, laps, limits, corner lines and rival lines are the published ones (checked by script, 22 Dec, evening).
- 6 Heat and 3 Stress on all four circuits: published for each of them.
- Cooling is all or nothing per button (the book: up to the number). Nobody gains by cooling less, and not cooling at all is Done.

## Gate A, 22 Dec 2026: the advanced half of the box
Source kinds. BOOK = the publisher's own advanced rule booklet and basic rule booklet, both read in full, pictures included. LIST = component lists and player pages, read only through a search engine's
summaries (the pages themselves refused an automated reader). PAGE = a public article read directly. SUM = follows from the others. "Ours" = made by us, marked in the data (pub 0, or the comment beside it).
| Published | Ours before | Ours now | Source |
|---|---|---|---|
| Garage: 3 rounds of open drafting, one card per driver + 3; back to front, front to back, back to front; leftovers away; start cards stay out | pick 3 of 6 own kinds, start cards stayed in | as published | BOOK |
| 34 regular + 62 advanced cards | 24 | 34 + 62 | BOOK |
| 48 numbered kinds, two of each; 1-17 regular, 18-48 advanced | 6 kinds, 4 of each | same | LIST |
| 12 families: four-wheel drive, body, brakes, cooling, revs, spare heat, fuel, pedal, suspension, tyres, turbo, wings | none | all 12 | BOOK |
| Numbers on the 48 kinds | - | all 48 as published. The 41 read before were all right; of our 7 own ones 6 was right by luck, 15 16 29 32 41 48 are replaced | CODE, 12 also in BOOK pictures |
| 12 symbols: flip, pay heat, scrap, corner limit, cool, slipstream, drop stress, come back, salvage, quick play, full gas, one use; which are musts; a card that cannot be paid is replaced by a flip | cool, limit, stress | all 12 | BOOK |
| Reactions in any order after the car has moved | cooling, boost, bonus in a fixed order | any order in every race | BOOK |
| 6 weather tokens: car setup + effect in weather zones | 4 own weathers | 6, as published | BOOK effects, LIST pairs, SUM (one page said "1 stress less" for the cold token; the booklet has six different setups for six tokens and an article says "1 heat less": taken) |
| 12 road signs, one drawn per corner, six kinds, two of each; corner or sector | none | as published | BOOK, CODE |
| Automated rivals: one shared card, line before each corner, limit + number or top speed, never over two corners, no slipstream, count for the last-place bonus | own pace decks | as published | BOOK |
| 10 rival cards | - | all 10 as published | CODE, 2 also in BOOK |
| 4 circuits: 69, 63, 60, 54 spaces; 2, 2, 2, 3 laps; limits 7 3 3 2 / 10 6 5 4 3 / 5 2 4 3 4 / 5 2 3 | 48, 56, 64 | the same four, own names and drawings; the three short ones are a named short practice | BOOK (first), LIST |
| Corner lines on spaces 12 33 49 57 / 15 30 37 43 48 / 12 20 27 39 47 / 10 19 26; rival lines on 2 27 43 52 / 2 21 30 37 43 / 4 15 20 33 40 / 2 14 20 | - | as published on all four | CODE, the first also counted on the printed board |
| Season: 10 events in seasons of 3, 3 and 4 races, circuit order | 3 races, points only | as published | BOOK, LIST |
| Event rules, sponsor cards at the start, press corners | none | all 10 as published | CODE |
| One new garage card per race, last on the grid may swap, grid by points, unused sponsor cards stay, one card kept for the next season | none | as published | BOOK |
| 35 sponsor cards, 5 kinds, 7 of each, one use; press corner | none | as published, firms ours | BOOK, LIST |
| Points 9 6 4 3 2 1; level: better place in the last race | same points, wins first | as published | BOOK |
| 37 stress cards in the box | unlimited | 37 in every race | LIST, PAGE |
| Up to 6 cars | 5 in the menu | 6 | BOOK |
| Start cards 0, 5 and one heat | same, called house values | confirmed | BOOK, PAGE |
CODE = the public source of the licensed online version of the game, read 22 Dec 2026, facts and numbers only, compared with `src/data.js` by script: 0 differences in 4 circuits, 48 garage kinds, 5 sponsor
kinds, 10 rival cards, 10 events. It is the first printing: it holds the same 12 cards and 2 rival cards as the pictures of the first booklet, and the 41 kinds we had read. The list of a later printing (25 of 48 alike) is not used.
Readings that are still ours: events e4 and e10 name a press corner past the last corner of their three-corner circuit; counted on from the first one, as the online version does (corner 2 and corner 1).
"Pass 3 cars" (e8) = 3 cars stand on the spaces between where the turn began and where it ended, as the online version counts. A car that spins in e10 leaves the track at once and takes the last free place.
Left out: a new hand for 1 heat before the race. The online version has it, the first printing's booklet does not.
Reading of our own where the booklet is silent: an automated rival uses the corner limit with its road sign; it takes one of the three places of event e1 but no card.

Tests: full-test.js (published rules, each kind in 3 games, whole races and seasons), golden-test.js (60 basic races, unchanged event for event). Run of 22 Dec: 960 races, 0 stuck, 0 broken counts.
Rounds and win rates: see "How long and how strong" above.
Hard drivers against automated rivals, 3 against 3, 48 races: about 50 % each. Mixed drivers against them: the rivals win 340 where 167 would be fair, so easy and normal drivers are weaker than they are. Random taps: 0 of 64.
