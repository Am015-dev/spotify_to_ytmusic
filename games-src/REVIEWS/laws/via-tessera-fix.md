# Via Tessera: laws 1 to 3 (23 Dec)

| | before | after | limit |
|---|---|---|---|
| Laptop 2048x1085: far jumps / median | 19 / 386 px | **0 / 304 px** (longest 689) | 0 / 350 |
| Phone 402x724: far jumps / median | 4 / 173 px | **0 / 166 px** (longest 283) | 0 / 181 |
| Silent waits | 16 of 71 | **0 of 71** | 0 |
| Stranger | not shown | **10 of 10** (9 sure, 1 half sure) | 10 |
| Random Normal / Easy, always the hint | 0 / 0 / 52.5 % | not played again: rules, rival and hint unchanged | 10 / 20 / 60 |
| One move only | 19.5 % | same | 25 |

**Three causes, three changes**
1. The order stood at the left end of its bar, its buttons at the right end. Now order and button lie together in the middle, right over the hand. On a tall laptop screen the cards are bigger, so the bar lies nearer to the map (the map is about 9 % smaller).
2. Reports and card texts stood where the order belongs. Now the big line is always the order ("Play Trader, or pick another", "Tap to go on"); what the card does or the rival did stands small under it, and a lit button "Go on" waits beside it.
3. The hand never showed when it can be played. Now cards I can play have a gold edge, the others are dimmed. Phone: the map comes down a little when I choose on it, so the top regions lie near the order.

Also: Caput glowed for the Herald but did not answer a tap (buttons ask, so it no longer glows); the card tip no longer covers the Play button.

**What the tool counts differently (part of the better numbers comes from here)**
- The cards I can play are now found by their gold edge. "Go on" counts as a wait of mine; "Skip to my turn" while the rival still moves does not. The Forum window is read as a window.
- With one rival, "Skip to my turn" is gone while "Go on" waits. With more rivals it is there.
- After the measurement only two things changed: "Stops with + let you build" (the stranger read "A + stop" as a name) and the place of the card tip.

**Pictures:** ![laptop](pics/via-tessera-fix-laptop.jpg) ![phone](pics/via-tessera-fix-phone.jpg)

**Checks:** lessons at both sizes, a whole game by taps at both sizes, 696 checks of the extras pass. Scenarios phone 7 of 7, 1366x768 5 of 7: `menu` and `vt-market` are red in the live build too. `play-check`: one red, the score sheet with 5 players is 6 px too wide; its style was not touched, the old build was not run.

**Still open:** the ship or cart that is moving has a faint ring (stranger, picture 10). With 1366x768 the numbers were not measured, only looked at. Nothing deployed.
