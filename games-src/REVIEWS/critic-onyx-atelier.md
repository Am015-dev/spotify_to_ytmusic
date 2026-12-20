# G3 vision critic: onyx-atelier
Shots: 2048x1146 and 390x763 of title, ?scn=oa-board, ?scn=oa-zoom (decision), ?scn=oa-result. Staged build, served over http, no page errors.

## Scores (pass bar: every row >= 7, no HIGH)
| Row | Score |
|---|---|
| Layout | 7 |
| Legibility | 6 |
| Clarity of state | 7 |
| Feel | 8 |
| Phone | 7 |

**Verdict: FAIL on Legibility (6).** No HIGH defect. Fix the two MED defects below and it passes.

## Defects
1. MED, PC legibility: secondary text is about 13-14px at 2048 wide (UI-BAR rule 1 wants >= 16px at >= 1024). Seen on: "Patrons" label, "Refill / Bag 0 - rival +1 Favour", "Favours in supply / Bag 0 gems", the rival and player stat chips ("0/20 pts", "Kept 0/3"), gem counts under the gem chips. Fix: set these to min 16px on wide, and bump the stat chips to 16-17px. "Kept 0/3" in the player bar is also dimmed (grey on near-black): use the normal text colour.
2. MED, PC layout: the board is a fixed-width left column with a dead band between the rival bar and the top jewel row (about 90px) and ~40px below the bottom row. The right column has about 140px of empty space between Patrons and the gem grid, and the same again above Refill. Fix: stretch the jewel pyramid to fill the height between the two player bars (scale cards up to ~230px wide) and centre the gem grid vertically in its column, or enlarge it. Cards are only ~200x260 on a 1146px screen, so the Market is not "large".
3. LOW, phone title: a thin horizontal rule from the background art cuts across the screen between "Story" and "Learn to play" (y about 511), which reads as a stray line. Fix: stop the art at the button stack or fade it under the buttons.
4. LOW, phone board: the Market is hidden behind a bottom tab, so the opening screen only shows the gem grid and 4 tabs. The tabs are clear and tappable, but the jewels you are playing for are one tap away. Fix: show a one-line "Market: 12 jewels, 3 you can buy" count on the Market tab. This is a nit.
5. LOW, phone legibility: "Bag 0 - rival +1 Favour" is about 12px (below the 13px phone floor). The dimmed "0/3" in the "You" chip is low contrast. Fix: 13px minimum, normal text colour.
6. LOW, zoom (PC): the dim overlay is heavy and the sheet sits over the bottom jewel row and the player gem bar. The decision stays clear (cost chips, "short 4 gems", Buy greyed, Keep +1 Gold). Fix: none needed. Optionally add the player's gem counts inside the sheet so the player does not need the hidden bar.
7. NOTE, result: ?scn=oa-result shows 0 in every row (Points, Crowns, Jewels, Patrons, Best colour) next to "You reached 10 crowns". This is the scenario fixture, not the real flow, so I could not judge a real score state. Fix: have the fixture fill real numbers (10 crowns, plus points and jewels), so a regression in the score table would show up. The layout itself is clean on both sizes: a clear headline, a table, Play again (primary) and Menu.

## What works (keep)
- Title: strong type, one primary button, segmented difficulty. The gem row and the gold art are coherent.
- Board: gem colours are distinct, glow marks takeable gems, jewel cards have clear cost chips and crowns. The look is consistent.
- Phone: nothing is cut off, targets are large, and the result and zoom sheets are readable.
