# Rumpus Cup, the bet counts: NOT PASSED. Decisions 6 (switch on) and 5 (off), clarity 5 and 5, look 6 and 6; 7 wanted

31 Dec. Source only. Switch `?stake=1`, OFF for everybody.

## His sentences
1. "Rumpus game is unplayable gamer does nothing": **still there.** The bet has a prize now with the switch on, but the judge gave decisions 6. The match itself is still "Turn!".
2. "what is the aim of this game ???": **gone for two judges.** Both said how a match and the final are won.
3. "Make it more fun it does not look like the real game": **still there.** Look 6 and 6 (30 Dec: 8 and 8, other judges). Fun can only be said by him.
4. "let's improve the current ones" (31 Dec): the list below.

## Faults, worst first
1. Marks under 7. One judge round, not two: stopped for the token limit.
2. The brief's condition (the card holds the raft at the end) was no decision: strongest 9.7 %, thinking 11.5 %. Changed once, to "takes the raft twice". **Random (10.6 %) still beats "always the strongest" (5.1 %)**, which the brief did not want.
3. Stranger test of the law tool not done: `laws.py` says "not measured (10 pictures)". Law 1 has 1 far touch on each size (laptop 753 px, phone 392 px); before this job 0. Law 2: 0 silent. Random 0 of 40 (Normal, Easy), hint 6 of 40.
4. Judges: "throw one kind out" does not say how, and the biggest button loses.
5. Judges: too many small badges and numbers while choosing ("beats 6 of 6", "new place").
6. Judges, final standings: "Win: the cup is yours!" reads as already won and runs into the dots; only 7 rows for 8 teams shown; rivals at 0 fans (the scene's own made-up state).
7. Judge, switch off: the bet "wins nothing" and looks like a stake.
8. The judges' pictures were taken before the last repairs (question cards moved, two question lines, window button, "bet paid"). No judge saw those.
9. In the final the bet pays nothing (only the winner counts); the line says so. "The final uses it" is read as: bet fans count towards who reaches the final.
10. "Holds" sign: the purple flag stays on the figures (pictures unchanged); the holder now has its own gold sign.
11. Not run: the skill `i-have-adhd` (refused: only the owner can start it). `MODULES.md` named in the brief does not exist. play-test, first-test, journey-test, practise-test play on the page and were not run. The new words in the lessons (`first.js`) have no scene.

## Part A: numbers
400 cups each, eight seats, Normal; 2800 of my matches. Tool: `tools/stake.js`.

| Way of betting | brief's condition: holds at the end | built: takes the raft twice | cups: in final / champion |
|---|---|---|---|
| random | 7.4 % | 10.6 % | 83 / 40 |
| always the strongest | 9.7 % | 5.1 % | 81 / 35 |
| most copies and strength | 10.1 % | 22.5 % | not run |
| thinking (practice matches) | 11.5 % | 31.0 % | 99 / 46 |

Switch off: no bet is paid, the final has no bet fans, rules-test 138 of 138. Also tried in a throwaway script: "knocks off or holds off most" (strongest 50.9 %, thinking 59.3 %: too close).

## Part B
| Point | State | Proof (scene) |
|---|---|---|
| plain words | "kinds", "places", "you drop one", "helps 2 of yours" | rc-words, rc-seven |
| bench in one picture, once | first time I may throw out; "Got it" | rc-seats |
| holder's sign | gold "holds" on the card that holds | rc-holder |
| why the other card | "(stronger: 4, not 3)" or its star | rc-lost |
| final, one sentence | before my last choice | rc-final |
| phone, seven kinds | hand whole at 375, 390, 402 | rc-seven |
| laptop, a question | mat keeps its size, cards right of the raft | rc-question-laptop |
| rounds 1 to 3, how often a card asks me | **207 of 1200 matches (17 %); 68 % of cups never** (`tools/asks.js 400`) | |

Scenes 26 of 26 at 390x763, 402x724, 375x553, 1366x768, 2048x1146.

## 15 rules
rule | yes / no / does not apply | proof
---|---|---
1 | no | fun-game-design, karpathy-guidelines, ponytail loaded; i-have-adhd refused
2 | yes | his sentences first; phone 402x724
3 | no | laws.json: 1 far touch each size, stranger test not done
4 | yes | tools/stake.js before and after the condition; scenes red first
5 | yes | the bet condition changed, not the numbers shown; rules and cards unchanged
6 | yes | scenes and rules by code; no cup played through on the page
7 | yes | one judge round, stopped
8 | yes | not passed stands in the title
9 | does not apply | no 3D work
10 | does not apply | no 3D work
11 | does not apply | no 3D work
12 | does not apply | no 3D work
13 | does not apply | no 3D work
14 | does not apply | no figure movement changed
15 | yes | rc-stake-bet, rc-stake-paid: the touch sets the bet, the fan count rises and a fan flies

## PICTURES
1-bet.jpg | the price before the bet, phone | six tiles and two lines of small text
2-paid.jpg | my bet paid | the flying fan covers the bench while it flies
3-not-paid.jpg | my bet failed | three lines of text in the end panel
4-bench.jpg | the bench explained | the seventh card outside is tiny
5-holds.jpg | who holds the raft | gold sign and purple flag both on the card
6-seven-small.jpg | seven kinds, smallest phone | the offered cards lose their effect text
7-question-laptop.jpg | a card asks, laptop | cards reach over the mat's right edge
8-final.jpg | before the final | heading runs into the round dots
