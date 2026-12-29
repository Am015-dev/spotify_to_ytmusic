# Redline Rally, round 4: what do I do, what does he do, things in the way (29 Dec). NOT PASSED
1. **NOT PASSED. Last fresh judge: start understandable 7, rival's move understandable 5, looks driven 4, start picture 4, whole look 4 (7 needed). The judge before: 6, 4, 4, 5, 4.** Five repairs came after the last judge; nobody new has judged them.
2. Worst: the rival's car still looks parked at the end of his move, paint and bumpers look like a toy, my own car is small at the start. Of the 28 lines 16 stay open, 8 of them new. The hunt's leftovers: see below.
3. Closed: steps 1 and 2 are marked (11), panels off the cars (12), lights without a lamp (15), line in the sky (18), pale face (19).
4. New check `qa/scene.cjs`: all ten circuits, phone and laptop, about 30 s without pictures: every car seen, lamps, things before the cars, stopping place in the picture.
5. Only the test page was renewed: `games/test/redline-near/`. Not measured: speed on a real phone. No graphics card here.

## What was wrong, and the rule that was repaired
| line | cause | repaired | before | after |
|---|---|---|---|---|
| 20 | nothing marked where he stops | frame, sides and arrow from the moment his cards lie there | shown on 0 of 4 pages measured | 20 of 20 |
| 2 | the lens left only when he already drove | leaves with his cards | first picture without him | he is in the first picture |
| 15 | halos drawn whichever way the lamp looks | out from behind and from above | up to 7 on a page | 0 |
| 16 | people and posts stood on the lens's side of the road | not drawn while I choose, nearer than the cars | 24 to 37 | 0 |
| 6 | low lens, one car behind another | higher at the start | least seen 28 % (wood, laptop) | 71 % or more |
| 18 | step of the sky's angle counted across its jump | counted without it | line | not named again |
| 19 | bright sky against dark far sea | haze | hard edge | soft |

## The hunt's leftovers
- Price note on my car, or over a sign (flat table, laptop): a grid of free places is searched as well. Long run repeated on the last code (6 parts x 5 min, 2513 taps): 3 hits (1 on my car, 1 over a post letter, 1 over "Slip +1"), 7 before. **Better, not closed; cause not proven** (letters and marks are on the list of things to avoid already).
- **The long run is not green: 6 lines.** New besides these three: "Skip to my turn" covered by a flying card for a moment (2 lines, one event), a limit note under the message right after Continue (1). All on the flat laptop table, each seen once. The 3D parts had no fault, but only 154 taps.
- "Restart help" shows nothing: shared shell file, left out as ordered.

## PICTURES
- start-laptop-4.jpg | laptop start before, now | grandstand cut at the left edge; cars smaller than before
- start-phone-4.jpg | phone start before (lagoon), now (riviera: another circuit) | my car far back; limit note without its sign
- rival-laptop-4.jpg | rival's move before, now (other rival) | paint blotches; his sum 12 does not explain "2 further"
- rival-strip-4.jpg | rival's move, eight steps, phone | arrow only at the edge in the first two; smoke hides him near the end

## Tests
On the last code: scene (ten circuits), near-check moor, hunt (short), golden (60 races unchanged), night-check. One small step earlier (only the stopping mark, the hold of the lens, grass and the glow of the gear changed since): rules, full, logic, turn, table on three sizes, lessons laptop. Lessons phone: before the last fade of the mark. Journey 402 and shop: before the second half of the work.
night-check needs `RR_MODELS=games/test/redline-near/models`: without it, it loads the older files of the live game and fails.
Not run: exp-table, full-table, newcomer; rain and snow not looked at.

## The 15 rules
| rule | answer | proof |
|---|---|---|
| 1 | yes | karpathy-guidelines, ponytail, i-have-adhd read; fun-game-design read in its first 120 lines |
| 2 | does not apply | no picture or words of the owner for this game; OPEN.md in the order of the job |
| 3 | yes | golden-test unchanged; what to do next is marked; random taps not tested anew |
| 4 | yes | scene.cjs before and after, table above |
| 5 | no | people and posts nearer than the cars are hidden while I choose; it is a help for the eye |
| 6 | yes | scene about 30 s, near-check 41 to 47 s; picture runs up to 46 s; phone 402x874, touch, iPhone name |
| 7 | no | "looks parked" named again; another lens and an earlier start, but the movement is still made by formulas |
| 8 | yes | this report, OPEN.md |
| 9 | no | 18-code-only.md and the example not opened |
| 10 | yes | camera first, then light, surfaces last; the example was not beside ours |
| 11 | no | passes not switched one by one this round |
| 12 | no | bumpers and roof are plain tubes and slabs |
| 13 | does not apply | no pictures of real games used; the judges had none beside ours |
| 14 | no | car moves by formulas; strip of 8 judged, mark 4 |
| 15 | does not apply | no button or pick-up added |

## Passes
Not measured this round. The last measured values are in REPORT-3.md and are older than these changes.

Karpathy: plan=6 steps, verified=5/6 (the price note is not closed), untraced changes=none
