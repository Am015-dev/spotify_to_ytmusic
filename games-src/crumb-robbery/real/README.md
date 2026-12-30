# The real look: every picture is worked out by our own code
`sh real/make.sh <raw folder outside the repo> all` (g++ and Python with Pillow, about 25 minutes on 4 cores; add `draft` for a quick look). Then `python3 build.py` (add a folder and `pass` to copy the check pictures too).
| File | What |
|---|---|
| core.h | vectors, noise, building tools (bevelled box, lathe, tube, ring, rivet), triangle tree |
| scene.h | materials, train, hillside, track, lamps. Phone: two cars to a track on a hill; laptop: one train |
| ../src/live.js | the robbers as live 3D (WebGL2): shapes from cast.h, joints moved like springs, light from `*-light.json`, shadows on roof, floor and back wall |
| cast.h | the pictures used without WebGL2 (`?robbers=old` shows them): six robbers, cat, loot: outlines and poses as in film/bake, fur out of strands, knitted jumpers |
| pics/*-part, *-deep, *-car.webp | for every dot of the train: share of the lamp of its place, of the moon, of the rest; how deep in the car; which car. live.js needs all three |
| cards.js | cards, portraits and loot pictures out of the live robbers: `node real/cards.js [who,...]`, then build.py |
| pics/contact.webp | how much each robber hides of the floor around him, traced once (`make.sh ... contact`), order as in live.js UNDER |
| CAST=.72 trace phone ... | puts the seven figures into the scene, traced: the measure for the live ones (proof/light/truth.js, truth.py) |
| pics/*-roll.webp | track, stones and wheels while the train rolls: six pictures that make a ring (`make.sh ... roll`, trace `roll=0..1`), laid over the set by scene.js, land() |
| pics/*-glow.webp | the glow of the lamps over the whole picture (`make.sh ... roll` makes it too): live.js lays it over the robbers, without it they cut a hole into the light |
| back.h | far mountains, firs and village: two strips that repeat |
| trace.cpp | surfaces, light, camera, film curve; `off=N` leaves one of the twelve passes out |
| pack.py, figs.py, strips.py, offs.py | raw pictures into pics/ |
Other lengths: `CARS=3 sh real/make.sh <raw> all` (also 5 and 6, about 15 minutes each) writes into pics/c3, c5, c6; the four-car train lies in pics/ itself. One hill for all: places() in scene.h says where every car stands and *-set.json carries it to the page. Phone: 3 cars end on the second track, 5 fill the third, 6 need a fourth and a wider picture (2000 x 2622). Laptop: the camera stands further away. far, near, smoke, pass, contact and fig serve every length.
The page (src/scene.js) only lays them together: `?look=old` is the look before, `?pass=N` the phone without pass N. `*-off*.webp` are for that check only and are never loaded in play.
Traps: do not edit make.sh while it runs. `light` must be made again whenever a lamp or a car moves. Figures of cast.h are baked once for car 2; a new camera angle needs `figs` again.
