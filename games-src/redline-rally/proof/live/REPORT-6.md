# Redline Rally, round 6: boost shown, one new thing at a time, cars on springs (29 Dec). NOT PASSED
1. **NOT PASSED. Last judge: what do I do 7, why 6, what happened 6, play on 7; boost shown 7; throwing away 5; way of the heat 6; rival's car driven with weight 6.** 7 is needed everywhere.
2. Worst: throwing cards away stayed at 5 twice. The start got 4 on phone and laptop and was not shown again to anybody after its repair.
3. No recorded driving used: none found with a CC0 or MIT licence. The 2013 vintage race recordings of a university are Open Data Commons Attribution, the autonomous race car set is non-commercial, others show no licence. So: a simple car on springs, as the job allows.
4. Changed after the last judge, seen by nobody new: start framing and its time, the button text "At +3 or more you spin", the line about shuffled discards, the first line of part 1.
5. A first game without a turn that suits shows boost only in the last part, and one that ends early may never show it. An ordinary race offers boost without the show.

## Marks
| question | judge before repair | last judge |
|---|---|---|
| what do I do, why, what happened, play on | 7, 5, 6, 6 | 7, 6, 6, 7 |
| boost show teaches | 4 | 7 |
| throwing away | 5 | 5 |
| way of the heat | 4 | 6 |
| rival's move | phone 4, laptop 4 | phone 6, laptop not shown |
| start | phone 4, laptop 4 | not marked; my car was cut at the right edge |

Three judges in all, each fresh, by pictures and lists of lines, not in motion.

## What was wrong, and what was repaired
| named | cause | repaired | before | after |
|---|---|---|---|---|
| boost a riddle | offered in the first turn, explained by words | not offered before the staged turn; the engine plays it on a copy, the race stays the same | named by all of round 5 | 7 |
| first example looked like the second | shown where I stood | always the straightest piece, then before a corner | 4 | 7 |
| did the spin count? | old line stood under "Your turn" | "Nothing was lost", table restored first | named | not named |
| no Heat card seen on the phone | the piles are hidden there, so no card flew | the pile is shown for that flight | not seen | seen |
| my car small at the start | whole grid stays in the picture | grid 1.6 s, then to my car | 55 and 46 points | 74 and 88 |
| car stands dead after the stop | lean came from a formula for each angle | springs, driven by the real path | 0 ms | 400 to 600 ms |
| "always braking" | tail lamps glowed as much as brake lamps | quiet when not braking | named | not named |

## PICTURES
- boost-shown-6.jpg | boost far from a corner, before one, spin, choice | no sign to be seen for limit 2; the last choice stands four lines deep in its button
- boost-laptop-6.jpg | the same on the laptop | the car on the map jumps from place to place
- heat-swap-6.jpg | part 2 start, Heat comes back, first swap | nothing says what the new cards will be (the swap text is one step old)
- start-phone-6.jpg | grid, then my car | rivals cut at the right and by the panel
- start-laptop-6.jpg | grid, then my car | pole before the track, two rivals cut
- rival-strip-6.jpg | phone, a rival drives nine spaces | from the fifth picture on the lens turns more than he does
- rival-laptop-6.jpg | the same on the laptop | landing mark smeared, wheels sharp at speed

## Tests
New: `qa/boost.cjs` (boost shown, spins, race unchanged) and `qa/strip.cjs` (eight moments and body angles). `table-test.js` now knows two windows it had never met: "All rivals are home" and the first spin. `qa/scene.cjs` measures the grid at 1.4 s instead of 3.5 s and my car 4.5 s later.
On the last code: newcomer-test, table-test phone 402, boost phone. One text earlier: golden (60 races unchanged), rules, hunt phone-small. A few texts earlier: table-test laptop 1366, newcomer check parts 1 to 4 (0 lines too short), night-check, boost laptop, scene canyon phone and laptop, moor phone, hunt night3d-pc. Before the last repairs: full, content, logic, turn, exp, rivals, shop, journey, lessons phone and laptop, near-check moor, table-test phone 375, scene lagoon phone.
Red: scene moor laptop (OPEN 45, also red on the build before).
Once red, green when run again: hunt night3d-pc "the view never stops moving" (three programs at once; no cause proven).
Not run: scene on the other seven circuits, the 5 minute hunt, table-test 2048. Not measured: a real phone.

## The 15 rules
| rule | answer | proof |
|---|---|---|
| 1 | yes | the four skills read |
| 2 | does not apply | no picture or words of the owner for this game; order of the job followed |
| 3 | no | "always clear what next" 7, but why 6; random taps not tested anew, golden-test unchanged |
| 4 | yes | scene.cjs and strip.cjs, tables above |
| 5 | yes | no rule of play changed; boost.cjs compares the race before and after the show |
| 6 | no | newcomer check parts take 69 to 95 s, over a minute; phone 402x874, touch, iPhone name (strip.cjs without the name) |
| 7 | yes | boost by another way than words; swap named twice: other way written in OPEN.md 34 |
| 8 | yes | this report, OPEN.md |
| 9 | does not apply | no look job |
| 10 | does not apply | no look job |
| 11 | does not apply | no look job |
| 12 | does not apply | no look job |
| 13 | does not apply | no look job |
| 14 | no | springs, but no recorded movement; strips of 8 judged: 4, then 6 |
| 15 | yes | new button Keep and the Boost show: boost.cjs, newcomer.cjs; heat number changes with the card |
