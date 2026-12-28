# Clockwork Cadets: the table (step 2). The contract between the files; the rules stand in rules-notes.md
Mood: a toy workshop on a bright morning. A yard of painted tin plates lies on a big worn workbench: cotton reels, a pencil, screws, an oil can, a tin mug beside it. Warm light from the upper left, soft shadows. Never dark, no neon, no purple gradients, no white boxes: brass, painted tin, wood, linen paper.
Heart: my line of six slots, run from left to right, and the surprise when it does something else than I thought. The table shows and explains; it never prints or lights a "best" pick, slot or target.

## Words and colours
Elements, always colour AND sign: coal `#d2452f` flame, cam `#3f9a4d` cogwheel, spark `#eab022` bolt, steel `#3a78c8` saw blade. Runes and compass sides have the same four colours and signs (R coal, G cam, Y spark, B steel).
Cadets, never an element colour: Okko violet `#7a4fb5` (kite flyer: tall slim suit, two kite wings on the back, round goggles), Dorrit cream `#f4e6c4` with copper bands (drum maker: a wide round barrel suit with a drum on the belly), Fenja pink `#e2589b` (crack shot: a square boxy suit with one long tin barrel arm, a monocle), Wexley charcoal `#39363f` with brass (powder boy: an egg-shaped suit with a chimney hat). Each suit has a big wind-up key on the back and a clear FRONT (face, and a small brass arrow plate on the ground before it).
Beetles: copper brown `#a9622f` tin shells with a small key. The Tin King: 2 x 2 spaces, a big dented steel-grey suit with a crown and beetle feelers.
Sentences: plain, at most 12 words, no long dashes, no model or original names. Never "hand size", "resolve", "trigger". Say slot, line, stack, damage, beetle, heart, gear.

## Files (games-src/clockwork-cadets/src/, each under 120 KB, no function name used twice across files)
| File | Owns |
|---|---|
| engine.js, data.js | rules (ready) ; ai.js and ../sim.js belong to another worker: NEVER touch them |
| pics.js | `CCPics`: SVG strings: elements, command cards, damage cards, king's orders, plans, portraits, dice, small signs |
| words.js | `CCWords`: every sentence: the ask line, reasons, steps, names |
| scene.js | `CCScene`: pure data for both looks: what stands on the board, from G |
| flat.js | `CCFlat`: the drawn look, canvas 2D |
| yard3d.js | `CCYard`: the 3D look, goes with three.js into games/clockwork-cadets/models/yard3d.js, loaded lazily |
| look3d.js | the GXL3.start line (3D is the normal look, on: true) |
| board.js | `CCBoard`: hosts the look, zoom and pan, the overlay of touchable spaces, the ghost |
| dock.js | `CCDock`: my line, hand or open cards, the line of words, partners' lines, the step bar |
| table.js | `CCTable`: game state, turns, partners, playing events, asking, undo, save, end |
| title.js, rules.js, boxpage.js, sound.js, scn.js, dev.js | title and menus, rules pages, "Boxes and cards", sound, test scenes |
| head.html, body.html, style.css | one page design for phone and laptop |

## Events with snapshots (engine.js)
`E.newGame({..., snap: 1})`: every event in the returned lists also carries `G`, a clone of the table right after the event (a clone at the moment `ev` is called). `snap` is no part of `opt` in the save. The table strips `G` from played events. So a look only ever goes from one real state to the next.
`E.rehearse(G, i)` -> `{q, G, L, how, step(a)}`: seat i's line on a private clone of G. `L` = events (with snapshots) up to the next question or the end; `q` = the open question or null; `step(a)` answers it and gives the same object anew. It STOPS with how 'dice' before any die is rolled and with how 'card' before any hidden card is drawn; how 'done' at the end, 'end' when the game would be over. The real G and all decks stay untouched.

## Looks
World: space (r, c) has its middle at x = c + .5, z = r + .5, y up, ground 0. Facing 0 = up (r-1), 1 = right (c+1), 2 = down, 3 = left.
`CCFlat` and `CCYard` are factories with the same object, LOOK:
- `mount(host, G)` builds the board of this mission (also school, rocks, spikes, gates, oil, pads, lava, runes with colour and sign) into host.
- `setView({k, x, z, turn}, W, H)`: k = px per space, x/z = the world point in the middle, turn 0 or 1 (1 = board turned a quarter so that row 0 is at the RIGHT end; used for tall boards on wide screens). Draws once.
- `fit(W, H) -> view` = the largest view with the whole board inside; picks turn 1 only if W > H and the board has more than 1.4 times as many rows as columns.
- `project(x, y, z) -> {x, y}` CSS px in host. `up(r, c) -> {x, y}` = where the head of a figure there is. `space(r, c) -> [[x,y]x4]` = corners of the space.
- `show(G, {ms, ev}) -> Promise`: moves everything from the last shown state to G in ms (0 = at once). Beetles are matched by id (the value in G.bt), suits by index. New beetles pop out with a hop; beetles that are gone SHAKE for about 150 ms, tip over onto the back, legs in the air, then shrink away; marching beetles waddle, each a little out of step; walking suits rock from foot to foot and their key turns; pushed ones slide. `ev` is the last event (hit, kinghit, fault...): the acting suit's effect (flame fan, saw flying, spark jump, dart, drum) is drawn from it to the hit space.
- `ghost(state or null)`: `{i, r, c, f}` = a see-through copy of suit i in chalk white with a dashed trail of the spaces walked `path: [[r,c]]`.
- `finish()` ends running moves at once. `stats() -> {draws, calls, tris}`. `dispose()`. Nothing is drawn while nothing moves: 0 draws at rest.
Reduced motion: no waddle or shake, short fades.

## The page (no page scroll ever; board and dock never change size during a turn)
Phone 402x724 and 402x670, top to bottom:
1. Top bar 44 px: left the aim in one line and how we lose with its number ("Heart onto the pad. Lost at 0" + heart 7), right the menu button.
2. Step bar 30 px: the steps of the round as small tin plates: Pick, Slot, Lines, Beetles, and King or Slag where the mission has it; the present one lit, the next one readable, done ones pale. Right end: gears "3" and five kill pins. A touch opens a sheet "What happens now, what comes next" with this mission's beetle rules and new-beetle rules.
3. Partners' strip 46 px: for each partner the face with colour ring and six small element squares (level as 1 to 3 dots, a crack for damage), whose turn it is lit. A touch opens that partner's line big with every card, system damage and plans.
4. The board, everything that is left (at least 310 px at 724): whole map visible, compass signs at its four edges, nothing lying over it except things that belong to a space.
5. The line of words 36 px, always at the same place directly above my cards: a small face or sign, one sentence, at the right Undo or Show my line / Confirm buttons.
6. Row A 92 px: the open cards while drafting; my taken cards and the scrap tray while slotting; the acting card big with its reason while a line runs; plan and answer buttons when asked.
7. Row B 92 px: MY SIX SLOTS, always there: brass rail, numbers 1 to 6, arrows from left to right, stacks as real stacked card edges (1 to 3) with the level as big pips, a damage card lies across the slot with its small picture.
Laptop 1366x768 and 2048x1085: the same order; dock centred and at most 860 px wide (cards larger), partners stand left of the dock and my face with gears, plans and system damage right of it, on the bench; the board gets everything above. All touches of one move lie within 700 px at 2048 wide.
Cards: element band and sign, a picture of squares: a 5 x 5 or 7 x 5 grid with my suit as an arrow, spaces hit in the element's colour with a burst, spaces walked as footsteps, turns as curved arrows, "any 1 of these" as rings. The picture shows the level the stack has (or would have). Name under it only on big cards. A touch and hold, or a touch on a slot when nothing else is asked, opens the big card: name, all three levels with their pictures and sentences.
Text 16 px, nothing under 14 px (pips and numbers in pictures excepted); buttons at least 44 px; contrast 4.5:1.

## A round for me
Draft: "Okko picks first." Partners pick one after the other: their card lifts and flies to their strip, about 0.9 s each. My pick: "Your pick: take 1 card." Touch lifts a card (big picture, name, sentence); touch again or "Take it" takes it. Double draft: up to 14 cards in two rows; same kinds lie together with "x2". No clock on the first missions' Easy; the sand glass is a setting "Sand glass" (off by default; on: 40 seconds, `E.timeUp`).
Slot: "Put your card in a slot, or scrap it." Touch a card: slots answer with what would happen: "new", "level 2", "replaces", "under"; a slot that is not allowed stays pale and says why when touched ("A fault lies here. Repair it first."). Drag works too. Scrap tray: coal or steel: "Touch the damage to repair"; spark or cam: "Touch two slots to swap them"; or "Throw away". After the last card nothing runs yet: "Show my line" and "Lock in". Undo takes back my own picks of slot one by one until Lock in; a pick is taken back only before "Take it".
Show my line: `E.rehearse` on the state I see; the chalk ghost walks slot by slot, the slot is lit, spaces it would hit get a chalk cross, choices are mine to touch, "Here a die decides." or "Here a hidden card is drawn." ends it. A small Stop. It never says if this is good.
Lines: one after the other in turn order. The acting slot is lit (mine in row B, a partner's in the strip and big in row A), one step at a time, every hit with its reason in one line ("Flame Fan: the two spaces ahead burn."). A surprise is named: "Pushed Fenja: she moved 1 left.", "Walked into a rock: the rest is lost.", "Slot 3 has a fault: it slides you left."
Choices in my line are touched on the board: targets, ways, how far, whom to tow, facing (four arrows around my suit). Lit spaces only.
Beetles: "Beetles walk 1 towards the heart." all in one waddle; "New beetles on every free rune."; "2 beetles bite Dorrit: 2 damage." each damage card is turned over big with its picture and flies to its slot; the rune die is seen rolling. King: his four slots as a small line at the board's upper edge, the acting one lit; then his 2 new cards. Slag: "The slag rolls up 1."
Pace: calm / normal / fast in the settings and "wait for my touch after each step"; a touch on the board hurries the present step; "Skip to my turn" while others act. After the beetles one line sums up what I lost ("You: 1 damage. Heart 6 of 7.") and stays until I act.

## Play starts
Play: mission 1, The Boiler Heart, Easy, I am Okko with 2 partners (Dorrit, Fenja). More: practice yard and missions 1 to 10 as a list with name, one line of the aim, board size; seats 2 to 4, which cadet I am, Easy or Normal. Mission 5 on Normal and mission 8 on both levels carry "very hard". All are open.
Places left free on the title, not shown to the player: First game, Journey (step 3).
Partners: `CC_AI.choose(g, level)` with level = the game's level ('easy' or 'normal'); called in a timeout so the page stays alive.
Save after every answer: localStorage `clockwork-1` = E.save(g) + settings of this game; Continue only if there is one; replay is exact.
Test hooks: `window.CC = {g, G, busy(), table, board}` (getters), `?seed=`, `?mission=`, `?fast=1` (no waits), `?look=flat|3d`.
Law marks: data-law="line" on the line of words, "lit" on spaces, cards and slots I can touch now and that look lit, "go" on answer and confirm buttons.
