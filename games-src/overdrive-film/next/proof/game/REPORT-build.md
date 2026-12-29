# BUILD: built tracks in the real race. `next/42-built-races.js`, switch `?built=0` (29 Dec). Source only, nothing published

## Faults first
1. The loop is a guided stretch: 40 m before it and inside it the car is led to the middle and kept at 151 km/h or more. Steering does nearly nothing there. It is the same race on a bent road, not a second game.
2. Tracks made with the OLD builder are not taken over (another grid, other pieces). They are not deleted (`bx_tracks` stays in the browser) and open only with `?built=0`. The four old demo tracks are hidden in the race menu.
3. Nobody has judged fun or looks. Two of the owner's points are only measured by robots: "no relation to the real races" and "not drivable".
4. A tie beam and posts of the game's road builder still cross the outside of the loop near the ground (picture 4).
5. No renaming and no deleting of an own track. Empty ones vanish by themselves.
6. A shortcut is one straight side lane of 500 m, dirt or water in turn; no fork with bends. It looks like a wide verge more than another way (picture 6).
7. The refusal was only seen with a gap made too wide by the test: 36 random tracks out of the buttons were all drivable, so no natural failure is known.
8. The robots' check drives the eight rivals without boxes and traffic. It says "drivable", not "good".
9. Not measured: a real phone (the check took 0.9 to 1.2 s here at the median, 8 s at worst with four pages at once), landscape phone, reverse direction, time trial.
10. Not done from the brief: the race references were not loaded and no web look-up of other games was made. Of the four skills only the first page of each was read.
11. The board is a drawing, not the 3D world; the real light is first seen in the race.

## What it is
- A track is a row of 15 kinds of pieces on a 50 m grid. The row gives centre line, heights, gaps, side lanes, box rows and strips to `buildTrackData` / `R15_*` of the normal race. Car, driving, rivals, weapons, camera, light, card, stars and records are the same code.
- Themes: park, desert, snow; each with its own ground, wall colours, things beside the road and one large landmark.
- BUILD on the phone: 14 big buttons, pieces snap to the yellow arrow, the way home is shown pale while one builds, "Close it" lays it, "Race it" sends the robots first and then starts. Undo, Remove, tap a piece to go on from there. Straight, boost and boxes change place with each other in a closed track.
- Way back: "Change this track" in the pause and on the result card, at the piece where one stopped.
- Ready tracks: Hill Hopper, Loop Canyon, Frost Bridge (crosses above its own start). Changing one makes a copy.
- Small hook in `20-track.js`: `groundY` asks the built land, and `TK.sets`, `TK.lawnPic` are given out.

## Numbers
| what | result | test |
|---|---|---|
| nothing, two boosts, gas only, random on 3 tracks | 8th of 8 every time (24 races, then 12 again after more box rows) | `built-check.cjs` |
| good robot | 1st in all 9 races; middling 1st to 5th | same |
| random tracks built by code | 36 of 36 let through, 36 of 36 driven home by the middling robot | `built-random.cjs` |
| finger test, 402x874 | 14 steps, all ok | `built-flow.cjs` |
| normal circuits with and without this file | 6 tracks, first 40 s, 0.00 % difference | `laps-same.cjs` |
| drawing, phone, dearest place seen | 1.27 M triangles, 273 calls; Grand Prix 1.22 M, 263 (+4 %) | `built-shoot.cjs` |

## PICTURES
built/1-open.jpg | five pieces laid, way home pale | the names of the pieces are only 13 px
built/2-refused.jpg | robots refuse the gap (made too wide by the test) | paper bits of the last win still fall over the board
built/3-card.jpg | result card | world is black here, the test does not draw it; three buttons and two links are a lot
built/4-loop.jpg | before the loop | grey beam and posts across the outside of the ring
built/5-jump.jpg | edge of the gap | no pit is seen, only the striped edge; the depth is not clear
built/6-shortcut.jpg | side lane | the lane is the colour of the land, one does not see that it is a way
built/7-bridge-start.jpg | start, just before the line | the bridge lies behind the camera, not in the picture
built/8-laptop.jpg | board on 1280x720 | "Race it" is a metre wide, the name field too

## The 15 rules
| rule | yes / no / does not apply | proof |
|---|---|---|
| 1 skills first | no | first page of the four skills only, not the whole files |
| 2 owner's words first | yes | "build races is irrelevant of the real races": first step was one ready track in the normal race |
| 3 four laws | yes | lazy robots 8th of 8; next step always on the one yellow button; "nothing missing" only checked for the flow |
| 4 measure, change, measure | yes | table Numbers, `built=0` against on |
| 5 no trick | no | the loop leads the car; the brief allows a guided stretch, named in fault 1 |
| 6 tests at machine speed | yes | each run under a minute, 402x874 touch |
| 7 rule against loops | yes | no part was turned more than twice |
| 8 faults first | yes | this page |
| 9 method of the examples | no | not opened; surfaces come from the look files that exist |
| 10 example beside ours | no | no example picture was laid beside it |
| 11 twelve passes | does not apply | no new surface or light, only things made of the existing brick kit |
| 12 no flat, plain things | no | rocks and houses beside the road are plain bricks without wear of their own |
| 13 references | does not apply | none used |
| 14 weight | yes | the car is moved by the normal race; no strip of 8 pictures was judged |
| 15 every button answers | yes | `built-flow.cjs`: every step read back from the page; sound of the board buttons is missing |
