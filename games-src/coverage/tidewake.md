# tidewake: what is in, what is missing (made by scripts/coverage.py)

### The base game (2012, always): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Game board, 7x7 squares | 1 | 1 | part: size from public descriptions, not the rule book; which row and column lack a number is our choice; test: tidewake/game/rules-test.js 7x7 checks | LIST |
| Wake tiles | 56 | 56 | in: test R1, R2 | BOOK |
| Which pairings are doubled among the 56 | 21 | 21 | not public: searched rule summaries, fan tile lists and math posts; our own spread | LIST |
| Leviathan tiles | 10 | 10 | in: test R4 | BOOK |
| Arrows, order numbers and gold marks on the leviathan tiles | 10 | 10 | not public: searched the rule text, retailer and fan pages; our own layouts | BOOK |
| Ships | 8 | 8 | part: 8 built; no test names the ship count, only seats 2 to 8 (R5, R6) | BOOK |
| Dice (column die, row die) | 2 | 2 | in: test R7 | BOOK |
| Player count, most seats | 8 | 8 | in: test R5, R6 | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up: shuffle wake tiles, each player holds 3 face down |  | in | tidewake/logic-test.js R5 |
| Set-up: 6 leviathans for 2 to 4 players, 5 for 5 or 6, 4 for 7 or 8 |  | in | tidewake/logic-test.js R6 |
| Set-up: each leviathan goes on the rolled square, reroll if taken, random facing |  | in | tidewake/logic-test.js R7, R8 |
| Set-up: all ships go on edge start marks in turn order before any tile |  | in | tidewake/logic-test.js R10, R11 |
| Oldest player first, then clockwise |  | ours: the app picks the first seat | tidewake/logic-test.js R9 |
| Turn order: roll, leviathans maybe move, place a tile, sail, draw to 3 |  | in | tidewake/logic-test.js R12 |
| Leviathans move only on a total of 6, 7 or 8 |  | in | tidewake/logic-test.js R13 |
| Place a tile in any of 4 turns on the square ahead; it stays |  | in | tidewake/logic-test.js R3, R14 |
| Ships sail to the open end, also other ships whose wake was extended; no collisions |  | in | tidewake/logic-test.js R15, R16, R17, R18 |
| Draw to 3; an empty pile gives nothing |  | in | tidewake/logic-test.js R19, R20 |
| No self-loss to the edge, a loop, a leviathan or a shared direction unless forced |  | in | tidewake/logic-test.js R22, R23, R24, R25, R26 |
| Two ships forced onto one wake the same way |  | ours: the book only forbids it; we sink both | tidewake/logic-test.js R27 |
| Head-on wakes send both ships back off the board |  | in | tidewake/logic-test.js R28 |
| Out ships take no more turns |  | in | tidewake/logic-test.js R21 |
| Sinking others: swap hand tiles for theirs, rest to the pile bottom |  | in | tidewake/logic-test.js R29, R31, R32 |
| Order of leviathan moves by corner number, gold mark breaks ties |  | in | tidewake/logic-test.js R33 |
| One die per leviathan picks a step or a quarter turn |  | in | tidewake/logic-test.js R34, R35 |
| A 6 keeps it still and adds a new leviathan |  | in | tidewake/logic-test.js R36, R46 |
| Off the board means out of the game |  | in | tidewake/logic-test.js R37 |
| Entering a wake tile removes the tile to the pile bottom and sinks its ships |  | in | tidewake/logic-test.js R38, R45 |
| Entering another leviathan removes the one standing there |  | in | tidewake/logic-test.js R39 |
| Landing ahead of the active ship sinks it; others sink only when their turn starts |  | in | tidewake/logic-test.js R40, R41, R89 |
| Second ship on the same side of one tile, same facing, is spared |  | part: only the square ahead counts in ours; no test |  |
| A blocked start may move to another free mark on that edge |  | in | tidewake/logic-test.js R42 |
| Fewer than 3 leviathans: next player places up to 3 and rolls no movement |  | in | tidewake/logic-test.js R43 |
| Last ship wins; all out at once share the win; no points |  | in | tidewake/logic-test.js R30, R48, R49, R50 |
| Variant without leviathans |  | in | tidewake/logic-test.js R47 |
| Two players use the normal rules |  | in | tidewake/logic-test.js R84 |
| Solo: two-player set-up, survive all 10 leviathans |  | in | tidewake/logic-test.js R80 |
| Easy solo: destroyed tiles discarded, survive all wake tiles |  | part: our 4 starting leviathans and 24-turn goal; the source gives neither | tidewake/logic-test.js R81, tidewake/game/rules-test.js |
| Teams: place ahead of your own or a mate ship; last team wins; mates do not show tiles |  | part: we allow only 4, 6 or 8 players; published team sizes not found | tidewake/logic-test.js R82, R83 |

### Deepwater Perils (2013, off by default (one switch per piece)): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Rift gate tile | 1 | 1 | in: test R51 | BOOK |
| Rogue wave tile (in the leviathan pile) | 1 | 1 | in: test R59 | BOOK |
| Rogue wave marker tile for the board edge | 1 | 0 | missing: wave drawn as one piece; no edge marker | BOOK |
| Maelstrom tile | 1 | 1 | in: test R68 | BOOK |
| Deck cannon tiles | 5 | 5 | in: test R74; one shop page says 4, the rule book says 5 | BOOK |
| Arrows on the wave and maelstrom tiles | 2 | 2 | not public: picture only in the rule book; our own layouts | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Base set-up | adds: each of the pieces is optional and may be used alone | in | tidewake/logic-test.js R1, R51, R59, R68, R74 |
| Wake deck | adds: the gate is shuffled in | in | tidewake/logic-test.js R51 |
| Turn: place a wake tile | exception: the gate may be played instead, on the square ahead, replacing nothing | in | tidewake/logic-test.js R52 |
| Elimination | exception: the holder may play the gate to escape, also out of turn; holds 2 tiles until own turn ends | part: square for an out-of-turn gate is our choice (free neighbour); the book says wake-tile placement | tidewake/logic-test.js R57 |
| Ships on the gate square | adds: move one at a time in play order, active player last, then leviathans | in | tidewake/logic-test.js R55 |
| Where a ship lands | adds: two dice give the square, as when placing a leviathan | part: ours rerolls a square with a leviathan or the gate, or an empty one if you hold no tile | tidewake/logic-test.js R53 |
| Landing on an empty square | adds: the player places a tile from hand, picks wake and direction, sails to its end | in | tidewake/logic-test.js R53 |
| Landing on a tile | adds: pick wake and direction, sail to its end | in | tidewake/logic-test.js R54 |
| Shared wake, same direction | exception: not allowed on arrival either; opposite direction is fine | part: no test |  |
| Sailing into the gate later | adds: carried through instead of being lost | part: ours stops after two passes in one move, our guard against a loop | tidewake/logic-test.js R56 |
| Leviathans entering the gate | exception: the active player rolls a new square; the gate stays all game | in | tidewake/logic-test.js R58 |
| Leviathan pile | adds: the wave tile is shuffled in; may appear at set-up | in | tidewake/logic-test.js R59 |
| Placing the wave | adds: placed like a leviathan, spun at random; arrow 2 shows travel direction; does not count toward the minimum of 3 | in | tidewake/logic-test.js R60 |
| Wave row | adds: its square and all squares left and right of its facing | in | tidewake/logic-test.js R61 |
| Strength | adds: 2 when placed, 3 in the second and third rounds on the board, 4 from the fourth on | in | tidewake/logic-test.js R62 |
| Active ship in the row | adds: roll one die, at least the strength, or the ship capsizes; also at strength 2 when the wave appears on it | part: no roll when the wave appears on the active ship | tidewake/logic-test.js R63 |
| Ship pushed into or through the row by another tile | adds: rolls at once | in | tidewake/logic-test.js R64 |
| Wave movement | adds: one square once per round, before the placing player takes their next turn | in | tidewake/logic-test.js R65 |
| Wave against tiles | adds: passes over tiles, leviathans and pieces; only ships are hurt; ships may end on its square | in | tidewake/logic-test.js R66 |
| Wave leaving the board | exception: both wave tiles leave the game, not back to the pile | in | tidewake/logic-test.js R67 |
| Leviathan pile | adds: the maelstrom is shuffled in, placed like a leviathan, not counted toward 3 | in | tidewake/logic-test.js R68, R44 |
| Calm roll (no 6, 7 or 8) | adds: the maelstrom moves one square by one die | in | tidewake/logic-test.js R69 |
| Maelstrom die | adds: faces 1 to 4 are directions, 5 and 6 keep it still | in | tidewake/logic-test.js R70 |
| Maelstrom entering a square | replaces: tile and ships leave the game (not recycled), leviathan removed | in | tidewake/logic-test.js R71 |
| Leviathan entering the maelstrom | exception: removed from the board | in | tidewake/logic-test.js R73 |
| Maelstrom off the board | adds: out of the game | in | tidewake/logic-test.js R72 |
| Wake deck | adds: 5 cannons are shuffled in | in | tidewake/logic-test.js R74 |
| Drawing | exception: a drawn cannon may be kept, or shown, discarded from the game and replaced | in | tidewake/logic-test.js R75 |
| Hand of 3 | exception: at most 2 cannons | in | tidewake/logic-test.js R76 |
| Turn: place a wake tile | exception: a cannon may instead destroy a leviathan next to your wake | part: ours reads this as next to the ship current tile or the square ahead | tidewake/logic-test.js R77 |
| Leviathan would sink a ship | exception: its owner may fire a cannon at any time, also out of turn; holds 2 tiles until own turn ends | in | tidewake/logic-test.js R78 |
| Used cannon and leviathan | replaces: cannon leaves the game; leviathan goes to the bottom of its pile and counts against the minimum of 3 | in | tidewake/logic-test.js R77, R79 |
| Gate with maelstrom or wave on one square | combination: all may share it; the gate still works, ships leave before meeting them; only ships and leviathans use the gate | part: wrong for the maelstrom: ours throws it through the gate like a leviathan; no test |  |
| Wave and maelstrom | combination: neither counts toward the minimum of 3 leviathans | in | tidewake/logic-test.js R44 |
| Cannon against wave or maelstrom | combination: cannons hit leviathans only | part: built; no test |  |
| Cannon and gate both in hand | combination: either may save a ship | part: no test |  |
| Solo with cannons and gate | combination: a published solo variant adds both | part: switches can be on in solo; no preset, no test; details not public |  |
