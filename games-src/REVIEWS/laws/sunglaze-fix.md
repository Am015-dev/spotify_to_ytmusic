# Sunglaze: laws 1 to 3 (23 Dec)

| | before | after | limit |
|---|---|---|---|
| Laptop 2048x1085: far jumps / median | 1 / 330 px | **0 / 195 px** (longest 561) | 0 / 350 |
| Phone 402x724: far jumps / median | 5 / 197 px | **0 / 127 px** (longest 277) | 0 / 181 |
| Silent waits | 0 of 70 | **0 of 70** | 0 |
| Stranger | not shown | **10 of 10** (7 sure, 3 half sure) | 10 |
| Random Normal / Easy, always the hint | 0 / 0 / 35 % | not played again: rules, rival and hint unchanged | 10 / 20 / 60 |
| One move only | 3 % | same | 25 |

**One cause, one change**
All six far jumps were the same: a tile from a top kiln, then the floor row at the very bottom. The floor is now an answer beside the question: once a colour is taken, "Floor −2" stands next to "Tap a glowing rack", with what it costs.
On the phone the report of the rival's move steps aside while a colour is in the hand; the line has room for one sentence and the buttons.

**What the tool counts differently (most of the better numbers comes from here)**
- The tool now presses the Floor button, not the floor row. The row has lost its red glow but still takes a tap or a dropped tile, so the long way exists for those who want it.
- Phone: from a kiln in the top row to rack 5 is still about 380 to 480 px. It did not come up in the last run; in the run before the change it came up once (375 px). Another game can show it again. Cure: smaller kilns or racks, which makes the tiles harder to touch, so I left it.

**Pictures:** ![laptop](pics/sunglaze-fix-laptop.jpg) ![phone](pics/sunglaze-fix-phone.jpg)

**Checks:** sweep quick set 2,170 checks, 0 wrong; lessons at two sizes; extras 46 of 46; scenarios 31 of 31 (phone and 1366x768).
`lay-bf` and `click-phone` stop before the first move: `lay-bf` waits for a story button that is not there, `click-phone` taps something that is not there. Not repaired; the old build was not run.

**Still open:** the stranger was half sure at "Send blue: tap a glowing kiln": nothing says that the round plates are the kilns. Nothing deployed.
