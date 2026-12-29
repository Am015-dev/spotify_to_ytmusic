# PART OD-CITY-6 (29 Dec): NOT PASSED. One fresh judge: look 3; what to do 4; things apart 5; world 5; play on 5 (7 needed)
1. The judge saw stills, no reference beside them, and no motion. After the judge only the "turn round" arrow was changed; no judge has seen the new one.
2. Worst that stays: "Turn left now" at 103 km/h shows no side road; painted arrows are too flat to read from the low camera; "to the yellow light" where none is seen.
3. **Not done:** 7 (bare wall ends), 8 (pink sign: searched, not found). **Half:** 5 (rings without a sign still appear), 1 (only two of the painted wall kinds have openings).
4. **Not measured:** cost of the new wall, tower and road surfaces on a graphics card, start time, a real phone, rain. Triangles: two more board shapes, one arrow. Nothing was built into games/.
5. `hud-check` and `sign-check` ran before the U-turn arrow was added; `way-check` ran after it.
6. Earlier judges' pictures lacked the window frames of 60-ladder.js, because the picture robot did not wait for them.

| point | cause | now | proof |
|---|---|---|---|
| 2 way back | nothing pointed back | beside the road an arrow over my car and "Back to the road, 15 m"; the wrong way round a U-turn sign | way-check: 60 of 74 places with a fault before, 0 of 61 after (the check was corrected in between: signs are now set before it looks, a way that cuts a corner counts as road) |
| 3 one source | line, black sign and road each worked out their own direction | W.dir() in 91-city-way.js gives line, words and arrow; black sign gone; far from a bend all say straight on | way-check, bend: 9 of 15 disagreed before, 0 of 10 after |
| 6 name plate | drawn through walls | away behind a wall; the line says his gap in metres | way-check "name plate ok" |
| Garage sign | signs of places hung over the goal's plate, light and line | the place sign gives way | sign-check: 9 red before, green after |
| 1 houses | the wall surface evens out brightness, so painted dark panes vanished | walls office and grund: openings, frames, sills, lit rooms; towers: deep windows, sills, ledges (towers not seen close up) | city6-6 |
| 4 yellow | lane lines, crane, bridge boards | pale lines, red crane, boards without arrows; ramps still yellow | city6-3, city6-7 |
| 9 boards | one picture | three | built, the two new ones not looked at |

Checks: `way-check.cjs` (new) green; `hud-check.cjs` phone and laptop, first, ride, mission, cityrace: green; `sign-check.cjs` (new) green. In hud-check the count of arrows that fit was set to the new distance of 20 m (was 30).

## PICTURES
city6-1-start.jpg | first seconds, fast | "Beat Rui" but he is behind me and not seen
city6-2-beside.jpg | on the lawn after a hit | the road itself is not in the picture
city6-3-before-bend.jpg | 90 m before a bend | the arrow on the road is squashed to a star
city6-4-bend.jpg | bend at 103 km/h | side road not seen, Aoi's plate cut at the edge
city6-5-round.jpg | wrong way round | two green rings on the road without a sign
city6-6-evening.jpg | evening, houses | yellow brick in the sky read as a goal
city6-7-boards.jpg | bridge boards | says yellow light, none in the picture

## The 15 rules
| rule | yes / no / does not apply | proof |
|---|---|---|
| 1 | no | karpathy-guidelines, ponytail, i-have-adhd read; fun-game-design not opened |
| 2 | yes | list in its order, phone 402x874 |
| 3 | no | judge gives 4 for "what to do" |
| 4 | yes | way-check and sign-check before and after |
| 5 | yes | one source for the direction; dark panes repaired in the wall surface |
| 6 | no | way-check 76 to 108 s, sign-check 157 to 172 s, hud-check 185 to 214 s, loading included |
| 7 | yes | sign at the edge replaced by an arrow over the car |
| 8 | yes | NOT PASSED in the title |
| 9 | no | 18-code-only.md and the examples not opened |
| 10 | no | no example picture beside ours |
| 11 | no | no sheet of twelve |
| 12 | no | walls of the kinds gable, shop, brick still plain |
| 13 | yes | no picture of another game used |
| 14 | does not apply | no movement of cars changed |
| 15 | does not apply | no button or pick-up changed |

## The twelve passes (own look at the pictures; the judge gave no list)
| pass | seen / not seen | proof |
|---|---|---|
| 1 | seen | city6-1 |
| 2 | seen | city6-7, asphalt |
| 3 | seen | city6-2, studs |
| 4 | not seen | weak |
| 5 | not seen | weak |
| 6 | seen | city6-3, shadow under the car |
| 7 | not seen | missing |
| 8 | not seen | weak |
| 9 | not seen | missing |
| 10 | not seen | weak |
| 11 | not seen | weak |
| 12 | seen | city6-6, lamps and lit rooms |
