# Whisperwood, step 2: the playable table

## 1 Levels that feel fair
files: games-src/whisperwood/ai.js, games-src/whisperwood/tune.js
do: Read whisperwood/rules-notes.md, ai.js, engine.js, sim.js.
- New tune.js: a careful computer player that stands for a careful person sits at one of 3 seats (it moves round the table), plain wood, two rivals of one level. It is written in tune.js on its own and never changes with LEVELS: it uses only its view, reads every marker without forgetting, weighs each keeper alone (no "exactly one hex fits" trick), asks where the answer splits best and searches from a chance of about a third, and picks the price cube that tells least.
- Prints the careful player's win rate against Easy and against Normal, and a random player's against both, at 400 or more games each with the seeds in parallel processes, under 60 seconds.
- Then change only the numbers in LEVELS.easy and LEVELS.normal (add a knob if needed, such as how often a rival plays a plain guess) until the careful player wins 57 to 63 % against two Easy and 37 to 43 % against two Normal, random under 20 % and under 10 %. Check the final numbers with seeds that were not used for tuning.
- Rivals still only use their view and still never search a hex their own clue rules out. Hard stays as it is.
done-when: `cd games-src/whisperwood && node tune.js` prints rates inside the ranges, and `cd games-src/whisperwood && node rules-test.js` passes.
dont: Change engine.js, puzzle.js, the rules or the content. No model names or AI attribution anywhere.
difficulty: medium
kind: change

## 2 Signs and the drawn look
files: games-src/whisperwood/src/signs.js, games-src/whisperwood/src/flat.js, games-src/whisperwood/src/demo-flat.html
do: Read whisperwood/DESIGN.md (all of it is binding) and puzzle.js. Plain script files, no modules, each an IIFE that sets one window object.
- signs.js = WWSigns as in DESIGN.md: hand-made small SVG strings (lands as little hex pictures, owl, deer, lantern, stone pile, the four hue signs, five keepers' signs, yes disc, no cube, one picture per clue kind for all 48 clues, "not" as the picture with a red bar), the colours, the words and clueText, clueShort, hexText. Lands must differ in brightness and drawing, not only in colour.
- flat.js = WWFlat with the whole LOOK contract, canvas 2D, straight from above, device pixel ratio up to 2. A painted map, not coloured hexes: every land has its own drawn texture (forest: many small tree crowns with shade; swamp: dark pools, reeds; water: soft waves with a lighter shore line where it meets land; mountain: grey peaks with light and shade side; heath: ochre and violet tufts), varied by a seeded random per hex, soft dark hex edges, and a wooden frame with a shadow on an oak table. Neighbouring hexes of the same land grow together.
- Beast grounds: one clear outline round each patch, inside the hex edges: owl = pale cream dashed line, deer = solid rust red line, with a small beast sign in one hex of the patch.
- Landmarks: lantern and stone pile, about 60 % of a hex wide, in their hue with the hue sign. Marks as in DESIGN.md, readable when a hex is only 43 px wide.
- Ground is painted once into an off-screen canvas and reused; nothing is drawn while nothing moves.
- demo-flat.html loads tiles.json as WW_TILES, puzzle.js, signs.js and flat.js and shows seed 7 with ten marks; WWSigns pictures below it.
done-when: a Playwright script of yours opens the demo at 402x724 and 1366x768 without a page error, project() of all 108 hexes at fit() lies inside the box, and stats().draws does not rise during 2 idle seconds. Look at your screenshots and improve them before you finish.
dont: Edit engine.js, puzzle.js, ai.js or content. No downloads. No model names or AI attribution.
difficulty: hard
kind: change

## 3 The wood in 3D
files: games-src/whisperwood/src/wood3d.js, games-src/whisperwood/src/demo-3d.html
do: Read whisperwood/DESIGN.md (binding) and puzzle.js; as a pattern for a lazy three.js look read via-tessera/src/map3d.js and relief3d.js and the end of via-tessera/build.py (three is global THREE from games-src/node_modules/three, run npm install in games-src if missing).
- wood3d.js = WWWood with the whole LOOK contract from DESIGN.md. Perspective camera with a small field of view, tilted about 35 degrees from straight above, looking north, never turning. fit() finds the largest view at which the whole board with its trees stays in the box.
- A small model landscape on a dark oak table: hex columns with bevelled earth sides at the outer edge. Water lies low with a glossy surface and a pale shore; swamp a little higher, dark pools, reeds, dead stumps; forest with 5 to 8 low-poly firs and round trees per hex in several greens; mountain with stacked faceted rocks and a snow cap or two; heath with ochre ground, violet heather tufts and a few stones. Trees and rocks stand towards the rim of the hex, so that the middle stays free for marks. Same land side by side grows together, thin dark hex lines stay readable.
- Beast grounds: a low fence of the DESIGN.md kinds along the outer border of each patch (owl: pale separate posts, deer: a solid rust red rail) and a small standing sign.
- Lanterns: a glowing lantern on a post; stone piles: 4 stacked stones with a painted top stone; both in their hue and with the hue sign as a small upright sign that is readable at 40 px hex width.
- Marks: yes a lit paper-lantern disc in the keeper's colour with his sign on top, no a painted wooden cube with a cream cross on top and the keeper's colour, both big and clearly seen above trees.
- Light: warm low sun from the left with soft shadows (shadow map drawn once, again only when marks change), lavender sky light, light enough to read every land at a glance. sRGB output, tone mapping that keeps colours rich.
- InstancedMesh for everything that repeats: at most 150 draw calls and 150k triangles. Pixel ratio 1.5 to 2. Draw only on demand: 0 draws at rest. Call GXL3.frame() after a drawn picture if GXL3 exists; GXL3.lost() on a lost context; dispose() frees everything.
- demo-3d.html loads WW_TILES, puzzle.js, three, wood3d.js and shows seed 7 with ten marks.
done-when: a Playwright script of yours (Chromium with --use-gl=swiftshader or --enable-unsafe-swiftshader) opens the demo at 402x360 and 1000x900 without an error, all 108 project() points at fit() lie inside the box, calls <= 150, triangles <= 150000, draws do not rise during 2 idle seconds. Look at your screenshots and improve them before you finish.
dont: Edit other games, engine.js, puzzle.js, ai.js or content. No downloads. No model names or AI attribution.
difficulty: hard
kind: change
