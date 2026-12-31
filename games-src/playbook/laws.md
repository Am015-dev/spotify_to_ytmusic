# The four laws
[Back to the map](../PLAYBOOK.md)

## What he decided
- "no eye flying, no gamer being lost on what to do next, no tap tap random to win, no missing items" (22 Dec 22:50). "update the playbook so we don't repeat the same mistakes again".

## Why
Each law is one complaint that came back in several games.

## How
Above every look, story and expansion. Each has a number, is measured on the finished game at both of his sizes, and stands in `<game>/laws.json`. `python3 scripts/laws.py` makes the table LAWS.md;
`build-all.py --deploy` refuses a game that breaks a law or was not measured. A worker's report starts with these four lines. "Not measured" counts as broken.

| Law | What it means at the table | The number | How it is measured |
|---|---|---|---|
| **1. The eye stays** | Line, thing to touch, price and button of one step lie together; the result is said where it happened; my board and my hand never move away (4.4b, 4.4c) | from the line to the thing, and from one touch to the next of the same move: never over 700 px at 2048x1146 (phone: 362 px, half a screen, no scrolling); median at most half of that | 30 touches or more of a real game, points written down in order |
| **2. Always clear what next** | Whenever the game waits for me: one line with a verb and the thing ("Take 1 food from the feeder"), and exactly the things I can touch are lit. Never "Finish this step". A wrong touch says why in the same place. After his move one line says what he did and stays until I act (4.5) | 10 of 10 pictures understood by a stranger; 0 waits without a clear line and a lit thing | somebody who does not know the code or the game sees 10 pictures from ten different moments (start, choice, rival's turn, end of round) and says what to do next |
| **3. Random taps lose** | Points come from a plan over several turns; the game never plays the choice for me and never prints the best move (3.12, 3.13); no rows of touches with only one possibility | random legal play wins under 10 % on Normal and under 20 % on Easy, always the hint under 60 %, touches without a choice under 25 % | 40 games each, in the browser build's own engine; games played together: lost = not won |
| **4. Nothing missing** | Every component, card and rule of the box counted against public sources (3.5, BRIEF-COMPLETE.md). An expansion is offered to the player only when all its rows are closed | 0 rows "missing" or "part" in the base box, and in every box that is offered; "not public" and "ours" say why | `coverage.json`, checked by scripts/coverage.py |

Laws 1 to 3 are measured by one tool, about 6 minutes a game: `node scripts/measure-laws.js <slug>` (map per game in scripts/laws-map.json; faults in REVIEWS/laws/<slug>.md; ten pictures
for the stranger in REVIEWS/laws/<slug>/). It leaves `right` out: a stranger fills it in. What it cannot see stands at the top of the tool.
`laws.json`: `{"slug":"...","commit":"...","eye":{"laptop":{"touches":0,"median":0,"far":0},"phone":{...}},"next":{"pictures":10,"right":0,"waits":0,"silent":0,"who":"..."},"random":{"games":40,"normal":0,"easy":0,"hint":0,"empty":0}}`.
Only measured numbers, never estimates; measure again after every change of table, turn or rules. In coverage.json a box that the player can switch on has `"offered":true`.
If he orders a game out although a law is red: tell him which law and the number first, then his words and the time go into `"owner_yes"`.
