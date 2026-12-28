# Nebula Aces in film look (28 Dec; owner: "I think the nebula would be better with the new 3d")
Knowledge: `knowledge/3d-look/` pages 1, 2, 7, 8, 10, 11, 12, 13, 14; `knowledge/feel.md`; our ship code: `games-src/nightrun/film/actor-models.js`, `actor-fleet.js`, `actor-weapons.js` (take, do not write again).
## Today (seen 28 Dec, phone and laptop)
Menu and cover: glowing orange and teal nebula, battered metal fighters. In play: an even grey plate in a dark blue void, ships in plain red and blue like game pieces, two brown rocks, a dark wreck without light. The game does not look like its own cover.
## The idea: the cover comes alive
A battle over the edge of a nebula, filmed like a model film of the old school: one hard warm sun low from the side, deep black shadow sides, cold light from the nebula. Metal with panels, scorch marks, chipped paint, oil. Engines glow and light the hull. Slow heavy ships, quick nervous ones. Rocks and wrecks are places one flies around, not tokens.
**The owner's pictures are the model:** the cover and the ship portraits in the game (`games/nebula-aces/media`, `models`, `assets-inbox/nebula-aces`). Read their outline and plates first, do not invent. His pictures stay where they are.
**The play plate** becomes a thin plane of light in space: fine grid lines, edges one sees, distances 1 2 3 as today. No solid slab. It never fights with ships, templates and arcs.
**Sides:** a player must see whose ship it is at a glance: paint stripes, engine colour and lit edge of the base in the side's colour (blue mine, red rival), the metal itself stays metal. Danger (aimed at me, a hit) has one colour that nothing else uses.
## Who does what
| Worker | Owns | Deliverable |
|---|---|---|
| SPACE | new `film-space.js` | nebula in three depths that shift a little, stars, sun, light and reflections for all, plane of light, rocks, wreck, dust near the camera; one mood per map or mission family (four to start) |
| FLEET | new `film-ships.js` | ships after the portraits: metal, plates, wear, cockpit, engines, guns; first the seven of the first game, then the others through the same kit (`hulls.js`, `hulls-late.js` give the shapes: 59 classes); damage in three states |
| ACT | new `film-act.js` | round 2 grey film with numbers first, then weight: banking along the template, roll, turn on the spot, near miss, shots as light with a lit hull, shield flash where it is hit, hull pieces, engine failure, the end of a ship 2 to 3 s; camera calm in play; dials turning over as a small moment |
| EYE | `ui-ph.js`, texts, no 3D | laws 1 and 2: the eye stays in one place on phone and laptop, every wait says what is going on; the names over the ships do not cover ships |
Border: SPACE gives `XWF.sun`, `XWF.light(x,z,t)`, `XWF.flash(x,z,colour,power,t)`, `XWF.env`; FLEET gives `XWF.ship(id)` with named parts (hull, wings, engines[], guns[], cockpit, damage(0..2)); ACT moves only these and reads what happened from the game as today's 3D does. Until a piece is there, work with a stand-in. `three3d.js` gets only hook lines, agreed: SPACE edits it, others send their lines to `film-hooks.md`.
## Must hold
- Rules, dice, seeds, templates, arcs, ranges, texts, all boxes unchanged: same game with and without the look, compared number for number. Bases, arcs and measured distances stay exact to the point: looks never move a base.
- 402x670 first, then 1366x768 and 2048x1085. `?look=film` on, `?look=today` the way out; steps down by itself; `?fps=1`.
- Phone budget: 100 draw calls, 150,000 triangles, drawn at rest at most 12 times a second or not at all. Under three flashes a second; reduced motion gets stills. Software numbers are marked as such.
- Our names only. No original names in files or commits.
## Hand in, one after the other
1. First still, phone and laptop, beside today's, within 30 minutes. 2. Grey film (ACT). 3. The rest. `proof/film/<worker>-REPORT.md`, 10 lines, weakest point first. Behind `?look=film` until the coordinator turns it on. Not published by a worker.
## Coordinator's look at the first still (28 Dec, 14:50)
Good: the plate is gone, grid, arc and names read better than today on the laptop.
1. **Phone (402x670): brown and flat.** The cover is orange AND teal with near-black between. Give the phone picture at least one cold teal area, one glowing orange edge and real black; measure: darkest tenth under grey 8, brightest hundredth of the ground 45 to 55.
2. The nebula lies under the ships like a carpet. Three depths that shift against each other when the camera or a ship moves; a few stars IN FRONT of the cloud.
3. The sun must show on the ships: bright edge on its side, black on the other. Today's soft light still wins.
4. The grid is as strong everywhere; let it fade towards the edges and glow a little round the ship whose turn it is.
5. Yellow base ring and hand stay as they are: they say what to do.
## Coordinator, 15:10: FLEET is done and wired in (five lines in three3d.js, body.html, build.py). SPACE: do not add them again. The owner's iPhone drew nothing where a new surface was too much for the chip (Overdrive, see knowledge/3d-look/10): every new material here gets a self test at the start (one piece into 32x32, read back; nothing there = simple material), fewer than 12 values from corner to surface, no matrix among them.
