# Hoardbreakers: the table and the turn (drawn before code, 22 Dec)

The question of every turn: **explore (a monster for sure, perhaps a card) or stay (a card for sure)?** It is shown by the thing I touch to end my move: on an open edge the
TILE STACK lights up, anywhere else the ENCOUNTER PILE does. So the choice is made with my feet, on the board, before I touch anything else.

## Three sketches of the whole screen (22 Dec, after the owner: "more like a board game or a video game and not a spreadsheet")
```
A  A SHELF OF ROCK (chosen)              B  TWO SIDES                          C  THE CORNER
+------------------------------------+   +------+----------------------+------+  +------------------------------------+
| notes     lit dungeon, close       |   | hero |                      | pack |  |        lit dungeon                 |
| of the    figures 150 px     mate  |   | from |   lit dungeon        | open |  |                                    |
| monsters                     mate  |   | head |                      |      |  |                  [c][c][c][c]      |
|/hero\__________fan___________decks_|   | to   |                      | mates|  |  hero, pack and                    |
|waist | shield| pack |/c c c c\|die |   | toe  |   [ cards ]   die    | decks|  |  shield in one heap      die decks |
+------------------------------------+   +------+----------------------+------+  +------------------------------------+
the dungeon has the full width; my       she is largest, but the dungeon       roomy, but the heap hides the dungeon
place is one shelf, read left to right:  loses a third of its width and        where I walk most, and it does not
who I am, what I own, what I can do,     stands in a frame: a form again       fit the phone at all
luck, the unknown
```
What lies where, always (A): dungeon = the whole upper screen, close; it opens when it grows, slides only when somebody would leave the picture. My place = a shelf of cave rock:
my hero waist up in what she wears, hearts in her shield, surges as bottles on her belt, her open pack, my cards as a fan on a rug, the d20 in its bowl, two stacks, a string of
trophies. Companions stand at the right edge, monsters I run hang as notes at the left. Phone: the same shelf; a touch on my hero brings her page and the pack from below.
Worn = everything whose drawing has a place on a body (`HB2.wears`); all else lies in the pack. A thing goes to a companion when it is found, or when its text says so (salve,
salts): the rules know no other handing over.
Light: one small canvas over the tiles (`light()`), redrawn only when somebody walks or a tile is laid. Cards held up lie on the other side of the figures they are about; on the phone
they lie over my shelf, never over the dungeon.
Whole games with real taps: `node play-test.js <phone|laptop> <first|full> [seed] [speed]`.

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
Both sizes keep the figures large and slide to the hero whose turn it is and to a new tile; drag to look around, two fingers or the wheel to zoom.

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
