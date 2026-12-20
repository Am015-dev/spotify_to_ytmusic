# G3 vision critic round 3: Via Tessera (staged build, Chromium, http)

Shots: 2048x1146 and 390x763 of title, `?scn=vt-board`, `?scn=vt-market`, `?scn=vt-result`. DOM check: no horizontal overflow, 0 page errors in all 8 shots.

## Scores (bar: every row >= 7, no HIGH)
| Row | R1 | R2 | R3 |
|---|---|---|---|
| layout | 6 | 6 | 7 |
| legibility | 6 | 6 | 6 |
| clarity of state | 7 | 7 | 7 |
| feel | 7 | 7 | 7 |
| phone | 6 | 6 | 6 |

**Verdict: FAIL** (legibility and phone at 6). No HIGH defect. Market sheet (D2), Herald (D4) and PC title (D5) are fixed. The phone map is still small and labels still collide.

## Round-2 defect status
- D1 phone map only ~230px tall: **NOT FIXED**. Map spans y 250..483 of 763; about 60px dark above (Lessons pill sits there) and ~75px below before the hand. Labels are ~10px and overlap.
- D2 phone buy sheet clipped / status vs Done: **FIXED**. All 6 cards show costs and text, "8 cards left" and Done buying sit on separate lines.
- D3 city label collisions: **NOT FIXED**. PC: VII CARPIA sits on Somesa's disc, XII NILORA overlaps Pharia and its pieces, Illyra overlapped by a piece, I CALEDRA touches Iscadun. Phone: Thamesa/Rhenum/Iscadun/Brigo and Nilopolis/Halysa still overlap.
- D4 Herald hidden in hand: **FIXED**. Name readable on all seven cards (phone).
- D5 PC title: **FIXED**. Name is now above the tagline in the right column (about 300px empty above it, LOW, cosmetic).
- D6 PC dead bands: **PARTLY**. Map now runs x 250..1830 with market docked right and player panel left, so bands carry content. Bottom ~120px is just the hand and bar. Accept.
- D7 PC market sheet covers map: **NOT FIXED**. Sheet still covers the lower fifth of the map (Leptara..Nilopolis) at x 665..1385, but Undo, Market and Done are visible. LOW.

## Defects
D1 MED phone board: map still ~230px tall. Fix: make the map pane flex:1 with min-height 0 between the chip row and the hand; move the Lessons pill into the top chip row; shrink the gap above the hand (map should end at y~560 and start at y~185, about 375px tall).
D3 MED label collisions (PC and phone). Fix: in the label placer test each box against all label boxes and all city discs plus piece stacks; try below, above, right, left; on a miss hide the lower-priority label (district labels first) and show it on tap. Nudge the VII CARPIA and XII NILORA labels to the side away from the nearest disc.
D7 LOW PC sheet: dock the buy sheet into the right market column, or lift it with bottom padding so it ends above y 800.
D8 LOW phone labels ~10px: set a 12px minimum label size at 390, drop district numerals on phone.

## Good
Phone buy sheet is now clean and complete. Result screens are clear on both sizes. Title is strong on both. PC board has no dead bands, with players left and market right.

## To pass
Fix D1 and D3. Legibility and phone should then reach 7.
