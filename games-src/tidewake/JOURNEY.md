# Tidewake: the journey "The Far Light"

**The question, first minute:** the Far Light went out last winter. Who put it out? Everybody gives the same answer, in the same words: "The Admiral. She said: I put it out, write that down." Osk, who
gives me the last flame, offers soup instead of an answer.
**The truth:** the Admiral was two miles away, on the rocks, ten minutes AFTER it went dark. Osk herself put it out, for one night, because the leviathans came to the tower every evening and she
thought the light called them. That night her daughter's fleet came home. The daughter is the Admiral. She climbed out of the water and said "I did it", and has said it ever since.
**What changes:** the leviathans never hunted anybody. They follow my flame because they cannot sleep in the dark. When the light burns, they yawn. And the enemy was guarding her mother.

## People
| Who | Wants | Flaw | Speaks |
|---|---|---|---|
| You, captain | the truth, and the light | too proud of the hat | short, dry questions |
| Osk, keeper of the last flame | not to be asked | keeps it to herself | about soup |
| Wick, deckhand (the funny one) | a ship | sails a washtub, counts badly, calls every leviathan Gerald | in shouts |
| Harrow, toll-taker; he is the one who changes | coins | writes a bill for everything, also for the dark | in prices; at the end "no charge" |
| Sabel, builds the Rift Gates | exact numbers | never asks what for | in metres; at stop 10 his first question in twenty years |
| Ysolde, Admiral | that nobody finds the keeper's book | would rather be hated | in orders: "Write that down." |
| Gerald, a leviathan | a light | shy | not at all |

## Early and late
- The label on the jar (4: "do not read anything in the tower") is the handwriting of the page in the keeper's book (after 15).
- "I put it out, write that down": Harrow (5), Ysolde (7, 16, 20), and at the end Osk, who may say it at last.
- They circle the flame and never touch it (2, 4); Gerald pushes my bow (13), whimpers when the flame is covered (14); they lie round my ship all night (19); he yawns (end).
- Washing on the line at the dark tower (11, and it hangs on the map from the start): Osk's. It is gone from stop 11 on.
- Forty gates and nobody knows what for (8); they throw ships away from the rocks (17).
- Twist 1 after stop 10: she was never at the tower. Twist 2 after stop 15: it is Osk's hand. The reason before stop 19.

## Stops: `game/src/voyages.js` (rule, rivals, difficulty), `journey-story.json` (every word), 5 in each water
1 Lantern Shallows, boss Harrow. 2 The Riftway (Deck Cannon, Rift Gate), boss Sabel. 3 The Long Swell (Rogue Wave, Maelstrom), boss Harrow again, with guns. 4 The Dark Reach (all pieces), boss Ysolde.
Every stop is a real game on the published rules with one new thing. The extra pieces can be switched off on every card; the scene then has its own lines and names no missing piece.

## What grows
The light. Every stop won leaves a lit lamp on the sea; every water whose boss is beaten gets its ships back, with lit windows; at the end the Far Light burns over all of it.
Prizes (sails, hulls, charts, tile backs) lie in My cabin; they are looks only. No market: it would be a list of numbers. One flame for a win at Easy, two at Medium, three at Hard.
Two losses: easier game, or go on. Old saves keep their place, wins and prizes.

## Difficulty, measured
Rivals sail more or less carelessly (`c` in voyages.js) and more or fewer leviathans wait; Osk's charms (two, one, none) undo a sinking. The "normal" computer sits in for an average player.
200 games a cell (7, 8, 9 and 20 with the pieces: 400), `node tools/journey-sim.js`; about 3 points either way.
| Voyage | On: Easy | Medium | Hard | Off: Easy | Medium | Hard |
|---|---|---|---|---|---|---|
| 1 First Light | 88 | 85 | 46 | – | – | – |
| 2 Something Below | 86 | 78 | 50 | – | – | – |
| 3 The Toll Boats | 80 | 71 | 44 | – | – | – |
| 4 Night Watch | 90 | 75 | 34 | – | – | – |
| 5 Harrow's Toll | 84 | 72 | 38 | – | – | – |
| 6 Powder and Shot | 86 | 77 | 58 | 83 | 71 | 39 |
| 7 The Patrol | 84 | 72 | 30 | 82 | 78 | 29 |
| 8 The Loose Gate | 78 | 68 | 38 | 76 | 51 | 29 |
| 9 Side by Side | 86 | 67 | 41 | 86 | 62 | 42 |
| 10 The Riftwright | 82 | 63 | 38 | 85 | 70 | 45 |
| 11 The Great Wave | 77 | 60 | 41 | 82 | 67 | 29 |
| 12 Running Before It | 81 | 58 | 27 | 88 | 69 | 29 |
| 13 The Maelstrom | 73 | 61 | 28 | 81 | 58 | 32 |
| 14 The Flame Alone | 83 | 54 | 20 | 83 | 74 | 33 |
| 15 Harrow's Grudge | 74 | 58 | 28 | 80 | 65 | 30 |
| 16 Five Sails | 62 | 50 | 25 | 71 | 54 | 24 |
| 17 Sabel's Way | 74 | 47 | 27 | 68 | 52 | 32 |
| 18 All the Deep | 74 | 48 | 32 | 74 | 52 | 28 |
| 19 The Last Night | 62 | 52 | 26 | 70 | 64 | 36 |
| 20 The Admiral | 63 | 45 | 19 | 73 | 49 | 22 |

Hard is more than 15 points under Medium on purpose: it was tuned harder on 22 Dec, after the first version was too soft. Voyages 2 and 6 are duels and stay near 50 and 60 there.

## Files
`game/journey.js` rules of progress, cards, cabin. `game/place.js` the map and the backdrops. `media/fig-*.webp` the painted portraits in their boats (`game/tools/figures`). Test: `game/journey-test.js` (road, story, play:v1).
