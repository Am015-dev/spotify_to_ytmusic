# Rumpus Cup: last repairs. Laws 1 and 2 are green; no judge and no real phone has seen this round
Date: 30 Dec. Source only, `games/` untouched: the coordinator builds and publishes (new file `rumpus-cup/src/deal.js`, in `build.py`).
## His three sentences
1. "Rumpus game is unplayable gamer does nothing": **better, not proven gone.** My pile turns every card, and in rounds 1 to 3 a card of mine asks me something in every match (40 seeds, 120 matches, 0 without).
2. "what is the aim of this game ???": **as before** (gone by two judges in `proof/play/REPORT.md`); not judged again.
3. "Make it more fun it does not look like the real game": **partly.** More questions in the fight; the look was not the job.
## Still open, worst first
1. The five cards of rounds 1 to 3 are now four that ask and one that does not: the same few cards come again and again (Sideways Crab, Mole, Building Blocks, Soloist, Broom). A choice of mine, seen by no judge.
2. A question is certain only if I took a card that asks; with "Take none" in all rounds there is none. My match's shuffle is picked so that the question comes.
3. A question with six answers scrolls on a phone (5-question): the last answers are below the list.
4. Laptop 768 high: the raft and cards of the match are small.
5. Not shot again: the knock and the full bench. play-test, first-test, journey-test, practise-test were not run (they play on the page, 6.17).
6. A random player wins 0 of 40 on Normal and Easy, the stand-in for the hint 6 of 40 (15 %).
## The brief's points
| Point | State | Proof |
|---|---|---|
| 1 law 1 | green | laptop 0 far of 62, longest 670 px; phone 0 of 61, longest 335 px |
| 2 law 2 | green | 0 silent of 35 at both sizes; line at the same height choosing and in the match (scene rc-line-place) |
| 3 result | strip, at most a third, "More" for the rest | scene rc-strip, 6-after |
| 4 questions | 0 of 120 matches without | rules-test.js, last block |
| 5 pile button | one name, "Turn"; lit when it is my move | 3 and 4 |
| 6 words | five names at 15 px or more at 375x553; the plan card has only its label, 14 px | scene rc-choose-two |
| 7 laptop | pile and buttons beside my bench; title buttons in two rows under the hand | 7, 1 |
## Checks
Scenes 10 of 10 at 390x763 and 375x553 (run with `scripts/scn-run.js`; the Playwright test package is not installed here). rules-test 139 of 139, tale-test without a fault. Law tool: once whole, then twice its laws-1-and-2 half after repairs (the top bar was a button during a question and on the result; the strip stood too far).

rule | yes / no / does not apply | proof
---|---|---
1 | no | brief, playbook, style page and laws read; the skill files were not loaded
2 | yes | his words and the listed faults first, same scenes before and after
3 | yes | `REVIEWS/laws/rumpus-cup.md`, `rumpus-cup/laws.json`
4 | yes | laws measured, changed, measured again
5 | no | the question is made sure by picking the shuffle (point 4 of the brief); rules and cards unchanged
6 | no | phone sizes 390x763, 375x553, 402x724; the random half of the law tool takes over a minute
7 | yes | no loop; no judge in this round
8 | yes | open faults stand above
9 | does not apply | no 3D work
10 | does not apply | no 3D work
11 | does not apply | no 3D work
12 | does not apply | no 3D work
13 | does not apply | no 3D work
14 | does not apply | no movement changed
15 | yes | scenes rc-question, rc-strip: one touch, a number or a state changes
## PICTURES
1-title.jpg | title, 1366x768 | the hand of cards hides most of the figures behind it, names overlap
2-choosing.jpg | five cards, 375x553 | five cards with a star, much alike; "fits 1 of yours" not explained
3-match-start.jpg | my turn | the raft is large and empty, the plan card says nothing
4-flip.jpg | my card just turned | only my card moves, the lower half waits
5-question.jpg | a card asks me | the list is cut at the bottom and covers the table
6-after.jpg | match lost | the why is short: "You ran out of cards."
7-laptop-match.jpg | laptop, my turn | small table parts far apart, pile far right of the line
8-laptop-question.jpg | laptop 768, a question | the answers cover the raft
