# Dome Sweet Dome, PART DOME-8, 29 Dec 2026. NOT PASSED: no mark of the two newcomers reaches 7
1. **Not passed.** Two fresh newcomers, each on another build: I know what to do 6, 6; I understand what happened 4, 5; my choice mattered 6, 4; I want to play on 5, 4. Means 6.0 / 4.5 / 5.0 / 4.5 (DOME-7: 5.7 / 4.0 / 4.3 / 4.7). Two voices, a smaller model than the builder: this proves no improvement.
2. **The first game is still too long:** both stopped at 60 touches without a result. By robot, the same head on old and new: 120 touches before, 115 now. Only its beginning is shorter.
3. **My board played for them:** it named the best house, the second newcomer "just obeyed". The name is taken out (71), the player chooses the house again. Repaired after the last judge, NOT judged.
4. The first newcomer played another first deal (655615) than the one that is online (285304).
5. Not measured: a real phone, sound, eye travel (law 1), the first game's total by real people. Only the test page was renewed.

## The list
| line of the old OPEN.md | state | what and proof |
|---|---|---|
| 1 no defence seen | done as asked, not proven | my sum and the size of the best answer: "36 to 38 after these cards. A house now: up to 52 instead of 38"; causes behind "why?". 71, 75 |
| 2 too many windows | repaired | cards between two turns: 9, 9, 10, 10, 10 windows a game are now 1, 3, 3, 4, 4. One new card stands on the line. Remaining: two or more new cards, a loss of 10 or more, a house to close. `qa/stretch.cjs` |
| 3 first game too long | repaired in part | stage 3 opens when the troublemaker comes: after turn 4, was turn 8 (robot). All windows of the first game 14, now 6. Length: see 2 above |
| 4 what is a crate for | repaired in part | the first game has Souvenir Mugs (1 crate = 5 coins, every round) and a stove that eats crates in the first hand; the Present button says what a crate pays. 73. Understood at touch 12 and 17 |
| 6 Forms empties the hand | repaired, last wording not judged | board: "Forms takes 2 of your 3 plans: build first"; what it took is named. 72 |
| 7 words | repaired | Shift is Your Turn, "house power" gone, Panic Room is Rowdy Hostel, "a secret card up to 8" gone from the board |
| 5 losses differ | repaired in the windows, seen by code | the card that did something else to a rival stands under the rival's number. 77 |
| 9 dark board | repaired | five lines are three, four when Forms comes; larger words on the laptop. 75 |
| 8 late jump (not in my part) | done | about two rounds before the end, crates counted |

## Named by the newcomers and repaired after them (not judged again, except the first four by the second)
| fault | repair |
|---|---|
| "40 to 30, Tin Stove now: 35": building seems to lose people | "instead of 30", buttons say "up to 5 more people" |
| stage 3 promises two turns, ends after one (an old bug) | it lasts two; the goal is 40 |
| plans vanish without a cause | Forms is named, before and after |
| "The game ends when" at every turn | only in the first three turns |
| the board plays for me | no house name any more |
| no end in sight | "You are 3rd of 4. Ines is lowest: 26." |
| goal "lose nobody at dinner" comes when nothing can be done | dinner is explained, no longer a goal |
| "Never" comes late | in a normal game from the first offer |
| pinned plan: why are the others grey | "The pinned plan comes first." |

## By code
- New `qa/first-deal.cjs` (seconds): three players on the first deal, 120 games each: random taps win 4 %, one who follows the board 81 %, the rivals' head with 20 % slips 54 %. The deal I had chosen first gave random taps 17 %: thrown out.
- A crate is one touch, was two. An offer to build that cannot be paid passes without a word.
- 181 rules checks; `stretch` 0 faults on five screens; `plans` 225 cards 0 faults; `restart` 0; curious robot 0 kinds of fault on six screens.
- The rules of the game are untouched. Card texts changed only in words.

## PICTURES
71-turn.jpg | my turn after the first troublemaker | four lines on the board when Forms comes, the red one is small
72-plans-forms.jpg | choosing a plan before Forms | does not say which plans will go
73-crate-pays.jpg | Pick a Present | "pays 1 plan" does not say in which house
74-rival-empty.jpg | a rival with 8 people | the yellow Drawer button has another style than everything else; no answer to Otto's 63
75-laptop.jpg | my turn, laptop | large empty desk beside the board
76-phone-sideways.jpg | my turn, phone on its side | small words under the globe
77-loss-window.jpg | window of four cards | opens for a loss of 2, only because two cards are new

## The 15 rules
| rule | yes / no / does not apply | proof |
|---|---|---|
| 1 | yes | karpathy-guidelines, ponytail, i-have-adhd, fun-game-design read |
| 2 | yes | the list in the order of the brief, same phone: 71 to 77 |
| 3 | no | only the third law was measured (random taps 4 %); the other three not |
| 4 | yes | windows, touches and wins counted before and after |
| 5 | yes | the forecast uses the real rules on a copy; the board no longer names the house |
| 6 | no | 402x874, each run about a minute or less, but without the iPhone's own name |
| 7 | yes | windows and first deal went another way than DOME-7 |
| 8 | yes | NOT PASSED in the title |
| 9 | does not apply | no new 3D look |
| 10 | does not apply | no new 3D look |
| 11 | does not apply | no new 3D look |
| 12 | does not apply | no new 3D look |
| 13 | yes | nothing from other games, no new assets |
| 14 | no | people still hop, no recorded movement |
| 15 | no | answer time and loudness not measured |
