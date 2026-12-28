# One scene of the flight beside the taxi film (28 Dec, 5 rounds)
**Result: a big step, but not level with the film.** No judge gave our last picture a 7 in any row, and every judge preferred the film. Handed in: round 5 (`round-5.jpg`: theirs, ours, our phone).
See it: `games-src/nightrun/film/still.html` in a browser, runs by itself. `?t=4.6` one still, `?fps=1` read-out, `?px=.75` fewer pixels, `?smear=0`. The live game is not touched.

## Brightness (0 to 255)
| | mean | below 40 |
|---|---|---|
| film: cab / boxed-in / slam | 65 / 85 / 77 | 33 / 13 / 19 % |
| our old flight | 30 | 81 % |
| round 1 / 2 / 3 / 4 / 5, laptop | 78 / 84 / 89 / 99 / 80 | 34 / 22 / 15 / 8 / 22 % |
| round 5, phone | 91 | 10 % |

## Marks (a new judge each round, not told which is ours; ours / film)
| Round | hero | light | depth | material | colour | movement | what the judge said was largest |
|---|---|---|---|---|---|---|---|
| 1 | 6/6 | 5/7 | 5/7 | 5/6 | 5/7 | 5/7 | "separate models placed over a city" |
| 2 | 6/6 | 5/7 | 6/8 | 6/6 | 6/7 | 6/7 | "in ONE the light lands on things; in TWO it mostly sits beside them" |
| 3 | 6/6 | 5/7 | 6/7 | 5/6 | 5/7 | 6/7 | "its signs shout louder than its ships" |
| 4 | 6/6 | 5/7 | 5/8 | 5/6 | 6/7 | 7/7 | "the traffic is white and red dashes that light nothing" |
| 5 | 6/6 | 5/7 | 5/8 | 4/6 | 5/7 | 5/7 | "vehicles sit on the scene, not in it" |
| 5 beside cab.jpg | 6/6 | 5/7 | 6/7 | 4/7 | 6/6 | 6/8 | "stylised game illustration: drawn edges" |

The marks do not climb: each judge is new, and round 2 has the highest sum. So a sixth judge ranked rounds 2 to 5 blind: **5, 2, 4, 3**, about 65 % sure ("the clearest story ... light lands on things"; round 2 has the better worn paint).
Fair warning: rounds 1 to 3 show second 7.4, round 4 second 5.4, round 5 second 4.6. From round 4 on I picked the best moment out of several, and the street of signs was picked out of five.

## What carried it
1. Camera looks down into the avenue instead of at far houses; my ship 37 % of the width instead of 15 %.
2. Light of all signs and lamps baked once on walls and road; the six strongest boards beside a ship light its hull, with falloff and shadow.
3. Dark paint under a thick wet coat: one sees the lamps, not the paint.
4. My own mistake for four rounds: smear twice as long as the film's wiped out the light on the road. Now about 0.6 m, like the film.

## Still behind the film
- **Material** (4): hulls look like clean plastic with drawn seams. Round 2's chipped paint was better and got lost in round 5: bring it back first.
- **Light on hulls** (5): too much soft light; 30 to 40 % of each hull should fall dark.
- **Depth:** the end of the street is closed by a stack of signs; no landmark built.
- **Street:** one car shape only; no tram, van, people; road looks hazy, not wet.
- Frozen rotor blades, flames like sticks, two bright tubes on the right, rain too even.
- Drawn size: the ship is larger than in the game (37 % against about 15 %). The place is still the game's, but the picture now reaches far beyond the hit box. Decide that before it goes into the game.

## Cost at 1920x1080 (counted, not timed: this machine has no graphics card)
| | |
|---|---|
| draw calls / triangles | 34 / 295,000, plus 18,000 rain drops |
| passes | 3 ship shadows (1024), mirrored city (1/4 size), city with 4 samples, smear, ships with 4 samples, 7 down, rain, 6 up, finish |
| texture reads a pixel, estimated from the source | house about 25, road about 35, hull about 17 plus much noise by arithmetic, smear 25, finish 4 |
| start | bake once, sign letters 2048x2048 |
**60 pictures a second on the RTX 2000 Ada is NOT proven.** Open `still.html?fps=1` there. If too slow, first `?px=.75`, then smear 24 to 12 reads, then the mirrored city.
Checked: the page ran by itself for 20 s, turned to phone size while running, no errors (software drawing, 3 pictures a second).
Code after cab-9-chase (MIT, 2026 Ez Jones): rooms, rust, rings on water, film curve; named in the file heads.
