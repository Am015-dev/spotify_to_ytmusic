# PART OVERDRIVE-CITY (next/89-live-city.js, `?city=0` = off, `?cityoff=leaf,tower,house,paint,birds,marks,shade` = single parts): NOT PASSED

1. **Two fresh judges, unnamed pictures beside two real games: look 3, then 3 of 10 (7 needed); know what to do 4 and 4, things apart 4 and 4, world makes sense 3 and 3, play on 3 and 3.** Same mark twice, so I stopped. After the second judge I still changed five things (flying cars out of the sky, paler arrows, stronger mirror on the deck, darker windows on far houses, larger share of the mirror under dust); nobody has judged that state.
2. **Still wrong, mine:** round trees look a little like firs, far trees are another style than near ones; houses and towers have one brick size and one surface now, but the second judge still sees two kinds; the deck of the car is dusty and mirrors less than the tail; the dark spot under the tyres is soft; big arrows at evening on a computer were checked at 1.25 times white (still a yellow glow), the last value .85 was not seen on that wall. **Not mine, named by both:** empty brown road in the lower half of the phone, striped ground beside the road (LIGHT, WORLD); no visible goal. New since the last merge and there with `?city=0` too: the driver's head stands high above the car (looks like it came with "people, step 1", cause not checked).
3. **The named faults, each with its cause.** Brown triangles: 84- put square ledges round the three-sided tower, their corners stuck out; and on phones houses beyond 900 m are left out while their roofs stayed in the sky (`city-8-skyline.jpg`). Grey shards at the kerb: sitting pigeons with the spread wings of 86-, nearly 4 m wide; now folded and .46 of the size. Cyan ring: neon 2.4 times white, over the threshold of the computer's glow (`city-2-ring.jpg`); the standing arch also turned like a wheel, because the game adds time to its rotation; now an arch of bricks that stands. Trees: tiers of 14 to 65 thick lobed plates with studs instead of cells. Red body: real sky of the hour, dark horizon, road. Tyres: one draw call of dark spots, traffic too. Houses: bricks, joints, panes, near and far.
4. **cars-test.cjs is green; it was the test, not the lean.** Only the height of the car differed (up to .136 m): 38-slopes.js keeps its soft lift between two calls, so the first run began higher than the second. Two runs with the lean on differed by just as much as on against off, two later runs by nothing. A run now goes ahead of the two compared.
5. **Measured (software drawing, no real phone, no frame rate known):** start on the phone 272 draw calls and 1.211 million triangles, with `?city=0` 276 and 1.168 (+3.7 percent triangles). First 60 seconds with real touches 2,062 m, with real keys 2,028 m, no error. Race of 15 s on two tracks with and without the file: 0.00 percent difference. Not looked at: Athens, rain, deep night, split screen, on foot. `04-start-programs.js` is older than these surfaces: run start-record.cjs before publishing.

## PICTURES
city-1.jpg | start, before and after | round trees are pointed like firs, driver's head too high (not mine)
city-2-ring.jpg | laptop 19 h, file off and on | far mint house still plain at the right picture (repaired afterwards, seen once on the laptop), trees at the left stand close to the wall
city-3-crowded.jpg | off the road at a wall, under a tree | ground is striped yellow and green, the crown shows gaps between plates (state before the last changes)
city-4-fast.jpg | 180 km/h | lower half is empty brown road, the edges smear (state before the last changes)
city-5-arch-evening.jpg | start arch at 19 h | after step 1; the arch cuts off the ring of the next event behind it
city-6-crash.jpg | crash into a car | bricks fly over the speed display, the yellow car slides without a visible dent
city-7-laptop.jpg | laptop, crossing, 64 km/h | the truck at the right is cut by the edge, its wheels stand in front of a black hole
city-8-skyline.jpg | far view on the phone, before and after | towers in the distance are one flat tan colour

## The 15 rules
| rule | yes / no / does not apply | proof |
|---|---|---|
| 1 | no | karpathy-guidelines, ponytail, i-have-adhd read; fun-game-design not opened: look job, no rule of play touched |
| 2 | no | same start place and phone, city-1.jpg; the owner's own spot by the river was looked at but is not in the pictures |
| 3 | yes | arch and rings stay readable, nothing one needs was taken away |
| 4 | yes | ring, roofs and pigeons traced to the mesh by switching materials one by one; car test numbers in point 4 |
| 5 | yes | ledges, wings and rotation repaired at their rule; the walls that stood on a tree are left out, that is the one hidden part |
| 6 | no | phone 402x874 with touch and iPhone name; the 60 second play check needs about 2 minutes here |
| 7 | yes | trees: shards, then tiers (another way) after the first 3; stopped after the second 3 |
| 8 | yes | NOT PASSED in the title |
| 9 | no | 18-code-only.md read; the two examples' source was not opened |
| 10 | no | reference beside ours for my own look once and for both judges, not every round; camera and light are not this part |
| 11 | no | parts can be switched with cityoff, but no sheet of the twelve passes was made |
| 12 | no | bricks, joints, studs, streaks; far houses and hills are still nearly flat |
| 13 | yes | references loaded outside the repo, used for comparing only |
| 14 | does not apply | no movement was changed; cars-test.cjs green |
| 15 | does not apply | no button or pick-up was changed |

## The twelve passes (words of the second judge, before the last changes)
| pass | seen / not seen | proof |
|---|---|---|
| 1 | seen | film curve and light, part LIGHT |
| 2 | not seen | "does not fit": noise of the ground is coarse; own bricks on houses in city-1.jpg |
| 3 | not seen | weak |
| 4 | not seen | weak |
| 5 | not seen | weak, joints and tyre spots only |
| 6 | not seen | weak, soft shadow belongs to 84- and 52- |
| 7 | not seen | missing in the leaves, though built in |
| 8 | not seen | weak on the deck, streaks on the tail; stronger since, not judged |
| 9 | does not fit | no water beside the road here |
| 10 | not seen | missing |
| 11 | not seen | weak |
| 12 | not seen | weak on the phone, too strong at the arrows on the laptop; arrows paler since |
