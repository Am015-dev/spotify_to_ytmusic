# Short Fuse: extras, independent check (23 Dec 2026)

By somebody who did not build them. Sources read: the publisher's own free sheets of jobs 67, 68 to 70 and 71 (text and pictures), the kit's rule leaflet (4 pages) and its answers page.

1. **Rows checked (31):**
   - Job 67: 48 blue, no yellow, two reds a stand, their numbers beside it, no red markers, opening token from what is left, "said out loud" when a number has run out.
   - Job 68: 1 red, 4 yellow, 13 rows of two, 6 burn, 6 turn back, 1 still, boom past the start.
   - Job 69: 1 red, 2 yellow, 5 rows of 5, only the first open box of a row, one free cup, one a full row, nothing fits = cup or a step.
   - Job 70: 1 red, 4 yellow, 13 pairs, three links after the opening tokens, one more a full pair, 4 cups, 3 more links, all four at once need both boxes linked.
   - Job 71: two players only, a yellow a stand, the heart, moving it after your turn, gear by the years.
   - Kit: two end wires, cut together, level 1 and level 2 misses, where a probe, a sweep, a note and a swap may touch them.
2. **Wrong and repaired (2), both in the page; the engine agrees with the sheets:**
   - The switches said only "Job 67". Each has a line now that says what it adds.
   - A saved extra job that goes on after its box was switched off had lost its page in the rules book. The page stays as long as the job runs. A base job no longer shows the kit's page when it was dealt without the kit.
3. **Wrong and open:** nothing known.
4. **Open questions (not changed):**
   - The 11 jobs of the kit are in no public source. The kit stays off at first and says "not finished yet".
   - Which of the jobs 1 to 66 go without end wires: neither the leaflet nor the answers page has a list. Ours leaves out 23 kinds of special rules.
   - The gear card that cuts every wire of a drawn number also ticks boxes that are not linked in job 70. The sheet does not speak of it.
5. **Mixes played:** three switches and four kit steps, 32 mixes. Every extra job with each crew size (12 games each, half of them with random moves), every job from 1 to 66 with each crew and kit step, and 100 random mixes with 2 games a crew size: 1,790 games, 42,709 moves, checked after each move. No fault, nothing of a box that is off.
6. **In the page, by taps, 402x724 and 2048x1085** (`short-fuse/game/extras-check-ui.js`, 692 checks): each switch and kit step in two touches, kept after a reload; job list, title line and rules book in 16 mixes; the six jobs run to their end by the hint, also after a reload with the box off; a base job says nothing of any extra. A script tapped, not a person. Older tests stay green: x-test, rules-test 101, base-same.
7. **Finished but off:** the kit (see 4).

Own tests: `short-fuse/game/extras-check-test.js` (`6 0` to `6 3` run the four parts side by side), `extras-check-ui.js`. Pictures: `pics/short-fuse-extras-check.jpg` (looked at).
