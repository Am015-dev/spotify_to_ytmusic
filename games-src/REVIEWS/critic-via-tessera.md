# G3 vision critic: Via Tessera (staged build, Chromium, http)

Shots: 2048x1146 and 390x763 of title, `?scn=vt-board` (mid-game), `?scn=vt-market` (buy a card choice), `?scn=vt-result` (end scores). DOM check: no text under 13px except the test badge, no horizontal overflow, 0 page errors.

## Scores (bar: every row >= 7, no HIGH)
| Row | Score |
|---|---|
| layout | 6 |
| legibility | 6 |
| clarity of state | 7 |
| feel | 7 |
| phone | 6 |

**Verdict: FAIL** (layout, legibility, phone below 7). No HIGH defect.

## Defects
1. MED phone: the map is cropped at 390x763. Left and right edges cut off (I CALEDRA, Garumna, Somesa half visible) and the map pane is only ~360px tall. Fix: on phone fit the whole map width on first view (initial view.w = full map width, then let zoom + pan go in), and give the map the height freed by hiding the "Lessons" pill and the +/- stack to one row.
2. MED phone and PC: city labels collide (LATRIA over Saltara, IX SYRTICA over Leptara, XII NILORA stacked pieces, XI LEVANTIA touching Pamphyla). Fix: in the label placer, test boxes against all other label boxes and city discs, try 4 offsets (below, above, right, left), and hide the lower-priority label on a miss; show it on tap.
3. MED phone: hand cards show icons only (no names), so seven cards look alike. Fix: add the card name (13px) under the icon on every fanned card, or widen the fan overlap so the name strip shows.
4. MED phone: the buy sheet covers the whole map and the status line ("Buy up to 2 cards") sits under the panel chips. Fix: cap the sheet at 55% of height so the map stays visible, or at least show a small "x cards, y coins left" line inside the sheet.
5. LOW PC: the buy sheet hides the lower map and half of the undo and Done buttons (bottom left of the sheet). Fix: dock the sheet to the right column under Market, or lift the Undo/Done buttons above the sheet.
6. LOW PC: end screen: discard pile label reads "layed" (clipped "played") at the right of the hand fan. Fix: widen the pile chip or use "Discard 2".
7. LOW PC: end screen: hand cards are cut by the store bar at the bottom. Fix: add bottom padding to the hand equal to the store bar height.
8. LOW PC title: the right column has a big empty band above the tagline and the map art is not centered with it. Fix: vertically center the whole block (title, tagline, buttons) in the card.
9. LOW PC board: the map leaves ~300px dead bands left and right at 2048 wide. Fix: allow the map to scale to fit the width up to the market column.

## Good
Title is clean with one primary button, board state is readable on PC (scores, goods, market, store all visible), score table is clear with per-patron rows and a primary Play again.
