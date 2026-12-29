# PART OD-CITY-4 (29 Dec): NOT PASSED. Two fresh judges: look 4 and 4, what to do 5 and 4, things apart 4 and 4, world 3 and 3, play on 4 and 4 (7 needed)
Left out after being named three times (rule against loops): the arrows on the road are not tuned again; next way in `OPEN.md` 3.
1. After the second judge four repairs, not judged again: mission order, name plate in the car's colour, shadow under a hopping car, hard edge in the smoke.
2. **Not measured:** frame rate, real phone, cost of the new surfaces, start list of the programs (start-record.cjs), Athens, rain. Nothing was built into games/.
3. Not worked on: hud 3 (SHORTCUT signs of the circuits).

| point | cause | now | proof |
|---|---|---|---|
| TAP HERE stays in a mission | the game asks after its offers only while nothing runs | gone at the next step | 300 steps of a mission: shown in all before, in none after |
| live 1 bricks in the air | mostly the round studs a hit gives, not the bricks: up to 13.8 m high | 2.4 m at most, along my way, a shadow spot under each; the crash itself is still a ball of slabs | robot runs of 25 to 40 s |
| live 2 shop fronts | windows were only painted | 272 fronts with door, window, goods, awning, sign (`89-live-shops.js`); the game's own bodies differ up to 2.7 m from the walls one sees, so each was measured with seven rays; 298 of 570 left out | city4-3 |
| live 7, hud 7 goal in sight | plate left the picture | stays at the edge as an arrow with metres and follows the way, not the straight line: in the picture 440 of 440 looks while there is a goal; the goal itself 239 of 440 | robot, 50 s |
| live 4 lawn | flat, hard edge | short grass at the kerb; the green strip between two ways has a kerb and closed ends; judges still say carpet | city4-2, city4-6 |
| live 6 smoke, marks | thin smudge; then two kinds on top of one another | the smoke of the circuits, thinner; the game's own puffs at my tyres away; bands on the road | city4-5 |
| live 8 rival | small plate, yellow car with lamps | plate twice as large, his car's colour; the green car comes first | city4-1 |
| hud 1 city race shows no way | the way finder is off in a race | arrows along the course, light and plate on the gate | 0 arrows before, 7 after |
| hud 2 BACK TO ROAD | with the gas held the sign never went away again, and waiting for GO counted as stuck | only when stuck | city4-4 |
| hud 8 mission | - | "Follow the arrows, win 1,600 before 0:00" first | city4-6 |
| hud 9 takedown | names only up to 60 m | up to 400 m; "Slides fill BOOST" when it is empty | not seen by a judge |
| also | GARAGE button beside the first goal; smash tip over the plate; stars like snow | first goal alone; tip in the one line; stars at 30 % | city4-1, city4-5 |

Hunts, full runs one after the other: `qa/hunt-ground.cjs` red 0 (104 s), `qa/hunt-cover.cjs` GREEN (271 s, longer than a minute): car covered over 30 %: city 0.12 %,0.80 % of the time, 12 circuits 0.09 %. Same state as hud-check.

`hud-check.cjs`: arrows asked for = as many as fit on the way (the first goal is 108 m away, four never fitted). Run on the state before the smash tip went to the lowest rank (one number).

## PICTURES
city4-1-start.jpg | first seconds | plate +850 and light mean one goal in two signs
city4-2-lawn.jpg | over the verge (one step before the end) | lawn a blurry carpet, plate stands in the sky
city4-3-shops.jpg | along shops, evening | no pavement, smoke on a lawn, smash tip without a car near (now lowest rank)
city4-4-race.jpg | city race after a hit (one step before the end) | my car is lost in glow and smoke behind a post
city4-5-slide.jpg | slide and crash | crash pieces a ball of slabs
city4-6-mission.jpg | mission, first second | the green ring is not explained

## The 15 rules
| rule | yes / no / does not apply | proof |
|---|---|---|
| 1 | no | karpathy-guidelines, ponytail, i-have-adhd read; fun-game-design not opened |
| 2 | yes | list in its order, phone 402x874 |
| 3 | no | judges give 4 to 5 for "what to do"; who wins was not changed |
| 4 | yes | studs, puffs, offers and walls measured before and after; smoke switched off one kind at a time |
| 5 | yes | offer, stuck sign and studs repaired where they are made |
| 6 | no | robots at machine speed, but hud-check takes 60 to 90 s a part, loading included |
| 7 | yes | road arrows left out after three judges |
| 8 | yes | NOT PASSED in the title |
| 9 | no | 18-code-only.md and the source of the examples not opened |
| 10 | no | no example picture beside ours |
| 11 | no | parts switch with `?cityoff=shops,grass,tyres`, no sheet of twelve |
| 12 | no | lawn, side walls and brick walls still plain |
| 13 | yes | no picture of another game used |
| 14 | does not apply | no movement of cars changed |
| 15 | yes | the button leaves at the next step; no pick-up was changed |

## The twelve passes (from the judges' words and the pictures)
| pass | seen / not seen | proof |
|---|---|---|
| 1 | seen | city4-1 |
| 2 | seen | city4-2 |
| 3 | not seen | weak |
| 4 | not seen | weak |
| 5 | not seen | weak |
| 6 | not seen | weak |
| 7 | not seen | missing |
| 8 | not seen | weak |
| 9 | not seen | missing |
| 10 | not seen | weak |
| 11 | seen | city4-3 |
| 12 | seen | city4-3 |
