# PART OD-CITY-5 (29 Dec): NOT PASSED. Three fresh judges: look 4, 4, 3; what to do 5, 5, 5; things apart 5, 5, 5; world 4, 3, 5; play on 5, 4, 5 (7 needed)
1. The third judge saw the last state but for one repair: the sharp black sign. The look did not rise over round 4 (4 and 4); the houses hold it down now, no longer the ground.
2. **Not measured:** frame rate, real phone, cost of the new surfaces on a graphics card, start time (the start list of programs is older than these surfaces), rain, laptop. Nothing was built into games/.
3. The judges had no reference picture beside ours. Several pictures were taken from places the car was set down at, not driven to: faults like "car on a lawn" come partly from that.

| point of the list | cause | now | proof |
|---|---|---|---|
| 2 pavement | the ground had only one surface, lawn | slabs along both kerbs and before the shop fronts, with a stone rim, drawn into the ground: a map of 256 m, anew every 40 m, 1.6 ms on this machine | city5-2, city5-7 |
| 3 arrows | plates tipped over the road | painted into the asphalt, 12 m long, lying still, one every 30 m | city5-2, city5-4; three judges read them as the way |
| 4 one ground | scan, loose blades, brick trees | green plates with studs of .36 m, far away the plates alone; all loose blades out (89-live-grass.js deleted) | city5-5; two of three judges still name the studs as large or soft |
| 5 signs | money, metres, gate all yellow | money yellow, metres black, gate of a race white, the last chequered (gate not looked at) | city5-4 |
| 8 white walls | two causes: wall colours copied as bytes (brightness 60 to 86 instead of under 1, `60-ladder.js`), and a whole ground floor lit as one pane | brightest wall colour 1.07; light only in fields with a room | city5-6 |
| 9 orange brick | one colour for all walls | five kinds, one for each 60 m; joints straight (they followed the bumps) | city5-5 |
| 1 crash pieces | all from one point | from the corners of the car, three sizes | city5-3; judges still find the crash hard to read |
| also | "yellow light" said where none is seen; metres smeared at speed | "Follow the yellow arrows" beyond 350 m or a turn; no smear on the sign | read at 120 km/h |

Checks: `hud-check.cjs` phone first, mission, cityrace: green on the final state. `qa/hunt-ground.cjs`: red 0, run before the last look repairs (they move nothing). `hunt-cover` not run. In hud-check the count of arrows that fit was set to the new distance of 30 m (was 27).

## PICTURES
city5-1-start.jpg | first seconds | line of news dim while it changes
city5-2-road.jpg | on the kerb | Aoi's plate without Aoi, blue ring not explained
city5-3-hit.jpg | crash at 146 km/h | car and pieces hard to tell apart
city5-4-shops.jpg | street with shops | says "yellow light", none in the picture
city5-5-lawn.jpg | on the lawn | pink sign, no way back to the road
city5-6-house.jpg | evening houses | towers patchy, walls plain
city5-7-pavement.jpg | pavement, evening | bare end of a wall ahead, haze over the car
city5-8-street.jpg | fast, evening | blurry blocks on the left; the sign was still smeared

## The 15 rules
| rule | yes / no / does not apply | proof |
|---|---|---|
| 1 | no | karpathy-guidelines, ponytail, i-have-adhd read; fun-game-design not opened |
| 2 | yes | list in its order, phone 402x874 |
| 3 | no | judges give 5 for "what to do"; who wins was not changed |
| 4 | yes | white houses: parts hidden one by one until the cause was found, 61.7 before, 1.07 at most after |
| 5 | yes | glare repaired where the colours are copied |
| 6 | no | hud-check 61 s, hunt-ground 144 s, loading included |
| 7 | yes | arrows by another way, paint and not plates |
| 8 | yes | NOT PASSED in the title |
| 9 | no | 18-code-only.md and the examples not opened |
| 10 | no | no example picture beside ours |
| 11 | no | `?cityoff=paving,studs,walls` switch, no sheet of twelve |
| 12 | no | house walls still plain |
| 13 | yes | no picture of another game used |
| 14 | does not apply | no movement of cars changed |
| 15 | does not apply | no button or pick-up changed |

## The twelve passes (from the judges' words and the pictures)
| pass | seen / not seen | proof |
|---|---|---|
| 1 | seen | city5-1 |
| 2 | seen | city5-7, slabs |
| 3 | seen | city5-5, studs |
| 4 | not seen | weak, judge: varied gloss missing |
| 5 | not seen | weak |
| 6 | not seen | weak, judge: contact shadows |
| 7 | not seen | missing |
| 8 | not seen | weak |
| 9 | not seen | missing |
| 10 | not seen | weak |
| 11 | not seen | weak, judge: layered haze missing |
| 12 | seen | city5-7 |
