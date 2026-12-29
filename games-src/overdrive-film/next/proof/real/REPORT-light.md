# REAL, part LIGHT (29 Dec): NOT PASSED
File `next/86-real-light.js`, off with `?real=0`, single parts `?realoff=light,sky,road,smear,curve,cam,birds,rim`. Pictures: `light-3.jpg` (owner's picture, now standing, now 150 km/h), `light-strip.jpg` (first 20 s), `light-race.jpg` (before and after), `light-parts.jpg` (all on, then each off: light, sky, road, smear, curve, rim, camera).

1. **Not passed: 7 needed.** Fresh judges, rounds 2 / 3 / 4: same maker overall 5 / 5 / 4, light alone 6 / 6 / 5, road read at once 7 / 7 / 6. Four rounds are used up. The state handed in = camera of round 3 with the repairs of round 4; this mixture was not judged.
2. **Still wrong, mine:** the car is seen square from behind (named in all rounds; a three-quarter camera made the road worse to read, so it is off, `cam.side`), the lower third is empty road, road brown in sun and blue-black in shade, grain coarse when standing, no rim light that can be measured, leaves let no light through, race washed out against the sun (bright points 27 % at one place of three, reference 15 %). `light-race.jpg` shows round 4; the race light did not change afterwards.
3. **Still wrong, not mine:** large brown triangles on the tower and grey shards at the kerb (WORLD), flat red car body (CARS), small clouds in a row (the game's), and at 19 h and 22 h a cyan ring near the start floods the picture with glow; it does so without my file too.
4. **Found and repaired:** the "small white things" are the game's birds, two flat slabs each: now body, tail, bent wings. White scratches in the sky were its old speed lines: gone. At the river the light of the hour was overwritten, because the mirror is drawn first.
5. **Measured** (software drawing, no real phone, no speed known): median .33, bright 14 % (reference .35, 15 %; owner's old state .35, 13 % at colour strength .60, now .49, reference .35). City at 150 km/h, all three parts together: 670 draw calls and 3.31 million triangles, before 700 and 3.38 (the round 4 camera: 727 and 3.50). Pictures in which the shadow is drawn anew cost more (931 and 4.45 in round 4), not compared with before. Race 236 against 237 calls. Lap test on 3 tracks, 30 s: 0.00 % difference. Not looked at: Athens, split screen, rain, on foot, boats. The list of start programs is old now: run `start-record.cjs` before publishing.

## The 15 rules
| rule | answer | proof |
|---|---|---|
| 1 skills first | no | karpathy-guidelines, ponytail, i-have-adhd, film-look read in part; fun-game-design not opened (no play changed) |
| 2 owner's picture first, same place | yes | light-3.jpg; same riverside road and tower, not the exact metre, and another car |
| 3 four laws | yes | nothing taken away but the loose white lines; road read 7 of 10 in round 3 |
| 4 measure, change, measure | yes | median and bright points above; mirror fault came and went with the order of drawing |
| 5 no tricks | yes | birds got a shape instead of being hidden; the light is set after its other owners, not over a wrong one |
| 6 tests by code, phone in play | no | 402x874 @3 with iPhone name, but buttons and speed display are not in the pictures; laps-same.cjs 38 s |
| 7 rule against loops | yes | after the same difference twice another camera was tried, judged worse, taken back |
| 8 faults first | yes | this page |
| 9 method of the examples | no | knowledge pages read; the source of the two examples was not opened |
| 10 camera, size, light, then surface, reference beside | yes | car about 43 % of the width, horizon at 40 % of the height from above (brief: upper third); reference compared outside the repo |
| 11 twelve passes, each switched | no | seven parts switched in light-parts.jpg, not all twelve one by one |
| 12 no flat colour, wear, seams | yes | road: patches, tar seams, worn paint, dust, rubber, two baked pictures in metres |
| 13 references only for camera, size, colours | yes | surfaces are our own |
| 14 weight, strips of 8 | yes | light-strip.jpg; the camera leans and swings out in a bend; the lean was seen only with a fixed turn rate |
| 15 every button answers | does not apply | no button or pick-up in this part |

## The twelve passes
Mean change when switched off, control shot 4.5 of 255 (things move between two pictures).
| pass | seen / not seen | proof |
|---|---|---|
| 1 film curve and light | seen | light 28.6, curve 16.0; judges call it weak |
| 2 noise | seen | road 7.7, light-parts.jpg fourth picture |
| 3 bumps | seen | asphalt when standing, light-3.jpg; not switched alone |
| 4 rough and shiny | not seen | judges: weak, car hardly shinier than the road |
| 5 dark corners | not seen | judges: weak; pass of 60-ladder.js, not changed |
| 6 sun shadow | seen | long shadows across the road, light-strip.jpg; none on the weakest phone step |
| 7 light through thin things | not seen | judges: missing in the leaves, not built here |
| 8 mirror | does not fit | dry road; the river belongs to 78-water.js |
| 9 water light | does not fit | no shallow clear water beside the road |
| 10 rim light | not seen | 3.2, less than the control shot |
| 11 haze in layers | seen | warm band at the horizon, light-strip.jpg; judges: weak |
| 12 glow | not seen | judges: weak, only the arrow board on the track glows |
