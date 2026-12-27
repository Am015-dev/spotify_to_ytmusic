# Nine Sleepers: the newcomer's 21 faults, 27 Dec 2026
**1 to 19 and 21 are fixed. 20 is fixed except the page count "1 of 42". Each fault from 1 to 10 was looked at in both sizes, 402x724 and 2048x1085. Not published.**
Proof of 2, 200 games, 2 players, Beginner, same 200 seeds: old bulb 114 won, teammates' own choice in my seat 153, **new bulb 159** (79.5 %).
Tests on the final code: rules 238 of 238, scenarios 117 of 117 (2 new), end window 8 of 8, guard ok, whole games by taps in both sizes. Earlier the same day: Journey 6868 of 6868, chapters B, D and F by taps.
**For the coordinator:** law 3 wants "always the hint wins" at 60 % or less (`scripts/laws.py`). A bulb as good as the teammates is above that on purpose. laws.json is not measured again.
Not tested: a real phone, sound, 4 players on the page. The long win-rate sweep of rules-test.js (it only reports rates for the teammates) had not ended at hand-in. Rules and content/*.json are untouched. The advice texts are in the new file `src/advice.js`.
Pictures: 1 and 4 the end, 2 the warning and the power card, 3 the Gem and the Star, 5 laptop.

| # | Fixed | How |
|---|---|---|
| 1 | yes, own commit | The last move is told, "Go on" is there, then the end window |
| 2 | yes | The bulb makes the move a teammate would make in my place. It sees no hidden card |
| 3 | yes | While Wren has 0 cards the warning stays with a card picked, and "Give Wren" is the first button. If a move wins at once, the line says so |
| 4 | yes | The use of a power card comes first, then "Drop in River". The card that takes River cards and the free Gem each have a small window to choose |
| 5 | yes | The stone shows the move Wren would make now, and Wren tends to keep to it. Kept on 76 % of turns (was 24 %), another row 14 % (was 46 %) |
| 6 | yes | The strip and the line name the open Star with the fewest steps. The Any row shows "3/4" |
| 7 | yes | "1, 5 and 9 win a Star: wake a Sleeper first." |
| 8 | yes | Each button says "stops 6, wins a Star". With more than two on a phone a star stands for the words |
| 9 | yes | (a) only curses without a Gem count, (b) no wrong reason for a Star, (c) Favors are named when Wren first has 2 cards and not again as "New", (d) cards being paid count |
| 10 | yes | "Teammates' moves: wait for my tap?", after a teammate's move, before my turn |
| 11 | yes | The button comes from 1 card down. At 2 cards the bulb gives in 0 of 275 cases. After a tap on the bulb the button stays if the advice is to give |
| 12 | yes | No gift from a seat with 3 cards or fewer, unless the other has none. No gift to a seat with more than 3 |
| 13 | yes | Every hint has a reason: room left, who wakes, which curse, how far the River is |
| 14 | yes | The line says why to place a stone. The bulb also answers there, at the choice of who wakes and at the choice for the Gem |
| 15 | yes | "Any row" in the Star list, captions and end window. "Bottom row" stays where its rule changes |
| 16 | yes | "None fits a row: only Wren can help now." |
| 17 | yes | At the first card of the longer row: "it is one space longer than before" |
| 18 | yes | The neighbour rule is the first tip after the first turn. A card that fits a row when turned says so |
| 19 | yes | From the fourth round on the line names the next Star |
| 20 | partly | The goal stands once, and the first rules page explains the Last Light. "1 of 42" comes from the rules kit of all games (`shell/gx-rules.js`), not mine to change. The board still says "Last": two words do not fit on a phone |
| 21 | yes | "Title screen" in the end window. After closing it the line keeps a button "Result" |

Karpathy: plan=21 faults, verified=1 to 19 and 21, 20 in part, untraced changes=none
