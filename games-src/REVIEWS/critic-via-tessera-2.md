# G3 vision critic round 2: Via Tessera (staged build, Chromium, http)

Shots: 2048x1146 and 390x763 of title, `?scn=vt-board`, `?scn=vt-market`, `?scn=vt-result`. DOM check: no horizontal overflow, 0 page errors in all 8 shots.

## Scores (bar: every row >= 7, no HIGH)
| Row | R1 | R2 |
|---|---|---|
| layout | 6 | 6 |
| legibility | 6 | 6 |
| clarity of state | 7 | 7 |
| feel | 7 | 7 |
| phone | 6 | 6 |

**Verdict: FAIL** (layout, legibility, phone below 7). No HIGH defect. Real progress on 5 of 9 round-1 items, but label collisions and the small phone map are the same score drivers as before.

## Round-1 defect status
1. Phone map crop: **FIXED** (whole map width now fits at 390). New problem: see D1 below, the map is now only ~230px tall.
2. City label collisions: **NOT FIXED** (PC: VII CARPIA sits on Somesa's disc, VIII THESSIA on Illyra, XII NILORA overlaps Pharia and its piece stack; phone: Thamesa/Rhenum, Iscadun/Alpina, Brigo, Pharia/Nilopolis overlap).
3. Phone hand cards without names: **FIXED** (names show on all seven cards; Herald is clipped by the next card, see D3).
4. Phone buy sheet covers map: **FIXED** (sheet ~55% of height, map strip and "Buy up to 2 cards" stay visible). New problem: D2.
5. PC buy sheet hides Undo/Done: **FIXED** (Undo, Market and Done sit above the sheet and are fully visible).
6. "layed" discard label: **FIXED** (chip reads "Discard 2").
7. Hand cut by store bar: **FIXED** on PC and phone result (hand clears the bar).
8. PC title block: **PARTLY** (block is centered, but the right column still has ~300px empty above the tagline, and the "Via Tessera" name sits on the map art, not above the tagline).
9. PC dead bands: **NOT FIXED** (map still stops at x 270..1780 of 2048, ~270px dark band left and ~270px right of it holds only the market panel).

## Defects
D1 MED phone board: map is ~230px tall; ~110px dead dark band above it and ~60px below, labels at ~11px. Fix: when the map fits by width, fit by height too: let the map pane flex to fill the space between the chips row and the hand (min-height 0, height calc(100% - hand)), and move the Lessons pill into the top chip row so the map can start at y~190.
D2 MED phone market: the second row of cards in the buy sheet is clipped (Tinker, Builder, Potter lose their cost chips and text) and the status text "8 cards left in the deck" collides with the sticky Done buying button. Fix: make the sheet body scroll with padding-bottom equal to the Done button height, or shrink card tiles to 3 per row at 390 so all 6 fit.
D3 MED label collisions (PC and phone), as round-1 item 2. Fix: in the label placer test each box against all label boxes and city discs, try below/above/right/left, hide the lower-priority label on a miss and show it on tap; district labels (I..XII) should prefer the side away from the nearest disc.
D4 LOW phone: Herald in the hand fan is half hidden. Fix: reduce overlap by ~8px at 390 or order the fan so the newest card is on top left.
D5 LOW PC title: empty top half of right column. Fix: place the game name above the tagline in the right column, and use the art side for the map alone.
D6 LOW PC board: ~270px dead dark bands. Fix: let the map pane scale to full width minus the market column (max ~1850px), or recenter the board between the player panel and market.
D7 LOW PC market sheet still covers the lower fifth of the map (Leptara to Nilopolis). Acceptable since Undo/Done are visible; docking the sheet into the right column would remove it.

## Good
Title is clean with one primary button (phone title is very good). Phone board now shows the whole map and named cards. PC buy sheet is readable, with costs under each card and a clear "2 cards, 5 coins left" line. Result screen is clean on both sizes: per-patron rows, one primary Play again, hand and bar no longer clipped.

## To pass
Fix D1, D2, D3 (all MED). With those done layout, legibility and phone should reach 7.
