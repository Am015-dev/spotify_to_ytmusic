# Hoardbreakers, old faults (30 Dec)

- "the inventory looks like a spreadsheet" (22 Dec): gone. Phone hero sheet and laptop table show things (pack, shield, flasks, named items), no rows (phone-hero-sheet.jpg). Left over: worn things (helm, boots, amulet, sword) are listed as things but NOT drawn on the hero.
- "not readable" (30 Dec, asked for every game): repaired, by `node read-test.js` (red on live, green now). Phone cards were 1.1 to 3.3:1 (the multiply layer of src/worn.css lay over the hand, plus a second dimming); laptop cards and shield name 2.5 to 4.4:1; setup plates 3.9 to 4.4:1.
- Found while looking, "nothing missing": repaired, by `node read-test.js`. The 4th and 5th thing in the pack were painted over by its front pockets (0 % seen on live).
- The multiply layer lies over text: on live yes (phone hand). Now no card, line or pile lies under it; the outlined heart numbers at the hero's picture still do (4.4:1 measured, dark outline round them).

Other checks: own test set: look, rules, box, cards, dusk, first, count pass; adv-test (1 of 22: "goal got 25 want 26") and decks-test.3 (9 of 93) fail, they load none of the three changed files. Scenes phone + phone-s: 11 of 12; hb-edge on phone-s "the open edge covered by #goal", the same on live, not repaired. New scene `?scn=hb-pack`. measure-laws not run: no control moved. No shared file touched. Not published.

| rule | yes/no | proof |
|---|---|---|
| 1 | yes | skills karpathy-guidelines, ponytail, fun-game-design loaded; i-have-adhd followed for the report |
| 2 | yes | the pack and the lower third repaired first, same phone 402x874 |
| 3 | yes | no control, rule or order changed; missing pack things now seen |
| 4 | yes | contrast and pixels measured before and after by read-test.js |
| 5 | yes | cause repaired (layer order, dimming), nothing hidden |
| 6 | yes | turbo.js, scenes, iPhone name and touch; read-test about 70 s |
| 7 | yes | one round of change |
| 8 | yes | faults first above |
| 9 | does not apply | no 3D work |
| 10 | does not apply | no 3D work |
| 11 | does not apply | no 3D work |
| 12 | does not apply | no 3D work |
| 13 | does not apply | no 3D work |
| 14 | does not apply | nothing that moves was changed |
| 15 | does not apply | no button or pick-up added |

## PICTURES
- after-phone-turn.jpg | phone, first turn, full pack | cards readable; hero at the lower left shows none of the worn things
- after-desk-pack.jpg | laptop, same moment | two lower things in the pockets are small and thin (wand, picks)
- phone-hero-sheet.jpg | phone, hero and pack opened | big hero without helm, boots, amulet
