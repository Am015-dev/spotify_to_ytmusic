# Perch & Plume: the journey "The Lesser Smudge"

**The question, first minute:** every bird in the county has a page in the book, except the Lesser Smudge, the rarest of all. Nobody knows what it looks like. Who is it?
**The truth:** it is me. I hatched from an egg that Lord Quill dropped nine years ago. Aunt Ottilie found it and painted me blue, because she thought he wanted me for his
glass cases. The cases are for cheese. He wrote "missing", not "rarest": nobody can read his writing. And a letter that lay under a fish for nine years says there are four hundred more of us.
**What changes:** I set out to find something rare. In the end I am glad to be common, and I go out in the rain.

## People (all are birds of the cards, drawn by src/toon.js; src/stagebirds.js gives them wings that act)
| Who | Wants | Flaw | Speaks |
|---|---|---|---|
| You, a bluebird with a bucket | a name in the book | ashamed of the brown underneath | short, eager questions |
| Aunt Ottilie, hoopoe | to keep me safe | hides the truth behind biscuits | brisk, changes the subject |
| Pip, chickadee with a cape (the funny one) | to be first | always sure, always wrong | "Captain Pip", sources: worms, pigeons, a sheep |
| Lord Quill, eagle | to know if the egg hatched | too proud to ask. He is the one who changes | "Charming." It means the opposite, until the end |
| Mags, pelican, post | that all post arrives | cannot reach the bottom of her bill | "dear" |
On the road: Corvin (raven, two pairs of glasses, takes me for a teapot), Tobias (curlew, photographs his own wing), Delphine (osprey, everything was THIS long), the Rival Flock (says everything three times).

## Early and late
- Opening: stay out of the rain. "Why?" "Have a biscuit." Stop 8: the rain. Last line: does not mind the rain.
- Blue feathers on the floor (1), the shell in the teapot (3), the heavy fish on a letter (4), the egg that rolled downhill (5), somebody browner (6), my bucket in the photograph (7).
- Twist 1, after stop 8 (half way): I am leaking. Twist 2, after stop 12 (four fifths): page one shows a small brown bird with a crooked toe.
- "How old are you?" "Nine. Why?" "I collect numbers." (after 10): the player knows it before I do. That is the fun of region 3.

## Stops (published rules; an own rule is the same for every seat; src/journey-rules.js)
| Stop, id | Rival, taste | The one new thing |
|---|---|---|
| 1 c1 | Pip | two rounds |
| 2 c2 | Pip | everybody starts with a feeder bird in the forest, three rounds; win with 3 birds there |
| 3 n1 | Ottilie | the friendly goal side (published), three rounds |
| 4 n2 | Mags, goals | four rounds, one more bonus card each |
| 5 c3 boss | Corvin, eggs | all four round goals count eggs |
| 6 c4 | Mags, goals | she goes for the round goals |
| 7 c5 | Mags and Tobias | three players |
| 8 c6 | Tobias, big birds | one turn less in every round |
| 9 n3 | Tobias, big birds | only birds of 3 points and more in the deck |
| 10 c7 boss | Delphine, water | everybody starts with a water bird and 2 fish |
| 11 c8 | Corvin, eggs | everybody starts with one nest and 2 eggs |
| 12 c9 | the Rival Flock | the published solo rival; I start with one water bird (the flock has no mat) |
| 13 n4 | Pip, forest | two more birds in hand each |
| 14 n5 | Ottilie, bonus cards | nothing: the plain game, she plays well |
| 15 c10 boss | Quill, bonus cards, and Mags, goals | nothing: the plain game against the two best |

Fifteen, not twenty: a full year takes about half an hour.

## What grows
My notebook. Every stop won adds what somebody said about the Smudge, and the portrait follows the hearsay: teeth, a worm, a teapot lid, a bucket. After stop 15 it is the real bird. It is on the
result card and behind "Notebook" on the map. My own bird on the map is blue, then half washed off, then brown. No market: it would only be a list of numbers here.

## Difficulty
Only how well the rivals play: `opponent.skill`, one number per level, 0 = nearly any move, 1 easy, 2 normal, 3 hard, parts of a step by chance (src/ai.js). The Flock uses its three published levels.
`taste` is what a rival likes; it adds no points. Before 22 Dec the bosses started ahead; that is gone.
Win rate in % of a simulated beginner (the help's "Best" plan: points now, never plans ahead), 200 games a cell, `node tests/camp-sim.js 200 all`:
| Stop | easy | medium | hard |
|---|---|---|---|
| 1 First Feathers | 90 | 75 | 54 |
| 2 A Busy Forest | 86 | 80 | 57 |
| 3 The Old Teapot | 94 | 82 | 61 |
| 4 The Heavy Fish | 84 | 74 | 55 |
| 5 Corvin's Egg Hoard | 83 | 78 | 59 |
| 6 Reed Beds | 75 | 71 | 50 |
| 7 Three at the Shore | 83 | 70 | 43 |
| 8 Only Water | 89 | 64 | 52 |
| 9 A Sharp Picture | 78 | 62 | 42 |
| 10 Delphine's Fish Run | 79 | 64 | 38 |
| 11 Under the Blue | 68 | 58 | 46 |
| 12 The Rival Flock | 79 | 64 | 26 |
| 13 Pip Keeps a Secret | 75 | 54 | 32 |
| 14 No Biscuits Today | 64 | 51 | 32 |
| 15 The County Notebook | 66 | 46 | 22 |

Whoever only taps at random (`TAPS=1` in front of the same command) wins at most 17 % on Easy (stop 1) and 8 % on Medium.

## Files and tests
`gen-campaign.py` writes `campaign.json`. `journey-story.json` has all words. `src/journey.js` old saves, notebook. `src/place.js` the map. `src/journey.css`.
`tests/journey-rules-test.js` (same start for all seats, no broken game), `tests/journey-taps.js [size]` (map, cards, losses, old save, every line of every scene), `tests/table-play.js ph stop8` (a stop by real taps, map to result).
Old saves: ids c1 to c10 are the same; the five new stops before the furthest one won count as passed and can be played for their feathers.

## Where the extra boxes could come in (plan of the box builder; nothing of it is in the journey yet)

| Box | Stop | Why there |
|---|---|---|
| Learner birds | c1 First Feathers | already in the deck; ten birds that each show one thing |
| Old World birds | c4 Reed Beds | a new act, a new shore: birds that work when the round ends teach looking one round ahead |
| Southern Isles: mats | c7 Delphine's Fish Run | the new mats without nectar first: other gains, and paying for new dice |
| Southern Isles: nectar | c8 Under the Blue | food that is lost when the round ends fits a race on a windy heath |
| Eastern birds: the pair map | c3 Corvin's Egg Hoard, as a rematch after act 3 | two players, one map: a duel with one rival who has a name |
| Eastern birds: big table | after c10 | six at one table, the whole cast together |
| Regional birds | any stop after c4, 25 at a time | only birds: a rival may bring the ones of their own region |
| Hummingbirds | after c10, a summer garden | small birds that move on every use: the last new thing, for players who know the rest |

Rule for all of them: one new thing in one stop, won once without it being the way to win.
