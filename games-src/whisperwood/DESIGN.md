# Whisperwood: the table (step 2). The contract between the files; the rules stand in rules-notes.md
Mood: a wood at golden dusk lying on a dark oak table. Warm low light from the left, lavender shade, lit lanterns. Clearly readable: never a dark screen, no neon, no purple gradients.
Heart: "who knows what?". The table gives tools, never the answer: no list of possible hexes, no automatic crossing out, no "best hex", no count of what is left. `WWAi.possible/why/clueSets` are never used by the page (step 3 may).

## Words
Lands (id: word on the page): pine "forest", fen "swamp", mere "water", crag "mountain", heath "heath". Beasts: owl, hart ("deer"). Landmarks: lantern, cairn ("stone pile"). Hues: amber, teal, plum, coal; each hue also has a sign: amber sun, teal wave, plum berry, coal star, so colour is never alone.
Keepers, seat 0..4: You (cream #fff1cf, sign leaf), Wren (red #d8453a, sign feather), Oake (blue #3d78d6, sign acorn), Linnet (green #4e9a3f, sign clover), Bram (chestnut #8b5a34, sign paw).
Marks: yes = a small round lit lantern disc in the keeper's colour with his sign; no = a cube, darker, with a cream cross. Disc against cube is the difference, colour and sign say whose. The no cube is large (it closes the hex); up to 4 yes discs share a hex in a 2x2 cluster.
Plain short sentences, at most 12 words. No long dashes, no exclamation marks in a row.

## Files (games-src/whisperwood/src/, each under 120 KB, no function name used twice)
| File | Owns |
|---|---|
| head.html, body.html, style.css | page, one design for phone and laptop |
| signs.js | `WWSigns`: small inline SVG for lands, beasts, landmarks, hues, keepers' signs, marks, clue pictures; words; `clueText(id)` ("within 2 steps of a lantern"), `clueShort(id)`, `hexText(board,h)` |
| flat.js | `WWFlat`: the drawn look (canvas 2D, painted once per size, marks on top) |
| board.js | `WWBoard`: the view (pan, pinch, wheel), the overlay with 108 tappable hexes, pencil marks, lit/selected/ringed hexes, the choice of look |
| notes.js | `WWNotes`: the notebook and the list of what happened |
| table.js | `WWTable`: state, turns, rivals, prompts, the hex card, searching round, end, save |
| title.js | title, More, puzzle number, Today's wood, menu, settings, sound |
| rules.js | rules pages for shell/gx-rules.js |
| look3d.js | the GXL3.start line, as via-tessera/src/look3d.js |
| wood3d.js | `WWWood`: the 3D look; goes with three.js into games/whisperwood/models/wood3d.js, loaded lazily |

## World and looks
World units: flat-topped hexes, circumradius 1. Hex h: c = h % 12, r = floor(h/12); x = 1.5*c, z = sqrt(3)*(r + (c & 1 ? .5 : 0)). Board middle: x 8.25, z about 7.36. y is up. `WWBoard.at(h) -> {x,z}`.
Both looks are the same kind of object, `LOOK` (the search round is drawn by table.js on top, the same for both):
- `mount(host, scene)` puts one canvas into host. `scene = {cells: WWPuzzle.cells(board), marks: board.marks (the landmarks), seats}`.
- `setView({k, x, z}, W, H)`: k = px per world unit at the board middle, x/z = the world point in the middle of the box; draws once.
- `top(h) -> height` of the ground of a hex; `project(x, y, z) -> {x, y}` in CSS px of host. The overlay takes ALL its places from project(), so both looks have the same taps.
- `fit(W, H) -> {k, x, z}`: the view that shows the whole wood in the box as large as it goes (the default view).
- `setMarks([{v, h, yes, seat}], {drop: index or -1}) -> Promise` draws all marks; the dropped one falls 0.45 s with a small bounce.
- `pawn(h or null) -> Promise`: a small wooden pawn slides to the hex being asked or searched, 0.5 s.
- `dim(set of h or null)`: hexes outside the set go grey and low in light (used only at the end, and to show a touched line's hex).
- `stats() -> {draws, calls, tris, frames}`, `dispose()`. Nothing is drawn while nothing moves.
Page rules: reduced motion = no falling or sliding, same waits.

## The page
Phone (402x724, 402x670), top to bottom: a 46 px bar (keepers' faces, whose turn, List, Menu); the last lines of what was asked, always in sight; the line "what to do now"; the board, the whole wood at once; my clue on a paper strip and the Notebook button. No page scroll ever.
The notebook on the phone is a drawer over the lower part; the board moves up so that the touched hex stays seen. Keeper tabs, then all clue kinds as chips, 3 columns, 44 px high: one tap crosses out, one more brings it back.
Laptop 1366x768: left the keepers and the list, middle the board with the line and my clue under it, right the notebook. From 1600x900: the keepers sit across the table above the board, which keeps about 640 px height so that no way of the eye is over 700 px (law 1).
Deep wood: a switch "The clue is / is not" above the notebook.
A touched hex shows its card beside it (laptop) or over the list of what happened (phone), so the whole wood stays seen: what the hex is, Pencil, what a no costs, "Ask Wren", "Ask Oake", "Search here". While a card is open the other hexes are calm but can still be touched. A button that cannot be used stays and says why when tapped. A closed hex says who closed it.
While a hex is touched, the notebook lights every clue kind that would be true there. That is the tool "which kinds of clue would it fit". Clue kinds already crossed out stay crossed out.
Pencil: tap = a light ring (maybe), tap again = a light cross (not here), again = nothing. Mine only, drawn thin and pale, never like a real mark.
The list: every line is "Wren asked Oake: no" with small signs; tap it and that hex is ringed and pulses twice.

## A turn
My turn line: "Touch a hex, then ask or search." Opening: "Your clue rules out some hexes. Put a no cube on one." Hexes that I may use for a cube are lit (they follow from my own clue). Touch = ghost cube, then a button "Put it here" in the same place as the ask buttons.
Price: "The answer was no. Now you put one no cube down." Yes elsewhere: "Put your yes on another hex your clue allows."
Rival's turn: pawn slides, "Wren asks Oake about this hex.", mark falls, "Oake: no.", rest 1.5 s, a tap hurries. What rivals changed stays ringed until I act.
Search: the table goes quiet, the line says "Wren searches here." The pawn stands on the hex. The keepers are asked one after the other: lantern beside the hex lights up as 'wait' for about 1 s with a soft rising tone, then yes (warm tone, stays lit) or no (dull knock, all go out). After the last yes 0.8 s of silence, then found. "Skip" and a tap on the board hurry it. The same for my search and a rival's.
Talk: each rival has 6 or more lines, one is said now and then after an event, chosen only from who acted and what was said openly, never from a clue ("Hm. I had hoped for better.").
Undo: visible only while nothing has been answered or shown since my last step (a cube just put down before the next keeper moves; the next keeper waits 2 s after my cube). After an answer it is gone.
End: "Wren found it on turn 12." or "You found it on turn 12." All clues are opened. The board shows the proof in steps, one per clue: first all hexes that fit clue 1, then those that also fit clue 2, and so on until one hex is left; Back and Next, plays by itself once. Buttons: Same wood again, New wood, Share the number, Title.

## Play starts
Play: plain wood, 3 keepers, new puzzle, Easy the first time, afterwards the level chosen last. More: keepers 2 to 5, plain or deep, level, a field for a puzzle number. Today's wood: plain, 3 keepers, seed from the date (year*10000+month*100+day through one rng step), level as chosen, same for everybody.
Puzzle number: "3P-48213": keepers, P or D, seed below 100000. `?wood=3P-48213` opens it. The number stands at the end, in the menu and in More.
Title (step 3): First game, Continue, Play, Journey, Today's wood, Boxes and cards, More, Help.
Save: after every step, localStorage `whisperwood-1`; Continue on the title only if there is a game. Store the seed, the moves and my notes, not a second copy of the rules state if replaying the moves is exact (it is: engine and rivals are seeded).
Page object for tests: `window.WW = {G, ui, table: WWTable, board: WWBoard}` (getters), `?seed=` and `?fast=1` (no waits) allowed.

## Step 3: learning and the journey
table.js calls an optional guide (`ask('turn' | 'line' | 'card' | 'answer' | 'cross' | 'end' ...)`); without one the table is unchanged. The guide speaks and points, the rules stay in engine.js.
| File | Owns |
|---|---|
| guide.js | no page: distances for the reasons, the two pointed-at questions, the riddle of stage 3, strength of the friends and of the 12 stops |
| src/stages.js | `WWStages`: first game in 4 stages (save `whisperwood-first`), Practise one rule (8), the stage card |
| src/journeyui.js, src/place.js, journey-story.json | `WWJourney` over shell/gx-journey.js and gx-story.js: stops, saves (`whisperwood-journey`, `-game`); the drawn map, people, backdrops; the words |
| src/boxpage.js, src/lessons.css | Boxes and cards from the clue data and coverage.json; the look of all step 3 parts and the phone's rows: list, line, wood (`--bh`), clue |
| first-sim.js, journey-sim.js, lessons-check.js | win rate of a simple learner; win rates of the journey; everything by real taps |
Friends in the first game do not search before stage 4; that is their choice of move, not a rule. A stop is a new wood at every try.
