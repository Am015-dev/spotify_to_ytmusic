# Rumpus Cup, one choice inside the match: NOT PASSED. Judge: decisions 5, clarity 5, look 6; 7 wanted

31 Dec. Source only, not online. Switch `?hold=1`, OFF for everybody. Works alone and with `?stake=1`.

## His sentences
1. "Rumpus game is unplayable gamer does nothing": **still there for the judge** (decisions 5). With the switch on there is one choice inside the match; the judge found it "automatic or blind".
2. "Make it more fun it does not look like the real game": **still there** (look 6). Only he can say "fun".
3. "let's improve the current ones": the list below.

## Faults, worst first
1. Marks under 7. One judge round, as briefed.
2. The choice is thin for a sayable rule: +3.9 points over never. A player who tries both answers on shuffled piles gets about +11, so the value is there but hard to see at the table.
3. Judge: "Play it | Under the pile" comes after "your 3 does not reach it", with no help on what may come next.
4. The "it decided" sentence is made by replaying the match with the card played, later questions answered by the computer. The scene `rc-hold-end` **forces** that sentence, so the judge's picture 4 is a made-up case ("would have won" for a card that did not reach). The real replay runs in the scenes without error; its result is not checked by any test.
5. Laptop: cards on the raft are about 85 x 115 px, not large; judge: the two buttons lie over the "out" places.
6. Judge: the choosing screen is still a wall of small text (two facts and one number on each card now, plus line, bar and buttons).
7. Judge: the question for the Broom card does not say why a free place matters.
8. Judge: final standings with rivals at 0 fans looks broken (the scene's own made-up state).
9. Repaired after the judge and after the law tool, so neither saw it: dots over "One match for the cup", 8th team hidden on phones.
10. "Both switches on" for the judge means scenes built with each rule; no single picture has both at once, and no test plays them together.
11. Not run: play-test, first-test, journey-test, practise-test (they play on the page). `i-have-adhd` was read as a file, not started (only the owner can).

## Part A: numbers
`node tools/hold.js 400`: 2900 matches, eight seats, Normal, each played once per way from the same piles; rivals never hold. No match failed to end (each side holds at most once).

| Way | Matches won, first rule | Matches won, rule built | Holds (share of matches) |
|---|---|---|---|
| never | 50.8 % | 50.8 % | 0 % |
| at once, first card | 51.0 % | 51.0 % | 100 % |
| random moment | 50.6 % | 50.6 % | 88 % |
| thinking | 53.9 % | **54.7 %** | 99 % |

First rule: "under if it does not reach and a stronger card is in the pile". Changed once, to the rule built (also the computer players'): **"play a helper, and a card that takes the raft with at most 1 to spare; the first other card goes under."**
Ceiling (`tools/hold.js 100 never,thinking,ideal 60`, 726 matches, first rule): never 51.1, thinking 55.6, ideal 61.8 %.
I judged 54.7 against 50.6 to 51.0 as "clearly before" and built the screens. It is a small lead.

## Part B
| Point | State | Proof |
|---|---|---|
| far touch at each size | 0 far (laptop worst 683 px, phone 339 px), 0 silent | laws.json; the phone one was the bet tile, now not asked |
| laptop question cards on the mat | done at 1366 and 2048 | rc-question* |
| "drop one" says how | "Too many kinds: touch the one that leaves."; the losing button is small, not gold | rc-words |
| final | "One match for the cup", no dots over it, 8 teams in sight | rc-final |
| bet with `?stake` off | **not asked**: one touch less each round, shorter than any explanation (lessons still ask) | rc-no-bet |
| two facts, one number | the card's words show after a touch | rc-first-cards, rc-touched |
| stranger test | 10 of 10 | laws.json |

Scenes 30 of 30 at 390x763, 402x724, 375x553, 1366x768, 2048x1146. rules-test 138 of 138 with both switches off.

## 15 rules
rule | yes / no / does not apply | proof
---|---|---
1 | yes | fun-game-design, karpathy-guidelines, ponytail loaded; i-have-adhd read
2 | yes | his sentences first; phone 402x724
3 | yes | laws.json: 0 far, 0 silent, random 0 of 40, stranger 10 of 10
4 | yes | tools/hold.js before and after; scenes red first for part B
5 | yes | the rule changed, not the numbers shown; printed rules and cards unchanged with the switch off
6 | yes | scenes and rules by code; no cup played through by hand or robot on the page by me
7 | yes | one judge round, stopped
8 | yes | not passed stands in the title
9 | does not apply | no 3D work
10 | does not apply | no 3D work
11 | does not apply | no 3D work
12 | does not apply | no 3D work
13 | does not apply | no 3D work
14 | does not apply | no figure movement changed
15 | yes | rc-hold: the touch changes the card turned and the used mark; rc-hold-used: button gone

## PICTURES
1-bet.jpg | the bet (stake) | unchanged screen, six tiles
2-choosing.jpg | choosing a card | much small text
3-hold.jpg | the new choice, phone | the line states a fact, nothing about what comes next
4-decided.jpg | after the match | forced sentence, see fault 4
5-question.jpg | a card asks | does not say why a place matters
6-paid.jpg | bet paid | end panel has several lines
7-final.jpg | before the final, after the last repair | rivals at 0 fans (scene state)
8-hold-laptop.jpg | the new choice, laptop | buttons over the "out" places, cards small
