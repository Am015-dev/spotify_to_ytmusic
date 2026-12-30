# Crumb Robbery, "Learn to play" (30 Dec)
## Faults first
- **Not passed:** two fresh judges, 8 pictures each (playbook: at most 8, so not 10 of 10). Second judge: "what do I do now" 7 of 8, "a lesson is visible" 7 of 8. Picture 8 (help after 8 s) shows no lesson and no suggested card.
- The other open points: `OPEN.md`.
- Style gate: "Crumb robbery has no tutorial": changed here, not yet seen by him. "No journey", "include any expansion", "not the cab style": not my job, still open.
- Not tried on a real phone. Not published. `laws.json` is not measured again.

## Why he found no tutorial (live page, empty and used browser, 402x874 and 2048x1146)
| Browser | Title showed | Touches to the first teaching |
|---|---|---|
| empty | big "First game, five rounds, one new rule each" | 1 (a long window), then 1 more |
| after a finished game | big "New game", "First game" as one of four small buttons | 1, if he saw it |
| game saved | big "Continue", "First game" as one of five small buttons | 1, if he saw it |

The name never said it teaches, and after one game it was hidden among small buttons. After the first window it pointed at one card per stage.

## Changed
- Title: "Learn to play" is its own wide button in every state. Leaving: Menu, "Leave to the title".
- One new rule a turn, the first time it matters, with its reason: Grab, tunnel, double, reverse, Whistle, Shove, Pop, Dash, Climb. Pop is named only if somebody is in reach.
- First and stage windows: short sentences, the aim first.
- Help after 8 seconds, when no lesson is on the line. "Draw" is no longer hidden while a card is lit.
- "Undo last plan" in the lesson, until the plans run.
- Leaving to the title no longer shows the old cards behind the buttons.
- Files: `src/first.js`, `src/windows.js` (title), `src/game.js` (undo, Draw), `src/style.css` (one rule), `src/scn.js`. Not the engine.

## Checked
- 20 scenes (`node proof/tutorial/scenes.js`) at 402x874, 375x553, 2048x1146: green. Rules test 75 of 75.

## The 15 rules
| rule | answer | proof |
|---|---|---|
| 1 | yes | karpathy-guidelines, ponytail, fun-game-design loaded; i-have-adhd cannot be loaded by a worker, its file was read |
| 2 | yes | his words "no tutorial": live title looked at first, table above |
| 3 | no | not measured again: laws.json is from 28 Dec |
| 4 | yes | cause seen on the live page before the change (empty, played, saved) |
| 5 | yes | Pop is lit only when the engine says somebody is in reach |
| 6 | yes | scenes by code, phone with iPhone name and touch |
| 7 | yes | two judge rounds, then stopped |
| 8 | yes | faults first, "Not passed" |
| 9 | does not apply | no 3D change |
| 10 | does not apply | no 3D change |
| 11 | does not apply | no 3D change |
| 12 | does not apply | no new surface |
| 13 | does not apply | no look change |
| 14 | does not apply | no movement change |
| 15 | yes | every new button answers in a scene: learn-aim, learn-lay, learn-undo, learn-change1 to 3 |

## PICTURES
- 1.jpg | title, empty browser | "New game" wraps to two lines
- 2.jpg | title, game saved | "Learn to play" does not say it starts over
- 3.jpg | title before the first touch | same as 1
- 4.jpg | first turn | no step mark, numbers unexplained
- 5.jpg | stage 1 ends | dim line behind the window still says "Tap Grab" (scene only: the game blanks it)
- 6.jpg | Pop lesson, short phone | "they" unnamed, car number over "250 to 500"
- 7.jpg | Whistle lesson, laptop | lit card faint, no reason given
- 8.jpg | help after 8 seconds | no lesson sign, no suggested card
