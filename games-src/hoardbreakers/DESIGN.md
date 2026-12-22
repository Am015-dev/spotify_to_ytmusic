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

## Win rates of the road, simulated at printed numbers (22 Dec, night, complete decks)
`node sim-road.js [numbers] [heroes] [games] [level]`, companion brain in every seat, Normal (2 surges), 200 games a number (campaigns: 200 whole campaigns), so give or take 3 to 7 points. Printed numbers are not changed.
| No | Adventure | 1 hero | 2 heroes | 4 heroes | Campaigns | Before the last 42 published cards |
|---|---|---|---|---|---|---|
| 1 | Left Behind | 19% | - | - |  | 24% / - / - |
| 2 | Twelve Before Dawn | 54% | 72% | 97% |  | 57% / 74% / 98% |
| 3 | The Satchel | 19% | 31% | 58% |  | 23% / 37% / 73% |
| 4 | Behind the First Gate | 15% | 18% | 17% |  | 14% / 15% / 25% |
| 5 | Shut Doors | 11% | 6% | 3% |  | 3% / 3% / 6% |
| 6 | Three Masters | 1% | 0% | 0% | 1 hero 4%, 2 heroes 0%, 4 heroes 8% of single games won | 1% / 0% / 0% |
| 7 | The Old Guard | 29% | 31% | 27% |  | 25% / 38% / 48% |
| 8 | Five from Emberhold | 15% | 12% | 11% |  | 5% / 10% / 18% |
| 9 | The Dragon's Crown | 21% | 14% | 9% |  | 23% / 24% / 9% |
| 10 | Five Candles | 17% | 17% | 8% |  | 9% / 13% / 17% |
| 11 | Out, All of You! | 28% | 8% | 4% |  | 34% / 4% / 4% |
| 12 | The Red One | 7% | 2% | 2% |  | 4% / 0% / 2% |
| 13 | The Whole Mountain | 0% | 0% | 0% | 1 hero 3%, 2 heroes 5%, 4 heroes 11% of single games won | 0% / 0% / 0% |

What it says, and what it does not:
- Half of all two-hero games never see the chamber: a turn costs 1.4 hit points (monsters .8, encounters .5, poison .1) and gives back .8.
- In the campaigns monsters leave gold instead of treasure (published), and most games are lost without better things: 12 of 60 becomes 2 of 60 with the same three chambers.
- It is not a matter of the brain's weights: 25 settings, bolder and more careful, are all within a few points or worse. Playing four options ahead over two rounds with shuffled piles was no better (0 of 24): it stays put too often.
- What helped: once the chamber is open the team goes for those who must be beaten (13 to 22 % over six places).
- Measured again with all published powers, treasures and encounters in. They did not make the road easier: with 4 heroes No 3 fell from 73 to 58 %, No 7 from 48 to 27 %, the rest is within the give or take or slightly lower. So 4 to 13 are mostly or nearly always lost at printed numbers with this brain (6 to 31 % with two heroes, the red one 2 %, both campaigns 0 %). How a person fares is not known. Untried levers: a stronger brain for the new cards, Easy (3 surges), a better opening set of cards.

## Win rates of the thirteen places beside the road, simulated
`node sim-adv.js <id> <levels> <heroes> <games>`, companion brain in every seat, 22 Dec, with the published decks and the new brain. Our own thirteen places. Two heroes: 100 games a number (give or take 10 points); other party sizes: 24 to 30 (give or take 18).
Average with two heroes: **76 / 54 / 34** (aim 75 / 55 / 35). Random legal play wins next to nothing (`node random-play.js`). A new player will win less often than this brain.
The published adventures keep their printed numbers and are far harder: `node sim-road.js`, normal, two heroes, 40 games: 60, 40, 28, 10 % for no 2 to 5, 25, 13, 18, 23, 8, 5 % for no 7 to 12; no 1 alone 18 % of 60; the campaigns 6 and 13 were never won (12 and 8 tries).

| No | Place | Easy | Normal | Hard | Normal with 1 / 3 / 4 / 5 heroes |
|---|---|---|---|---|---|
| 1 | The Stolen Bell | 86 | 52 | 37 | 60 / 63 / 50 / 57 |
| 2 | A Price on Tails | 82 | 66 | 48 | 70 / 83 / 57 / 73 |
| 3 | Three Lamps Below | 74 | 56 | 36 | 90 / 53 / 53 / 50 |
| 4 | The Captain's Toll | 71 | 53 | 38 | 73 / 70 / 77 / 73 |
| 5 | The Kettle | 69 | 55 | 35 | 57 / 40 / 43 / 70 |
| 6 | Out of the Larder | 78 | 48 | 28 | 47 / 63 / 80 / 80 |
| 7 | Smoke in the Shafts | 72 | 43 | 31 | 38 / 50 / 67 / 79 |
| 8 | The Stone King | 77 | 53 | 28 | 71 / 71 / 42 / 79 |
| 9 | The Open Vault | 86 | 53 | 39 | 67 / 50 / 67 / 50 |
| 10 | The Man Without a Lamp | 63 | 43 | 31 | 38 / 58 / 50 / 58 |
| 11 | The Red Gate | 82 | 65 | 36 | 54 / 63 / 79 / 58 |
| 12 | The Long Night | 78 | 57 | 34 | 54 / 67 / 54 / 58 |
| 13 | The Hoard | 70 | 59 | 25 | 58 / 75 / 67 / 63 |

Weak spots: one hero alone in 7 and 10 wins least (38 %); no 3 alone is easy (90 %).
Gifts of earlier choices, normal, measured: 0 to 18 points (Odile's Wall the most). Hands of cards (`node decks.js <hero>`): most cards within 10 points of each other.
Staged first game (Easy): 79 % of 200.

Is "tile or stay" a real question (3.12)? `node choice.js`: 27 real turns, both answers played to the end 24 times. 21 turns were close (12 points or less), 2 times a tile
was clearly better, 4 times staying.

## The way in, built 22 Dec
Title > Play (camp, the adventure chosen last) or The mountain (journey) > a place's card > Go here > camp > the story > the table > what became of it > the mountain.
| Screen | Where | What lies on it |
|---|---|---|
| The mountain | `journey()`, `HB2.map`, `HB2.PLACES` | a cut through the mountain: the 13 published adventures on a road of planks, beside each of them a path of stones to an extra place of ours (`D.ROAD`, `D.SIDE`); four and three open from the start, one more with every win; old wins stay |
| The market | `market()`, `HB2.market`, camp.js | between the games of a campaign: three things (five) with their price, the purse, the boons, the team; Next chamber, Change cards |
| A place | `placeCard()`, `HB2.place` | its picture, goal, rule, what an earlier choice brings, what opens it |
| The camp | `setup()`, `HB2.camp` | five heroes at the mine, my five cards in the hand, the other five on the rug; a touch on one, a touch on a lit one, they change places |
| The story | `tale()` before, `hear()` in the rooms, `over()` after | speakers: `D.FOLK`, villains, heroes; texts `D.ADV[k].says`, each once a game (`G.said`) |
| The choice | `over()`, `HB2.fate` | two drawn answers; kept in `hb_way.gifts`, shown on the map, on the place's card and in the story where it counts |
| Level 2 | `deal()` | the new cards rise above the hand |
Saved: `hb_camp` = one campaign of each kind (camp.js), `hb_way` = {done, gifts, at}, `hb_team` = {lvl, seats, decks}. Things on tiles: `HB2.thingOf(marker)`; the button is the small round middle, the picture round it takes no touch.
A class name of a screen must not be one the table already uses (`.land` pushed every new tile out of its place, 22 Dec): `play-test.js` now checks the floor after every tap.
Tests: `node way-test.js` (the way in, four sizes), `FILM=<folder> node play-test.js <phone|laptop> <adventure> <seed>` (over the mountain to the end, a picture every fourth tap).
