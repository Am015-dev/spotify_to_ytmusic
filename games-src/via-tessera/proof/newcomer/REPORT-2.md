# Via Tessera: second newcomer test, 27 Dec

Live page, laptop 1366x768, real clicks, each chosen from a screenshot, no rules or source read before playing. Lessons 1 and 2, then one full 2-player base game (level Normal) to the end, about 14 minutes: lost 50 to 78. No page error seen. No code changed. The repairs' code places were looked up afterwards.

## Faults, worst first
| # | Where | What I saw | Smallest repair | Picture |
|--:|---|---|---|---|
| 1 | Rival's turn line | "Rival plays Potter. Your brick cities make brick: +1 brick". I got nothing; the rival did. Also "Rival plays Herald. Take your played cards back: +5 coins". I read both as mine. | `ui2.js:335`: for another player turn the card's "Your"/"your" into "Their"/"their", or drop the card text and show only what changed. | r2-1 |
| 2 | My last turn | The market was empty, the line said only "Your turn: pick a card". No "last turn" 3 s after "Go on"; the code shows it as a short toast (`ui2.js:320`). | While it is the last turn, make the prompt read "Last turn: pick a card". | r2-2 |
| 3 | End of game | "Rival buys the Presser card ... +14 points": 7 of them are the Laurel, not said until the result table. | Add "takes the Laurel +7" to that line. | |
| 4 | My score | It fell from 48 to 47 when I bought a card. Hearth counts goods and coins, but nothing said so at that moment. | Say "Hearth -1 (you spent goods)" in the line for the buy. | |
| 5 | Hand of 9 to 14 cards | Cards shrink to narrow slivers with tiny text, change order after a Herald and move under the pointer. | Group equal cards with "x2", keep a fixed order. | r2-2 |
| 6 | Card tooltip | "Trader ... Right-click for details" stays over the map and its cities after the hand has moved. | Hide the tooltip on every redraw. | |
| 7 | Regions after producing | A region sign turns into a coin with "1" or "2", and stops show yellow numbers. Nothing on the map says these are coins to gain. | Write "+2 coins" or add a coin ring to the number. | |
| 8 | Governor | "Taxes +N" sits where "Produce" appears once a region is chosen. I meant Produce and took Taxes. | Keep Taxes in one fixed place to the right. | |
| 9 | Trade and market sheets | They reach the bottom edge and hide hand and goods; the prompt bar floats across the map with a second "Trade" button. | One button only, and lift the sheet 12 px. | |
| 10 | Result table | "3 (1x3)" beside "3 (2)" for Owl: I could not tell how Owl is counted. | Write every row as "cards x value". | |

## The old report (REPORT.md)
| Old | Now | How I know |
|--:|---|---|
| 1 Produce promises too much | gone | code: the line counts free room; fish market not replayed |
| 2 nowhere to go after a lesson | gone | live: "Play a real game" |
| 3 Envoy with nothing to copy | gone | code: warns before play |
| 4 "paies" | gone | code |
| 5 fish sums | gone | code: both stalls named; not replayed |
| 6 no reason for the end | reason gone as a fault | live: "Rival bought the last card". The last-turn notice is still weak (fault 2) |
| 7 fish market direction | gone | code; not replayed |
| 8 second tap cancels | gone | code |
| 9 fish market card texts | gone | code |
| 10 all extras on | gone | live: base box first |
| 11 title and level | title gone | live; level after lessons not checked |
| 12 "1 tools", "roof prices" | "1 tool" gone | live; the other not checked |

Remaining from the old report: only the weak last-turn notice.
