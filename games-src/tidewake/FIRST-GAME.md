# First game: four stages on one page (PLAYBOOK-MISTAKES chapter 2)

One button on the title, "First game". Easy rivals, the real board, the real engine, free choice among all legal tiles. Code: `game/first.js`.

| Stage | On the table | New, told in the tray when it first matters (at most 2) | Ends |
|---|---|---|---|
| 1 Sail | you and Wick, no leviathans, no dice | "Last junk afloat wins. Lay a tile: your junk sails its line." / "Off the chart you sink. Turn a tile to change its line." | after 4 of your tiles, or a sinking |
| 2 Leviathans | the same table goes on, three leviathans rise far from both junks | "A leviathan that swims onto you sinks you. Keep your distance." / "Roll first. On a 6, 7 or 8 the leviathans wake and move." | after 5 of your tiles, or a sinking |
| 3 One square, two junks | a new race: Wick waits on your square, Sabel sails far off | "Wick waits on your square. Your tile moves both junks." / "A rival's tile can move you too. Stop where nobody waits." | last junk afloat |
| 4 The whole game | the normal game with two rivals, you choose your start | "Tap an edge square to start. Stay away from leviathans." / "A leviathan rolled a 6, so a new one rose." | last junk afloat |

- After the rules the line says what the tile in hand does ("You sail 2 tiles and stop at the gold dot"). After 8 quiet seconds (never over a rule), or on Hint, it says what is dangerous about it. After a move that works but is dangerous, one sentence about my own tile, before the rival moves.
- Undo takes back my last move and the rival's answer, as often as I like. "Skip stage" stands where Undo will be, until my first tile.
- The window at the end of a stage says what happened and names the next thing. Sunk: "Try this stage again" or go on.
- Leaving and coming back continues at the same table (`tw_first`); the saved real game is never touched.
- Left out until stage 4: choosing a start, the tile swap after a sinking (kept as it is), new leviathans on a 6 may already rise in stages 2 and 3.
- Expansion pieces come one at a time in the Journey. The old lessons are "Practise one rule" in the menu.

## The Hint
It says in words why the tile I hold is dangerous, never which tile is better, and it is gone on Hard. `node tools/hint-sim.js` measures it.
