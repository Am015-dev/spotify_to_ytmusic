# Crumb Robbery: the small boxes, 30 Dec

"Crumb robbery has no journey and tutorial also include any expansion" (owner, 30 Dec 12:20).

**Not passed. Only x3 of x3 to x8 can be played. x4 to x8 are not built: the round stopped at the token limit.** Nothing was published.

## Faults and what is open
- x4 to x8: all rows still `missing`. Their rules are in the publisher's rule sheet (read this round, not stored here). x6: the worth of its six stake pieces and the effect of its sixth special cork are not printed there.
- x4, x5, x7, x8 need new pieces on the train (poisoned arrow and antidote, dynamite and ejected raccoon, the special case, wanted piece). None are drawn.
- x3: the extra raccoon borrows the figure of a raccoon nobody plays; only its name in the lines and on the result tells it apart.
- x3: offered with 2 to 4 seats. Not with five or six, and not with three seats of two raccoons (no figure left).
- x3 is strong: it won 43 of 104 games against three computer players (one of them tapping at random).
- x3 is on by default in New game and Play; off in Learn to play and the journey.
- The journey and the tutorial of the owner's words are other workers' jobs: not looked at.

Our own reading where the sheet says nothing: cars are counted for the seats, not for the extra raccoon; it keeps its chair and is never first; on a roof its move goes up to three cars.

## Checks
- `rules-test.js` 85/85, `boxes/x3-test.js` 14/14 (200 random games and 6 with computer players, no fault), x1 81/81, x2 49/49.
- x3, 104 games, 4 seats, Normal: the random seat won 0 %.
- Scenes of x3, title and first plan: 18/18 at 402x874, 375x553, 2048x1146. Not run again after later pushes of others. The axe contrast check and `build-all.py` were not run (its scene build writes into `games/`).
- "All boxes together": x3 cannot ride with another box (printed rule), so it does not apply.
- `coverage.py` accepts the file; x3 has 0 rows missing or part.

## The hooks (for the next box)
`engine.js`: `CREngine.box({id, ...})`, the list of hooks stands above it. `boxes/npc.js`: a raccoon the game runs (seat, cards, planning turns, corks, scoring). A new one of x4 to x8 is one file like `boxes/x3.js` and its test.

## The 15 rules
| Rule | | Proof |
|---|---|---|
| 1 skills first | no | karpathy-guidelines, ponytail, boardgame-builder loaded; i-have-adhd and fun-game-design not |
| 2 owner's words first | yes | an expansion that can be played |
| 3 four laws | yes | first turn says who joined; random seat 0 of 104 |
| 4 measure, change, measure | yes | tests red, then green |
| 5 no trick repair | yes | computer crash repaired in ai.js scoring |
| 6 tests at machine speed | yes | no game played on the page |
| 7 loops | does not apply | one round |
| 8 faults first | yes | this file |
| 9 3D method | does not apply | no new 3D |
| 10 camera first | does not apply | camera unchanged |
| 11 twelve passes | does not apply | no look work |
| 12 no flat colour | does not apply | no new pieces on the train |
| 13 references | does not apply | no look work |
| 14 weight of movement | does not apply | no movement work |
| 15 every button answers | yes | scenes cr-boxes (switch), cr-box-turn (Draw) |

## PICTURES
1-table-velvet.png | first plan with x3 | nothing marks the extra raccoon as special, only the fifth seat on top
2-boxes-page.png | the switch | only x3 listed; large empty lower half
3-velvet-wins.png | result | the prize line with four names and "0 hits" reads badly
