# Pancake Derby: the journey "Who Took the Golden Pancake?", 30 Dec

## Faults first
Owner's words (style gate): "I see no journey with difficulty increase gradually" gone (20 stops, table in `JOURNEY.md`, `journey-sim.js`; not online yet).
- **The look is not a pass on the owner's scale.** Two fresh judges, pictures only: 7 / 5 / 6 / 5, then 7 / 5 / 6 / 6. The brief's question (what place, what grows, why go on) was yes / yes / no, then yes / yes / yes. Repairs after the second judge were not judged again. List: `OPEN.md`.
- Two stops start unequal (9 and 18: "win from behind", as the brief asks). Playbook 3.10 wants a start that holds for all; the card says the coins of both sides.
- The tried seat in the simulation is a thinking stand-in, not a person: whether a real beginner wins 76 % at stop 1 is not known.
- Extra pancakes are uneven: at stop 10 "3 coins from the napkin" comes in 10 % of the won games, at stop 1 "30 coins" in 99 %.
- The first full difficulty check missed at five stops, a second one at stop 19; retuned and measured again on new seeds.
- The shared scene test could not run as in the gate (its test package is not installed here). Its checker `scn-run.js` was called directly: 43 of 45. One red was real (the goal over the coins on the laptop, repaired, 2 of 2 after). The other, `story-scene` at 375x553, is the kit's old story screen, which this game never shows: its fade-in was still running. `menu` is off for this game.
- Not done: `build-all.py` and the axe check (they write into `games/`). More than 400k tokens were used.

## The four laws
1. Eye stays: goal and place stand in one bar over the table, on their own row; test "the bar with coins and goal" on four sizes. Distances not measured again: my buttons did not move.
2. Clear what next: one card, one red button on the map; goal in sight during the race.
3. Random taps lose: 0 to 2 % on Medium, up to 10 % on Easy.
4. Nothing missing: every stop is the whole base game; camera at 12, 19, 20, place bets at 13, 19, 20, partners from six seats at 11, 14, 17.

## What was built
- 20 stops, 4 places, 7 kinds of goal, 4 bosses with one habit each (`src/journey-rules.js`, one file for page, rivals' thread and simulation). Story of 6 scenes and 20 stops, two twists, an ending.
- The map is one picture baked in Blender in the light of the game's table, morning to night (`journey/scene.py`; free CC0 scans in `journey/SOURCES.md`). Eggs in cups from the game's own picture maker. Every race won puts a dish on the map.
- Title: First game, Play, Journey. An interrupted race goes on and still counts for its stop.
- Changed outside the listed files, small hooks only: `play.js`, `dock.js`, `boxes.js`, `body.html`, `film/table.js` (whose napkin and card), `real/bake.cpp` (eggs with cups). Repaired on the way: the title could stop when the window changed size before the table had loaded.

## Checks
- `journey-test.js`: 83 of 83 on each of 402x724, 375x553, 1366x768, 2048x1146: 13 scenes with one real touch, all 20 cards, the map at 21 states, every line of the story, lost twice, going on after a reload.
- `rules-test.js`: 86 passed. The quick game's rules are untouched.

## PICTURES
title.jpg | the title, phone | "First game" outweighs Journey, as the brief wants it first
map-start.jpg | first look at the map | the goal figure at the end is out of sight on the phone
map-half-way.jpg | twelve stops in, laptop | loose things beside the road look like prizes
story.jpg | the first scene | both smile although the prize is gone; much empty wall
boss-card.jpg | card of the first boss | the line about extra pancakes is a riddle
boss-race.jpg | a boss race begins, laptop | the word "now 1st" at the start, when all are equal
won.jpg | a stop won | the prize stands far from the word "Prize"
smallest-phone.jpg | the map at 375x553 | only three stops in view

## Playbook rules
| rule | answer | proof |
|---|---|---|
| 1 skills first | yes | karpathy-guidelines, ponytail, i-have-adhd, boardgame-builder, fun-game-design read |
| 2 the owner's own words first | yes | the journey he missed, with a measured slope |
| 3 four laws | yes | section above |
| 4 measure, change, measure | yes | four rounds of simulation, new seeds each time |
| 5 no trick repairs | yes | one number for a rival's judgement, no dice or hidden coins touched |
| 6 tests at machine speed, phone | yes | turbo clock, nothing drawn between pictures; no stop played through on the page |
| 7 rule against loops | yes | two judges, then stop |
| 8 faults first | yes | this page |
| 9 3D method from the examples | does not apply | no live 3D changed; the map is a baked picture |
| 10 order camera to surfaces | yes | map: camera and size drafted first, scans and light after |
| 11 twelve passes | does not apply | no live 3D look changed |
| 12 no flat colour | yes | every surface has wear and relief (`mat` in scene.py) |
| 13 references | does not apply | nothing taken from other games |
| 14 weight of movement | does not apply | the race itself did not change |
| 15 every button answers | yes | journey-test: a real touch in the scenes changes page or engine |
