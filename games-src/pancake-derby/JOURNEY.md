# Pancake Derby: the journey "Who Took the Golden Pancake?"

**The question, first minute:** the prize of the derby has gone from under its glass bell. One golden drop is left. Who took it?
**The truth:** nobody. It knocked, Gus lifted the bell, and it walked. It is Honey, who has run in every race you have bet on: the drops you followed were made while you were watching.
**What changes:** I set out to bring a prize back. At the end I leave the bell behind, and the prize is a long table where everybody eats.

## People
| Who | Wants | Flaw | Speaks |
|---|---|---|---|
| You | to find the golden pancake | looks under stoves, not at the track | short, asks |
| Gus, guard of the prize (the funny one) | that nobody asks about last night | hides it behind food | grandly, with a full mouth |
| Dot, boss 1 | to know who is first | never looks behind the first; learns it, and cannot stop | counts |
| Baz, boss 2; the one who changes | a quiet kitchen | cannot run, so nobody shall | short and cross |
| Nell, boss 3 | to have known it | decides at six in the morning | in verdicts |
| Ivy, boss 4 | what you want | has never had an own wish | repeats you |
| Theo, Mim | a nice colour; to be sure | bets by looks; checks twice | dreamy; in checks |
| Honey | to run | leaves drops | cheerfully |

## Early and late
- The drops always lie beside the track, always after a race (opening, 1, 4, before 6). "It must be somebody who was at the race" (Gus, before 6).
- Shoes: eggs have no feet (6), a footprint with a heel (8), new laces (after 15). Gus walks off whenever somebody comes near the truth (3, 8, after 10).
- "In every picture something yellow, just leaving" (12). The warm chair (17). Hop, hop, hop behind the arch (19).
- Twist 1 after stop 10 (half way): marks on the inside of the bell, it walked. Twist 2 after stop 16 (four fifths): Gus lifted the bell.

## The place, and what grows
One table that does not end: breakfast table, kitchen floor, market, night fair, from morning to night, one runner of cloth as the road. Golden syrup shows how far I am.
Every race won puts one dish beside the road, and the beaten rival stands at the stop: twenty dishes are the long breakfast of the last scene. No market: it would be a list of numbers.

## Bosses: a habit that is seen and can be used
| Boss | Habit (src/journey-rules.js) | How to beat it |
|---|---|---|
| Dot | always takes the ticket of the leader | take that ticket first, or bet on who catches up |
| Baz | always keeps crumbs in front of the leader | bet on the one behind |
| Nell | lays both race bets at once | early bets pay more: lay yours too, on more news than the first throw |
| Ivy | takes a ticket on whatever I bet on last | bet on a bad one last, and Ivy follows |

## Difficulty
One number a stop and level: how many coins a rival may misjudge a move (`setup.noise`; the quick game: Easy 2.5, Normal 0.5). Dice and rules are the same for everybody.
Two stops are the goal "win from behind" (9 and 18): the rivals start with more coins; the card says how many. All others start equal.
The tried seat is a sensible beginner: misjudges by about 1.2 coins, knows the goal. `node journey-sim.js 100`.

| stop | rival | seats | goal | Easy | Medium | Hard |
|---|---|---|---|---|---|---|
| 1 | Theo | 3 | Have the most coins. | 90 | 76 | 68 |
| 2 | Mim | 3 | Have the most coins after two legs. | 92 | 80 | 70 |
| 3 | Gus | 4 | Be 1st or 2nd in coins. | 91 | 82 | 68 |
| 4 | Theo | 4 | Have the most coins. | 91 | 76 | 61 |
| 5 boss | Dot | 4 | Be 1st or 2nd, and ahead of Dot. | 92 | 74 | 60 |
| 6 | Mim | 4 | Earn 2 coins with your napkin, and be 1st or 2nd. | 84 | 67 | 52 |
| 7 | Theo | 5 | Be 1st or 2nd in coins. | 84 | 74 | 64 |
| 8 | Dot | 4 | At most 3 wrong tickets, and be 1st or 2nd. | 83 | 71 | 52 |
| 9 | Gus | 4 | Be 1st or 2nd in coins. | 84 | 66 | 50 |
| 10 boss | Baz | 5 | Have the most coins. | 78 | 63 | 44 |
| 11 | Mim | 6 | Be 1st or 2nd in coins. | 82 | 66 | 48 |
| 12 | Theo | 5 | Take one photo that pays, and be 1st or 2nd. | 68 | 59 | 42 |
| 13 | Dot | 4 | Have the most coins. | 77 | 60 | 43 |
| 14 | Baz | 7 | Be among the first 3 in coins. | 68 | 52 | 38 |
| 15 boss | Nell | 4 | Have the most coins. | 60 | 49 | 36 |
| 16 | Gus | 4 | At most 4 wrong tickets, and have the most coins. | 64 | 55 | 40 |
| 17 | Mim | 8 | Be among the first 3 in coins. | 67 | 48 | 34 |
| 18 | Baz | 4 | Be 1st or 2nd in coins. | 56 | 47 | 34 |
| 19 | Nell | 5 | Have the most coins after two legs. | 66 | 48 | 35 |
| 20 boss | Ivy | 4 | Have the most coins. | 54 | 40 | 31 |

Won by that seat, in %. 400 games a stop on Medium, 200 on Easy and Hard, on seeds not used for tuning; chance error about 2.5 and 3.5 points.
Five stops (2, 7, 12, 13, 20), then stop 19 and single cells, missed the first time; they were retuned and measured again on new seeds. The other cells are from the first full check.
Random moves in my seat, 60 games each: 0 to 2 % on Medium (stops 1, 2, 3, 5, 14, 17), 0 and 10 % on Easy (stops 1, 2).
