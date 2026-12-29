# Redline Rally, real look, second job: the world beside the car (29 Dec). NOT PASSED
1. **NOT PASSED: look 3 and 3 of 10 from two fresh judges (7 needed; the old version got 2 and 2 beside it). Both picked ours out as the home made one in under a second.**
2. Worst: people (2 and 2): faceless figures with mitten hands when they stand near. Then the light: it belongs to the car, not to the place; grass and hills are still flat. Weight of my car 3 and 3, a rival's move 3 and 4.
3. "I see at once what to do", phone: 6, then 7 (old version beside it 5, then 6). The laptop got no mark of its own; both judges call it crowded: the message lies on the blue car, the map on the crowd.
4. Stopped by the rule against loops (same mark twice, three rounds used). The other way: ONE corner in which every lamp throws a real pool and shadow on road, grass, people and boards, worked out once and kept; and people from scans or recorded bodies. Made of round bodies by code they stay dolls. Scans are allowed today only for Nightrun: the owner's decision.
5. The rival's moment costs clearly more than before (table). Movement was judged from strips of stills; nobody has felt it on a phone, no speed is claimed.

Pictures here: `phone-before-after.jpg`, `pc-before-after.jpg`, `checks.jpg` (each pass off alone, grey, crops), `move-me.jpg`, `move-rival.jpg`, `baked-figures.jpg`. Smoothing of edges is off in all of them (test tool).
See it: `games/test/redline-near/?look=night`; `&pass=N` leaves out pass N. The live game was not touched.

## What one sees that is new (only the night look; new file `src/side3d.js`)
- 2,708 cards in one draw call: people in 16 postures, bushes, trees, palms, telephones that flash; drawn once on the graphics card as round bodies, then lit in the scene. Near people are dark shapes with a lit edge.
- Yachts with round hull, deck, cabin, rig and bellied sails; hills as lines of ridges; flags in folds; a steel gantry over the line; worn stone along the water; tufts at the verge.
- Eight advert boards of our own story, never half a name; a readable number plate.
- Dry fine asphalt with rubber, lamps lying on it; sparks from the floor when braking; glowing discs; burning gas instead of the paper flame.
- Lower and nearer camera behind my car; the rival's window looks from low behind that car; on the phone the whole start grid is in the picture.
- Panels of dark glass, faces and cards a little darker, wood gone. The cards themselves are still flat cartoons.

## Two judges, each fresh, unnamed pictures beside a real game and the taxi example
| | round 2 | last state |
|---|---|---|
| look | 3 | 3 |
| people / boats and hills / barriers | 2 / 3 / 2 | 2 / 3 / 3 |
| road / light / panels | 3 / 3 / 5 | 4 / 3 / 4 |
| what to do, phone, new against old | 6 against 5 | 7 against 6 |
| my car's weight / rival's move | 3 / 3 | 3 / 4 |

The second judge saw the code that is on the test page.

## PASS list of the job
| point | result |
|---|---|
| (a) every pass off alone is seen | partly: 3 (1.1 %) and 9 (1.3 %) hardly |
| (b) materials named by a stranger | partly: car, road yes; boards half; sails, grass, wall, clothes no. Asked on colour pictures, not on the grey one |
| (c) two sizes of detail in a crop | tyre, sails, boards yes; grass no |
| (d) judge 7 and 7 | no: 3 and 7 |
| (e) nothing covers, 13 px, 44 px, not more things | no: laptop message over the blue car, map over the crowd, as before. Phone, start of a turn: smallest text 13 px, no button under 44 px (measured on the test page). No thing added |

## Passes
Share of points that change when the pass is off, laptop; the map that was still fading is left out of the count.
| pass | after | where |
|---|---|---|
| 1 | seen | whole picture, 32.4 % |
| 2 | seen | kerbs, road, paint, 14.3 % |
| 3 | not seen | tyres and road, only 1.1 % in the corner: too weak since the asphalt became finer |
| 4 | seen | chrome against rubber, lamps on the road, 7.7 % |
| 5 | seen | under the car, wheel arches, 4.5 % |
| 6 | not seen | the shadow is there, 4.4 %, but hard edged, not soft |
| 7 | seen | sails glow from behind, brown without it, 5.0 % |
| 8 | does not fit | dry road, owner's wish; kept for races in the rain |
| 9 | not seen | no shallow water, so no caustics; instead glitter of lamps on the sea, 1.3 % |
| 10 | seen | edges of near people, tyres, 3.2 %, weak |
| 11 | seen | ship, hills, lighthouse, 10.2 % |
| 12 | seen | lamps, beams, tail lamps, 12.4 % |

## Cost, counted (no graphics card here, no speed claimed)
| moment | draw calls before, after | triangles before, after |
|---|---|---|
| phone choosing | 68, 64 | 143,716, 105,021 (-27 %) |
| phone corner | 47, 58 (**+23 %**) | 83,387, 91,811 (+10 %) |
| phone overtaking | 73, 78 | 195,379, 147,568 (-24 %) |
| phone rival | 47, 85 | 93,265, 143,068 (**+53 %**) |
| laptop choosing | 74, 77 | 156,640, 122,486 (-22 %) |
| laptop corner | 61, 63 | 117,800, 96,235 (-18 %) |
| laptop overtaking | 80, 83 | 197,676, 148,298 (-25 %) |
| laptop rival | 50, 95 | 74,466, 162,565 (**+118 %**) |

The rival rows are not like for like: at that moment the old look opened no window but climbed high up; now the window opens, so the place is drawn twice. The old look's cost with an open window was not measured. New on the card: two pictures of 1024 x 1024 and one of 1024 x 512, about 13 MB.

## Tests
Green: golden (60 races), logic 87, turn 28, content 155, shop 48, rivals 75 (run after round 2; afterwards only drawing changed). On the last state: night-check, film-check same (27 states of 27), table-test with real taps in the night look at 402, 375 and 1366 wide.
Flat table: the full run failed once (Play could not be tapped within 1.5 s at 2048 wide, while about ten browsers shared four cores); that size alone afterwards passed, the other three passed in the full run.
Not run: night look with taps at 2048 wide, film-check read, exp, full, rules, journey, lessons. Other circuits: only canyon and storm looked at, two pictures each, no error.

## The 15 rules
| rule | answer | proof |
|---|---|---|
| 1 | yes | karpathy-guidelines, ponytail, i-have-adhd, fun-game-design (first part) read |
| 2 | yes | no picture of the owner for this game; the named faults (people, boats, bushes, hills) first, same places: phone-before-after.jpg, pc-before-after.jpg |
| 3 | yes | golden-test 60 races unchanged; what to do 7 against 6 for the old look on the same moments |
| 4 | yes | before pictures and counts taken first; checks.jpg; counts of passes corrected once (fading map) |
| 5 | yes | sea like gravel: noise far too fine; boards without a name: negative number; both repaired at the cause in src/ |
| 6 | no | the tap tests in the night look take many minutes in software drawing; phone pictures 402x874, touch, iPhone name |
| 7 | yes | stopped after two judged rounds with the same mark 3 |
| 8 | yes | this report, faults first |
| 9 | no | method and pictures used, taxi's ram.jpg beside ours for the judges; the example's source was loaded but not read this time |
| 10 | no | camera, outlines and surfaces were changed together in round 1; the example stood beside ours only for the two judges |
| 11 | yes | ?pass=N, table above, checks.jpg |
| 12 | no | grass is flat near by, cranes and houses on other circuits are still boxes |
| 13 | yes | one evening picture of set G6 beside ours for light only, kept outside the repo |
| 14 | no | strips move-me.jpg and move-rival.jpg exist, judged 3 and 4; people jump and sway by formulas, not from recorded movement |
| 15 | does not apply | no button or pick-up was added or changed |
