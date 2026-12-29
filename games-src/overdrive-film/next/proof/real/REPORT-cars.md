# PART CARS (52-real-cars.js, `?real=0` = off): NOT PASSED

1. **Marks of two fresh judges: 4 and 4 for "same maker as the reference" (7 needed), 5 and 5 for "road read at once" (7 needed).** Four rounds are used up. After the second judge I still changed three things (finer bumps, less dust, less dive); nobody has judged that state.
2. **Worst faults left:** the red panels look too even, hardly any sky or road stands in them; when braking the tail still stands high above the wheels (my share is now 4.5 degrees, was 5.6; 35-, 36- and 37- add their own lift); no dark contact right under the tyres; the driver is mostly hidden by the wing; the lamps of rivals and traffic do not glow, only mine. The lamp glow finds red lamps in the lamp mesh; the Charger 70 has red bricks there instead, so it probably has none (not looked at).
3. **Repaired on the way: traffic on phones had no wheels** (seen in the first picture before my file). Cause: at quality low PC_* sorted wheels by what is in view, then WB_pre took wheel j for car j. Traffic now stays out of PC_*; brake lamp and wheel spin follow the right car. `cars-2-wheels.jpg`; the two halves are different moments.
4. **Cost, counted on the phone in the city:** own sun shadow 4 to 6 draw calls and about 23,000 triangles, lamp glow 1 call; standing at the same place 264 calls before, 269 to 274 now with all three parts. The wheels that were missing cost up to 4,320 triangles for each near car. In a race 714 calls and 1.3 million triangles; I have no count from before, so the 10 percent limit is not proven there. No speed was measured.
5. **Tests:** car-check green (rod, Charger 70: no wheel missing), no shader fails on phone and laptop. `cars-test.cjs` is RED ("the lean changes the driving"), and equally red with `?real=0`: older fault, not repaired. `04-start-programs.js` (laptop start list) was recorded without these surfaces: record again with start-record.cjs.

Pictures: `cars-1-start.jpg` (owner, before, step 1), `cars-3-passes.jpg` (one frozen moment, each pass off), `cars-4-strip.jpg`, `cars-5-final.jpg` (owner's picture, before, now with the other two parts, now near; not his place and not his car). In the strip, pictures 2 to 4 are the last state, 1 and 5 to 8 the state just before. The reference is not in the repo. Tool: `cars-shoot.cjs` (CAR= PLACE= DPR=3).

## The 15 rules
| rule | yes / no / does not apply | proof |
|---|---|---|
| 1 | no | karpathy-guidelines, ponytail and i-have-adhd read only in their first 3,500 letters; fun-game-design not loaded |
| 2 | no | his picture was first, but his exact place and car were not found; shown at the start place with the Hot Rod, cars-5-final.jpg |
| 3 | does not apply | no rule, number or control of the game was touched, only looks |
| 4 | yes | wheels: wheel count at the moment of drawing 1 instead of 2, set by WB_pre; right after the change, point 3 |
| 5 | yes | wheels repaired in the list that lost them, nothing hidden |
| 6 | no | phone 402x874, touch, iPhone name, in play; but loading takes 56 to 100 s, so not every run stayed under a minute |
| 7 | yes | after the first 4 another way (lamps, road and sky in the paint), after the second 4 stopped |
| 8 | yes | this report, NOT PASSED first |
| 9 | yes | the taxi's cab.jpg opened outside the repo; own baked picture as in 18-code-only.md part 4; its shaders were not read |
| 10 | no | reference beside ours at the start and for both judges, not in every round; camera and light belong to PART LIGHT |
| 11 | no | `?norc=N` and FILM.realCars.x[N] switch each pass, cars-3-passes.jpg; pass 3 is hardly seen (1 percent of points) |
| 12 | no | seams, wear, dust, lamps in a ring; but the red panels still read as one flat colour (both judges) |
| 13 | yes | reference used for colour, light and camera only |
| 14 | yes | cars-4-strip.jpg, 8 pictures: braking 97 to 80 km/h, bend with up to 3.7 degrees of lean |
| 15 | no | braking is seen at once (lamps, dive, smoke); sound was not checked |

## The twelve passes on the cars (share of points that change by more than 8 of 255 when the pass is off, last state)
| pass | seen / not seen | proof |
|---|---|---|
| 1 | does not apply | light and film curve are PART LIGHT, 86-real-light.js |
| 2 | seen | dust, tint of each brick, worn corners: 9 percent |
| 3 | not seen | 1 percent; stronger gave crackle on the tail (second judge), taken back |
| 4 | seen | scratches, dull and shiny: 8 percent |
| 5 | seen | joints and foot of each brick: 7 percent |
| 6 | seen | own sun shadow, weak: 3 percent |
| 7 | does not apply | nothing thin on the car |
| 8 | seen | 17 percent when switched, yet both judges miss a clear mirror |
| 9 | does not apply | no water |
| 10 | seen | weak: 3 percent |
| 11 | does not apply | haze is PART LIGHT |
| 12 | seen | tail lamps when braking, cars-4-strip.jpg; weak otherwise |
