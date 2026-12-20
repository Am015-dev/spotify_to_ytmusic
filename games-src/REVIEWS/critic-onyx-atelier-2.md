# G3 vision critic round 2: onyx-atelier
Shots: 2048x1146 and 390x763 of title, ?scn=oa-board, ?scn=oa-zoom, ?scn=oa-result. Staged build over http, no page errors. Computed font sizes measured with a DOM script (every visible text node): at 2048 wide nothing is under 16px, at 390 nothing is under 13px. The only smaller text is the 10px "Test: ..." scenario label (test harness, not shipped UI).

## Scores (pass bar: every row >= 7, no HIGH)
| Row | Score |
|---|---|
| Layout | 7 |
| Legibility | 8 |
| Clarity of state | 7 |
| Feel | 8 |
| Phone | 8 |

**Verdict: PASS.** No HIGH defect. Two MED/LOW layout points remain.

## Round-1 defects
1. PC secondary text 13-14px: FIXED. Patrons, Refill, Favours/Bag, stat chips and gem counts all measure >= 16px. "Kept 0/3" now uses the normal text colour.
2. PC dead bands: PARTLY FIXED. The left board now fills its column (rival bar to row 1 about 23px, bottom row to player bar about 12px, cards about 225x290). The right column is NOT FIXED, see defect A.
3. Phone title stray rule: FIXED. No line between Story and Learn to play.
4. Phone Market hidden behind a tab: unchanged (nit, accepted).
5. Phone text under 13px and dim "0/3": FIXED. Measured >= 13px, chip text is normal colour.
6. Zoom sheet (PC): unchanged, fine. The decision reads clearly (cost chips, "short 4 gems", Buy greyed, Keep +1 Gold).
7. Result fixture zeros: FIXED. Points 19/3, Crowns 11/0, Jewels 8/3, Best colour 5 Diamond/1 Diamond. See defect C.

## New / remaining defects
A. MED, PC layout (was round-1 #2): the right column still has about 145px of empty space between the Patrons panel (ends y127) and the gem grid (starts y270), and about 145px between the grid (ends y855) and Refill (starts y998). The grid is 590px of a 1146px screen. Fix: make the grid taller (cells about 135px, so the grid is about 700px) and anchor it with `align-self:stretch` / `flex:1` between Patrons and Refill, or move Refill and Favours directly under the grid and give the grid the freed height.
B. LOW, clarity: player and rival stat chips ("0/10", "0/3" with a bare icon, plus the crown and gem icons) have no text label, so "0/10" next to a scroll icon and "Kept 0/3" mean different things only by icon. Fix: add a tooltip/title and, on PC, a short label ("Reserve 0/10", "Kept 0/3"). On the phone chips the "0/3" with a card icon has no label at all.
C. LOW, fixture: behind the result sheet the player and rival bars still read "0/20 pts" while the table says 19 and 3. Only the scenario fixture, but a real end state would show matching numbers. Fix: have the fixture set the bar totals too.
D. LOW, phone: opening board still shows only the gem grid and four tabs; the Market is one tap away. Fix (optional): count on the Market tab ("Market 12").

## What works (keep)
- Title (PC and phone): one primary Play button, segmented difficulty, coherent gold art; phone stack fits with no cut-offs.
- PC board: left pyramid is large and dense, gem colours distinct, cost chips readable, text 16px+.
- Phone: targets large, zoom and result sheets fully inside the screen, readable, clear primary button.
