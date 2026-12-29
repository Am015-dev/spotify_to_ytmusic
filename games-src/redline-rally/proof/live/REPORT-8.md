# Redline Rally, round 8: heat as one thing on the car, parts 3 and 4, first ordinary race (29 Dec). NOT PASSED
1. **NOT PASSED. Last judge: heat 6 (5 before), pace 5, boost show 5, part 3 "why" 3.** 7 is needed everywhere.
2. Worst: the slipstream part taught the opposite: its first offer cost 6 heat, and in 6 of 9 first games none came at all. Since then it is shown once when part 3 begins (8.6 s, Skip) and the first real offer costs at most 2. No judge has seen that.
3. Heat is now six burning stacks on the back of the car, one for each heat left; the dashboard shows the same row. Both judges linked the two only after the text "your car loses a fire".
4. In an ordinary race all rivals between two moments of mine now drive together. 39 s between two gear choices before; now at most 7.6 s from a tap to the next choice (2 seeds, 5 rounds). "One by one" stays in Settings.
5. Seen by nobody new: the slipstream show and everything in OPEN 58, among it the Heat card that flies to the car.

Play it: `games/test/redline-near/`. The live game was not touched.

## Marks
| question | judge 1 | judge 2 |
|---|---|---|
| heat | 5 | 6 |
| part 3: what do I do, why, what happened, play on | 7, 4, 5, 6 | 6, 3, 4, 4 |
| part 4 | 6, 4, 6, 5 | 6, 5, 4, 6 |
| first ordinary race | 6, 4, 5, 5 | 6, 5, 6, 6 |
| pace | 4 | 5 |
| boost show | 4 | 5 |

Two fresh judges, by 8 pictures and lists of lines with times, not in motion. Each part was recorded alone; judge 1 took that for a fault ("6 heat again").

## What was wrong, and what was repaired
| cause | repaired | proof |
|---|---|---|
| heat was a number and a thermometer that filled while heat ran out | stacks on the car, same row on the dashboard and at the rivals | `qa/heat.cjs`: stacks, points and number equal at 6, 4, 3, 0 |
| the panel "Discard pile" lay on my car while the first heat was paid | gone, the fire goes out in the open | heat-paid-back-8.jpg |
| "cools" gives heat back: runs backwards | "take back heat", "a fire burns again" | judge 2 no longer names it |
| rivals one by one in an ordinary race | together, one line | `PLAIN=1 qa/waits.cjs` |
| a boost that spins stood first | stands last; the same for the slipstream | race-choice-8.jpg |
| empty engine said nothing in an ordinary race | "No heat left: stay within the limits" and the way back | not seen by a judge |
| near-check red since round 6 | the check asked too late | 6 of 6 |

Rules of play unchanged: golden-test, 60 races the same.

## PICTURES
- heat-paid-back-8.jpg | heat paid, card on its way back, fire lights | left: the flame points away from the lens and is small; the car stands low
- heat-6-3-0-8.jpg | 6, 3 and 0 heat on the start line | at the start the fires are 6 points apart, hard to count
- heat-laptop-8.jpg | laptop, heat being paid | my car stands behind the blue one, its row is a third of the blue car's size
- slip-8.jpg | the new slipstream show, 2 further | the car I passed is out of the picture, so the reason cannot be seen
- boost-8.jpg | boost before a slow corner, seen from the side | the stacks stand in one line and cannot be counted
- race-choice-8.jpg | first choice of an ordinary race | three buttons, up to four lines each; no sum
- swap-8.jpg | swapping in an ordinary race | no reason to swap

## Tests
On the last code of the game: golden, full (268), lessons (phone, laptop), table-test, journey (620), hunt, newcomer parts 2 and 4 phone, part 3 laptop, waits ordinary race, heat phone and laptop, scene canyon and moor: all green before the slipstream show was added. After it, on the last code: golden, full, logic, lessons, table-test (4 windows), journey, hunt, newcomer-test, newcomer part 3 phone, waits first game phone: green.
table-test was red (11 lines) with the show: it tapped in the same instant as Drive on. It waits until it is my turn now; no check in it was changed.
waits is red on the laptop with seeds 30, 31, 32: 11.1 s (OPEN 61).
Earlier in the round: exp, rules, near-check, waits laptop, newcomer parts 1, 3 and 5 phone.
Weak: hunt made only 9 to 12 taps on each phone.
`qa/heat.cjs` was red on the laptop three times: the game draws less often while I think on a slow machine. Setting only that value makes the fault come (SLOW=5000, SLOW=60) and go (0). In play heat is paid while cars drive, where that rule does not count.
Not run: scene on the other eight circuits, the 5 minute hunt, shop, content. Not measured: a real phone.

## The 15 rules
| rule | answer | proof |
|---|---|---|
| 1 | no | karpathy-guidelines, ponytail, i-have-adhd read in part (first 3500 letters); fun-game-design not read |
| 2 | does not apply | no picture or words of the owner for this game; order of the job followed |
| 3 | no | "what do I do" 6 and 7, why 3 to 5; random taps not tested anew, golden-test unchanged |
| 4 | yes | waits.cjs and lists of lines before and after; heat.cjs SLOW on and off |
| 5 | yes | no rule of play changed, golden-test |
| 6 | no | newcomer parts take 42 to 62 s, near-check 58 to 62 s; phone 402x874, touch, iPhone name |
| 7 | yes | heat: words left, a thing on the car instead; two judges, then stopped |
| 8 | yes | this report, OPEN.md |
| 9 | no | no example picture put beside ours: job was to be understood, not the look |
| 10 | no | same reason; size measured only: 6 points between fires on the phone, 12 on the laptop |
| 11 | does not apply | no look job, the car keeps its passes |
| 12 | yes | stacks are pipes with a mouth and a fire inside: heat-laptop-8.jpg |
| 13 | does not apply | no reference used |
| 14 | does not apply | no movement of cars changed, only rivals at the same time |
| 15 | yes | pay and take back: fire, flying card, sound, number; heat.cjs |
