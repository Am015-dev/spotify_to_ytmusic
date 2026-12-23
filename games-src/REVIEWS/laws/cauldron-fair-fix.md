# Cauldron Fair: laws 1 to 3 (23 Dec, measured on the commit in laws.json)

| | before | after | limit |
|---|---|---|---|
| Laptop 2048x1085: far jumps / median | 28 / 722 px | **1 / 296 px** (longest 739) | 0 / 350 |
| Phone 402x724: far jumps / median | 5 / 189 px | **0 / 165 px** (longest 350) | 0 / 181 |
| Unclear waits | 23 of 71 | **0 of 70** | 0 |
| Stranger | not asked | **10 of 10** (first read 9, see below) | 10 |
| Random Normal / Easy | 0 / 0 % | 0 / 0 % | 10 / 20 |
| Always the hint | 62.5 % of 40 games | 51 % of 200 games, hint and rival not changed | 60 |
| One move only | 9.5 % | 9.2 % | 25 |

**Two causes, two changes**
1. Laptop: the order stood in the left corner, Draw and Stop ran across the whole screen, questions opened at the top right. Now order, white chips, Draw and Stop stand in one block under the pot, and a question opens on that block, as on the phone.
2. The shop: order, bag and buttons lay under all the stalls. Now they lie across the middle of the stalls. The laptop's stalls are smaller for it (chips 88 px instead of 110).

**Words:** titles and reports stood where the order should be. Every question is an order now. "Points or shopping" after an explosion had no line at all on the table; it has one. A patient is one big button.

**Still red: one jump on the laptop (739 px).** Two chips in opposite corners of the shop. Only still smaller stalls would remove it; I left the look alone.

**What the numbers do not say**
- The search words of the tool were sharpened between the two measurements: a window's title counted as its order before, now the sentence under it counts. Part of the 23 unclear waits was that.
- The hint's 62.5 % was chance of 40 games: 400 games on the old build gave 52 %.
- The shop's line for a chip not yet on sale was reworded after the last measurement; a second stranger read it right.
- "A Penny's Worth" offers up to 40 answers. On the phone that list still has to be scrolled.
- 1366x768 keeps the old shop: the block would have cut the prices.

**Checks:** scenarios 26 of 27; `menu` on the small phone is red in the old build too. Aunts 48 of 48, distillers 40 of 40, extras page 42 of 42, a whole game by taps on phone and laptop. Red before and after: `drag-test`, `lessons-test` (over its 60 s here), `overlap-test`. `hud-test pc` looks for a Log button the laptop does not have. Nothing deployed.

![laptop](pics/cauldron-fair-fix-laptop.jpg) ![phone](pics/cauldron-fair-fix-phone.jpg)
