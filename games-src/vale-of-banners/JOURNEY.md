# Vale of Banners: the journey "Who Took the Well?"

**The question, first minute:** the new steward comes to a bare field, and the well is gone. A whole well. There were stewards before, and one morning each of them was gone. Who takes a well?
**The truth:** everybody in the valley began on this field. When a steward has finished it, the neighbours come at night with carts, take the house down and put it up
again on land of its own. It is a present, and it is kept secret: "tell them it is only for a year, and they plant radishes. Nobody plants an oak."
**What changes:** I wanted the field for myself. In the end I give it away, finished, and it is me who took the well.

## People
| Who | Wants | Flaw | Speaks |
|---|---|---|---|
| You, the new steward | a place for good | wants to do everything alone | short, dry questions |
| Old Odo, reeve | that somebody plants a tree | keeps a secret too long | one short sentence, field wisdom |
| Wren, herald (the funny one) | to announce something | cannot keep a secret | "Hear ye!", in capitals, about nothing |
| Tobin Reed, neighbour | to be liked | always says one word too many | cheerful, takes it back at once |
| Cass Ferrow, barges | the river | no time | in minutes |
| Marla Venn, sheep | peace | slow | through her sheep Gerda |
| Lord Haskel, castle | to have done it alone | vain; he is the one who changes | "Stone first." |
| Ivo Grath, silver | to buy the field he once failed to finish | too proud to ask | polite, everything has a price |

## Early and late
- Two wells at Tobin's (1; they stand on the map) and "Who counts wells?" (1): the last line of the story. Radishes and the oak: the wall (7), stop 12, the last line.
- Six stewards, says Wren; five, says Odo. Five oaks in a row and a gap (1): the scratched name on the wall (7) is Ivo (11), and he plants the missing oak (14).
- A boat somebody left in the attic (3): I leave something for the next one (12). "Look in the barn."
- Twist 1 after stop 7 (half way): all of them lived here. Twist 2 after stop 11 (four fifths): the carts are a present, and one of them never got it.

## Stops (published rules, all nine estates; everybody plays the same estate; an own rule holds for all)
| Stop, id | Rival, way of playing | Estate, seasons | The one new thing |
|---|---|---|---|
| **1 The Bare Field** | | | |
| 1 c1 | Tobin, anything | 1, 2 | two seasons |
| 2 c2 | Wren, anything | 2, 3 | everybody starts with six crates; win and sell 3 times |
| 3 c3 boss | Cass, barges | 3, 3 | every barge built: 2 points more |
| **2 The Long Meadow** | | | |
| 4 c4 | Tobin | 4, 4 | four seasons; win with 1 free build |
| 5 n1 | Ivo, silver | 5, 4 | every mine pays 2 silver a season |
| 6 c5 | Marla, flocks | 6, 4 | the back lane is closed |
| 7 c6 boss | Haskel, keeps | 7, 4 | every keep built: 3 points more |
| **3 The Castle Road** | | | |
| 8 n2 | Wren | 8, 5 | five seasons; the back lane costs 1 silver |
| 9 c7 | Marla, flocks | 9, 5 | every pasture built: 2 points more |
| 10 n3 | Cass and Tobin | 2, 4 | three players (published market) |
| 11 c8 boss | Haskel, keeps | 3, 5 | everybody starts with 5 workers |
| **4 First Frost** | | | |
| 12 c9 | Odo | 8, 5 | I choose what stays in the barn: barge +2, pasture +1 or building +1 |
| 13 n4 | Ivo and Tobin; Haskel is my partner | 5, 3 | two against two (published team game) |
| 14 c10 boss | Ivo, silver | 1, 5 | nothing: the first estate, the plain game |

The 26 lore tiles come in step by step: 6, 10, 12, 13, 15, 17, 21, 23, 25, and all 26 from stop 10 (the tiles of later stops lie at the bottom of their piles).

## What grows
My estate on the map. It begins with the keep and the row of oaks; every stop won puts up one more building, and the result card shows it. A stop that was passed builds nothing.
No market: here it would be a list of numbers. The choice is what I leave in the barn.

## Difficulty
Only how well the rivals play (`opponent.skill`, one number per level: below 5 loosely, 5 = Normal, up to 10 = Hard). Nobody starts ahead. Haskel as my partner always plays at 5.
Measured with a simulated newcomer (`tools/newbie-policy.js`: reads the previews, never plans ahead, knows the goal on the card). A person who plans will win more often.
| Stop | easy | medium | hard | games a cell |
|---|---|---|---|---|
| 1 Who Took the Well? | 79 | 75 | 65 | 160 |
| 2 The Full Barn | 83 | 73 | 61 | 160 |
| 3 A Boat in the Attic | 84 | 69 | 56 | 160 |
| 4 A Door Without a House | 80 | 66 | 58 | 160 |
| 5 The Man with the Purse | 86 | 65 | 49 | 160 |
| 6 The Flock Road | 81 | 62 | 47 | 200 |
| 7 Stone First | 77 | 60 | 41 | 160 |
| 8 Not a Word | 74 | 62 | 48 | 200 |
| 9 Nine Sheep and a Kitchen | 78 | 66 | 48 | 160 |
| 10 Two Witnesses | 76 | 59 | 45 | 200 |
| 11 Keep Against Keep | 81 | 60 | 40 | 200 |
| 12 Something for the Barn | 77 | 56 | 49 | 200 |
| 13 Many Hands | 73 | 51 | 40 | 200 |
| 14 The Last Field | 60 | 44 | 29 | 200 |

The barn, 400 games each on Medium: boat 61, sheep 53, work bench 60. Stop 1 cannot get easier than about 79: two seasons are short, and luck counts.

## Files
`campaign.json` is written by `tools/journey/make-campaign.py` (stops) with `tools/journey/skills.json` (from `journey-sim.js grid`). `journey-story.json` all words. `src/place.js` the road and
the estate, `src/journey.js` start, goals, barn, save of the old story, `src/journey.css`. Tests: `journey-test.js` (road, scenes, play:<stop>), `journey-shots.js`, `journey-sheet.py`.
Pictures: CC0 models, rendered by `tools/journey/map.js`, `figures.js`, `scenes.js`, then `pack.py` (all in `games/vale-of-banners/media/journey-*`). Credits: `free-art/CREDITS.md`.
