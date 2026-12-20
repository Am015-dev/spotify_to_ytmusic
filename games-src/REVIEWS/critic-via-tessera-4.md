# G3 vision critic round 4: Via Tessera (staged build of 73fd95c3, Chromium, http)

Shots: 2048x1146 and 390x763 of title, `?scn=vt-board`, `?scn=vt-market`, `?scn=vt-result`. DOM check: no horizontal overflow, 0 page errors in all 8 shots.

## Scores (bar: every row >= 7, no HIGH)
| Row | R1 | R2 | R3 | R4 |
|---|---|---|---|---|
| layout | 6 | 6 | 7 | 7 |
| legibility | 6 | 6 | 6 | 7 |
| clarity of state | 7 | 7 | 7 | 7 |
| feel | 7 | 7 | 7 | 7 |
| phone | 6 | 6 | 6 | 7 |

**Verdict: PASS.** Every row is 7 or higher and there is no HIGH defect. D1 and D3 are fixed. Three MED/LOW items remain (below).

## Round-3 defect status
- D1 phone map only ~230px tall: **FIXED**. Map now spans y 165..525 (about 360px), starts under the chips and ends just above the hand. The Lessons pill no longer sits on it.
- D3 city label collisions: **FIXED**. Measured by getBoundingClientRect on every name label: 63 labels on PC and 26 on phone, 0 label/label overlaps. By eye, no label sits on a disc or piece on PC (VII CARPIA, XII NILORA, Illyra, I CALEDRA all clear). Phone has Caput touching Aquila (no overlap by box, about 2px gap).
- D7 PC buy sheet covers lower map: **NOT FIXED (LOW)**. Sheet spans x 665..1385, y 800..1146 and hides Leptara, Silphia and the VI NUMARA label. Undo, Market and Done stay visible above it.
- D8 phone labels ~10px: **PARTLY (LOW)**. Label CSS is 14.5px on phone, but the map is scaled so labels read about 11-12px on screen. Legible, still small. Region names are shown as plain words (no numerals) on phone, good.

## New / remaining defects
D9 MED phone board: the map is zoomed to fill the height, so about 10% is cropped at each side. Thamesa is clipped at the left edge, Brigo, Pontica and Halysa are off-screen. Fix: fit-to-width first (scale = min(width/mapW, height/mapH)) and let the extra height go to the hand, or add a visible drag hint on first turn.
D10 LOW phone: the "Pick a card to play" bubble sits on the top of the map and covers the Thamesa/Danuvia labels. Fix: dock it in the chip row or let it fade after 3 s.
D11 LOW PC: the blue marker near Leptara (x 1187, y 940) is half hidden behind the hand fan. Fix: lift the hand 20px or give markers a higher z-index than the hand.
D7 (above): dock the PC buy sheet into the right market column or end it above y 800.

## Good
Phone map is now the main thing on screen. PC board is clean: players left, market right, labels clear. Phone buy sheet is complete (costs, text, Done buying, 8 cards left). Result tables are clear on both sizes. Phone title is strong.

## To go higher
Fix D9 (phone crop) and D7 (PC sheet). Phone and legibility could then reach 8.
