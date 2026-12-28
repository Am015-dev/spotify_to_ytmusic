# Hoardbreakers in film look (28 Dec; owner: "Hoard breakers can get the advantage of 3d use some workers")
Knowledge: skill `film-look` (pages 1, 2, 7, 8, 10, 11), prompts in `games-src/PROMPTS-FILM-LOOK.md`, our look rules `ART-BIBLE.md`, today's 3D `src/dungeon3d.js`, `src/figures3d.js`, `src/look3d.js`, its report `proof/3d/`.
## Today (seen 28 Dec)
A pop-up book: flat drawn figures glued on card, a tile floor, two torches, violet cave with eyes, a sleeping dragon. The owner likes it. But the light is even everywhere, the cave is an empty violet sheet, figures are flat cut-outs that lean, hits are small.
## The idea: a stop-motion film in a paper theatre, lit by candles
Paper stays (owner's yes), it becomes REAL paper on a small dark stage: thick card with cut edges, fibres, folds, glue, brass fasteners, pencil lines, tissue-paper fire with light THROUGH it, tracing-paper fog, shadows of the figures large on the cave walls. Deep darkness round a warm island of light: one sees what the torches reach. The hero whose turn it is is the warmest thing.
**It must NOT look like:** plastic, clay, a render with a paper texture on it, one violet surface.
**Colour of danger** (used by nothing else): the cold red of the monsters' glowing tab edge and attack; hearts keep theirs.
## Who does what
| Worker | Owns | Deliverable |
|---|---|---|
| CAVE | `src/dungeon3d.js` (light, floor, cave, camera, kept picture) | the stage: light of torches that falls off, great shadows, cave walls in layers with depth, unlit tiles as black paper that unfold when explored, river, dragon that breathes; every box has its own cave (mountain, Duskholm, Hollow Range, Four Quarrels, Upside-down Peak, Fernhorn) |
| FOLK | `src/figures3d.js`, new `src/fold3d*.js` | figures folded out of card in several layers with real depth, made from the game's own drawings (heroes 5 + 5 + 8 + 5 + 5 + 5, monsters by kind): body, head, arms, weapon as separate parts on fasteners; first the ten a new player meets, sheet with drawing, model, phone size, outline |
| ACT | new `src/act3d.js` | movement: round 2 grey film with numbers first (`PROMPTS-FILM-LOOK.md`), then weight: walk, sneak, strike, miss, block, hurt, fall, rise, find treasure; every monster kind wants something; hits tear paper, throw confetti and sparks of tissue; one list for each hit |
| STAGE | new `src/moments3d.js`, die and cards near the lamp | the D20 as a real folded paper die that rolls over the table and lands on the number the game threw; doors and tiles unfolding; entrance of a villain, death of a villain, chest, victory: 2 to 5 s, may be skipped |
Border: FOLK gives `HB3F.parts(id)` (named parts with pivots: body, head, armL, armR, weapon, foot), ACT moves only these parts and reads what happened from the table's elements as today; CAVE gives `HB3L.light(x,z,t)` and `HB3L.flash(x,z,colour,power,t)`; STAGE calls both. Until a border piece is there, work with a stand-in.
## Must hold
- Rules, seeds, taps, texts, all boxes and adventures unchanged; it only looks (`HB.view()`). Reachable spaces, whose heart it is, and the lit frame stay as readable as in `proof/3d/r2-*.jpg`; crowds of seven keep every face free.
- 402x670 first, then 1366x768 and 2048x1085. `?look=flat` stays the way out; steps down by itself; `?fps=1` read-out.
- Nothing drawn at rest except slow torch light (may be off); under three flashes a second; reduced motion gets stills.
- Phone budget: 90 draw calls, 120,000 triangles, kept set once under 1.5 s. Software numbers are marked as such.
- Our names only. No original names in files or commits.
## Hand in, one after the other
1. First still, phone and laptop, beside today's, within 30 minutes. 2. Grey film (ACT). 3. The rest. `proof/film/<worker>-REPORT.md` 10 lines. Behind the switch `?look=film` until the coordinator turns it on. Not published by a worker.
