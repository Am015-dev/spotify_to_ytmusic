# Redline Rally, round 5: newcomers play the first game (29 Dec). NOT PASSED
1. **NOT PASSED. Fresh judge on the last pushed look but for three small repairs: what do I do 6, why 5, what happened 6, play on 6 (7 needed).** Three small repairs after that judge are seen by nobody new.
2. Worst: Boost is still a riddle to someone who has never spun; throwing cards away and the way of the heat are too much at once. Boost was named in all seven phone and laptop first halves: more words are no longer the way (OPEN.md 33).
3. The order asked for three judges playing; nine did, each fresh, each by pictures and by a list of every line with its time. The hand belongs to a careless robot that boosts at once.
4. New check `qa/newcomer.cjs`: the first game by real taps, each part 40 to 80 s; counts lines that are gone before they can be read.
5. The game is a little slower: lines stand as long as they take to read (Settings Fast halves it). **Of the six lines of the long hunt one came back** (laptop, flat table: price note over the post letter A, 1 in 1382 taps); the others were not seen; no cause proven, none repaired.

## Marks (do | why | happened | play on)
| state | phone, part 1 | laptop, part 1 | phone, part 3 |
|---|---|---|---|
| before | 7, 4, 4, 5 | 6, 4, 5, 5 | 6, 3, 4, 5 |
| second | 6, 4, 6, 5 | 7, 5, 7, 6 | 6, 5, 5, 6 |
| third | 7, 5, 6, 6 | 7, 5, 6, 6 | not shown |
| last | 6, 5, 6, 6 | not shown | not shown |

## What was wrong, and the rule that was repaired
| named | cause | repaired | before | after |
|---|---|---|---|---|
| "gone before I could read it" | fixed waits, some 300 ms | each line stands about 4 words a second | 8 to 10 a part | 0 in all four parts |
| why did I spin | the rule came a minute later | said at the start; cost and heat in the line; a window after the first spin | no window | window |
| "spend heat" at 0 heat | one text for all | another text when the engine is empty | named by 4 | not named |
| I took the first corner for the finish | chequered flag and strip as a mark | yellow | named by 2 | not named |
| stopped beside a car, no reward | slipstream comes after End turn, nobody said so | on the button and in the line; beside or behind whom | named by 1 | part 3 not shown again |
| swap: why | no reason | corner or road ahead, good cards do not glow | named by all | still named |
| "too fast" still hangs there | sign not taken away after a spin | taken away | named by 2 | not named |

## PICTURES
- new-boost-5.jpg | first question, before, now | End turn does not look safer than Boost
- new-spin-5.jpg | first spin | six facts in one window; nothing shows the card on its way
- new-swap-5.jpg | throwing cards away after a spin, before, now | "fit" does not say that a tap throws a card away
- new-part-5.jpg | past the first corner, before, now | the Heat card it speaks of is behind the window; no word on how far the race goes
- new-slipstream-5.jpg | part 3, choice beside a car, slipstream | three buttons with two lines each; the mark lies over the blue car
- new-laptop-5.jpg | laptop, swap (before the last text) | "swap high cards" with only a 2 and a 1; old sign still up; both repaired since

## Tests
On the last code: newcomer check part 1, newcomer-test (phone and laptop), table-test 402. One small step earlier (three texts and the glow changed since): rules, full, golden (60 races unchanged), logic, turn, content, night-check, scene canyon, newcomer check parts 3 and 4, table-test 1366. Hunt on the last code: four phone parts PASS (679 taps); laptop NOT green, the one hit above. Two steps earlier: near-check moor, lessons phone, newcomer check part 2.
Not run: lessons laptop, journey, shop, scene on the other nine circuits, the 5 minute hunt. Not measured: a real phone.
A command that began with emptying a scratch folder was refused; the tests ran without it, nothing was deleted.

## The 15 rules
| rule | answer | proof |
|---|---|---|
| 1 | yes | the four skills read |
| 2 | does not apply | no picture or words of the owner for this game; order of the job followed |
| 3 | no | "always clear what next" gets 6, not 7; random taps not tested anew, golden-test unchanged |
| 4 | yes | newcomer.cjs before and after, table above |
| 5 | yes | waits, texts and marks changed, no rule of play |
| 6 | yes | parts 40 to 80 s, some over a minute; phone 402x874, touch, iPhone name |
| 7 | yes | Boost and swap named again: written as another way in OPEN.md 33 and 34, not worded once more |
| 8 | yes | this report, OPEN.md |
| 9 | does not apply | no look job |
| 10 | does not apply | no look job |
| 11 | does not apply | no look job |
| 12 | does not apply | no look job |
| 13 | does not apply | no look job |
| 14 | does not apply | movement not touched |
| 15 | yes | no new button except Drive on in the spin window; newcomer.cjs taps it |
