# Rumpus Cup, choices: NOT PASSED. Two judges gave decisions 6, wanted was 7
30 Dec. Source only: the coordinator builds and publishes. `src/deal.js` is gone, also from `build.py`.
## His sentences
1. "Rumpus game is unplayable gamer does nothing" / "like a recording": **better, not gone.** Before each match I bet on the card that shall win it, the result says whether it did. The second judge still says "the match is mostly Turn!".
2. "what is the aim of this game ???": **gone for two judges.** Both said how a match is won and what the cup is for. How the final works is not shown to them.
3. "Make it more fun it does not look like the real game": **partly.** Look 8 and 8. Fun can only be said by him.
## Still open, worst first (all in OPEN.md)
1. Decisions 6 and 6 (before 4). The bet has no prize, so both call it empty. The printed match has no choice but turning.
2. Clarity 5, then 6: too many small numbers while choosing; "names", "seats", "one must go" are not explained.
3. The second plan is weak: 200 cups each against seven Normal rivals, "big" won 18 (9 %), "team" 4 (2 %). Inside 15 points, but both are low. A first, clumsier "team" (always pile A) won 0 of 200; I then let it take the later pile.
4. With nothing laid, rounds 1 to 3 may bring no question at all; how often was not counted.
5. After the second judge only words were changed (which pile, bet numbers); no judge saw them.
6. The match time is worked out from the events, not taken with a watch.
7. Wrote into `games/` by mistake: `build-all.py --out` still copied 14 pictures to `games/rumpus-cup/media`. Seen at once, those 14 removed, nothing committed. Set `RC_OUT` for a try-out. Publishing needs these `tb-*.webp` files.
8. play-test, first-test, journey-test, practise-test were not run (they play on the page, 6.17). Their helper `answer` in `tools/look.js` was changed for the new question, untested; `tools/touch-check.js` and `tools/play-measure.js` still look for the old one.
## The brief's points
| Point | State | Proof |
|---|---|---|
| 1 plan, short match | bet, marked beside the raft, on its card and in my pile; verdict after it; at most 11.2 s by calculation with 350 ms for each touch (348 matches) | scenes rc-bet, rc-raft, rc-after, rc-lost |
| 2 question on the table | cards in one row under my bench, one line, one touch answers; says "enough" or what it is good for later | five scenes rc-question* |
| 3 choosing | five cards with picture and whole name; two facts each; heading "pile, fans"; what a thin pile is good for | rc-first-cards, rc-touched, rc-throw-out |
| 4 how a match is won | before the first match of a cup, raft, seats and pile lit | rc-how |
| 5 who acts | line in their colour with "Wait.", "their turn" without a button | rc-wait |
| 6 laid cards | taken out, offer and shuffle | src/deal.js deleted |
Found on the way and repaired: before the rival's first card their pile showed 0 (now a check in rc-question-later).
## Numbers
Judges (fresh, ten pictures): next step 10 of 10 twice; look 8, 8; clarity 5, 6; decisions 6, 6. Both gave a real plan and what they would change; the second: "I learn an answer, not a principle".
Law tool: 0 far, 0 silent at both sizes; random 0 of 40 on Normal and Easy, hint 6 of 40 (15 %); the random half ran before the last page changes, the engine is untouched. Scenes 18 of 18 at three sizes. rules-test 138 of 138, tale-test 0 faults.

rule | yes / no / does not apply | proof
---|---|---
1 | yes | the five skills loaded; style page battle.md
2 | yes | his sentences first; same phone 402x724
3 | yes | laws.json, REVIEWS/laws/rumpus-cup.md
4 | yes | two judges, law tool before and after
5 | yes | rules and cards unchanged, the laid shuffle taken out
6 | no | scenes at 402x724, 375x553, 1366x768, not 402x874; law tool and cups take over a minute
7 | yes | decisions 6 twice: stopped, not a third round
8 | yes | not passed stands in the title
9 | does not apply | no 3D work
10 | does not apply | no 3D work
11 | does not apply | no 3D work
12 | does not apply | no 3D work
13 | does not apply | no 3D work
14 | does not apply | no figure movement changed
15 | yes | scenes tap the button and compare a state before and after
## PICTURES
1-two-piles.jpg | which pile, phone | empty cloth at the top, the pile itself lies only on its button
2-touched.jpg | a card touched | crowded; my hand is cut at the bottom edge
3-bet.jpg | my bet | six numbers in small grey letters
4-how.jpg | how a match is won | the signs cover seats and raft
5-question.jpg | a card asks | the two cards end at the screen's edge, no word "touch"
6-lost.jpg | lost | two reasons beside each other; raft cards without names
7-question-home.jpg | laptop, free a seat | the mat shrinks, small raft, much bare wood
8-raft.jpg | laptop, my attack | raft small, pile far from the line
