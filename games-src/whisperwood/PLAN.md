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

## 4 The playable table
files: games-src/whisperwood/src/, games-src/whisperwood/build.py, games-src/scripts/build-all.py, games-src/scripts/modmap.py, games-src/.gitignore
do: Read whisperwood/DESIGN.md (binding, all of it), rules-notes.md, engine.js, ai.js, src/signs.js, src/flat.js and the header of src/wood3d.js. As patterns read via-tessera/build.py, via-tessera/src/look3d.js and body.html, shell/gx-look3d.js. The engine, rivals and puzzles are ready: do not write rules again.
- build.py like via-tessera's: one page whisperwood.html with content/tiles.json as `const WW_TILES`, puzzle.js, engine.js, ai.js, the src files, gx-look3d.js before look3d.js, the shared short menu GXM.menuList, fonts from shell/fonts inlined, x.js, and games/whisperwood/models/wood3d.js = three + wood3d.js (skipped with a clear message while wood3d.js is missing). Register the slug in build-all.py (GAMES, and SWEEPS with rules-test.js) and modmap.py. Generated files are git-ignored as for the other games.
- board.js: the view and the overlay of DESIGN.md. 108 SVG polygons `.hx[data-h]` get their corners from LOOK.project(), are at once the tap targets, the light, the selection, the pencil marks and the rings; aria-label from hexText. Pinch, wheel, drag and a "whole wood" button; the view never moves by itself except the one lift under the phone drawer. Starts with WWFlat; when GXL3 says ready it swaps to WWWood with the same marks, and back to WWFlat when 3D is lost or slow (GXL3.run, ?look=flat, ?look=3d).
- notes.js, table.js, body.html, head.html, style.css: the page and the turn exactly as in DESIGN.md: hex card with the ask, search and pencil buttons and the cost, opening and price cubes, two-keeper choices (pick, yes elsewhere), rivals' turns one event at a time, the search round lantern by lantern with tones (small WebAudio, off when muted), rivals' talk, the list, undo, the end with the opened clues and the proof in steps, save after every step.
- A bare title for now: Play and More (keepers, wood, level, puzzle number); step 5 makes it whole. Faces: src/faces.js holds small webp portraits (160 px, base64) made from colour paintings in free-library: perch-and-plume portrait-tobias, portrait-corvin, portrait-ottilie, wildmark portrait-ranger; pick a crop that shows the face.
- Mark for the laws tool: data-law="line" on the what-to-do line, data-law="lit" on hexes that can be touched now and are shown lit, data-law="go" on confirm and ask buttons.
- Text 16 px, nothing under 14 px on the phone; buttons at least 44 px; contrast 4.5:1; paper, oak and linen materials instead of white boxes; nothing cut off at 402x670.
done-when: `python3 games-src/scripts/build-all.py whisperwood --no-check` builds it, and your Playwright script plays whole games through real taps with ?look=flat at 402x724 (touch), 402x670 and 1366x768 without a page error. Look at your screenshots at all four DESIGN.md sizes and repair what is ugly, cut off or empty.
needs: 2
dont: Change engine.js, puzzle.js, content or other games. No best move, no list of possible hexes, no automatic crossing out. No model names or AI attribution.
difficulty: hard
kind: change

## 5 Title, menu, rules, sound
files: games-src/whisperwood/src/, games-src/whisperwood/build.py, games-src/THIRD-PARTY.md
do: Read whisperwood/DESIGN.md (Play starts, Words, the file table) and rules-notes.md. Patterns: via-tessera/src/rules.js with shell/gx-rules.js and gx-rules.css, via-tessera/src/ui3.js showMenu for the short menu, shell/GX-KIT.md chapters 1 and 12.
- title.js: the title is a place: the wood itself behind it (the current look showing today's wood), the name Whisperwood, one line "One creature, one hiding place. Every keeper knows one clue.", then Continue (only with a saved game), Play (the lit button), Today's wood with its date, More (keepers, plain or deep wood, level, puzzle number with a clear message when it is not valid). Same at phone and laptop, nothing scrolls at 402x670.
- Menu with at most six entries (Continue, How to play, What happened, Hint for a stuck table, Settings, New game, Leave to the title may share an entry), Settings on its own page: sound, speed (calm, fast, wait for my tap), 3D on or off, colour help (letters on every mark), credits. "Hint for a stuck table" is the printed rule: engine askHint, once a game, says which kind of clue nobody holds.
- Share the puzzle number: copies "Whisperwood 3P-48213" with the link ?wood=, with navigator.share on the phone when it is there.
- rules.js: pages for gx-rules.js, each at most 90 words, with pictures from WWSigns: The aim, Your clue, A turn: ask, A turn: search, After a no, Reading the marks, All kinds of clue, Two keepers, Deep wood, Good thinking (how to use the notebook, no secrets of this puzzle), About. Everything as in rules-notes.md.
- Sound: soft WebAudio only (wood knock, warm tones, a quiet dusk wind and a far owl in the menu setting "Wood sounds", off by default). Starts at the first touch.
- THIRD-PARTY.md: an entry for whisperwood: portraits (their source lines from the _CREDITS.md files), fonts, three.js; the same in Settings, Credits.
done-when: `python3 games-src/scripts/build-all.py whisperwood --no-check` builds it, and your Playwright script opens every button of title, menu, settings and rules at 402x670 and 1366x768 without a page error, reloads in the middle of a game and goes on at the same state, and `?wood=3P-48213` gives the same wood twice. Look at the screenshots and repair.
needs: 4
dont: Write a tutorial or journey (next step). No other games. No model names or AI attribution.
difficulty: medium
kind: change

## 6 Proof by taps and the laws
files: games-src/whisperwood/play-test.js, games-src/scripts/laws-map.json, games-src/scripts/look3d-ways.js, games-src/whisperwood/laws.json
do: Read the header of games-src/scripts/measure-laws.js, one entry of laws-map.json and one of look3d-ways.js, and whisperwood/src/table.js.
- play-test.js: serves the built page and plays whole games to their end only by real taps and clicks on what the page shows (never through the engine): one on the phone 402x724 with touch and ?look=3d, one on the laptop 2048x1085 at pixel ratio 1.25 with ?look=3d, one at 1366x768 with ?look=flat. Software WebGL flags as in look3d-ways.js. It fails on a page error, a dead lit hex, a turn without a line, or marks in the page that differ from the engine. With --shots DIR it saves JPG pictures of ten moments per size: title, opening, my turn, hex touched, notebook in use, rival asks, price, search round, list line touched, end with the proof.
- laws-map.json: the entry for whisperwood with its sim part (3 keepers, plain wood, seat 0 against two rivals of the level; hint = the pick of WWAi.choose at normal is fine as the stand-in, say so in play). look3d-ways.js: its entry.
- Then run `node games-src/scripts/measure-laws.js whisperwood` and keep the laws.json it writes; repair nothing in the game yourself, list what is red under risks.
done-when: `node games-src/whisperwood/play-test.js` passes and games-src/whisperwood/laws.json exists.
needs: 5
dont: Change the measuring tools. No invented numbers. No model names or AI attribution.
difficulty: medium
kind: change
