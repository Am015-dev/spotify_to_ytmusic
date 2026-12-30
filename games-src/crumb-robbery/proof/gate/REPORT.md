# Crumb Robbery: the scene check before publishing, 30 Dec

## Faults first
- Owner's faults (style-gate.py): no journey: gone (sources, not online); no tutorial: gone (same); "include any expansion": still open (11 round cards and the gambler box missing); "not the cab style": unchecked, not this job.
- Six raccoons with the coach, phone: the coach covers the start of car 6's price label. It did so before this change; not repaired.
- The three picture checks fail on a fresh clone until `bash scripts/baselines.sh pull`; with the stored pictures they pass. Only the phone ones were run.
- Rival pictures on New game are smaller (62 px wide before, 46 px now, at every size; the short phone keeps its own height).
- Nothing was published, nothing of `games/` is in the commit. No real phone.

## The three red scenes (gate size: 390x763, project phone)
| Scene | Cause | Repair |
|---|---|---|
| new-game-two | 83 px too tall; the last workers' sizes did not include 390x763 | heading on one line ("Two each: yours starts in the"), smaller rival pictures, tighter headings and Play foot |
| new-game-cat | 8 px too tall | the same |
| x1-six | the coach's touch area (44 px at least) ended 5 px below the top of the card desk | on phones the coach stands 8 px higher above the line (`coachAt`, scene.js) |

## Result
- Gate spec, phone 390x763, all of the game: 151 passed, 3 failed (the picture checks, no stored pictures here); those 3 then passed alone with the stored pictures. 150 of 150 scenes and the 1 page audit green.
- new-game*, box-back, x1-* (18 scenes) at 402x874, 375x553, 2048x1146: 54 runs, 0 red.
- `node crumb-robbery/rules-test.js`: 85 passed, 0 failed.
- No check changed, no scene skipped, no wait made longer.

## The 15 rules
| Rule | | Proof |
|---|---|---|
| 1 skills first | yes | karpathy-guidelines, ponytail |
| 2 owner's words first | yes | first lines |
| 3 four laws | does not apply | no rule, move or text of play changed but one heading; laws not measured again |
| 4 measure, change, measure | yes | 83 and 8 px and coach bottom 497 against desk 491, then 0, 0 and 488 |
| 5 no trick repair | yes | layout changed, no check touched |
| 6 tests at machine speed | yes | scenes only, no game played through |
| 7 loops | yes | one round |
| 8 faults first | yes | this file |
| 9 3D method | does not apply | no 3D change |
| 10 camera first | does not apply | camera unchanged |
| 11 twelve passes | does not apply | train pictures unchanged |
| 12 no flat colour | does not apply | no new surface |
| 13 references | does not apply | none used |
| 14 weight of movement | does not apply | no movement changed |
| 15 every button answers | yes | scenes new-game, box-back green |

## PICTURES
1-new-game.jpg | New game, two seats, Expert, after | rival pictures are small for the size of their tiles
2-six-seats.jpg | six seats, coach, taken with the old 8 px lower stand | the coach hides the start of car 6's price label
