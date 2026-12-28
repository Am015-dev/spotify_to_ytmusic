# Brief: three new games, in the order of THE GATES (owner, 27 Dec: "make sure you follow the rules and they have tutorial and are based on playbook")

| Slug = folder | Ours is | Kind |
|---|---|---|
| `fireside-rings` | an evening in a mountain inn: flick wooden discs over a round board, rivals are the regulars | skill, 3D from the first day |
| `whisperwood` | a creature hides in one spot of a wood; every keeper knows one clue | deduction, 2 to 5 keepers |
| `clockwork-cadets` | four cadets program wind-up suits against hordes of tin beetles, mission after mission | played together, programming |
| `rumpus-cup` (owner chose it 28 Dec) | king of the raft: eight odd teams knock each other into the lake, card by card, round after round, until a final | deck building between matches, the matches play themselves; 1 to 8 seats, rivals fill the rest |
| `pancake-derby` (28 Dec) | five pancakes on thin legs race round a breakfast table and land on each other's backs; whoever lies on top rides along; two waffles run the wrong way | betting race, stacks, 1 to 8 seats with rivals |
| `crumb-robbery` (28 Dec), shown as "The Great Crumb Robbery" | raccoons rob a night train on a model railway: everybody plans first, then all plans run and go wrong | programming, grabbing, knocking off, 1 to 6 seats with rivals |
| `dome-sweet-dome` (28 Dec) | a colony under a glass dome that everybody builds up and then watches fall apart, with black humour | engine building, then survival, 1 to 5 seats with rivals |

Names, people, places, pictures and all wording are ours. What a rule, card, tile, board or mission DOES is the printed game's, to the number. The printed game's name, publisher, designer
or characters stand in no file, commit or picture (sources: "rule book", "photo"). Mod files, scans and PDFs stay in /home/user/ttscards on your machine, never in the repo; a mod is data, its scripts are read, never run.
Nothing invented is playable. Not found = switched off and named in coverage.json.

Read first: CLAUDE.md, `PLAYBOOK-MISTAKES.md` from the top to THE GATES, then only the chapter of your step, `briefs/own-machine.md`, `briefs/same-content.md` (where printed content is found).
Every step is one worker, one deliverable, and starts only when the coordinator has looked at the step before.

## Step 1: the real game, without a picture (gate A)
1. `rules-notes.md`: the rules in our words, turn by turn, every exception, the set-up for each number of players, solo if printed. `COMPONENTS.md`: every piece with its count. `content/*.json`: every card, tile, map and mission with
   its numbers and effect in our words and its source; two sources where they can be had. `coverage.json` in the form of the other games. First line of the table: what the Play button will start.
2. `engine.js`: pure rules, seeded, no page. `ai.js`: a rival (or partner) for every seat at Easy, Normal, Hard that only uses what its seat may know. Every engine event says who did what and why, for the table to show later.
3. `rules-test.js`: counts equal the table; one test per rule, card or mission with an effect (state before, play, state after). `sim.js`: 200 whole games: no error, no endless game, and the numbers of gate B: random legal play wins under 10 % on
   Normal and 20 % on Easy; played together: a careful computer team wins about 60 % of the first missions on Easy; the lengths of the games in turns.
4. Second reading: a fresh helper gets only the rule book and `rules-notes.md` + the tests, never the engine, and writes what is missing or wrong. Repair it.
Hand in `proof/step1/REPORT.md` (max 15 lines: what the box holds, what is complete, what was not found and where you looked, the numbers, open questions). No page, no look.

## Step 2: the table (gates B and C)
The page with the shared shell parts (boxes, journey, help, menu, kit, 3D switch), nothing copied locally. Board first: the whole real table, my pieces, the rival's plan to be seen, the line beside the thing to touch, no best move printed.
Both sizes from the start: phone 402x724 (browser bar: 402x670) and laptop 2048x1085, 1366x768. One look per game, a place and not a form: pictures of people, pieces and rooms from the free library, with licences in THIRD-PARTY.md.
Nothing drawn at rest. Proof: three whole games by real taps, pictures of ten moments per size; laws 1 to 3 measured (`scripts/measure-laws.js`).

## Step 3: a stranger learns it (gate D)
`briefs/staged-first-game.md`, full version. Title: "First game: learn in N stages", Play, Journey, Boxes and cards, More. Rules pages, Hint, Undo where the rules allow it, "Practise one rule" in Help. Then the journey with a story, tuned to the win rates of the other games.

## Step 4: checked by others (gates E and F)
Two fresh players (phone, laptop) from pictures only; every button; a game to its end; the independent audit; `laws.json` green. The coordinator plays three rounds. Only then it is published, and the owner is asked to try it.
