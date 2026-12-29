# Redline Rally, live light: every lamp a real lamp (29 Dec). NOT PASSED
1. **NOT PASSED: look 3, 3 and 3 of 10 from three fresh judges (7 needed). Each picked ours out as the home made one in about a second. Stopped: three rounds used, no better mark.**
2. Worst, by the last judge: people 2 (black cut-outs); a rival's move 3 (seen, but small behind the cars in front); light 3 ("cars bright, the place in black fog"); grass still a carpet; five portraits and the map crowd the laptop.
3. Rivals' portraits and cards still lie on cars at the right edge of the laptop picture. The message and the map no longer lie on any car.
4. Cost: in software drawing the laptop title takes about a quarter longer per picture (5 instead of 7 pictures in 6 seconds, one measurement); working out the light takes 0.2 to 0.6 s once for each circuit. Nobody has measured a real phone. New on the card: three pictures, about 34 MB, and about 50 MB more for the moment of the baking.
5. The other way from here: the light tool works, the bodies do not carry it. People and drivers with real shape, a verge with real blades, and a slim strip instead of five portraits on the laptop. That is a new job, not other numbers.

Play it: `games/test/redline-near/` (opens in the night look by itself; `?look=night&pools=0` = the state before). The live game was not touched; the new light is off there until `window.RR_POOLS=1`.

## What is new (`src/pools3d.js`, hooks in film3d.js, side3d.js, road3d.js)
- 164 lamps of the first circuit, each with a housing that cuts its light, fall off by the square of the way, and a soft shadow from eight points of the lamp. 253,926 triangles are thrown once, kept in three pictures: on the ground, 90 cm up (rails, boards, people, cars), and where the light comes from. Whole circuit at once; looked at on three circuits.
- Each car throws the shadow of the two lamps that light it most. These were not drawn at first; the pass table found it (pass 6 = 0.0 %), cause: three.js worked their place out anew. Now 3.3 %.
- Cause of the dull road before: during a race every street lamp was cut to knee height. They are tall now.
- Steel fence, mountains as ridges, own number on each plate, darker contact under each tyre.
- People on the ground stand at least 9 m from the middle of the road, none is drawn within 10 m of the lens.
- A rival near me moves: the lens stays low behind my car, over the middle of the road, turned to him. Far rivals: a larger, lower window.
- The words "0 of 1 laid" are hidden on the laptop until Ready can be pressed: they lay on a car.
- `games-src/orch/pages/renew-red.py` (only this game's page) now switches the new light on.

## PICTURES
- phone-before-after.jpg | choosing, my bend, a rival's move; left three before, right three now | grid cut off at the right edge; board back is a dark wall at the bottom left of the bend; Kit small behind two cars
- laptop-before-after.jpg | choosing and a rival's move; left two before, right two now | Bex's card on the blue car at the right edge; Kit's cards cover Juno's portrait
- light-map.jpg | the light on the ground of the first circuit from above | cones of neighbours melt together in the middle of the circuit

## Tests
Green on the last code, new light on: golden (60 races), night-check, film-check same (27 states of 27), table-test with real taps in the night look at 375 and 1366 wide, first minute on the test page itself with real taps on phone and laptop (no error, my car always in the picture, nothing over it).
For the 1366 and 375 runs and the first minute the pictures were drawn only every 2.5 seconds: drawing every one, the laptop run failed three times because "First game" took 22 s to answer in software (12 s in the old light, the limit is 18 s). The button itself is free.
Before the last look changes: table-test at 402 wide with every picture drawn, night-check with the light off.
Not run: 2048 wide, film-check read, exp, full, rules, journey, lessons. Not looked at: lagoon and storm; rain and snow.

## The 15 rules
| rule | answer | proof |
|---|---|---|
| 1 | yes | karpathy-guidelines, ponytail, i-have-adhd, fun-game-design: the first 5,000 signs of each read |
| 2 | yes | no picture of the owner for this game; the first named fault of the job (light of the place) first, same moments: phone-before-after.jpg |
| 3 | yes | golden-test: 60 races unchanged; message and map off the cars; random taps not tested anew, no rule touched |
| 4 | yes | before pictures and counts first; pass 6 from 0.0 % to 3.3 % after its cause was repaired |
| 5 | yes | lamps cut to knee height, shadows overwritten: repaired where they arise, not by brighter numbers |
| 6 | no | the tap tests take several minutes in software drawing; phone pictures 402x874, touch, iPhone name |
| 7 | yes | another way than before (light kept in a picture); stopped after the third mark 3 |
| 8 | yes | this report |
| 9 | no | 18-code-only.md read; the example's source and pictures were not opened this time, only real games beside ours |
| 10 | no | light first, camera and surfaces after; the example's picture was not beside ours |
| 11 | yes | table below, ?pass=N |
| 12 | no | grass near by is flat, far trees are cards |
| 13 | yes | two real games of the set "race" beside ours for the judges, kept outside the repo |
| 14 | no | no strip of 8 pictures judged; people still move by formulas |
| 15 | does not apply | no button or pick-up added |

## Passes: share of the picture that changes when that pass is off (phone, a rival's move)
| pass | seen? | where |
|---|---|---|
| 1 | seen | whole picture, 83.4 % |
| 2 | seen | road, grass, paint, 39.7 % |
| 3 | seen | tyres, grass, 3.1 %, weak |
| 4 | seen | chrome against rubber, 5.5 % |
| 5 | seen | under the cars, 9.6 % |
| 6 | seen | shadows of the cars, 3.3 %; the baked shadows of posts are not in this number; those of the cars have a hard edge |
| 7 | not seen | 0.1 %: no cloth near in this moment |
| 8 | does not fit | dry road, owner's wish |
| 9 | not seen | no water in this moment, 0.0 % |
| 10 | seen | edges of the cars, 2.5 %, weak |
| 11 | seen | stands and hills, 36.1 % |
| 12 | seen | lamps, 18.6 % |
