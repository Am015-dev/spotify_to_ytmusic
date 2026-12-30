# FILES of overdrive-film/next: which file owns what (29 Dec). `build.py` joins all *.js in the order of their names

Split 29 Dec: the old 45-race-town.js (121 KB) is now two files; they share names through `FILM.raceTown.world` (first half hands over at its end, second half answers at its end and calls `start()`).

| file | KB | owns |
|---|---|---|
| 04-start-programs.js | 101 | made by start-record.cjs, not edited: surface programs of the first pictures |
| 05-start-order.js | 9 | START ORDER (28 Dec, owner's laptop: 129 s to the city) |
| 08-ground.js | 5 | ONE GROUND. `?ground=0` = without this file |
| 10-base.js | 21 | BASE: light, sky, haze, film curve, DRY road, plastic surface |
| 12-ramp.js | 4 | RAMP: the one brick ramp of the circuits, used by 43-race-fun.js and 47-feel.js |
| 20-track-marks.js | 18 | TRACK: one unmistakable landmark per circuit, all from the same few pieces |
| 20-track.js | 47 | TRACK: the race places as brick film sets |
| 21-wide-bends.js | 2 | WIDE BENDS: two S into the two wide courses. `?wide=0` = without it |
| 30-race.js | 53 | How a race feels, from the grid to the podium: camera with weight, passes one can feel, wrecks out of the car's own bricks, last lap, finish, podium, result card, small race HUD. Two kinds o |
| 32-rivals.js | 47 | HOW THE RIVALS DRIVE. Track races and city courses |
| 35-race-feel.js | 15 | RACE FEEL: weight one can see and rivals who want something, in track races |
| 36-drive.js | 26 | DRIVE: what the player feels of the own car, in the city and on the tracks |
| 37-slide.js | 22 | SLIDE: every car of a track race lives on its tyres |
| 38-slopes.js | 10 | SLOPES: nobody is ever stuck |
| 39-race-drive.js | 12 | RACE DRIVE: a race is won by driving |
| 39-race-view.js | 33 | RACE VIEW: speed one can see, for the driving of 39-race-drive.js |
| 40-garage.js | 62 | GARAGE in the film look: a brick workshop at evening light |
| 41-boxes.js | 36 | BOXES: what is in a box is seen before it is taken, one large slot by the thumb holds it, the same things in every race |
| 42-built-races.js | 41 | BUILT RACES: a track made in BUILD is a circuit like the others: a row of pieces becomes centre line, heights, jumps, shortcuts, boxes and strips of the game's own race (TRACK_DEFS), so car, |
| 43-race-fun.js | 59 | RACE FUN: something to decide every few seconds, rivals one knows by name, short events, a prize after every race |
| 44-people-sizes.js | 43 | PEOPLE AND SIZES. `?who=0` = without this file, `?sizes=0` = without the sizes only, `?folk=0` = without the new people only |
| 45-race-town-data.js | 240 | made by scripts/blender: the eight baked houses, not edited |
| 45-race-town-near.js | 56 | made by scripts/blender: walls and rooms of the nearest houses, not edited |
| 45-race-town-sky.js | 135 | made by scripts/blender/race-sky.py: four real skies, not edited |
| 45-race-town.js | 73 | circuits: houses and their surface, side streets, land and trees, gravel edge, low wall, people and platforms, turf; `build show tidy`, the wraps of loadTrack, disposeWorld, updWorld |
| 45-race-world.js | 61 | circuits: footbridges, stands and flags (`crowd`, `stands_`), road material (rubber, joints, shade, tyre marks), smoke, clouds and skies, airship and the large things (`KIND`), `Bricks`; `road late`, the wrap of drawTraffic |
| 46-hud.js | 19 | AT MOST THREE THINGS on the screen beside the buttons: place, speed with boost, ONE line of news at the upper edge |
| 47-feel.js | 42 | FEEL: every thing the car does or touches is felt differently, in picture, sound and speed; the first ten seconds of a race have one great moment; rivals can be pushed off and make mistakes  |
| 47-pays.js | 7 | PAYS: inside line, slipstream, box and hits pay a push or a boost and say so; the one-line hints of the first race. `?pays=0` = without it |
| 47-tricks.js | 8 | TRICKS: BOOST at the top of a jump = push on landing; three plates in each side road. `?trick=0` = without it |
| 48-race-tidy.js | 4 | RACE TIDY: no text over another text, a button or a card |
| 50-cars.js | 29 | CARS: every car, traffic car and boat of the game in real plastic |
| 52-real-cars.js | 22 | REAL CARS: my car, rivals, traffic as real toy bricks photographed as if they were large |
| 60-frames.js | 12 | FRAMES: how many points the 3D picture has |
| 60-ladder.js | 43 | LADDER: six named steps on top of BASE, `?step=0..6` (default 6, 0 = without this file) |
| 65-cull.js | 31 | CULL: sends only what can be seen, and keeps the shadow of still things |
| 70-alive.js | 26 | ALIVE: drivers with a character and a street that reacts to me |
| 75-hours.js | 18 | HOURS: the free ride's own hours of the day |
| 78-water.js | 36 | WATER: river and harbour basin of the city, the river of the circuits and their boat short cuts |
| 80-near.js | 23 | NEAR: what one sees from close by |
| 82-places.js | 32 | PLACES: every circuit its own town, one big arrow board of worn sheet before each sharp turn and single lit arrows through the bends, a calm edge of the road |
| 84-real-world.js | 47 | REAL WORLD: what stands beside the road in the free city |
| 85-night.js | 34 | NIGHT: free ride and city races at night in the rain |
| 86-real-light.js | 19 | REAL LIGHT: one low warm sun, a sky in layers, a used road, a lower and longer lens (owner, 29 Dec 00:55: "wtf is this") |
| 87-scans.js | 566 | made by code: scans of asphalt, turf, smoke, not edited |
| 88-live-race.js | 27 | LIVE RACE: the first race on the phone |
| 88-sun.js | 3 | SUN ON TRACKS: the game throws sun shadows in the city only; a race track had none, so its light looked flat |
| 89-live-city.js | 42 | LIVE CITY: the first 40 seconds of the free city |
| 89-live-goal.js | 11 | LIVE GOAL: where to go, seen and not read |
| 89-live-grass.js | 4 | LIVE GRASS: the lawn beside the road was a flat carpet with a hard edge |
| 89-live-lamps.js | 6 | LIVE LAMPS and BRICKS for the free city |
| 89-live-shops.js | 13 | LIVE SHOPS: ground floors of the free city read as a pale grid |
| 89-live-tyres.js | 3 | LIVE TYRES: the smoke of the circuits (one ribbon from each rear tyre, 45-race-world.js) in the free city, and how far the tyres slide, for the black bands on the road (rut() in 89-live-city. |
| 90-calm.js | 4 | CALM: less beside the road, so that road, cars and next corner are read first |
| 91-city-way.js | 13 | THE WAY in the city, seen on the road and not only read |
| 92-see-car.js | 5 | SEE MY CAR: in the city nothing that is only drawn stands between camera and car |
| 93-tracks-near.js | 8 | TRACKS NEAR: a rival melts before the lens and keeps clear of the buttons, shadow of a car in the air, teeth of the kerb |
| 94-mirror.js | 7 | the mirror strip of the last kilometre: who sits behind me, red frame when he is in my wake (`?mirror=0`) |
| 95-wheels.js | 6 | WHEELS: no car without wheels (29 Dec, the owner's Charger seemed to drive without its rear ones: they stood flush with the body, far before the end of a long tail) |
| 97-carload.js | 1 | CARLOAD (28 Dec, the owner's iPhone: no own car at all) |
| 98-start.js | 11 | START (28 Dec, owner's laptop: 15.4 s until the menu, and he waits again at 80 %) |
| 99-carcheck.js | 6 | CARCHECK (28 Dec: on the owner's iPhone his own car was not drawn, no error; no machine here did that) |

Tools: fun-skill.cjs (what each skill is worth in seconds a lap), fun-where.cjs (where one robot loses time against another), line-why.cjs (why the inside line did not pay), fun-lines.cjs (what a new player reads, second by second), town-shoot.cjs (pictures at a metre of the lap), feel-strip.cjs (8 pictures while driving: straight, slide, start ...), town-check.cjs (laps by robot, houses in the way, cost), town-tris.cjs (triangles by name), near-buttons.cjs (rivals under a button), live-race-same.cjs (rules untouched).

Checks of the way in the city: `way-check.cjs` (all pointers agree, way back, name plate), `sign-check.cjs` (place signs over the goal), `way-shoot.cjs` (pictures; one page per process, three at a time at most).

Checks of 30 Dec: `gold-check.cjs` (studs taken and held in a race), `grid-check.cjs` (speed lost to blows in the first four seconds).

Check of fun 3: `fun3-check.cjs start,boost,trick,cut <tracks> <seeds>` (red before, green after; `PAGE_DIR` = older build).
