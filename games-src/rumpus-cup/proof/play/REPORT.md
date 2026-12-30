# Rumpus Cup: play. NOT PASSED in one point: the fight still feels partly watched
Date: 30 Dec. Source only; `games/` untouched, the coordinator publishes (`python3 build.py`; new file `src/play.css` comes last in the page).
## His three sentences
1. "gamer does nothing": **partly still there.** My hand turns every card of mine, from the first match on (check: 33 to 35 touches a minute, before 1 to 3). But both judges say "Turn is the only move". The printed rule has no other move there; I made none up.
2. "what is the aim of this game???": **gone** (two judges of two said it rightly from the title and one round). One sentence on the title, one bar on every screen: my fans, what this win is worth, my place before and after.
3. "Make it more fun it does not look like the real game": **more fun: partly**, both judges want "one or two" more rounds, neither is sure about seven. The look is the other job; my parts are fitted to its card table.
"like a recording" (28 Dec): gone by number, touches without a choice 13 to 15 % (limit 25).
## Measured: one whole cup by robot, phone 402x874, two seeds (tools/play-measure.js)
| | before (watching, as it was online) | after |
|---|---|---|
| my touches a minute in a match | 1 and 3 | 33 and 35 |
| longest time without a touch of mine, rival's flips left out | 17.6 and 15.3 s | 2.3 s |
| a match, middle / longest | 35 to 42 / 47 s | 15 to 16 / 18.6 s |
| touches without a choice, own flips apart | 18 to 20 % | 13 to 15 % |
| start to my first flip | never | 13 s |
Counting: the time after is without 2.5 s of thinking at each question of a card, the time before includes it. "With a choice" = the same screen offers another touch that changes the game, so "look at this card" counts as one too.
## Judges, two rounds (fresh, eight pictures, no report)
| Question | first | second |
|---|---|---|
| Aim | right | right |
| What do you do | picks yes, fight "mostly watched" | picks yes, fight "mostly watching", the card's question is the one decision |
| What next and why | "a 3 or better, Pigs out", "almost automatic" | "look at their strongest card, take one that beats it alone, Pig out" |
| Another round | yes, one or two | yes, one or two; "seven rounds of pressing Turn: not sure" |
Changed between them: the first five cards are five different plans, one of them asks me in the fight; one window less. After the second judge, seen by no judge: the words of that question, "touch a Pig", the gap to the first.
## Still open, in this order
1. In the fight only Turn, except when a card asks. More cards that ask in rounds 1 to 3 would help; that is choosing what the first game deals, no rule change.
2. Laws 1 and 2 are red since the card table: 3 of 35 touches on the phone over 362 px (worst 393), 4 of 35 on the laptop over 700 (worst 1117), 7 of 71 waits "silent": one cause seen in an earlier run is the laptop strip, which stands lower in the match than while choosing. Rows are set in `style.css` / `film/lamp.css`, not my files.
3. What six full seats do is told in lesson 3 only; the small plan list and "out" on the mat are not explained.
4. What decides "2 or 3 fans" is not said (a face-down trophy).
5. The judges saw the board "You need / you have" lying on the table; it now stands right above the strip, seen by no judge.
6. Laptop 768 high: the title's buttons cover the hand of cards.
## For the worker of the table
New class names: `#aim .ab .mf .at .pips` (bar), `#tally .tly` (need and have; `.foe`, `.won`), `.rem .rw` (what is left in my pile; `.ok` = enough), `.lack` (what I am short of), `.pln .p-twin .p-big .p-fam` (plans), `.cb` (card back). The old bar `.rd .mine` and `#stg` are no longer drawn. The match clock is `DUR` in `match.js`, not `LEN` in `lamp.js`.
## Checks
rules-test 138 of 138, tale-test, play-test, first-test, journey-test, practise-test (402x874): no faults, all run again after the merge with the table (its commit 3a59d9de needs the empty `#flip` in body.html: leave it). scenarios.spec.js 12 of 12 on phone and phone-s. Laws: random 0 of 40 (Normal and Easy), stand-in for the hint 15 %.
Old one-off tools `hand-shots`, `touch-check`, `proof-check` still press "Draw 5" in round 1, which now happens by itself; not adapted.

rule | yes / no / does not apply | proof
---|---|---
1 | yes | karpathy-guidelines, ponytail, i-have-adhd, fun-game-design, boardgame-builder read first
2 | yes | 0-before-match.jpg and 4-my-turn.jpg, same phone
3 | no | random taps lose; eye and strip place are red, see open point 2
4 | yes | the same robot before and after, table above
5 | yes | engine.js and content untouched; no choice is faked
6 | yes | 402x874 by touch; every run under a minute except the law tool (up to 106 s)
7 | yes | round two was another way: other cards, a question in the fight
8 | yes | "NOT PASSED" in the title
9 | does not apply | no 3D work
10 | does not apply | no 3D work
11 | does not apply | no 3D work
12 | does not apply | no 3D work
13 | does not apply | no 3D work
14 | no | the pace of the flips was measured, no strip of 8 pictures was judged
15 | yes | play-test and first-test: each button answers; a flip moves the sum, the pile and the board
## PICTURES
0-before-match.jpg | before: the match | speed, pause, to the end: nothing for my hand
1-title.jpg | title | small text rich lower half, seven buttons under Play
2-five-plans.jpg | first choice | much at once: five cards, warning, hint, two buttons, my team
3-throw-out.jpg | throwing out | upper half empty
4-my-turn.jpg | my turn, two of five are enough | the need is said twice, on the board and in the strip
5-question.jpg | a card asks me | "enough" and a question at once still needs a second look
6-won.jpg | after the match | three paragraphs, one too many
7-laptop.jpg | laptop, my turn | table small, pile far below the cards
