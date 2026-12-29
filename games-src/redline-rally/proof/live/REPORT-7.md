# Redline Rally, round 7: at most 10 s to my next choice, first swap, heat, boost show (29 Dec). NOT PASSED
1. **NOT PASSED. Last judge: what do I do 7, why 6, what happened 6, play on 7, boost show 7, throwing away 6, heat 5, pace 6.** 7 is needed everywhere.
2. Worst: heat got 5 from all three judges, although its words changed each time. More words are not the way.
3. My staged show for swapping cards was a mistake: the cards came back afterwards and the judge asked "did I swap?". It is out again.
4. Changed after the last judge, seen by nobody new: Heat dark in the hand and its text, "Heat or Stress may come too", "You are 2nd now.", 0.4 s less waiting.
5. The 10 s hold for parts 1 and 2 only. The boost show takes about 30 s by itself and is not counted. In parts 3 and 4 the longest measured was 9.9 s, before the last text changes.

## Marks
| question | judge 1 | judge 2 | judge 3 |
|---|---|---|---|
| what do I do, why, what happened, play on | 7, 6, 6, 7 | 7, 5, 5, 6 | 7, 6, 6, 7 |
| boost show | 7 | 6 | 7 |
| throwing away | 5 | 4 | 6 |
| heat | 5 | 5 | 5 |
| pace | 5 | 5 | 6 |

Three judges, each fresh, by pictures and lists of lines with times, not in motion.

## What was wrong, and what was repaired
| line | cause | repaired | before | after |
|---|---|---|---|---|
| 41 | rivals drove one by one, each with 2 to 4 lines | first game: all between two moments of mine drive together, one line | longest 37 s, middle 27 s after Ready | longest 9.9 s, middle 8 s |
| 41 | I waited for a line to be read before my car drove | the line stays while the car drives (every race) | | |
| 42 | the gear's heat was taken off before Ready | only when it is paid | told twice | once |
| 39 | the show stands elsewhere on the track | bar and map hidden, button pressed, "Speed 6 minus limit 2 is 4 heat" | named | odds still named |
| 44 | flag round the bend | flag on the race bar and the map | not seen | seen |
| 45 | the check gave up after 29 s | it waits for the first near rival | red | green, also on the build before |

Rules of play unchanged: golden-test, 60 races the same.

## PICTURES
- start-7.jpg | first choice, window at the flag | five things at once before the first tap
- boost-7.jpg | button pressed, before the corner, spin, my real choice | taken before the last texts; no odds of a spin
- boost-laptop-7.jpg | button pressed, spin | the button stands on the road, far from the line that says "Now Boost."
- swap-heat-7.jpg | first swap, Heat in the hand | the note covers the lower half of my car; paid heat is nowhere to be seen
- rival-place-laptop-7.jpg | a rival boosts, ordinary race | name and arrow stand 60 points apart
- rival-place-phone-7.jpg | the same on the phone | the place is round the bend, only the arrow at the edge

## Tests
New: `qa/waits.cjs` (seconds from a tap to the next choice, real clicks; 40 s). `boost.cjs` also takes the pressed button.
On the last code: waits phone (4 seeds) and laptop (3), newcomer part 2, table-test phone 402, hunt, scene rival moor phone and laptop, near-check (red, line 50).
Two waiting times earlier: golden, newcomer-test, table-test laptop 1366, newcomer parts 1 and 4, boost laptop, journey (620 of 620). Earlier in the round: logic, turn, rules, lessons, newcomer part 3, boost phone.
Weak: the night part of the hunt made only 7 taps.
Not run: scene on the other nine circuits and its start part on the last code, the 5 minute hunt, table-test 2048, full, exp, shop, content. Not measured: a real phone.

## The 15 rules
| rule | answer | proof |
|---|---|---|
| 1 | yes | karpathy-guidelines, ponytail, i-have-adhd, fun-game-design read |
| 2 | does not apply | no picture or words of the owner for this game; order of the job followed |
| 3 | no | "always clear what next" 7, but why 6; random taps not tested anew, golden-test unchanged |
| 4 | yes | waits.cjs before and after; line 45 checked on the build before |
| 5 | yes | no rule of play changed, golden-test |
| 6 | no | newcomer parts take 44 to 77 s when three run at once; phone 402x874, touch, iPhone name |
| 7 | yes | swap: show, then real swap; heat named three times: other way written in OPEN.md 35 |
| 8 | yes | this report, OPEN.md |
| 9 | does not apply | no look job |
| 10 | does not apply | no look job |
| 11 | does not apply | no look job |
| 12 | does not apply | no look job |
| 13 | does not apply | no look job |
| 14 | does not apply | no movement changed, only cars at the same time |
| 15 | yes | swap, keep and boost buttons: newcomer.cjs, boost.cjs |
