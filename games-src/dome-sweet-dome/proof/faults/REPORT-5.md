# Dome Sweet Dome, PART DOME-5, 29 Dec 2026. NOT PASSED: newcomers play. Coded signs were left out where words do not fit (named by every judge)
1. **Not passed:** no mark reached 7. Means of three fresh newcomers each, old build / second set / third set: I know what to do 5.0 / 5.7 / 6.0; I understand what happened 4.3 / 4.7 / 5.0; my choice mattered 4.3 / 5.0 / 5.3; I want to play on 4.3 / 5.7 / 5.7. Judges are strangers by role, not real people.
2. **Not shown to a newcomer again:** everything after build v5 (coins and meals at every choice, "in sum", dinner after building, crates that save a meal, Doorbot line, result added up by name).
3. **Not played as asked:** only 1 of 9 played the first game to its end; nobody played a whole normal game from first card to last. Three saw an end by a jump into a late game (`/late`).
4. One robot fault came once in each of two runs and not in the repeat: the first touch on the title just after loading ("cannot be touched: first"). Cause not looked for.
5. Not measured: a real phone, four laws, sound, waits by clock, how hard the new first deal is for people. Only the test page was renewed. Still open: `OPEN.md`, twelve lines.

## Faults found by playing
| fault | state | proof |
|---|---|---|
| "outside" sign wrong after a house closed (0 shown, 5 outside) | repaired at its cause: the people of a closed house were never added to the picture; they walk out now | newcomer.cjs compares sign and engine at each choice: no difference in the robot games since |
| stage 1 promised three turns, ended after two | repaired, and a new first deal (seed 205238) with a turn of my own before dinner | newcomers 1 and 2 of the last set: 3 turns, 42 reached |
| "Nothing bad" just before the worst cards | repaired: the warning reaches into the next round and names thrown plans | 41-turn.jpg |
| OPEN 1 upper limit | repaired: "16 to 24, one card is secret", in sum | 41-turn.jpg |
| OPEN 2 coins, meals, dinner gone when a house closes; big or small house? | repaired: board stays, each house says how many stay outside | 42-close-a-house.jpg |
| OPEN 3 signs | another way: words up to five plans, none above | 43-many-plans.jpg, 46-one-plan.jpg |
| OPEN 4 swap | repaired: "you may swap 2 meals for 4 coins" | 44-laptop-jobs.jpg |
| OPEN 5 figure is 1 or 3 people | repaired on cards: the sign's little man; the crowd itself is OPEN 8 | 43-many-plans.jpg |
| names and numbers cut under "No, thanks"; button text ran out of the button | repaired; the robot now looks for it | hunt.cjs "text out of its button" |
| Drawer button under the screen on the laptop | repaired | hunt.cjs seed 0 |
| result counted cards of the same name apart (Hiss 12 instead of 16) | repaired by adding up by name; that sum was not read again by a player | title.js, byName |
| offers pass by without a word, meals as money, favour, new round | repaired in words | 45-new-round.jpg |

By code: 181 rules checks; curious robot, six screens, last runs 0 faults except line 4; restart check 0 faults. The way to play: `node qa/newcomer.cjs <build> <out> <port>`.

## PICTURES
41-turn.jpg | my turn, before and after | board of three lines makes the two buttons low; "in sum" does not say when
42-close-a-house.jpg | a house must close, before and after | "not enough" does not say that a second house must then go
43-many-plans.jpg | eight plans in hand | effects are gone, only a touch shows them
44-laptop-jobs.jpg | jobs on the laptop | "Sun Roof: 2 crates = people" does not say how many
45-new-round.jpg | the round turns, eight moments (build v4, Uh-Oh text older) | eight pictures without a choice of mine: OPEN 1
46-one-plan.jpg | one plan touched | the lower half of the card is one large button, the text above is small

## The 15 rules
| rule | yes / no / does not apply | proof |
|---|---|---|
| 1 | yes | karpathy-guidelines, ponytail, i-have-adhd, fun-game-design (first part) read |
| 2 | yes | owner's list OPEN 1 to 5 first, same moments and phone: 41, 42, 43 |
| 3 | no | the four laws were not measured |
| 4 | yes | newcomers on the old build first, then changed, then new ones; the marks above |
| 5 | yes | wrong sign repaired in the stage's own count, not in the text |
| 6 | no | virtual clock, robots about 25 s, 402x874 touch, but without the iPhone's own name |
| 7 | yes | coded signs named by every judge: left out, not tuned |
| 8 | yes | NOT PASSED in the title |
| 9 | does not apply | no look work in this part |
| 10 | does not apply | no look work in this part |
| 11 | does not apply | no look work in this part |
| 12 | does not apply | no look work in this part |
| 13 | yes | nothing from other games, no scans |
| 14 | no | people of a closed house hop out, no recorded movement |
| 15 | no | answer time and loudness not measured |
