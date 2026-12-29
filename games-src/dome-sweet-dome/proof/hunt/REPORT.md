# Dome Sweet Dome: hunt (29 Dec)
Not checked, first: nobody touched it on a real phone; the robot reads DOM and layout numbers, not the painted toys (only the houses' and people's places, and the rivals' globes' top edge); sound not checked. The look is not judged here.

| Fault | Cause | Repaired | Before | After |
|---|---|---|---|---|
| Sideways phone: words unreadable | text scale 0.6 on a wide low screen | scale at least 0.9 under 1024 px | 9.0 px | 11.5 px or more |
| Sideways phone: buttons too low to hit | same | same | 26 px | 30 px or more |
| Game over: "Again" and "Menu" out of sight (375x553, sideways) | sheet 55vh, buttons scrolled away | buttons stick at the bottom, sheet may be taller | hidden | in sight on 6 sizes |
| Built house: price badge on its people number | narrow card holds both at the top | no price on a built house | overlap | 0 |
| Full hand on a small phone: people number on the price | same | number moved under the badge | overlap | 0 |
| Short phone: the aim written over my globe | title column starts on the globe | aim moved down to the buttons | over | 0 |
| Sideways phone: title and aim over my globe | no layout for it | title column at the right | over | 0 |
| Sideways: rivals' "+2" on my coins and cards | numbers start right under the rivals | 16 px more room | overlap | 0 |
| Flat table sideways: "+2" on my coins | same place | tag lies on the rival's lower edge | overlap | 0 |
| Two-line question under the button (375x553, crates) | line box holds one line | smaller two-line words on short phones | 11 px under | 0 (play-test) |
| End board half off the screen after the phone turned or its bars came back (another worker's new board) | placed once, at the result | placed again on every resize; only on the 3D table | "Again" hidden | in sight |
| A 21st house was not drawn (new village layout) | 20 places | 22 places | 1 missing | 0 up to 22 houses |
| New desk layout broke the sideways phone: text and a card off the screen | used under 600 px of height | old column there | 6 kinds | 0 |
| Plus and minus at the limit did nothing | never dimmed | dimmed at the limit | silent | dimmed |
| A dead button or coin touched again did nothing seen | same line written again | the line jumps at each answer | silent | seen |

Numbers, `node qa/hunt.cjs` (6 screens, turned in play, every button and window, 1 to 22 houses, end screen on 6 sizes): old page 19 kinds of fault, new page 0. The page moved under the hunt (other worker); after the merge 10 new kinds, all repaired, 0. Whole games `play-test.js` (375x553 3d and flat, 874x402, 402x874 first game, 1366x768): see below. rules-test 181 passed.
Green already: no page error, no file missing, table equal to the engine, no house in a house, no person in a house, never a question without something lit.

## PICTURES
1-sideways.jpg | choosing a plan, sideways phone, before then after | before: all words 9 px; after: cards still tall and mostly empty wood (looks job)
2-end.jpg | game over, 375x553, before then after | before: no way on; after: nothing wrong seen in the buttons, globe more covered than before

## Playbook
| rule | answer | proof |
|---|---|---|
| 1 skills | yes | karpathy, ponytail, i-have-adhd read before the work |
| 2 owner's thing first | does not apply | no picture from the owner for this game |
| 3 four laws | yes | "what next": hunt fails on a question with nothing lit; rules unchanged |
| 4 measure first | yes | 19 kinds before, 0 after, same script |
| 5 no trick | yes | layout and button states repaired; price hidden only on built houses, where it says nothing |
| 6 machine speed | yes | hunt about 50 s, four cores |
| 7 loops | does not apply | no mark given |
| 8 faults first | yes | this report |
| 9 3D method | does not apply | no look work |
| 10 order of look | does not apply | no look work |
| 11 twelve passes | does not apply | no look work |
| 12 no flat colour | does not apply | no look work |
| 13 references | does not apply | no look work |
| 14 weight | does not apply | no movement changed |
| 15 buttons answer | yes | dead buttons now answer, hunt checks every touch |
