# Kaiten Kitchen: laws 1 to 3 (23 Dec, measured on a867c462)

| | before | after | limit |
|---|---|---|---|
| Laptop 2048x1085: far jumps / median | 0 / 223 px | **0 / 250 px** (longest 627) | 0 / 350 |
| Phone 402x724: far jumps / median | 0 / 193 px | **0 / 159 px** (longest 267) | 0 / 181 |
| Unclear waits | 4 of 62 | **0 of 70** | 0 |
| Stranger | not asked | **10 of 10** | 10 |
| Random Normal / Easy, always the hint | 0 / 5 / 25 % | the same, nothing changed there | 10 / 20 / 60 |
| One move only | 11.1 % | 11.1 % | 25 |

**What changed**
- Phone: the order stands in the middle and the dishes lie close under it. The last dishes stay where the first row lay.
- When the Twin Sticks can be used, the order names them ("Tap Sticks, or take a dish."). Before, they were lit and nobody said so.
- Laptop: my dishes stand in the middle of my tray, the usable Sticks in the middle of them, over the belt.
- After a round the line ends with an order ("Tap Next round."), and on the laptop the button lies under the score sheet.
- Laptop: short messages stand in the top bar. They lay over the names of the dishes.

**Still open**
- Laptop, two dishes with the Sticks from both ends of a full belt lie up to 780 px apart. It came up in 1 of the last 3 runs, not in the final one. Smaller dishes would fix the number and spoil the belt, so it stays.
- The stranger did not know what "Again" beside the order means (it shows the last picks once more).

**How it was measured:** new entry in laws-map.json. Rivals at the offered speed "Fast" after the first run, because a turn takes over 10 s in this container; places on the screen are the same.

**Checks:** scenarios 36 of 36 (phone, small phone, 1366x768), extras page 26 of 26, first game pass. `px-test` broke off in this container and says nothing. Nothing deployed.

![laptop](pics/kaiten-kitchen-fix-laptop.jpg) ![phone](pics/kaiten-kitchen-fix-phone.jpg)
