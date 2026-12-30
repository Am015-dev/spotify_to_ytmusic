# Crumb Robbery, second extra box: The Inspector Plays, 30 Dec

His sentence: "Crumb robbery has no journey and tutorial also include any expansion". The second box is built and can be played, against the Inspector or as the Inspector. Not published.

## Faults first
- **6 of its 13 round cards are missing.** No public picture shows their turn signs (4 for 2 to 4 raccoons, 2 for 5 to 7). They are off and named in `coverage.json`, not made up. The round cards of the base box fill the pile.
- Picking the round cards yourself (printed as optional) is not offered: they are drawn by lot.
- The first and the second box together run in the engine and with computer players. The page offers only the second one: the coach has no pictures yet.
- Three figures in one car: their name signs cover part of "You" (picture 4). Old fault of the table, seen more often now.
- New game is long on the phone: the last lines slide under Play (picture 1).
- The new raccoon, the cat's popgun and the mail sack need WebGL2. Without it the new raccoon looks like Quickpaw.
- `build-all.py` was not run and no fresh judge looked. Whether it is fun, only he can say.
- The token limit of the brief (450k) was very likely passed; I cannot measure it.

Style page (quick.md): "not the cab style": the lock-up, the new raccoon and the sack stand in the train by night, made with its own figures and light. "Any expansion": this one yes.

## What is in (counted: `coverage.py`, 0 missing, 0 part)
14 of 15 kinds of pieces, 24 of 25 rules; the two others are the first two faults above.
Lock-up car with a cell, seventh raccoon (also alone in the base game), 7 prisoners, 7 Bright Ideas, 2 mail sacks, 14 goals, two piles of 6 corks with tricks, Catch, plus cards, posters, shove prizes, 7 round cards.

## Checks
| Check | Result |
|---|---|
| `node boxes/x2-test.js` | 53 of 53 (48 of the first 49 red before the box existed) |
| Base, x1, x3 tests after the last merge | 85, 81, 14, all green |
| Random games, box alone, 3 to 8 seats, each piece counted after each move | 200 in the test and 800 at 4 seats, 0 errors |
| Random games with the first box, 3, 5, 6, 8 seats | 3,200, 0 errors |
| Random player against Normal, 104 games each | raccoon 0 %, Inspector 1 % |
| Normal against Normal, 160 games, 5 seats | Inspector 34 %, a raccoon 19 % |
| Two plans, 120 games each (noise about 8 points) | raccoon: loot 17 %, fight 21 %. Inspector: catch 27 %, corks 33 % |
| 20 scenes at 402x874, 375x553, 2048x1146 | each green at each size, not all on the very last code: after the last changes only the scenes they touch ran again |
On Normal the computer Inspector looks ahead less than the raccoons: with equal thinking he won about half of all games.

## Our reading where the book is silent
For "Nobody Looking" the Inspector is no company: a raccoon beside him still counts as alone. Tickets inside the train also hit who sits in the cell. A fined bag lies where its owner stands. With both big boxes the coach box decides who is first.

## The 15 rules
| Rule | | Proof |
|---|---|---|
| 1 skills first | yes | i-have-adhd read as a file |
| 2 owner's words first | yes | first line |
| 3 four laws | yes | every question has a line and lit cards; random 0 and 1 % |
| 4 measure, change, measure | yes | red tests; Inspector 53 to 34 % |
| 5 no trick repair | yes | the rules changed, not their signs |
| 6 tests at machine speed | yes | no game played on the page |
| 7 loops | yes | one round of pictures, one repair |
| 8 faults first | yes | this file |
| 9 3D method | yes | own live figures, src/live.js |
| 10 camera first | does not apply | camera unchanged |
| 11 twelve passes | does not apply | train pictures of another worker |
| 12 no flat colour | yes | fur, wool, sewn sack; iron bars shaded |
| 13 references | does not apply | none used |
| 14 weight of movement | no | the train's own hops and tumbles are used, but no strip of pictures was judged |
| 15 every button answers | yes | one real touch per new kind of question |

## PICTURES
1-new.jpg | New game | last lines slide under Play
2-intro.jpg | what is new, said once | nothing wrong seen
3-free.jpg | in the lock-up, whom to free | cards are full, small text
4-catch.jpg | I am the Inspector, two beside me | name signs cover "You"
5-edge.jpg | a shove off the roof | the two on the roof stand close, dark
6-won.jpg | he failed, I win | "Most cork hits ... 0 hits" reads odd
7-seven.jpg | six raccoons, six cars | crowd in the last car
8-seven-laptop.jpg | the same on the laptop | figures small, much empty ground
