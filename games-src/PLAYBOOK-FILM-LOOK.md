# Playbook: film look (owner, 28 Dec: "try more advanced graphics 3d", "make a playbook, maybe we can use Flow for the ideas")
Status: FIRST VERSION, written before the two trials (crumb-robbery, redline-rally `film/`) are judged. Numbers marked (?) are replaced by theirs. How to build: `briefs/film-look.md`, `briefs/look-trial.md`.

## 1. Which tool for what
| Job | Tool | Why |
|---|---|---|
| Ideas: world, light, material, faces | **Flow, pictures** (owner) | ten directions in minutes; nothing has to fit a rule yet |
| The table, board, set, everything I touch or count | **Blender, path traced once** (worker) | spaces, numbers and places must be exact and the same in every picture; gives depth and alpha |
| Pieces that move by the rules | **three.js live**, lit like the bake | any move is possible, costs the phone little |
| Great moments, 2 to 5 s (win, crash, boss) | **Blender film**, or **Flow from our own first and last picture** | seen for seconds, may be expensive; Flow is quicker, Blender is exact |
| Title film, trailer | **Flow** | no rules in it |
Never from Flow: boards, spaces, cards, numbers, text, anything a player must read or that must look the same twice.

## 2. The way, step by step (stop at every gate)
1. **Idea (owner, 15 minutes).** Two or three worlds, 4 pictures each, prompts of section 3. The owner sends the best one or two and one sentence: what they like in it.
2. **One still (worker).** The real table with its real spaces in that world. Gate 1: coordinator and owner look at ONE picture. Nothing else is built before the yes.
   Judge: does it look like a photo; are all spaces and numbers readable at 402x724; is it one light; is there dirt, wear, scale.
3. **Grey preview of the movement,** picture numbers on it. Comments are "picture 212: too fast". Gate 2: order, weight, camera.
4. **Weight:** things brake, lean, settle; nothing turns without effort. Sparks and shake come from the real point of the hit; the camera itself stays (law 1: the eye stays).
5. **Live pieces into the set:** same camera, light, shadow, grain. Gate 3: one figure in the set, large. Does it stand IN it or ON it?
6. **Great moments last,** at most three in a game. They start and end exactly on the table picture, can be skipped and are off with reduced motion.
7. Phone and laptop: size, first picture, work per frame. Then the normal gates of PLAYBOOK-MISTAKES.md.

## 3. Prompts for Flow
Form of a prompt: place and scale / the things / light / lens / material and wear / mood / what must not be there. One idea per picture. Add always:
`no text, no letters, no numbers, no logos, no known characters or brands`
Pictures for ideas: upright 9:16 for the phone, 16:9 for the laptop.

**The Great Crumb Robbery**
> Macro photograph of a handmade model railway at night on a hobby table. An old tin steam train with four wagons, side walls open like a doll's house, warm tiny bulbs inside. Small painted raccoon figurines with hats and sacks creep over the roofs, a cross orange cat figurine in a guard's uniform in the first wagon. Flocked grass, plaster rock with brush marks, a desk lamp as the moon, a huge coffee mug far out of focus. Shallow depth of field, a little dust in the light, chipped paint. Funny and cosy.

**Redline Rally**
> Low aerial view of a street circuit at night in heavy rain. Six small vintage racing cars with mud and worn paint, glowing tail lamps. Wet asphalt mirrors neon signs and warm windows, puddles with rings, spray behind the wheels, lit fog between old houses, a full grandstand under umbrellas. Long lens, cinematic, tense.

**Pancake Derby**
> Food photograph of a sunny breakfast table. Five fluffy pancakes with thin legs and silly faces, each with another topping: blueberry, strawberry, matcha, lemon, chocolate. They ride on each other's backs in a wobbly stack along a round track of toast slices around a teal coffee pot. Golden syrup, melting butter, steam, morning light through a window, crumbs everywhere. Mouth-watering, very funny.

**Dome Sweet Dome**
> Close photograph of an old souvenir snow globe on a messy desk. Inside a tiny moon colony of painted tin toys from the 1960s: domes, rocket, greenhouse, a grinning wind-up robot, many smiling colonists. One dome is cracked and five colonists float away waving. Moon dust as snow, brass foot, lamp light, scratches on the glass. Dry black humour.

**A great moment (frames to video).** Take OUR table picture as first AND last picture (ask the coordinator for it), 9:16:
> The camera does not move. The cat pushes the wagon door open, the raccoons jump in fright, scramble up the ladder and squeeze together on the roof. The wagon rocks and settles. Dust in the lamp light. Real weight, stop when everything is still again.
Good only if the first and the last picture really match and nothing in the set has changed; else Blender makes it.

## 4. From Flow to us
- Best way for the owner: send the picture or clip in the chat with the game's name and one sentence. Finished art with a slot name goes the old way (`ART-HOWTO.md`, `assets-inbox/`).
- Idea pictures are reference only: not in the repo, not on the site, never traced one to one. Never feed photos or scans of a printed game into Flow.
- A clip that goes into a game: cut, sound off, under 1.5 MB, listed in `credits.html`.
- Open, look it up at Google before a game with such a clip is SOLD: the commercial terms of the owner's plan. Several sites say every clip carries an invisible mark; a visible mark may have to be switched off.

## 5. What we already know
- The example film uses NO Blender, no models, no textures: city, cars, materials and its own path tracer are written in code (about 2,200 lines, C++ and Vulkan, on a graphics card that can trace rays). It needs 1.5 to 2 s a picture there: never live.
  Our machines have no graphics card, so Blender's Cycles is only our stand-in for its renderer. Second way on trial since 28 Dec: our own renderer in the page (`redline-rally/film-code/`), which uses the player's graphics card.
- Blender 5.3 as a Python module runs on the workers' machines: 8 s for a simple 804x1340 picture on 4 cores. A film of 4 s at 24 pictures a second is about 100 pictures: a quarter of an hour if the scene stays that simple, much longer with fog and glass (?).
- What made the look trials of 28 Dec good: one material seen at first sight, one joke in every figure, one line of text, the camera still, a second worker for the rules.
- Weak points each time: tall or many figures hide numbers; the picture and the line say different things; nobody tried a real phone.
