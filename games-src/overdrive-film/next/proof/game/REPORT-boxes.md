# BOXES: `next/41-boxes.js`, switch `?boxes=0` (29 Dec). Source only, nothing published

## Faults first
1. Built tracks are NOT covered yet: the builder still runs its own small physics without boxes (xc/98b2_builder2.js). A built track that goes through `setupRace` with `items` gets boxes and slot by itself; that hand-over is PART BUILD. Not tested, because it does not exist yet.
2. The coordinator's cause (a) was half right: the item box was hidden, but a second button of 56 px beside the right arrow still showed a small emoji without a word. Both are replaced by one slot.
3. A rival can take a box 40 m ahead of me: it is gone for 2.5 s, so I sometimes see two of three.
4. Drivers with boxes against `boxes=0`, 4 races each: good 1111 / 1111 on nord, 1111 / 1112 on grand; middling 2132 / 3122 on nord, 3241 / 1222 on grand. Four races are too few to say whether grand became harder.
5. A rocket in the air is small and fast; no picture caught it between the cars, only the blast. The rocket is drawn (checked by code), whether it is SEEN is open.
6. On nord the boxes stand 7 m apart and are taken from 4 m: exactly between two one gets the left one. Under lightning the lines at the right edge lay over the rival's speech bubble; they now start 38 px lower, not photographed again.
7. The target mark can lie over a box ahead (laptop picture).
8. Not measured: a real phone, landscape on a phone, two players, arena, duel. Nobody has judged whether it is more FUN.

## What it does
Seven things: TURBO, SHIELD, WALL, ROCKET, SHOCK, MAGNET, LIGHTNING. Own colour, own brick model, one word.
- In the box: clear shell, model inside, ring on the road. Fixed 170 m ahead. Drawn up to 2.3 times larger far away, so it can be read on the phone at 40 m.
- Choice: three side by side, every third row on tracks two; never twice the same in a row. By place: the first never gets rocket, magnet or lightning; lightning only from the rear part of the field.
- Taken: flies into ONE slot of 88 x 96 px beside the brake (laptop: beside the map, SPACE), held until fired. City boxes no longer fire at once.
- Aimed at: corners in the colour of the thing round the target, with the number of cars for SHOCK and LIGHTNING.
- Aimed at me: red banner with a running bar, 1.1 to 2 s, it says what helps: USE SHIELD, DROP WALL, SWERVE, GET AWAY. At most one such attack every 9 to 10 s. A wall stops a rocket.

## Numbers
| check | result |
|---|---|
| all seven by me, track / city | all fire and empty the slot; hits counted for wall, rocket, shock, lightning; magnet pulls (+35 / +11 m/s), turbo +17 / +14 m/s |
| rocket, shock, lightning by a rival at me | track: warned 1.45 / 1.1 / 1.6 s, city: 2.0 / 1.1 / 1.6 s |
| the same with a shield | no damage, no speed lost, track and city |
| rows with two alike | 0 in 2 races |
| nothing, two boosts, gas, random, firing all they get; nord, grand, akro, 3 races each | 8th of 8 in all 36 |
| city: nothing, gas, random (gas and random also firing), 2 races each | 5th of 5 |
| slot over a button | was over the right arrow in the city, repaired; now none (225,680 in the city; 226,672 on tracks) |
| drawing calls, phone, same row | track 200 without, 203 with (+1.5 %); at most 8 own calls. City 302 without, 287 with: traffic differs, so no proof there |
| own triangles, a row of three | under 4000 of about 950000 |
| errors | none |

Again: `python3 build.py && node boxes-check.cjs track|city|kinds|citykinds`, pictures `boxes-moments.cjs track|city <dir>`, `boxes-shoot.cjs`.

## PICTURES
boxes-row.jpg | track, row 40 m ahead, slot empty | boxes are only about 40 px wide; my car covers the right half of the road
boxes-aimed.jpg | rocket in the slot, target marked | mark, car and shield box lie over each other
boxes-warned.jpg | rocket from behind, wall in the slot | banner stands far left of the slot, the eye must cross 100 px
boxes-bolt.jpg | lightning on seven cars, last place | speech bubble under the lines at the right (moved since)
boxes-cwarn.jpg | city, warned with a shield in the slot | the empty street round the car is dark, the banner is the only bright thing low down
boxes-laptop.jpg | laptop, magnet in the slot | target mark lies over the shield box

## The 15 rules
| rule | yes / no | proof |
|---|---|---|
| 1 skills | no | karpathy, ponytail, i-have-adhd read in part (first 2500 characters each); fun-game-design not loaded |
| 2 the named thing first | yes | slot on the phone pushed first, 02:23, 4 minutes after the start |
| 3 four laws | yes | slot always in one place; banner says what helps; robots 8th of 8; nothing covered (rectangles by boxes-shoot.cjs) |
| 4 measure first | yes | picture and rectangles of the phone before the change, same moment after it |
| 5 no trick | yes | the rule was changed: content is fixed before it is taken, `useItem` and `tkFire` |
| 6 tests by code, phone 402x874 | yes | boxes-check.cjs 13 to 43 s; one city robot run took 76 s |
| 7 no loops | yes | two rounds of pictures, each with other faults |
| 8 faults first | yes | this page |
| 9 method of the examples | no | brick look kept, small models; the 3D method pages were not read |
| 10 order camera to surfaces | does not apply | no new scene, camera untouched |
| 11 twelve passes | does not apply | not a look job |
| 12 no flat colour | no | models have bevels, studs and rims, but no wear or dirt: read at 40 m in 40 px |
| 13 references only for camera and size | yes | reference pictures loaded outside the repo but not studied; one web search on item balance (leader gets defence); nothing copied |
| 14 weight | does not apply | driving untouched; hits use the game's own hitShip |
| 15 every pick-up answers | yes | burst, sound, flight into the slot, number in FILM.boxes.n; kinds table above |
