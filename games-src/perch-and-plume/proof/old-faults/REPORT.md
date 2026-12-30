# Perch & Plume, old faults (30 Dec)

His words (22 Dec): "very difficult to follow, very badly placed"
**repaired: four faults that were still on the live phone page**, check `tests/owner-follow.js` (red on live, green on this source). Not published yet. Whether it now feels easy to follow only he can say.

1. After the rival's turn the phone showed nothing of what the rival did (their mat is put away again). Now my line starts "Fern uses the wetland row: take 1 card." and keeps it until I act.
2. "Where shall X live?": "Cancel" off the screen edge and "Read card" wholly off it (right edges 415 and 505 of 402 px). Now all five buttons whole; on a phone with several places the two are "✕" and "?".
3. Under 4.5:1: "Bird feeder" and "Round / Goals" on wood 3.5, the free spaces of my mat 4.2. Now 4.9 and 5.3 (wood a shade darker, faint print a shade stronger).
4. The first game's note "Each cube is one turn" lay over the lit "Wetland" button. Now it starts right of the row buttons.

Gone already (live pictures): my mat and hand keep their place through food, eggs, bird and rival's turn; one line with a verb, always under the mat; what can be touched is lit.

## Still there, not changed
- The first game's note still lies over unlit spaces of the mat until the next touch (on this source it is two lines high; live had one).
- A bird that may also go on top of another adds "On ..." buttons; that longer row was not measured and may still scroll.
- `laws.json` not renewed: a new run drops the stranger's 10 of 10 (needs a fresh stranger). This run: phone 0 far, laptop 1 far; live source, same tool and seed: phone 0, laptop 4.
- Shared files: nothing needed.

## Checks
`tests/owner-follow.js` green; scenes 11/11 (build-all --quick, new scene pp-rival); rules-test 40/40; pay-choice pass; journey-rules 347/347; measure-laws `--only eye` as above. `tests/table-play.js` not run (plays a whole game on the page).

## The 15 rules
| rule | yes / no / does not apply | proof |
|---|---|---|
| 1 | yes | karpathy-guidelines, ponytail, i-have-adhd, fun-game-design read |
| 2 | yes | his words above; same scenes, same phone, before.jpg and after.jpg |
| 3 | yes | law 2 (what the rival did) repaired; measure-laws silent 0 both sizes |
| 4 | yes | owner-follow.js red on live, green after |
| 5 | yes | no trick: the rival's sentence comes from the turn's own steps (flow.js told) |
| 6 | yes | scenes and code checks, 402x874 touch with the iPhone's name; no game played through |
| 7 | does not apply | one round |
| 8 | yes | faults first |
| 9 | does not apply | nothing 3D touched |
| 10 | does not apply | nothing 3D touched |
| 11 | does not apply | nothing 3D touched |
| 12 | does not apply | nothing 3D touched |
| 13 | does not apply | nothing 3D touched |
| 14 | does not apply | no movement changed |
| 15 | does not apply | no new button; the five kept ones answer as before (pp-play scene) |

## PICTURES
before.jpg | live, first game, first turn | note "Each cube is one turn" lies over the wetland spaces; "Bird feeder" 3.5:1
before.jpg | live, where shall the bird live | "Cancel" cut at the edge, "Read card" off the screen
before.jpg | live, after the rival's turn | nothing says what the rival did
after.jpg | new, the same three moments | note still over unlit wetland spaces; the rest repaired
