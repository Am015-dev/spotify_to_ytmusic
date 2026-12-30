# Dome Sweet Dome: readable words (30 Dec)

## Faults first
- Not tried on a real iPhone. The doubled letters do not show in the test browser. Both suspected causes are removed (filter on the end board, light edge under dark letters), but only the owner's phone can confirm it.
- Not measured: the window after a stretch of cards, the speech bubble, the rules and card lists, dimmed tiles, the guided first game. Their CSS got the same repair where they share it.
- The end board still lies over the "your people" counter, as online. Not part of this job.
- `build-all.py --quick` reports 3 failures for this game: no picture baselines in this copy (`visual.spec.js`). The scenes pass: 18 of 18 on phone and phone-s.

Style page: "Very bad not readable at all" (end screen): gone in `qa/readable.cjs`, owner's phone still to confirm.

## Numbers (`node qa/readable.cjs <built folder>`, scenes of `src/scn.js`)
Online version: 238 faults. Now: 0.

| scene, 402x874 | worst contrast before > after | worst ground difference (L*) before > after |
|---|---|---|
| end won | 3.5 > 8.9 | 29 > 9 |
| end lost | 3.5 > 8.9 | 29 > 9 |
| end, details open | 3.7 > 8.9 | 27 > 11 |
| card sheet | 6.5 > 10.2 | 1 > 1 |
| menu | 8.7 > 8.7 | 3 > 3 |
| normal turn | 8.0 > 8.1 | 13 > 13 |
| plan open, rival nearly empty | 4.9 > 8.3 | 20 > 9 |

End board text: 16 px > 17.6 px; names 19 px, numbers 26 px.
"Ground difference" = lightest minus darkest stretch of one line (stretches as wide as the line is high), so wood grain does not count, a dark half does.

## Changed
- `film/real.css`: the dusk layer over the end board is gone; no filter on any box with letters; no light edge under dark letters; a plain light wash under the board's words; darker ink; "nearly empty" on a dark plate; no underline on "What cost people" (a triangle instead).
- `src/scn.js`: 6 new scenes (lost, won, details open, card sheet, menu, plan open). No game played.
- `qa/readable.cjs`: new check.

## Rules
| rule | answer | proof |
|---|---|---|
| 1 skills | yes | karpathy-guidelines, ponytail, i-have-adhd, impeccable, fun-game-design |
| 2 owner's picture first | yes | end board repaired first, `1-end-402.jpg`; his numbers 21, 9, 3, 0 |
| 3 four laws | yes | only colours, sizes and layers; scenes 18 of 18 |
| 4 measure first | yes | 238 faults before, 0 after, same check |
| 5 no tricks | yes | layers removed, nothing hidden |
| 6 tests by code | yes | `qa/readable.cjs`, waits 250 ms at most |
| 7 rule against loops | does not apply | one way was enough |
| 8 faults first | yes | top of this file |
| 9 method for 3D | does not apply | no 3D change |
| 10 order of 3D work | does not apply | no 3D change |
| 11 twelve passes | does not apply | no 3D change |
| 12 surfaces | does not apply | no 3D change |
| 13 references | does not apply | no 3D change |
| 14 weight of movement | does not apply | nothing moving changed |
| 15 buttons answer | does not apply | no button behaviour changed |

## PICTURES
(left online, right now)
1-end-402.jpg | end won, 402x874 | online: dusk over the right half, light edge under letters. Now: board covers the counter as before
2-details-375.jpg | end with details open, 375x553 | now: board fills almost the whole screen, little of the dome is left
3-plan-402.jpg | plan open, rival nearly empty | online: words across the glass edge. Now: plain plate; "more" is small
4-end-2048.jpg | end lost, 2048x1146 | now: the words are small for so wide a screen
