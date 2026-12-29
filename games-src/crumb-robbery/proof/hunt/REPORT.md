# Crumb Robbery: hunt (29 Dec)
Not passed, first: one fault is still open and one stand-still was seen once (OPEN.md). Not checked: a real phone, sound, the painted loot and cat (only the robbers' places are read), the run of a round while it moves (checked only when I am asked for something).

| Fault | Cause | Repaired | Before | After |
|---|---|---|---|---|
| Short phone: lowest car and its robbers behind the line | headroom kept for robbers on the roof although nobody is there | headroom follows who stands on a roof | whole car hidden | visible; see OPEN.md |
| Sideways phone: scene reaches under the line | 20 px allowed below the line top | none under 500 px of height | robbers behind words | 0 |
| "You: planned" tag under the top plank (roof) | tag always above the head | beside the robber, never above the plank's edge | hidden | 0 |
| Answer for the lowest car lay under the desk, could not be touched | box of the car goes on behind the desk | box ends above the desk | touch lost | touchable |
| Six cards: "Whistle" cut; two seats, nine cards: cut | one name size for any card width | name follows the card, never under 11.5 px | cut | 0 |
| Short phone: what a card does was cut mid-sentence | card panel higher than its box | smaller words and picture there | cut | whole |
| Short phone, New game: my raccoon's power under "Play" | sheet too tall | tighter sheet there | hidden | in sight |
| Small phone: "Where the crumbs came from" ran off the sheet | table wider than the sheet | narrower table under 420 px | off the screen | 295 of 335 px |

Numbers, `node qa/hunt.cjs`: six screens turned in play, cards, menus, windows. 30 minutes of play time on the last runs (12 seeds of 150 s): one kind of fault left, the one in OPEN.md. rules-test 75 passed. Whole games `tools/play.js` (402x670 first, 375x553, 874x402 first): no faults.
Fewer than ten faults found, so the proof is the play time above.

## PICTURES
1-short.jpg | first plan, 375x553, before then after | before: my car behind the line; after: nothing wrong seen at the car, the engine stands close to the top plank
2-result.jpg | end of a game, 375x553 | the train is nearly wholly under the window; nothing cut

## Playbook
| rule | answer | proof |
|---|---|---|
| 1 skills | yes | karpathy, ponytail, i-have-adhd read before the work |
| 2 owner's thing first | does not apply | no picture from the owner for this game |
| 3 four laws | yes | hunt fails on a question with nothing to touch; rules unchanged |
| 4 measure first | yes | faults counted by the same script before and after |
| 5 no trick | yes | layout repaired; nothing removed |
| 6 machine speed | no | one hunt run is about 55 s; the 30 minute proof runs longer than a minute on purpose |
| 7 loops | does not apply | no mark given |
| 8 faults first | yes | this report |
| 9 3D method | does not apply | no look work |
| 10 order of look | does not apply | no look work |
| 11 twelve passes | does not apply | no look work |
| 12 no flat colour | does not apply | no look work |
| 13 references | does not apply | no look work |
| 14 weight | does not apply | no movement changed |
| 15 buttons answer | yes | hunt checks that every touch changes the page |
