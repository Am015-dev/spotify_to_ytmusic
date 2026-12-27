# Shipwreck Isle: the journey "Who sank the Gull's Wake?"

Words `journey-story.json`, stops `campaign.json`, people and things `folk.js`, map `place.js`, backdrops `back.js`, wiring `journey.js`,
stop goals and camp starts `scen.js` (campStart, campParts, campMet), win rates `journey-sim.js`, test `journey-test.js`, pictures `journey-shots.js`.

## The question
**A clear night, a full moon, and one single reef in a hundred miles. How did our ship hit it?**

**The truth.** The ship was sinking long before the reef: forty rotten planks, four feet of water in the hold, everybody asleep. Ada, at the wheel, turned her onto the only
reef there was, tied the wheel and ran to wake us. The reef did not sink us, it caught us.
**What changes.** Each of us secretly thought "it was me", and was kind to the others out of shame. That is how we lived through it. It was nobody.

## The people
| Who | Wants | Flaw, secret | Speaks |
|---|---|---|---|
| The Carpenter (my piece) | to know how it happened | writes "later"; saw a soft plank, had wet boots at supper | short, counts and measures |
| The Cook | that nobody goes hungry | cannot be told anything; kept an iron pot beside the compass | in orders, everything is food |
| The Explorer | a name on every map | never admits being lost; took the reef on the chart for gravy | in discoveries |
| The Soldier (the one who changes) | to have been awake | slept on watch. At stop 12: "I stayed awake!" | in reports |
| Friday (the funny one) | a quiet island | says only once that he saw it all, then waits to be asked | dry facts, Thursdays. At the end: "Come again." |
Later: Ada (counts everybody), Chief Marl (collects what the sea brings, wants chairs), Mo (a child from the lower deck, nobody asked).

## Laid out early, paid back late
- Water before the reef: wet crates from the top shelf and damp flour (1), wet boots at supper (2), Mo's top shelf (13), Ada's four feet of water (end).
- "Ask me any time": opening, 2, 3, the woman on the rock (after 7), end.
- The good knot on the wheel: opening, after 7, end. The iron pot: opening, 9, 10, end. The gravy: after 4, 7, 8.
- **Twist 1, after stop 7:** she went straight in under full sail with the wheel tied. Somebody did it on purpose. **Twist 2, after stop 11:** it was Ada.

## The stops
Every stop is a real game on the published rules. The six published islands are the big stops (**bold**); between them lie shorter tasks on the same islands with a goal and a
last day of our own. Friday also helps three castaways (the book: only one or two).
| Stop, id | Island | Goal | The one new thing |
|---|---|---|---|
| **1 Washed Ashore** | | | |
| 1 c1 | first | 3 days, nobody hungry | eating |
| 2 c2 | first | shelter and roof 2 by day 5 | two pawns are safe, one rolls |
| 3 c3 | first | 5 new places by day 3 | exploring |
| 4 c4 boss | **first, whole** | fire and 15 wood, seen on day 10 to 12 | the long game |
| **2 The Grey Wood** | | | |
| 5 c5 | cursed | 3 crosses by day 6 | crosses |
| 6 c6 | cursed | temple and 3 crosses by day 7 | a third castaway, totems |
| 7 c7 boss | **cursed, whole** | 5 crosses in 10 days | fog |
| **3 The Smoking Coast** | | | |
| 8 n1 | volcano | 3 new lands, 1 shrine by day 4 | another map, shrines |
| 9 n2 | **volcano, whole** | 6 lands, 3 shrines, the Skiff | lava |
| 10 n3 | raiders | burn a village by day 5 | attacks |
| 11 n4 boss | **raiders, whole** | burn the fort in 9 days | the fort |
| **4 The Reef** | | | |
| 12 c8 | first | fire and 10 wood by day 7 | storms |
| 13 c9 | **settlers, whole** | a home and 9 tools in 12 days | children eat |
| 14 n5 | friend on the rock | the raft by day 4 | Ada's clock |
| 15 c10 boss | **friend on the rock, whole** | Ada and the Lifeboat in 8 days | two boats |

## Where the added boxes could come in (a proposal, nothing is built)
The journey plays the base game only. If the boxes should come in, one new thing at a time, never at a boss:

| Box or part | Stop | Why there |
|---|---|---|
| Survey Ship: Ship's Boy | 6 | a third castaway comes there anyway |
| Driftwood: new finds, new animals | 8 | another map: new lands bring new things |
| Survey Ship: mornings | 10 | the player knows all marks by then |
| Driftwood: volcano trail | 9 | it only exists on that island |
| Driftwood: better shelters, garden and pen | 13 | the stop is about a home |
| Driftwood: beach search | 14 | things from the wreck, two boats to build |
| Driftwood: the five islands | after 15 | whole islands, harder than the last stops |
| Survey Ship: Missionary; Driftwood: Gamer, Sailor, traits, secrets | free play only | the journey has its own people and their story |
| Survey Ship: the five linked islands | free play only | they are a row of their own, with their own crew |

## What grows
The island comes out of the fog region by region, and every stop won leaves something in the camp or on the island (pot, shelter, crates, beacon, crosses, bell, garden, raft, boat).
The same camp is there in the game: later stops start with a shelter, a roof, tools. After the first three bosses I choose one of two things from the sea chest; it is then always
one of my starting items, in place of a random one, so it adds no item. No market: in a game played together prices would be a list of numbers.
Old saves: c1 to c10 keep their ids and shells; new stops before the furthest old win count as passed.

## Difficulty
Only by help, and all of it stands on the card under "Start": what is already in camp, how many items, the dog, kinder or harsher morning cards (the book's own easier and harder decks).
After two lost games: an easier start, or go on.

Win rates in percent on the corrected base box, 50 games a cell, played by the computer partner of the game, who plans every day with some care (`node journey-sim.js 50`).
Not checked with people. Neighbours on Medium lie more than 10 points apart at stops 1 to 2, 6 to 7, 9 to 10 and 10 to 11.

27 Dec, after the invented start goods left: Medium only, `node journey-sim.js`. Stops with a goal of their own again (4, 7, 9, 11, 12, 13, 15) have 16 games a cell, so read them as rough;
the others 40 to 50. Easy and Hard below are from before and no longer hold.

| Stop | Medium before the fix | Medium now |
|---|---|---|
| 1 | 94 | 94 |
| 2 | 72 | 72 |
| 3 | 82 | 82 |
| 4 | 23 | 69 |
| 5 | 62 | 62 |
| 6 | 65 | 65 |
| 7 | 0 | 63 |
| 8 | 70 | 70 |
| 9 | 0 | 69 |
| 10 | 62 | 62 |
| 11 | 0 | 63 |
| 12 | 20 | 69 |
| 13 | 3 | 44 |
| 14 | 63 | 63 |
| 15 | 0 | 69 |

Older table:

| Stop | Easy | Medium | Hard | last day |
|---|---|---|---|---|
| 1 Driftwood Dawn | 98 | 94 | 74 | 2.9 |
| 2 A Roof Overhead | 90 | 72 | 60 | 4.3 |
| 3 Beyond the Treeline | 100 | 82 | 38 | 2.6 |
| 4 Smoke on the Hill | 96 | 74 | 38 | 9.9 |
| 5 Strange Crosses | 80 | 76 | 52 | 5.1 |
| 6 The Dark Temple | 98 | 76 | 54 | 4.9 |
| 7 The Fifth Cross | 84 | 64 | 48 | 8.2 |
| 8 The Mountain Coughs | 100 | 72 | 56 | 3.3 |
| 9 Two Planks and a Wish | 76 | 66 | 46 | 7.3 |
| 10 Not the Pot | 90 | 48 | 42 | 3.3 |
| 11 The Last Page | 84 | 62 | 28 | 7.0 |
| 12 Signal in the Gale | 72 | 56 | 42 | 6.4 |
| 13 Hearth and Home | 96 | 56 | 30 | 8.0 |
| 14 Four Good Logs | 84 | 52 | 52 | 3.5 |
| 15 Is Everybody Alive? | 66 | 44 | 28 | 7.3 |
