# Wildhaven: the journey "The Night Visitors"

**The question, first minute:** a goat stands at the gate with a suitcase and a note: "He likes pears. He is afraid of umbrellas. Please." Every night another animal comes. Who brings them?
**The truth:** Juniper, the loud rival. Crestmoor is broke, and she brings her animals in the dark to the only zoo she trusts. Every game against her was a test: "if you cannot beat me, you cannot look after them."
Ada, who taught us both, knew the writing on the first morning.
**What changes:** I wanted to beat Juniper. In the end I give her the second key.

## Why 15 stops and not 45
The old road had 45 stops, estimated at 8 to 107 minutes each (over 40 hours), nearly all "reach n of something" against the same rival, on a zig-zag road. Long games get 12 to 15 stops
(BRIEF-JOURNEY.md). Kept: one stop for every action or kind of goal, a game for one, a game for three, all basic maps, and six games against Juniper. Taken out: 30 stops that only changed the number,
the card shown in the middle of a game, the five choices and the charter that gave the player a head start.

## People
| Who | Wants | Flaw | Speaks |
|---|---|---|---|
| You, the new warden | to know who it is | thinks like a detective | short questions |
| Juniper of Crestmoor | that they are safe | cannot say anything kind out loud. She is the one who changes | shouts, then takes it back |
| Pip (the funny one) | an adventure | always believes the wrong thing | "It is the moon." |
| Warden Ada | tea, and her two pupils at one table | knows it and says only "Hm." | dry, late |
| Ferris, Juniper's helper | sleep | very bad at keeping secrets | "I am not tired at all." |
One scene or two: Mr Fenn, Doctor Marrow, Professor Lark, Chair Quill, Captain Sorrel.

## Early and late
- "He is afraid of umbrellas" (1): Juniper says by herself that umbrellas do not frighten her (9). "He bites only hats" (6): from stop 7 her hat has a bite in it, on the stage too. In the last picture the goat has the hat.
- Hay in Ferris's hair (4), "she says it like the lion: loud, does not mean it" (10, 11), the giraffe looked over the wall and told nobody (11).
- Twist 1, after stop 7 (half way): every collar says Crestmoor. Are we thieves? Twist 2, after stop 12 (four fifths): Juniper in the snow with the penguin.
- Ada's note about Juniper: "She likes tea. She sneezes. She is louder than she means. Please look after her."

## Stops (published rules; the set-up is the same for every zoo)
| Stop, id | Who sits there | The one new thing | Goal | Who moves in |
|---|---|---|---|---|
| **1 The Gate** | | | | |
| 1 s01 | Juniper | Animals, Build, Cards, half a map | two homes with animals, 9 appeal | goat |
| 2 s04 | Ada | the whole map | two animals, 11 appeal | tortoise |
| 3 s06 | Quill | the Association | reputation 5, 2 continents | deer |
| 4 s08 boss | Juniper, crowds | everything open, a short game | win | owl |
| **2 The Town** | | | | |
| 5 s09 | Fenn | sponsors | a sponsor, 2 animals, 12 appeal | flamingo |
| 6 s12 | Marrow | conservation | 7 conservation | croc |
| 7 s16 boss | Juniper, crowds | map B, longer | win | zebra |
| **3 Over the River** | | | | |
| 8 s19 | Lark | map C, reptiles | 2 reptiles, 14 appeal | chameleon |
| 9 s24 boss | Juniper, conservation | map D | win | ape |
| 10 s27 | Quill watches | the published game for one | 42 appeal | lion |
| 11 s31 boss | Juniper, crowds | map C, longer | win | giraffe |
| **4 The Long Winter** | | | | |
| 12 s32 | Ferris | 15 money, ice on 8 spaces | 5 animals | penguin |
| 13 s38 boss | Juniper and Ferris | three players | win | bear |
| **5 The Park** | | | | |
| 14 s39 | Sorrel | fill the map | 36 spaces | tiger |
| 15 s45 boss | Juniper, her best | nothing | win | elephant |
Our own rules: in the boss games everybody starts with the same points on both tracks (a game of 25 to 45 rounds in place of 60). In the first three stops the actions that were not explained yet stay shut for me.

## What grows, and the tool box
Every stop won brings an animal: it stands on the map, and its note hangs under "Notes". Tickets: one for every star and one for every lost game. They buy five tools; one may come along, and each gives
something and costs something (10 more money, but only 3 cards). Nothing else gives a head start.

## Difficulty
Own goals: how many rounds I have (`goal.lims`). Against Juniper: only how well she plays (`opponent.skill`: 0 loose, 1 easy, 2 normal, 3 hard, parts of a step by chance, src/ai.js) and what she likes (`taste`, adds no points).
Win rate in % of a simulated beginner (`node journey-sim.js all 80`: the Easy player who in every second turn goes for the goal), 60 to 100 games a cell:
| Stop | easy | medium | hard |
|---|---|---|---|
| 1 The Goat with the Suitcase | 98 | 80 | 68 |
| 2 Eleven Weeks by Post | 94 | 82 | 66 |
| 3 Good Night at Six | 94 | 80 | 61 |
| 4 Ribbon Day | 87 | 82 | 53 |
| 5 The Pink Leg | 88 | 75 | 62 |
| 6 He Bites Only Hats | 90 | 78 | 56 |
| 7 A Hole in the Hat | 76 | 70 | 36 |
| 8 Look Again | 78 | 68 | 47 |
| 9 The Lab Race | 79 | 54 | 32 |
| 10 The Quiet Inspection | 83 | 63 | 47 |
| 11 Name Your Price | 74 | 58 | 28 |
| 12 Footprints | 75 | 58 | 42 |
| 13 The Blizzard Cup | 84 | 51 | 28 |
| 14 Eleven Lamps | 70 | 55 | 40 |
| 15 Beat Me, Please | 75 | 37 | 23 |

Whoever only taps at random (`TAPS=1` in front): 17 % on Easy and about 10 % on Medium at stop 1, 17 % and 3 % at stop 3, 13 % and 8 % at stop 2, 8 % and 0 % at stop 5, 0 % at stops 4, 6, 8, 10 and 14; the other five were not measured. Medium jumps by 14 at stop 9 and by 18 at the last boss: Juniper on purpose.

## Files and tests
`gen-journey.js` writes the stops into `campaign.json`. `journey-story.json` all words. `src/scenarios.js` set-up and goals, `src/journey.js` map, notes, tools, old saves, `src/stagezoo.js` figures, things, backdrops,
`src/valley.js` the map, `src/journey.css`. Tests: `tests/journey-test.js` (rules, cards, losses, tools, old save, every line of every scene, two sizes), `STOP=s08 node tests/sea-play.js phone` (a whole stop by taps).
An old save keeps its stars (they are tickets), its titles and its place: stops before the furthest one won stay open.
