# Redline Rally near camera, made real (29 Dec). NOT PASSED
1. **NOT PASSED: "same maker" 4 and 4 of 10 from two fresh judges (7 needed); "what to do" laptop 6, then 5, phone 7 and 7; weight of my car 4 and 4, a rival's move 2.**
2. Worst: the world beside the car. People, boats, bushes and hills are still low-polygon shapes; the car alone was given 6. Next worst: the rival's move in the small window (tiny dark car, white ring, seen from above), and flat cartoon panels over a night scene.
3. Stopped by the rule against loops: two judged rounds, no better mark. Another way, not other numbers: real figures, sails and boats built like the car (plates, seams, round forms), and a low chase camera in the rival's window.
4. Blind comparison of old and new at the same moments (one judge): look 5 against 3; "what to do" 6 against 7, so WORSE. After it I made my car lighter, gave the crowd its colour back and cleaned the sign faces. **No judge saw that last state**; it is what the test page shows.
5. Over the allowed cost in two of eight moments (table below). Weight, sparks and smoke were judged from stills only; nobody has felt it on a phone.

Pictures: `before-phone.jpg`, `before-pc.jpg`, `after-phone.jpg`, `after-pc.jpg` (last state), `checks.jpg` (each pass off alone, grey, crops), `move-me.jpg`, `move-rival.jpg` (8 pictures each, the state the second judge saw).
See it: `games/test/redline-near/?look=night`; `&pass=N` leaves out pass N.

## What was changed (only behind the night look)
Lifted plates on the hull, chips, scratches, mud, treaded tyres, brake discs that glow after braking and cool slowly, smaller tail lamps; tyre marks, sand and dark feet of rails baked once per circuit; dented rusty steel rail and boards instead of white wood; closer and lower driving camera, horizon leans under 5 degrees; more lean and dive; many thin sparks, tyre smoke; haze in layers; lamps on the water; map steps aside while I drive (laptop); only the next sign while I drive.
Faults found on the way and repaired: the camera jumped when a question came up in the middle of the ride back; my car was half outside the phone picture on the lagoon circuit.

## PASS list of the job
| point | result |
|---|---|
| (a) every pass off alone is seen | partly: measured change 0.4 to 14.6 % of the points; 7 on the phone (0.4) and 9 on the laptop (0.6) hardly |
| (b) grey, materials named by a stranger | NOT CHECKED: grey picture is in checks.jpg, no stranger was asked |
| (c) two sizes of detail in a 320x180 crop | road and tyre yes, helmet and sky no |
| (d) judge 7 and 7 | no: 4, and 5 to 7 |
| (e) nothing covers, 13 px, 44 px, not more things | no: on the laptop the message still lies over the rival's car, as before. No button under 44 px on the phone start screen (counted); text sizes not touched, not measured; no thing added |

## Passes
| pass | after | where, share of points that change when it is off: laptop / phone, choosing |
|---|---|---|
| 1 | seen | whole picture, 1.0 / 4.0 % |
| 2 | seen | paint, road, kerbs, 5.7 / 11.4 %; the second judge calls it stamped |
| 3 | seen | tyres; weak on the ground, 1.4 / 1.1 % |
| 4 | seen | chrome against rubber, 1.0 / 2.0 % |
| 5 | seen | under cars and wheel arches, 2.5 / 2.4 %; weak at crowd and boats |
| 6 | not seen | the shadow is there (2.2 / 3.7 %) but hard edged, not soft |
| 7 | seen | sails and umbrellas on the laptop 2.6 %; hardly on the phone 0.4 % |
| 8 | does not fit | dry road, owner's wish |
| 9 | not seen | no shallow water, so no caustics; instead lamp light on the sea, 0.6 / 1.3 %, looks dotted near by |
| 10 | seen | tyres, roll bar, people, 2.4 / 2.3 %; both judges: weak |
| 11 | seen | ship, hills, lighthouse, 4.5 / 5.4 % |
| 12 | seen | lamps, tail lamps, sparks, 7.2 / 14.6 % |

## Cost, counted (no graphics card here, no speed claimed)
| moment | draw calls before, after | triangles before, after |
|---|---|---|
| phone choosing | 69, 68 | 137,531, 143,716 (+4 %) |
| phone start | 42, 49 | 76,229, 107,365 (**+41 %**) |
| phone corner | 51, 47 | 79,088, 83,369 (+5 %) |
| phone overtaking | 66, 73 | 170,066, 195,343 (+15 %) |
| laptop choosing | 73, 73 | 149,990, 156,638 (+4 %) |
| laptop start | 51, 50 | 91,986, 95,885 (+4 %) |
| laptop corner | 53, 59 | 87,736, 107,068 (**+22 %**) |
| laptop overtaking | 83, 80 | 190,304, 197,668 (+4 %) |

New per circuit: one 2048 x 2048 picture of the ground, about 22 MB on the card. Not tried on a phone.

## Tests
Green: golden (60 races), logic 87, turn 28, content 155, shop 48, rivals 75; table-test with real taps on the flat table; film-check same (28 states of 28 equal), night-check; film-check read on the phone (weakest fifth of the spaces 25.8 today, 24.6 here; that run was before the last three changes). Day look: differs from the old one no more than the old from itself (0.2 %).
table-test with real taps in the night look, last state: 402, 375, 2048 and 1366 wide all green (several minutes each in software drawing; the first run hit my 590 s limit after the two phones, the laptops were then run alone with `ONLY=`). Not run: exp, full, rules, journey, lessons (no rule file touched). An earlier night-check failure was my scratch folder's name, not the game; it fails the same way with the old files.

## The 15 rules
| rule | answer | proof |
|---|---|---|
| 1 | yes | karpathy-guidelines, ponytail, i-have-adhd read; fun-game-design was NOT loaded, no rule or decision of the game was changed |
| 2 | no | no picture of the owner for this game in the job; the named faults (toy cars, even road, far, flat bay) were worked on first, same places: before-*.jpg, after-*.jpg |
| 3 | yes | laws not touched: golden-test 60 races equal; "what to do" fell 7 to 6 in the blind comparison, see line 4 |
| 4 | yes | before-*.jpg pushed first; each pass switched off alone in checks.jpg |
| 5 | yes | camera jump and lost car repaired at their cause in src/road3d.js |
| 6 | no | all under a minute except the tap test in the night look; start page checked at 402x874 with the iPhone name, the other pictures 402x874 with touch but without the name |
| 7 | yes | stopped after two judged rounds without a better mark |
| 8 | yes | this report, faults first |
| 9 | yes | plates, vertex marks, code paint after 18-code-only.md; the example's source was listed and its pictures seen, its shader files not read line by line |
| 10 | no | camera, outline, light and surfaces were changed in one step in round 1; the example was not put beside ours on one sheet each round, only seen by the judges |
| 11 | yes | ?pass=N, table above, checks.jpg |
| 12 | no | people, boats, bushes and hills are still plain forms |
| 13 | does not apply | no real game was used as a reference |
| 14 | no | springs, lean, dive, strips move-me.jpg and move-rival.jpg are there, but judged 4 and 2 |
| 15 | does not apply | no button or pick-up was added or changed |
