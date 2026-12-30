# Crumb Robbery: the Midnight Coach (x1), 30 Dec

His sentence: "Crumb robbery has no journey and tutorial also include any expansion" (12:20). The expansion: built and playable in the source, not published. Journey and tutorial: other workers.

## Missing or weak, first
1. **5 of the 13 round cards are not in.** Their turn signs are in none of the publisher's files or open photos: 4 for 2 to 4 seats (tired horses, cocoa for the Inspector, angry Goose, one without an event) and 1 for 5 and 6 seats. Not guessed. So with 2 to 4 seats only one new round card and three stations come up. A photo of these five cards from his box closes it: one line each in `boxes/x1.js`.
2. **Teams of two** (printed in the same rule book, listed by the publisher as a mode of its own) is not built. It stands as its own row "team" in `coverage.json`.
3. **x1 with x2 together** runs without a fault, but the page does not offer the pair: the special rules for both together are not all built.
4. A guest-first plan won 15 %, a stay-on-the-train plan 12 % (120 games each, one of four seats). The computer's own free mix won 28 % (80 games). Never entering the coach at all and never riding won 7 %.
5. **The switch stands on x3, not on x1**, because one shared choice holds one extra box and its first value was x3. One word in `src/game.js` (`box: 'x3'`) changes it: for the coordinator.
6. The hint (`?`) was not measured with this box; law 1 and 2 numbers in `laws.json` are still those of the base box.
7. Trains of 3 and 5 cars: the coach's place is worked out, but not looked at (their pictures came in the last minutes); six cars: scene x1-six, green.
8. No judge and no person has seen it. No real phone. Moves (ride, Goose thrown off, coach rolling) were not looked at as strips.
9. On the laptop the coach covers the lower edge of the car it stands beside.

## In
- Arrival on horseback in secret, Ride card, coach in and on, 8 guests with ransom and nuisance, the Goose and her tin, 5 + 1 flasks, "all at once" turns, keep sign, 7 events and stations, two raccoons each.
- Chosen in New game or under Boxes, one extra box at a time; off in Learn to play and the journey; what is new is said once, before the first game with it; Rules has its part.
- Pieces traced by the same light as the train (`real/coach.h`, `sh real/make.sh <raw> coach`, 100 s).

## Our reading where the book is silent
- The Goose arriving on somebody's roof (thrown off, or at the round end) counts as meeting her.
- No Kickback between the inside of the coach and the car: there is no direction.
- A sweep to the last car (low lamp) does not run past the Goose; only its end counts.
- Hush may not hide a card in an "all at once" turn.
- Escape with two raccoons each: the pair is in the race if one of them got away.

## Checks
| What | Result |
|---|---|
| `boxes/x1-test.js` (each rule red first) | 81 passed |
| Base `rules-test.js`, `boxes/x2-test.js`, `boxes/x3-test.js` | 85, 53, 14 passed |
| `boxes/x1-show-test.js`: table's picture = engine after every step, 150 games | 18,267 steps, 0 different |
| Random games, every piece counted after every touch | 200 each for 2, 3, 4, 5, 6 seats, 0 errors; with x2 and x2s 200 each, 0 errors |
| Random against Normal / Easy, 4 seats, 40 games each | 0 % / 0 % |
| Scenes x1-* at 402x874, 375x553, 2048x1146 | all 13 green (39 of 39 before the merge with x2, x3 and the journey; after it each scene green again on every size, `x1-boxes` new) |
| Base scenes after the change of the table | green on the phone (cr-*, learn-grab, cars, x2-*, x3-*). `x2-late` was red once on the busy machine, then green twice |
| `coverage.py` | file accepted; x1: 40 of 40 rules, 10 of 12 things in, 0 missing, 0 part, 2 not public |
| After the last merge, 402x874 only | 15 of 15 (x1-arrive, ride, goose, six, boxes, end; learn-grab; cr-*) |

## The 15 rules
| Rule | | Proof |
|---|---|---|
| 1 skills first | yes | loaded; i-have-adhd read as a file |
| 2 owner's words first | yes | the expansion can be played; see first line |
| 3 four laws | no | random 0 %, nothing missing or part; eye and next not measured with the box |
| 4 measure, change, measure | yes | tests and scenes red, then green |
| 5 no trick repair | yes | rules in engine.js and boxes/x1.js |
| 6 tests at machine speed | yes | no game played on the page |
| 7 loops | yes | two rounds |
| 8 faults first | yes | this file |
| 9 3D method | yes | same tracer, same night light, real/coach.h |
| 10 camera first | yes | same camera and scale as the train; raccoons stand in and on it |
| 11 twelve passes | does not apply | the set was not changed |
| 12 no flat colour | yes | paint, wood, brass, cloth of the train; picture 7 |
| 13 references | does not apply | only for rules and counts |
| 14 weight of movement | no | moves built, strips not looked at |
| 15 every button answers | yes | scenes x1-*: each touch changes the engine |

## PICTURES
1-arrival.webp | arrival, first choice | all raccoons still ride and are not seen; only the line says it is you
2-my-plan.webp | my plan with a Ride card | five cards are narrow; "nobody" covers part of Shove
3-ride.webp | where to ride, small phone | the name "Car 3" lies over "You"
4-guest.webp | which guest | "You" covers the plate "Beside car 2"
5-goose.webp | Goose or rival | too near for a finger on the train, so the choice is below: a long way for the eye
6-flee.webp | fleeing from the Goose | the line breaks into two
7-laptop.webp | laptop, my plan | coach covers the sill of car 2; the 1000 of its tin floats at its side
8-result.webp | everybody caught | prize line lists all four names for 0 hits
