# Hoardbreakers: the table and the turn (drawn before code, 22 Dec)

The question of every turn: **explore (a monster for sure, perhaps a card) or stay (a card for sure)?** It is shown by the thing I touch to end my move: on an open edge the
TILE STACK lights up, anywhere else the ENCOUNTER PILE does. So the choice is made with my feet, on the board, before I touch anything else.

What lies where, always: dungeon = middle. My hero mat, my cards = my edge. Piles (tiles, encounters), surges, experience = right of me. Monsters I run = left of the board on
the laptop, a row above my mat on the phone. Companion = across the table, top. d20 = in front of my cards.

## Laptop 2048x1085
```
1 MY TURN                                                      2 STRIKE
+--------------------------------------------------------+     +--------------------------------------------------------+
| goal: find the bell          (Anselm 8)          menu  |     |                                                        |
| +----+        ______ ______                            |     |              [newt]<- ring, "75%"                      |
| |newt|       | .  . | . o  |     o = spaces I reach     |     |              (Berta)                                   |
| |ord.|       |(B)o o|o o o [+]   [+] = edge: new tile   |     |                                                        |
| +----+       |______|______|                           |     |                  __                                    |
|                                                        |     |                 /20\   "6 or more hits"               |
| one line: what I can do                                |     |                 \__/   throw me                        |
| [face 8/8 | arm.17] [card][card][card][card]  [T][E] oo|     | [mat]     [card raised][card][card]        [T][E] oo   |
+--------------------------------------------------------+     +--------------------------------------------------------+
touch: a lit space, a monster, a card, a pile                  touch: other card = other chance; die = it tumbles, "14 + 11 = 25 against 16: hit"
moves: figure walks space by space                             moves: figure lunges, monster falls, its card slides to experience, treasure turns over

3 EXPLORE                                                      4 ENCOUNTER
|   ______ ______  ______                                |     |        +-----------------+                             |
|  |      |   (B)||  ?   | <- tile flies from the stack, |     |        | picture         |  turned over by my touch    |
|  |______|______||__ark_|    turns, lands; dust         |     |        | Falling rock    |                             |
|          monster card turns over beside it, figure     |     |        | +8: 2, miss 1   |                             |
|          steps out on the mark                         |     |        +-----------------+                             |
|          black arrow = the encounter pile lights up    |     |        [Face it]  [Buy it off: 5 experience]           |

5 MONSTERS ACT                                                 6 END
|  card 1 of 2 lifted, its order that fits is underlined |     |  cave, heroes standing (or lying) beside the bell      |
|  figure steps, d20 rolls by itself, one line,          |     |  "You won." + three lines: what decided it             |
|  rests 1.5 s, a touch hurries; ring stays on what      |     |  [Again]  [Other heroes]                               |
|  changed; "Show again"                                 |     |                                                        |
```
## Phone 402x724
```
1            2            3            4            5            6
+----------+ +----------+ +----------+ +----------+ +----------+ +----------+
|goal  oo =| |          | |          | |          | | [newt card]| |          |
|          | |  [newt]  | |  tile    | |  +----+  | |  its order | |  heroes  |
| dungeon  | |  (B)     | |  lands,  | |  |card|  | |          | |  + bell  |
| 400 high | |   /20\   | |  view    | |  |    |  | | figure   | | 3 lines  |
| follows  | |  6+ hits | |  slides  | |  +----+  | | steps    | |          |
| me       | |          | |  once    | | Face it  | |          | | [Again]  |
|one line  | |one line  | |          | | Buy off  | | one line | |          |
|[c][c][c] | |[C][c][c] | |          | |          | |          | |          |
|mat T E   | |mat       | |          | |          | |          | |          |
+----------+ +----------+ +----------+ +----------+ +----------+ +----------+
```
The laptop shows the whole dungeon and re-fits only when a new tile would leave the screen. The phone keeps its scale, slides to the hero whose turn it is and to a new tile;
drag to look around, two fingers to zoom.

## First game: "The Stolen Bell", one adventure, three stages, 10 to 15 minutes
Miners' bell stolen from the village of Emberhold; it warned of the dragon. Berta (me) and Anselm (companion) go in.
| Stage | On the table | New rules | Not yet on the table |
|---|---|---|---|
| 1 Strike | start tile, one viper, my two at-will cards | move, then d20 against armour | piles, encounters, surges, daily cards, companion waits on the stairs |
| 2 Explore | tile stack, my monster cards, Anselm, treasures | an open edge = new tile + monster; monsters act after me | encounters, daily and utility cards |
| 3 The mountain wakes | all | staying or a black arrow = encounter; 0 hit points = surge | - |
Stage 3 runs to the end: the bell tile, the chief, win or lose. The rules are the real ones all the time; only the start of the stacks is set.

## Win rate, simulated (companion brain in every seat, 2 heroes)
See the end of this file; filled by `node sim.js`.

`node sim.js 100 <level>` (one hundred games per number, 22 Dec, 1 / 2 / 3 / 4 / 5 heroes). Aim for two heroes: 75, 55, 35.
| Level | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| Easy | 67 | **77** | 77 | 60 | 73 |
| Normal | 55 | **58** | 52 | 47 | 64 |
| Hard | 23 | **31** | 30 | 29 | 42 |
Staged first game (Easy): 79 % of 200. A person who is new will win less often than this brain.

Is "tile or stay" a real question (3.12)? `node choice.js`: 27 real turns, both answers played to the end 24 times. 21 turns were close (12 points or less), 2 times a tile
was clearly better, 4 times staying.
