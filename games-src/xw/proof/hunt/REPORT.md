# NEBULA hunt, 29 Dec: NOT PASSED against the brief (5 faults repaired, not 10; robot play about 25 to 30 min, not proven 30)
Test page renewed: games/test/nebula-new/ (with the other worker's look of the same hour). Live game not touched.

| fault | cause | repaired | number before -> after |
|---|---|---|---|
| Page reloaded after Fly: "Continue saved battle" stands on "All moves are locked in" for ever | the last save is the one with every move locked; loading it started no round (ui.js) | yes | staged: still planning, locked -> round flies |
| A finished battle is still offered as "Continue saved battle", and reopens an earlier state | the save was never removed (ui.js) | yes | staged: offered -> not offered |
| Round 2 on: a ship lies under the button bar or past the edge while the game asks to tap it | camera keeps last round's framing until the first tap (board.js) | yes | staged: ship at y -66 and -133 -> on the board, phone and laptop |
| Mission 8: line reads "undefined: tap one" | the chosen action lost its name (board.js) | yes | "undefined: tap one" -> "Assist: ..." |
| First visit: "Story mode" shows nothing | it asked for the lesson list, which was already open (tutor.js) | yes | story stops on screen: 0 -> shown |

Check: `python3 build.py && node qa/hunt.cjs` (42 s, staged five plus a tapping robot). On the old code the five staged checks fail; on the new all pass.
Soak on the final code: 46 missions, phone and laptop, random taps, up to 18 s each: 92 of 92 clean.

Still open, seen and not repaired:
1. newcomer check 20: Story and Missions buttons end at 708 of 724 (red before).
2. Phone 402x760, ships side by side: move chips and rings lie on each other (overlap-check: 4 pairs in the second run).
3. tutor-test.js does not run as called here (bad size argument, or needs URL); not looked into.
4. Not played: online, sound, a campaign or the story to its end, box pages in play, great ships by hand, slow pictures beyond one run at 4x slower processor, a real iPhone.

## PICTURES
ship-under-bar.jpg | round 2, plan, phone, old code | own ship cut off at the lower edge of the board, rival not in the picture
story-nothing.jpg | first visit, after tapping Story mode, old code | nothing changed, the lesson list stays over the title

## The 15 rules
| rule | yes / no | proof |
|---|---|---|
| 1 | no | karpathy-guidelines, ponytail, i-have-adhd, fun-game-design heads read by file, none loaded by the Skill tool |
| 2 | does not apply | the brief names no picture of the owner for Nebula |
| 3 | does not apply | only broken things; no rule or look changed |
| 4 | yes | five staged checks fail on the old code, pass on the new |
| 5 | yes | causes repaired: save, load, framing, action name, button |
| 6 | yes | qa/hunt.cjs 42 s; phone 402x760 with iPhone name and touch |
| 7 | does not apply | no judge rounds |
| 8 | yes | NOT PASSED in the first line |
| 9 | does not apply | no 3D look work |
| 10 | does not apply | no 3D look work |
| 11 | does not apply | no 3D look work |
| 12 | does not apply | no 3D look work |
| 13 | does not apply | no 3D look work |
| 14 | does not apply | no movement changed |
| 15 | does not apply | no button or pick-up added |
