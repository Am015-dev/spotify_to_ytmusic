# Redline Rally, round 3: start, rival's move, driver, crowd, slab (29 Dec). NOT PASSED
1. **NOT PASSED. Last of three fresh judges: start 4, rival's move 3, driver 4, crowd 3, light 5, whole look 4 (7 needed). The two before gave 3, 2, 2, 3, 3, 3 both times.** One repair came after the last judge (shadow close to the tyres, less glow and fewer sparks); nobody new has judged it.
2. Worst: the rival's move still reads as a car on a turntable; the phone grid is a clump with my car at the back; people are flat figures; the stands are dark cut-outs. 11 lines stay open in OPEN.md, 6 of them new.
3. Gone by measure (whole races by robot on canyon, riviera, lagoon): lens never behind the wall, at most 75 units from the middle of the road (wall at 100); all six cars whole at the start; my car never out of the picture; the rival never out of his own; 12 to 17 times another car is seen in his move.
4. New: 16 people with three recorded moments each (cheer, clap, wave; five watch and turn the head to the cars); a driver from the same library with helmet, goggles and gloves; `near-check.js`, one robot race in about a minute.
5. Cost: `scan3d.js` stays 4.1 MB; `film3d.js` 145 to 184 kB; the driver adds about 2,300 triangles per near car. No real phone and no graphics card here: speed is not known. The live game was not published by me.

Play it: `games/test/redline-near/`.

## What was wrong, and the rule that was repaired
- The slab was the back of a wall: in a bend the lens stood behind it. It now stays over the road, also on the way to a rival and home.
- "Nobody is passed": every other car within 240 units was hidden. Now only what stands between lens and car, or is cut by the edge.
- No dust or blur: dust was faded out where the lens stands, blur followed my car only and never started in an upright picture.
- No squat: the force of braking and speeding up was taken about five times too small; a lane change did not turn the car.
- Hovering: the dark patches were at the same two places for every car, the tyres were round like balloons, low lamps threw the shadow far away. The limit of 60 degrees for the shadow is not true to the lamp; it is there so that the car is read as standing.

## PICTURES
- start-3.jpg | start before, now, laptop | phone: green half covered, my car far back; laptop: post across the purple car, black field on the left
- rival-strip-3.jpg | a rival's move before, three steps now, laptop | the pose changes little; thin dark line in the sky in the third step
- bend-3.jpg | my bend on the coast before, now, laptop in the hills | contact under the rear tyres soft; blur eats the board at the left
- crowd-3.jpg | groups at the start, laptop | same height and build; pale lights without a lamp
- driver-3.jpg | drivers close by | louvres are blocks, wear on the paint like noise; the seat was lower than in an earlier try, the tyres were changed later

## Tests
On the last code: near-check on canyon, hunt check of the other worker, night-check, golden (60 races unchanged). night-check failed once on "21 sizes in a row" (3 instead of 2) while three other browser checks ran beside it, and passed alone.
Before the last look repairs: near-check on riviera and lagoon.
Not run: table-test, rules, journey, lessons, film-check; rain, snow, storm circuit not looked at; the finish not looked at.

## The 15 rules
| rule | answer | proof |
|---|---|---|
| 1 | no | karpathy-guidelines, ponytail, i-have-adhd read; fun-game-design not opened, no rule of the game touched |
| 2 | yes | no picture of the owner for this game; lines 2, 6, 10, 5, 4 of OPEN.md first, same moments before and now |
| 3 | yes | golden-test unchanged; the lens turns back to the road as soon as a card is laid; random taps not tested anew |
| 4 | yes | before pictures first; passes 5 and 6 put out one by one to find the hovering |
| 5 | no | five causes repaired where they arise; the shadow limit of 60 degrees is a help for the eye, named above |
| 6 | no | near-check took 51 to 69 s, picture runs up to 65 s; phone 402x874, touch, iPhone name |
| 7 | yes | hovering named three times: another way (shape of the tyre, then the throw of the shadow); drawn driver replaced by a body made with Blender |
| 8 | yes | this report, OPEN.md |
| 9 | no | 18-code-only.md and the example's source and pictures not opened this time |
| 10 | yes | camera first, then bodies, contact and shadow, surfaces last; the example was not beside ours, stills of real games were |
| 11 | yes | table below, ?pass=N |
| 12 | no | louvres, plates and stands are plain; people have no dirt |
| 13 | yes | stills of real games only beside ours for the judges, kept outside the repo |
| 14 | no | people move by recorded movement in three moments; the car moves by formulas; strips of 6 to 8 judged, mark 3 |
| 15 | does not apply | no button or pick-up added |

## Passes: share of the picture that changes when the pass is off (laptop, a rival's move, before the last two repairs)
The blur is noisy from picture to picture; values under about 6 % can be that noise.
| pass | seen? | where |
|---|---|---|
| 1 | seen | whole picture, 68.3 % |
| 2 | seen | ground, boards, 16.4 % |
| 3 | seen | grass, tyres, 7.9 %, weak |
| 4 | seen | chrome, road, 11.7 % |
| 5 | seen | under the car, people, 17.3 % |
| 6 | seen | shadow of the car, 8.2 %, hard edge |
| 7 | not seen | 5.6 %, not to be told from the noise |
| 8 | does not fit | dry road, 4.5 % |
| 9 | does not fit | no water in this place, 4.6 % |
| 10 | seen | edges of the car, 6.2 %, weak |
| 11 | seen | hills, stands, 19.7 % |
| 12 | seen | lamps, 11.5 % |

Karpathy: plan=5 steps, verified=5/5, untraced changes=none
