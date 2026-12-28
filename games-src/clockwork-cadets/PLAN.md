# Clockwork Cadets, step 2: the playable table

## 1 Snapshots and rehearsal in the engine
files: games-src/clockwork-cadets/src/engine.js, games-src/clockwork-cadets/rules-test.js
do: Read clockwork-cadets/DESIGN.md, chapter "Events with snapshots", and engine.js whole.
- newGame({snap:1}) as described; load(s, {snap:1}) replays without snapshots and then switches them on. save() output stays the same as today. No cost when snap is off (the simulator plays thousands of games).
- rehearse(G, i) as described. The stop before dice and hidden cards: a flag on the private clone that makes rune(), num() and draw() throw a private marker before they change anything. The engine's generator chain has try/catch only in main, so line() can be used directly. CUR must be null inside so mark() does nothing.
- Add tests in the style of the file: snapshot of every event equals the state at that time and the last one equals g.G; rehearse of a line without dice gives the same places as the real line answered the same way; it stops before a die and before a damage card; the real G is unchanged (JSON compare).
done-when: `cd games-src/clockwork-cadets && node rules-test.js`
dont: Change any rule, ai.js or sim.js. No model names or AI attribution anywhere.
difficulty: medium
kind: change

## 2 Pictures and words
files: games-src/clockwork-cadets/src/pics.js, games-src/clockwork-cadets/src/words.js, games-src/clockwork-cadets/src/demo-pics.html
do: Read clockwork-cadets/DESIGN.md (binding), content/*.json, rules-notes.md and every ask() in engine.js. Plain scripts, each an IIFE that sets one window object. Hand-made SVG strings only.
- pics.js = CCPics: el(id), rune(c); card(k, lv, {w, big}) = the whole card face for all 12 command cards and the 4 slot plans at levels 1 to 3, with the picture of squares from DESIGN.md generated from a small table of spaces that is checked against the card text in data.js and the cases in doCard(); dmg(id) for the 20 damage cards (jammed lever, loose hip, two slots with crossing arrows, rocket, spring, broken counter...), king(k, lv), plan(id), face(cadet, {mood}) for Okko, Dorrit, Fenja, Wexley as round portraits of four clearly different children in work caps, goggles, scarves (drawn like a good picture book: skin, hair, collar, highlight, not circles with dots), mistress Cogham, beetle(), kingFace(), die faces, gear, key, heart, scrap tray, sand glass, undo, menu, eye.
- One family: thick soft dark brown outline #3b2a22, flat colour plus one shade and one highlight, slightly worn tin. Cards look like enamelled tin tags with two rivets, not like white boxes. Readable at 60 px wide.
- words.js = CCWords: ask(q, G, me) -> {line, go: [{t, i}]} for EVERY question kind k and every `why` in engine.js (line at most 12 words with a verb and the thing; go = the options that are buttons, i = option index); why(e, G) -> one plain sentence for every event kind in engine.js or '' for those that need none, with names (You / Dorrit), surprises named as in DESIGN.md; steps(G) -> the step bar list with now and next; coming(G) -> the sheet of what the beetles, king or slag do in this mission and state; aim(G) -> {aim, lose, n, max}; slotSay(option) and slotNo(G, i, j, k) for a slot that is not allowed.
- demo-pics.html shows all pictures in a grid at 60 px and 160 px on a wood brown ground.
done-when: a Playwright script of yours opens the demo at 1366x900 without a page error and a node script walks 30 random whole games over all missions and checks that ask() has a non-empty line of at most 12 words for every question and why() never returns undefined. Look at your screenshots and redraw what is poor before you finish.
dont: Edit engine.js, data.js, ai.js, sim.js or content. No downloads. No model names or AI attribution.
difficulty: hard
kind: change

## 3 The drawn look
files: games-src/clockwork-cadets/src/scene.js, games-src/clockwork-cadets/src/flat.js, games-src/clockwork-cadets/src/demo-flat.html
do: Read clockwork-cadets/DESIGN.md (binding), engine.js up to "set-up" (board(), cell letters: . floor, O oil, P pad, # rock, L lava, R G B Y runes; spike and gate keys "r,c,d"; school spaces) and content/missions.json.
- scene.js = CCScene: from(G) -> plain lists for both looks: ground spaces with kind and tile number, runes with on or off, school outline, rocks, spike edges, gate edges with colour and open or shut, pads (and which pad is next in mission 5, the goal pad in mission 8), glass pieces (board, carried by, locked), beetles {id,r,c}, suits {i,id,r,c,f,carry}, heart {r,c,hp,max}, king {r,c,hp,shields}, slag row G.wall, compass; and diff(A, B) -> moved, new, gone.
- flat.js = CCFlat with the whole LOOK contract, canvas 2D straight from above, pixel ratio up to 2. A painted toy yard: each tile a tin plate with its own warm tint, light checker and worn rim; school = tiled floor with a low red-brick wall round its outline; runes = round enamel inlays with the element's sign, grey when off; oil = dark glossy puddles that flow together; pad = white plate with a brass wrench cross; rocks = stacked crates and boulders; lava = glowing tin gutter; the slag = a thick orange front with crusts. Suits as seen from above and a little from the front so that face, colour and shape are clear at 30 px, with the front arrow; round the board the wooden bench with a few tools.
- Ground painted once into an off-screen canvas and reused. Moves as in show().
- demo-flat.html loads data.js, engine.js, scene.js, flat.js and shows a mission from ?mission= after two rounds of random play, with buttons to play the next answer.
done-when: a Playwright script of yours opens the demo for missions 0 to 10 at 402x360 and 1366x560 without a page error, all corners of the board from space() lie inside the box at fit(), and stats().draws does not rise in 2 idle seconds. Look at your screenshots and improve them before you finish.
dont: Edit engine.js, data.js, ai.js, sim.js, content. No downloads. No model names or AI attribution.
difficulty: hard
kind: change

## 4 The yard in 3D
files: games-src/clockwork-cadets/src/yard3d.js, games-src/clockwork-cadets/src/demo-3d.html
do: Read clockwork-cadets/DESIGN.md (binding), src/scene.js, src/flat.js (same contract). Patterns: redline-rally/src/road3d.js and scenery3d.js (low-poly models from code with vertex colours), hoardbreakers/src/dungeon3d.js. three is global THREE from games-src/node_modules/three (npm install in games-src if missing).
- yard3d.js = CCYard with the whole LOOK contract. Perspective camera with a small field of view (about 26 degrees), tilted 38 degrees from straight above, never turning during play; fit() finds the largest view with the whole board and the heads of its figures in the box.
- The yard: thick bevelled tin plates (one per 6 x 6 tile, own warm tint, fine checker, rivets at the corners) on a wooden workbench with planks; round it, outside the board only, cotton reels, a pencil, screws, a brass oil can, a tin mug, a ruler, cloth, wooden blocks. The school as tiled floor with a low brick wall and two little gable towers behind it that hide no space. Runes as raised enamel discs with the sign, bright when on, grey when off. Oil glossy, pads white with brass wrench cross, rocks as crates and boulders one space wide, spikes as brass thorns on the edge, gates as two posts with a coloured glowing bar that sinks when open, lava as glowing trough, slag as a rolling orange crusted front. Boiler heart: a glass bulb with a glowing red clockwork heart in a brass cage, its number on it.
- The four suits exactly as in DESIGN.md: toy-like, about 0.85 space wide and 1.25 high, big heads with painted faces (eyes, cheeks, mouth), colour dominant, wind-up key, a brass arrow plate in front. They must be told apart at 32 px. Beetles: domed split shell, head with feelers, six legs, key; InstancedMesh for each part. The Tin King twice as large with crown.
- Light: warm key light from the upper left with soft shadows (PCFSoft, map 1024 to 2048), sky fill; MeshStandardMaterial with some metalness only if an environment map made in code (PMREM from a small room scene) keeps the tin bright. sRGB output, tone mapping with rich colours, never grey or dark.
- show() with all moves and effects from DESIGN.md. At most 150 draw calls, 150k triangles, pixel ratio 1.5 to 2, 0 draws at rest, GXL3.frame() after a drawn picture if GXL3 exists, GXL3.lost() on a lost context, dispose() frees everything.
- demo-3d.html like demo-flat.html, with three and yard3d.js, ?mission=, ?act=1 stops in the middle of a flame fan with beetles tipping over.
done-when: a Playwright script of yours (Chromium with --use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader) opens the demo for missions 0 to 10 at 402x360 and 1366x560 without an error, calls <= 150, triangles <= 150000, all board corners from space() inside the box at fit(), draws do not rise in 2 idle seconds. Look at your screenshots beside hoardbreakers/proof/3d/r2-phone-crowd.jpg and redline-rally/proof/3d/r2-laptop-start.jpg and improve light, colour and models at least twice before you finish.
needs: 3
dont: Edit other games, engine.js, data.js, ai.js, sim.js. No downloads. No model names or AI attribution.
difficulty: hard
kind: change

## 5 The playable table
files: games-src/clockwork-cadets/src/, games-src/clockwork-cadets/build.py, games-src/scripts/build-all.py, games-src/scripts/modmap.py, games-src/.gitignore, .gitignore
do: Read clockwork-cadets/DESIGN.md (binding, all of it), engine.js, src/pics.js, words.js, flat.js, the header of ai.js. Patterns: hoardbreakers/build.py, wildhaven/src/look3d.js, via-tessera/build.py, shell/gx-look3d.js.
- build.py: one page clockwork-cadets.html with data.js, engine.js, ai.js, the src files, gx-viewport.js, gx-look3d.js before look3d.js, fonts from shell/fonts inlined, x.js, and games/clockwork-cadets/models/yard3d.js = three + yard3d.js with its hash in the address, as the other 3D games do. If yard3d.js is not there yet the build works without it. Register the slug clockwork-cadets in build-all.py GAMES and SWEEPS (rules-test.js) and in both tables of modmap.py like the other games; ignore the built html and x.js like the others.
- board.js: hosts the look, starts with CCFlat and changes to CCYard when GXL3 is ready, without losing the state; pinch, wheel and drag zoom, a "whole yard" button only while zoomed; an overlay with one button per lit space placed from LOOK.space(), touch goes to the nearest lit space within 24 px; ghost and chalk crosses; marks follow zoom.
- dock.js, table.js, body.html, head.html, style.css: the page and the round exactly as in DESIGN.md: draft, slotting with undo and Lock in (the last card is shown on a replayed copy, E.load(E.save(g)), and only answered at Lock in), drag and touch, scrap with repair and swap, Show my line with E.rehearse, playing events one after the other with their sentence, partners through CC_AI.choose in timeouts, every question kind of the engine on the board, on slots or as buttons (none may be unreachable), beetle phases, king's line, slag, end page with why it was won or lost and "Same again", "Other mission", "Title".
- A bare title for now: Play and More (mission list, seats, my cadet, level); step 6 makes it whole. Save and Continue.
- Law marks and test hooks as in DESIGN.md.
done-when: `python3 games-src/scripts/build-all.py clockwork-cadets --no-check` builds it, and your Playwright script plays whole games of mission 1 and the yard only through real taps on what is shown with ?look=flat&fast=1 at 402x724 (touch), 402x670 and 1366x768 without a page error and without a moment in which nothing can be touched. Look at your screenshots at all sizes of DESIGN.md at normal speed too and repair what is cut off, covered, small or empty.
needs: 1, 2, 3
dont: Change ai.js, sim.js, content or other games. No best pick, no score of a move. Never write into games/ other than models/yard3d.js. No model names or AI attribution.
difficulty: hard
kind: change

## 6 Title, menu, rules, cards, sound
files: games-src/clockwork-cadets/src/, games-src/clockwork-cadets/build.py, games-src/THIRD-PARTY.md
do: Read clockwork-cadets/DESIGN.md, rules-notes.md, shell/GX-KIT.md chapters 1 and 12. Patterns: hoardbreakers/src/rules.js with shell/gx-rules.js, hoardbreakers/src/boxpage.js with shell/gx-boxes.js, hoardbreakers/src/scn.js and dev.js.
- title.js: the title is a place: the workshop yard with the four cadets and marching beetles behind it, the name Clockwork Cadets, one line "Six slots, four wind-up suits, far too many beetles.", then Continue (only with a saved game), Play (the lit button), More, How to play, Boxes and cards. Nothing scrolls at 402x670 except the mission list inside More.
- Menu with at most six entries: Continue, How to play, What happened (the list of sentences of this game), Settings, New game, Leave. Settings: sound, speed (calm, normal, fast, wait for my touch), sand glass, 3D or drawn, colour help (letters on every element), credits.
- rules.js: pages for gx-rules.js with pictures from CCPics, at most 90 words each: the aim, a round, picking, the line, stacks and slots, scrap and repair, walking and pushing, towing, oil and pads and rocks and spikes and gates and lava, hitting, damage, gears and plans, beetles, the king, glass pieces, the slag, each mission's aim, all command cards, all damage cards. Everything as in rules-notes.md.
- boxpage.js: every command card, damage card, king's order, plan, cadet, tile and mission from data.js with real counts.
- sound.js: WebAudio only, soft: key winding, tin steps, beetle ticking march, flame, saw, spark, boing for a push, clonk for a rock, bell for a gear, sad spring for damage. Starts at the first touch.
- scn.js and dev.js: a few test scenes and window.GXDEV_GAME. THIRD-PARTY.md: an entry (three.js, fonts; all pictures and models are our own drawings in code).
done-when: `python3 games-src/scripts/build-all.py clockwork-cadets --no-check` builds it, and your Playwright script opens every button of title, menu, settings, rules and cards at 402x670 and 1366x768 without a page error, and reloads in the middle of a game and goes on at the same state. Look at the screenshots and repair.
needs: 5
dont: Write a tutorial or journey. No other games. No ai.js, sim.js, content. No model names or AI attribution.
difficulty: medium
kind: change

## 7 Proof by taps and the laws
files: games-src/clockwork-cadets/play-test.js, games-src/scripts/laws-map.json, games-src/scripts/look3d-ways.js, games-src/clockwork-cadets/laws.json
do: Read the header of games-src/scripts/measure-laws.js, the hoardbreakers entry of laws-map.json, one entry of look3d-ways.js, clockwork-cadets/src/table.js.
- play-test.js: serves the built page and plays whole missions to their end only by real taps on what the page shows, never through the engine: phone 402x724 touch ?look=3d, laptop 2048x1085 ?look=3d, 1366x768 ?look=flat. Software WebGL flags as in look3d-ways.js. It fails on a page error, a dead lit thing, a wait without a line, or a page that differs from the engine. With --shots DIR it saves ten JPG pictures per size under 300 KB of different moments: title, my pick, slotting, show my line, a line running, a choice on the board, beetles marching, damage turned over, a partner's line opened, end.
- laws-map.json: the entry with its sim part: mission 1, 3 cadets, Play's set-up. Random play means every seat plays random legal answers (the team is random); the note says so and also names the share won when only my seat is random and the partners think. hint = CC_AI.choose at easy as a stand-in, say so. look3d-ways.js: its entry.
- Then run `node games-src/scripts/measure-laws.js clockwork-cadets` and keep the laws.json it writes; list what is red under risks.
done-when: `node games-src/clockwork-cadets/play-test.js` passes and games-src/clockwork-cadets/laws.json exists.
needs: 6
dont: Change the measuring tools or the game to make a number look better. No invented numbers. No ai.js, sim.js. No model names or AI attribution.
difficulty: medium
kind: change
