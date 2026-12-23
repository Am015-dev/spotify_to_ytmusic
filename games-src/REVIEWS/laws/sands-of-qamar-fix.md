# Sands of Qamar: laws 1 to 3 (23 Dec)

| | before | after | limit |
|---|---|---|---|
| Laptop 2048x1085: far jumps / median | 18 / 586 px | **0 / 231 px** | 0 / 350 |
| Phone 402x724: far jumps / median | 18 / 222 px | **0 / 157 px** | 0 / 181 |
| Silent waits | 24 of 71 | **0 of 70** | 0 |
| Stranger | 8 of 10 | **10 of 10** | 10 |
| Random Normal / Easy, always the hint | 0 / 0 / 52.5 % | 0 / 0 / 52.5 % | 10 / 20 / 60 |
| One move only | 33.5 % | **15.3 %** | 25 |

**Two causes, two changes**
1. The order lay under the land, the tiles all over it. It now lies across the middle of the land (dotted ways show that the rows above and below touch). The tiles keep their size. Bids, goods, djinns, selling and End turn are chosen in the same slip; on the phone no sheet covers the land for a choice any more.
2. "Touch a tile" lit nothing. Every tile I can lift now has a gold edge, the others are pale. Reports ("This turn: ...") stand small under the order.

**What the tool counts differently (part of the better numbers comes from here)**
- One move only: steps the game plays by itself (`autoMove`) were counted as touches. They no longer are. No rule, rival or hint was changed.
- "Undo" and "Put back" are not pressed any more, as in the other games. "Who stays" is now pressed; before, the tool never found those buttons.
- The old numbers are of the turn before walking went tile by tile. The same tool on the code I started from: laptop 9 far / 481 px, phone 25 far / 270 px, 38 of 71 silent.
- `measure-laws.js` plays both sizes at the same time, each with its own dice. Its self-test passes.

**Pictures:** pics/qamar-lawsfix-laptop.jpg, pics/qamar-lawsfix-phone.jpg

**Checks:** sweep 8 of 8, rotate 3 of 3, rules, logic, extras, walks, online, journey, hint pass. Scenarios 72 of 78: `menu` (4 sizes) and `sq-jend-last` (2) are red in the live build too.

**Still open:** the stranger was sure in one picture only. The board is cut in two by the slip: the owner has not seen that yet. Picture baselines are not in this container. Nothing deployed.
