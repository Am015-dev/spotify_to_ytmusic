# Kaiten Kitchen: the staged first game (22 Dec, replaces the 27-tap lesson and the coached game)

Rules side `game/src/first.js`, page side `game/src/ui11.js`. Tests: `game/first-test.js` (1300 simulated games, every sentence checked against the
engine), `game/first-ui-test.js` (by touch at 402x724, 375x667, 1366x768, 2048x1085).

Stages 1 to 3 are rounds 1 to 3 of ONE engine game against one easy rival, with chosen dishes. Stage 4 is the normal full game. Every stage: free choice
of all dishes, Undo, no forced tap, no bubble. One line above the hand: a rule once, when its dish first shows up, else a true reason to want something now.

| Stage | Dishes | Rule texts (max 2) |
|---|---|---|
| 1, 6 turns | nigiri, prawns | nigiri score at once; two prawns make 5 |
| 2, 7 turns | + fish, buns | three fish make 10; buns 1, 3, 6, 10, 15 |
| 3, 8 turns | + rolls, Fire Paste | most rolls 6, second 3; paste triples the next nigiri |
| 4, full game | + custard, Twin Sticks | custard after round three; two dishes on a later turn |

- 8 seconds without a move: a good dish gets a ring. A weak pick: the line says what the best dish would have made.
- A stage ends with who leads and why, and what comes next. "I know this, skip it" lets the easy chef play the next stage out for both trays.
- Closing the page keeps the table (`kk_first`). The title offers "go on with stage N of 4".
- Easy rival: takes any dish on 45% of its turns. Simulated wins: following the line about 78%, always taking the most points now about 32%, any dish 25%.
- Not told in the first game, only in the rules: ties (rolls, custard), the custard tie-break.
