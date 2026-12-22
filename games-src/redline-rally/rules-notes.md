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
| any | Too few cards for the gear: fill with Heat, no move, gear 1, cards to the discard, draw (p. 7) | the same | same |

## The end
| Book | Ours | |
|---|---|---|
| First over the line after the last lap; in the same round the one furthest ahead, then the inside spot (p. 7) | the same; the inside spot decides now | fixed |
| No speed limits after the finish line (p. 7) | the same | same |
| No slipstream over the finish line or after it (p. 7) | the same | same |
| Cars that finished leave at the end of the round (p. 7) | the same | same |
| The race goes on until all are in. Help for the last cars goes by the number of cars that started (p. 7) | the same. Once I am home the rivals drive on by the same rules, but I see only the result | same |

## How long and how strong (simulated on the real circuits, `node sim-race.js check`)
| | |
|---|---|
| Red Canyon, 2 laps, 4 cars | winner after 18.6 rounds, last car after 20 |
| The others | 63 spaces x 2: 15.4 rounds, 60 x 2: 19.6, 54 x 3: 21.6 |
| On the clock | 15 to 23 s a round after Ready at the calm pace: about 6 minutes of driving, 8 to 13 with choosing. No race was shortened |
| Gears 1, 2, 3, 4 in % of all turns | careful person 23, 37, 33, 6; normal rivals 15, 37, 33, 15. On the 63-space circuit gear 4 alone is 24 to 26 |
| Careful person against 3 normal rivals (fair 25 %) | 28 % |
| Against 5 normal rivals (fair 17 %) | 17 % |
| Against 3 easy / 3 hard rivals | 72 % / 14 % |
| Random legal play | 0 % |
| Always the hint | 44 % |
The careful person is a small player written apart from the rivals' code: it looks one corner ahead and pays for speed when it is worth it.

## What the book does not say, or what is ours
- Names, drawings, drivers. The three short circuits.
- The spaces between the corners are counted on the printed board for the first circuit only; on the other three they are ours.
- "Typically 6 Heat and 3 Stress" (p. 3): the book says the board may differ. We use 6 and 3 on all four.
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
| Numbers on the 48 kinds | - | 41 read, 7 ours: 6, 15, 16, 29, 32, 41, 48 | 12 seen in BOOK pictures; the rest LIST, PAGE |
| 12 symbols: flip, pay heat, scrap, corner limit, cool, slipstream, drop stress, come back, salvage, quick play, full gas, one use; which are musts; a card that cannot be paid is replaced by a flip | cool, limit, stress | all 12 | BOOK |
| Reactions in any order after the car has moved | cooling, boost, bonus in a fixed order | any order in every race | BOOK |
| 6 weather tokens: car setup + effect in weather zones | 4 own weathers | 6, as published | BOOK effects, LIST pairs, SUM (one page said "1 stress less" for the cold token; the booklet has six different setups for six tokens and an article says "1 heat less": taken) |
| 12 road signs, one drawn per corner, six kinds; corner or sector | none | as published; two of each kind is ours | BOOK |
| Automated rivals: one shared card, line before each corner, limit + number or top speed, never over two corners, no slipstream, count for the last-place bonus | own pace decks | as published | BOOK |
| 10 rival cards | - | 2 as printed, 8 ours from the same two number rows | BOOK |
| 4 circuits: 69, 63, 60, 54 spaces; 2, 2, 2, 3 laps; limits 7 3 3 2 / 10 6 5 4 3 / 5 2 4 3 4 / 5 2 3 | 48, 56, 64 | the same four, own names and drawings; the three short ones are a named short practice | BOOK (first), LIST |
| Spaces between the corners | - | first circuit counted on the printed board (12, 21, 16, 8, 12; rival lines 10, 6, 6, 5 before the corners); the other three ours | BOOK |
| Season: 10 events in seasons of 3, 3 and 4 races, circuit order | 3 races, points only | as published | BOOK, LIST |
| Event rules | none | 6 published (e1 e3 e4 e7 e9, and that e2 is a speed record); e2's exact rule, e5 e6 e8 e10 ours. Setup numbers published for e1 only. Which race e3 and e9 belong to is our reading | BOOK, LIST |
| One new garage card per race, last on the grid may swap, grid by points, unused sponsor cards stay, one card kept for the next season | none | as published | BOOK |
| 35 sponsor cards, 5 kinds, 7 of each, one use; press corner | none | as published, firms ours | BOOK, LIST |
| Points 9 6 4 3 2 1; level: better place in the last race | same points, wins first | as published | BOOK |
| 37 stress cards in the box | unlimited | 37 in every race | LIST, PAGE |
| Up to 6 cars | 5 in the menu | 6 | BOOK |
| Start cards 0, 5 and one heat | same, called house values | confirmed | BOOK, PAGE |
Not verified: the 7 kinds above, copies per road sign, 8 rival cards, corner spacing of three circuits, five event rules, and the corner limit order of the 63-space circuit (taken as listed).
Reading of our own where the booklet is silent: an automated rival uses the corner limit with its road sign; it takes one of the three places of event e1 but no card.

Tests: full-test.js (published rules, each kind in 3 games, whole races and seasons), golden-test.js (60 basic races, unchanged event for event). Run of 22 Dec: 960 races, 0 stuck, 0 broken counts.
Rounds and win rates: see "How long and how strong" above.
Hard drivers against automated rivals, 3 against 3, 48 races: about 50 % each. Mixed drivers against them: the rivals win 340 where 167 would be fair, so easy and normal drivers are weaker than they are. Random taps: 0 of 64.
