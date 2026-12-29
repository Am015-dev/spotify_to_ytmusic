# PART OD-CITY, round 2 (29 Dec, 02:54 to 04:10 UTC): LOOK NOT PASSED. 7 of 10 faults ticked, 3 open (`OPEN.md`)

1. **Five fresh judges, none told the list: look overall 3 of 10 every time (7 needed).** First to last: know what to do 4, 5, 5, 5, 5; things apart 4, 5, 5, 5, 5; world makes sense 3 each time; play on 4, 5, 4, 4, 4. What holds it at 3 in their words: photo-like road, leaves and sky beside toy bricks and brick clouds; hollow or blind houses; flat lawn with big spiky tufts.
2. **Not judged:** the last change of all (soft edge of the smoke, smooth mirror line on the lid) came after judge 5. No real phone, no person, no frame rate, no rain, no deep night, no Athens.
3. **Bug found in the shared state, repaired here:** with the new moving driver of 44-people-sizes.js the camera of the free city climbed 13 m over the car after about 2 seconds. Cause: the hidden driver lies 20 m under the road and the game measured the car as 22 m tall.
4. **The game's rule stays:** an event starts only when one stops under its arch. The line of news now says so 170 m before it.

| fault | ticked / open | proof |
|---|---|---|
| 1 empty brown road | ticked | not named by any of the 5. Scan of asphalt, tyre arcs, joints, lids, single leaves; hue taken out; lens looks up, car stands lower (city2-1) |
| 2 striped ground | ticked | stripes not named by any of the 5. Cause: every lawn above 9 m was drawn as a wood seen from above, in cells of 6.5 m. Now a scanned lawn. New complaint, 5 of 5: flat, blurry |
| 3 no visible goal | open | judges 1, 2, 3 and 5 name the wording or the unseen arch, 4 does not |
| 4 trees like firs, far ones in another style | ticked | not named. Third way: leaf skins with holes, far pictures made from the same trees. Leaf quality still named by 2, 3, 4 and 5 |
| 5 mirror of the deck | open | brown "dust" was the light edge of 86- lying over the whole lid; removed. Judge 5: stair-steps; smoothed since, not judged |
| 6 soft dark under the tyres | ticked | judge 5: dark corners "under the car yes". Judges 1 to 4 still named it; hard core, wider shade and ruts on the lawn came in between |
| 7 driver's head high above the car | ticked | not named as too high. Seat 1.15 lower. New: "only a red ball", brown helmet in the race |
| 8 brick block over the road at the start | ticked | not named; the load hangs beside the road |
| 9 smoke like cotton, marks like beams | open | beams not named any more; smoke named by all 5, last for straight edges and a grid (repaired since, not judged); marks named as missing by 1 to 4 |
| 10 laptop start list | ticked | start-record.cjs on the final surfaces: 156 programs, was 136. The imitated start time (start-sim.cjs) did not finish in 110 s here: gain not measured |

**Checks:** race rules unchanged: 1810 pictures on pana, 8 cars, 0 values changed, 0 dice (run before the last two shader lines). cars-test green. First 60 s with real touches and keys, no error: phone 2,017 m on the final code, laptop 2,007 m two steps earlier. Cost at the start on the phone, measured at 03:39: 284 draw calls and 1.127 million triangles, without this file 278 and 1.053. New data 87-scans.js, about 0.6 MB, licences in SOURCES.md. hud-check phone: ride and foot green, mission 2 red from the SMASH line, not from this file.

## PICTURES
city2-1-start.jpg | start, before and after (before the last mirror change) | arch named in the text is not in view; crane arm crosses the news line
city2-2-fast.jpg | 129 km/h | edges smear, houses are plain boxes
city2-3-lawn.jpg | over the lawn, with ruts | tree stands before the billboard, loose bricks in the air, blades still too big
city2-4-arch.jpg | stopped under the first arch | place button and news line say the same twice
city2-5-slide.jpg | race, brake held | hardly any dark mark right behind the tyre, a loose dark brick
city2-6-go.jpg | race, just after GO | helmet brown, banner covers the start sign
city2-7-laptop.jpg | laptop, evening, crossing | green tower stands on a hollow ground floor; before the last mirror change

## The 15 rules
| rule | yes / no / does not apply | proof |
|---|---|---|
| 1 | no | karpathy-guidelines, ponytail, i-have-adhd read; fun-game-design not opened, look job |
| 2 | yes | named faults first, same start and phone: city2-1 |
| 3 | no | one goal shown at a time; "always clear what next" gets 5 of 10 from the judges |
| 4 | yes | stripes, orange lid and climbing camera each traced to one line and switched there |
| 5 | yes | hill rule, light edge and measuring of the car repaired where they are made |
| 6 | no | robots at machine speed, 402x874; the 60 s city run takes about 100 s here |
| 7 | yes | trees third way, smoke third way, mirror second way; same total mark five times is reported, not hidden |
| 8 | yes | NOT PASSED in the title |
| 9 | no | 20-realism read; 18-code-only.md and the source of the examples not opened |
| 10 | no | two real games beside ours for every judge, not for my own look each round |
| 11 | no | parts switch with `?cityoff=`, no sheet of twelve pictures |
| 12 | no | far houses, tower base and billboard backs are still plain |
| 13 | yes | pictures of other games stayed outside the repository, compared only |
| 14 | does not apply | no movement changed; cars-test.cjs same true |
| 15 | does not apply | no button or pick-up changed |

## The twelve passes (words of judge 5)
| pass | seen / not seen | proof |
|---|---|---|
| 1 | seen | city2-1, city2-7; purple sky is heavy |
| 2 | not seen | weak: road yes, lawns and far walls flat |
| 3 | not seen | weak: road and bricks only |
| 4 | not seen | weak: car shiny, reflections were jagged |
| 5 | not seen | weak: under the car yes, fences and people barely |
| 6 | not seen | weak: trees soft, own car blocky in the race |
| 7 | not seen | weak: a hint in the leaves, city2-3 |
| 8 | does not fit | stair-steps on the car; smoothed since, not judged |
| 9 | not seen | missing, no water or wet ground |
| 10 | not seen | missing, no bright edge on the car |
| 11 | not seen | weak: thin haze at the horizon |
| 12 | not seen | weak: tail lamps and signs, street lamps barely |
