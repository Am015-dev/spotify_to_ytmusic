# Vale of Banners: old faults (30 Dec)

## His sentence
- "very confusing" (22 Dec): **repaired** (one cause found) by `test/tip-test.js`, red on the live build, green now. A one-time add-on tip replaced the "what to do now" line with "Your road waits for a 6: sell Salt for its reward" when no die could make a 6. Seen live with dice 6 6 and a tip asking for a 4. No stranger has judged the screens again.
- "very boring" (22 Dec): **gone by the numbers on file, not re-measured**: `laws.json` (commit e0bce6aa): random taps win 0 %, hint only 53 %. Turn, table and rules are unchanged. Only he can say if it is still boring.

## Also checked (1.6, readable)
- Repaired: "later" tiles in the first game were faded twice (opacity .52, contrast 2.7 to 3.3 at 2048x1146); now greyed, words full strength.
- Repaired: white "2 dice left" on the wood (4.0); now on a darker chip.
- Still there, live too, not touched: at 375x553 the board number "6" lies under the silver box (scenario `menu`, phone-s).
- Still open, not repaired: the road strip ("1 +4, 2 barge, 3") and the "then +8" chip have no words; Play the full game starts with all 11 add-ons and the rival may move first.
- The code check could not judge the numbers drawn on board spaces (no plain background); by eye they read.

## Tests
- Scenarios, phone and phone-s: 13 pass, 1 fails (`menu` phone-s, the "6" above), same as the live build.
- `test/golden-test.js` 12/12. `test/mix-test.js` stopped at my 200 s limit (engine not changed). Page tests that play whole games not run (playbook 6.17).
- `measure-laws.js` not run: table and turn unchanged.

## For the coordinator
- Not published. Build and publish `vale-of-banners`. Nothing needed in `shell/`.

## Playbook
| rule | yes / no / does not apply | proof |
|---|---|---|
| 1 skills | yes | karpathy-guidelines, ponytail, fun-game-design, i-have-adhd read |
| 2 owner's words first | yes | two sentences above |
| 3 four laws | no | not re-measured; laws.json commit e0bce6aa |
| 4 measure, change, measure | yes | tip-test red then green; contrast numbers above |
| 5 no trick | yes | tip now asks the engine for a legal sale (src/box-ui.js) |
| 6 machine speed | yes | turbo.js, every run under a minute except mix-test (stopped) |
| 7 rule against loops | does not apply | one round |
| 8 faults first | yes | this report |
| 9 3D method | does not apply | no 3D change |
| 10 3D order | does not apply | no 3D change |
| 11 twelve passes | does not apply | no look job |
| 12 no flat things | does not apply | no new art |
| 13 references | does not apply | no look job |
| 14 weight of movement | does not apply | nothing that moves changed |
| 15 buttons answer | does not apply | no button or pick-up changed |

## PICTURES
I looked at more than 8 shots while searching; these are the 8 kept.
title-phone.jpg | title | nothing covered or cut
first-phone.jpg | stage 1 card | board and stalls dimmed behind the card; card text reads
turn1-phone.jpg | first turn, live | the line names one die and one stall
die-phone.jpg | die in hand | other stalls and crates are faded while the die is held
mine-phone.jpg | full game, my turn, live | the strip "4, 1, 6, +12" has no words; line asks for a 4 with dice 6 6
full1-pc.jpg | rival's turn, full game, live | very many parts at once on the first turn
turn1-pc.jpg | first turn, wide, fixed build | later tiles grey, words read
result-phone.jpg | end screen, live | "then +10, then +8" still shown after the game
