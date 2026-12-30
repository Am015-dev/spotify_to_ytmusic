# Crown City Smash: the owner's old fault

"log, how to play and menu are unreadable" (22 Dec): **repaired, not yet published** (scene `cc-help`, red on the current code, green now). Log and menu were already gone; the how-to-play card was still there.

## Faults first
- Still there on the live page until published: the bulb's card "How a turn works" runs five numbered steps into one paragraph. Cause: the text has one step a line, the card (`shell/gx-help.css`) drops line breaks. Repair: one rule in `kot/panels.css`.
- Not repaired (not his complaint): 6 scene runs fail with and without this change: `cc-art` (phone, phone-s), `menu`, `cc-end-turn`, `cc-camp-twist`, `cc-boxes` (phone-s).
- `panel-check.js` marks 1 fault, before and after: the menu has 7 entries (limit 6). Every entry reads.
- For the shared files: `.gxh-rules .gxh-rx{white-space:pre-line}` belongs in `shell/gx-help.css` if other games write one step a line.

## Parts of the complaint
| part | result | check |
|---|---|---|
| log | gone | `panel-check.js`: 0 low contrast, 0 small text, 0 on texture, 402 and 2048; pictures 3, 8 |
| menu | gone | same check, lowest contrast of all panels 8.1:1; picture 4 |
| how to play: rules book | gone | same check; picture 7 |
| how to play: turn card | repaired | scene `cc-help`, step per line, phone and phone-s; pictures 5, 6 |

Looked for on the pictures (1.6): covered, tinted, doubled or cut text: none seen on title, first screen, log, menu, rules.
Tests: `panels-test.js` pass; scenes 24 passed, 6 failed, the same 6 without the change. `measure-laws.js` not run: table and turn not changed.

## The 15 rules
| rule | yes / no / does not apply | proof |
|---|---|---|
| 1 skills first | yes | karpathy, ponytail, fun-game-design, i-have-adhd read |
| 2 his words first | yes | turn card before and after, pictures 5 and 6, same phone |
| 3 four laws | yes | style change only; no rule, table or turn touched |
| 4 measure, change, measure | yes | `cc-help` red without the style rule, green with it |
| 5 no trick | yes | line breaks already in the text are now shown |
| 6 tests at machine speed | yes | scene set about 1 minute; phone runs at 390x763 and 375x553, pictures at 402x874 iPhone |
| 7 rule against loops | does not apply | one round |
| 8 reports faults first | yes | this file |
| 9 3D method | does not apply | no 3D work |
| 10 camera before surfaces | does not apply | no 3D work |
| 11 twelve passes | does not apply | no 3D work |
| 12 no flat or plain things | does not apply | no 3D work |
| 13 references of real games | does not apply | no 3D work |
| 14 weight | does not apply | nothing moves differently |
| 15 buttons answer | does not apply | no button changed |

## PICTURES
1-title.jpg | title, live | nothing
2-first.jpg | first screen after Play now, live | nothing
3-log.jpg | log after one round, phone | nothing unreadable; start-of-game lines are indented further than their heading
4-menu.jpg | menu, phone | seven entries
5-turn-card-live.jpg | turn card, live | five steps run into one paragraph
6-turn-card-after.jpg | turn card, repaired | one step a line
7-rules-book.jpg | rules book first page, phone | nothing
8-log-2048.jpg | log at 2048x1146 | small but readable, on plain ground
