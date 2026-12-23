# Ochre Horizon: the journey "Who Waters the Tree?"

**The question, first minute:** on a planet without water stands one apple tree, forty years old, and the earth round it is wet. The first ship landed three years ago. Who waters it?
**The truth:** there was a first town. It was closed in one night, and everybody was paid to say it had never been there. A child asked a bucket on one wheel to water her tree until she came back.
It has done so for forty years, fourteen litres a night, lately from my tank. The child is Vesna Gray, and she has come to put an ocean on the valley.
**What changes:** Vesna. She was told that she had a fever and dreamt the town. In the end she comes down in white shoes and moves her own ocean one valley further.

## People
| Who | Wants | Flaw | Speaks |
|---|---|---|---|
| You, the new head of the station | a planet that works | believes numbers first | short, dry questions |
| Marek, pilot | that nobody asks about the old flights | is late, with everything, also with the truth | excuses, then one plain sentence |
| Ildi, professor | to know | says what she thinks at once | in percent |
| Bucket (the funny one) | to finish its order | takes every word literally | "Good evening. I am a bucket." |
| Vesna Gray, Greyline (she changes) | the last ocean in the valley | does not trust her own memory | from orbit: "I do not do dust." |

## Early and late
- Wet earth (1) and the wheel track (4): Bucket. The rings in the wood say forty years (3): there was a town. Six cups and a very small chair (5): the chair fits Vesna (12), the cracked cup is hers (end).
- Marek knows this side of the planet and does not say why (5); he flew them all away (10). The V on the order looks like a bird (8); Vesna signs the council paper with the same bird (11).
- Twist 1 before stop 8 (half way): our own bucket steals the water. Twist 2 before stop 12 (four fifths): the rival is the child. Last line: "Water the tree until we all come back."

## Stops, and where each box comes in
One new thing a stop. Rules are the published ones; "start" holds for everybody. Boxes that a stop does not name are off.
| Stop | Rival, way of playing | The one new thing | Start |
|---|---|---|---|
| **1 The Landing Ground** | | | |
| 1 Wet Earth | Marek | short game, 1 production of each kind (simple start) | half done |
| 2 Sixty Percent | Ildi | all 208 cards | half done |
| 3 The Rings in the Wood, boss | Ildi, science first | draft: one card of four, pass the rest on | part done |
| **2 The Red Road** | | | |
| 4 Alone in the Dust | the clock | alone; Easy 15, Medium 14, Hard 13 generations | half done |
| 5 Six Cups | Marek | **x2**, the first other map | a little done |
| 6 A Bucket Plays Cards | Bucket | **x11**, the lone rival (our gentle level) | a little done; on Easy it starts 6 points behind, on Medium level, on Hard 3 ahead: the card says so |
| 7 The Lady from Greyline, boss | Vesna (steel and stone) and Ildi | three at the table | part done |
| **3 The Sky Road** | | | |
| 8 Two Presents | Ildi, heat | **x4**, head starts | a little done |
| 9 The Yellow Neighbour | Ildi, green | **x3**, the sister planet | a little done |
| 10 What Marek Carried | Marek, sky | **x5**, outposts, ships and trade | a little done |
| 11 Show of Hands, boss | Vesna, towns | **x6**, the council | a little done |
| **4 The Valley** | | | |
| 12 Everybody Brings Something | Ildi | **x1** and **x10**, 73 new projects, goals and prizes from a box | a little done |
| 13 Three Shovels | Marek and Ildi | **x8**, the cold map with thin ice | a little done |
| 14 The Last Ocean, boss | Vesna, towns | **x9**, the fourth map, and the tree: nobody builds on it, a tile beside it brings 2 plants, for everybody | a little done |

x7 (the second helping of head starts and companies) has no stop of its own: it adds more of the same kind of card, not a new thing. It can be switched on in the normal game.
After two losses "Easier game" lets the rivals slip more (one generation more alone, 5 points less for Bucket); the rules never change.

## What grows
The land itself. It begins red and gets greener with every stop won; each win puts one thing on the map (domes, telescope, greenhouse, pump, tower, pines, mill, trees, moon, town, hall, second tower, a sea), and
the last one takes the glass house away from the tree, which then has flowers and apples. A stop that was passed after two losses adds nothing. The marks are apples.
No market: here it would be a list of numbers. Nothing bought between stops could be fair without a hidden advantage.

## Difficulty
Only how well the rivals play: `slip` in `data/stops.py` is how many credits a rival may misjudge a move by; above 100 it also goes home early now and then. Nobody starts ahead without the card saying so.
Measured with a simulated newcomer (`game/campsim.js`: misjudges moves by up to 50 credits, seldom funds a prize). A person who plans will win more often. Percent of games won:
| Stop | Easy | Medium | Hard | games a cell |
|---|---|---|---|---|
| 1 Wet Earth | 87 | 80 | 71 | 100 |
| 2 Sixty Percent | 87 | 72 | 69 | 100 |
| 3 The Rings in the Wood (boss) | 90 | 75 | 60 | 100 |
| 4 Alone in the Dust | 79 | 67 | 63 | 100 |
| 5 Six Cups | 90 | 71 | 62 | 100 |
| 6 A Bucket Plays Cards | 86 | 63 | 45 | 100 |
| 7 The Lady from Greyline (boss) | 72 | 57 | 44 | 100 |
| 8 Two Presents | 69 | 55 | 36 | 100 |
| 9 The Yellow Neighbour | 80 | 61 | 47 | 100 |
| 10 What Marek Carried | 72 | 51 | 41 | 100 |
| 11 Show of Hands (boss) | 71 | 53 | 40 | 100 |
| 12 Everybody Brings Something | 65 | 50 | 34 | 100 |
| 13 Three Shovels | 68 | 44 | 21 | 100 |
| 14 The Last Ocean (boss) | 58 | 37 | 20 | 100 |

100 games a cell are good for about 10 points up or down (95 %), so two neighbours that differ by less are not really different.

## Files
`data/stops.py` -> `campaign.json` (stops); `journey-story.json` (words); `game/src/journey.js` (what the shared map and stage are told), `journey-stops.js` (how a stop begins, page and simulation alike), `journey-cast.js` (figures, things, places),
`place.js` (the two maps); tests `game/journey-test.js` (real taps, four screens), `game/e2e.js both 2 stop:c7` (a whole stop by taps), `game/campsim.js` (win rates). A stop left in the middle goes on from the title.
