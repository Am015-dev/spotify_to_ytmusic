# Rampart & Vine: laws 1 to 3 (23 Dec)

| | before | after | limit |
|---|---|---|---|
| Laptop 2048x1085: far jumps / median | 16 / 578 px | **0 / 253 px** (longest 663) | 0 / 350 |
| Phone 402x724: far jumps / median | 20 / 284 px | **0 / 161 px** (longest 353) | 0 / 181 |
| Waits without a clear order or a lit thing | 0 of 74 | **0 of 70** | 0 |
| Stranger | not measured | **10 of 10** (3 of them a guess) | 10 |
| Random Normal / Easy, always the hint (two players) | 0 / 2.5 / 42.5 % | not run again: rival and hint are unchanged | 10 / 20 / 60 |

"Before" was measured at 2048x1146 and with an older map entry; "after" at 2048x1085.

**One cause, two changes**
1. The order stood at the top, the tile at the bottom. The order now lies on the tray, and the valley right above it, no farther than one look. On a phone held sideways it stays at the top.
2. Turn, Place here and Skip lie at the tile they belong to, no longer in the tray.

Also: on the laptop a question of an extra no longer moves the map when its tiles are in view. About 20 lines of the extras that asked or reported are orders now ("Pick who comes home.").

**The hint at three players**
- 40 of 40 was not reproduced on Normal: with all extras the hint won **4 of 20**, without extras 13 of 40, with three extras 6 of 40.
- Against two **Easy** rivals with all extras it won **14 of 14**. That is most likely where 40 of 40 came from. The law measures Normal, so nothing was changed. The Play button starts on Easy.

**What the tool counts differently:** the map entry now knows the lit spots and the buttons of the extras (gold bar, shadow helper, market) and "Place here". Without them it stood still at the gold bar.

**Law 4, coverage.json:** 10 half built boxes can be switched on, so they say offered true; "Shrines, sieges and blank tiles" has no switch, so false. "Royal messengers" is off and marked "Not finished yet", but it can be switched on: true. Law 4 therefore stays red until the open rows are closed or those boxes are taken out of the list.

**Still red or open**
- A whole base game (105 touches, before the last small camera change): phone 13 of 181 distances too far, longest 425 px, median 195; laptop 2 of 149, longest 770 px. Late in the game the valley is bigger than one look.
- The stranger did not know what the shadow helper is, and found the last river square small. "Put a second bar beside it" was unclear: it now says "Put the second bar on a lit tile." (words only, after the measurement).
- On the phone the two buttons cover tiles beside the chosen square.
- Red before and after, not touched: `sweep.js` (stops at the gold bar), `show-test`, `tut-walk-test`: they do not know that the extras are on. In one busy run two sweep games also timed out on Play; alone, Play answered at both sizes.
- Pass: logic 71 of 71, rotate, lessons, coach, drag, sling. All but logic ran before the last camera, wording and button height changes.
- Scenario checks at six sizes: the zoom check was red through my button height, fixed, green again at five sizes (1920 not seen to the end). Still red: `menu` and `ui-start` at 375x553, both about the title card (its frame, it scrolls); not touched and not compared with the old build. `story-scene` came out red and green by turns at the wide sizes, cause not found. Picture comparisons are red too, reason not read.
- Not run: the extras' own tests. Nothing deployed.

![laptop](pics/rampart-and-vine-fix-laptop.jpg) ![phone](pics/rampart-and-vine-fix-phone.jpg)
