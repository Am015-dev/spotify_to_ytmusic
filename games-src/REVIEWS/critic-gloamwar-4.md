# G3 vision critic, pass 4: gloamwar (staging build of 0fee229e, not deployed)
Shots: title + mid-game (turn 7, random legal moves via the dev hook, log has 9 entries) at 2048x1146 and 390x763. PNGs omitted. No page errors.
Caveat: the hook skips the tutorial, so no coach bubble was visible; the "discard one glowing card" prompt is the live instruction on both sizes.

## Critique-3 defects
- D1 desktop board is a narrow portrait frame, dead wood both sides: PARTLY FIXED. Three columns now (log+dice left, board centre, cards right), so nothing is dead wood any more. The board is still a ~870px portrait frame in a 2048 canvas (about 40% of the width) and the side columns are mostly empty.
- D2 dock half empty at turn start: NOT FIXED. Left column has a ~420px empty gap between "Last events" and "Your dice faces". Right column has ~450px empty wood below the cards, and the 5th card sits alone and centred under a 2-column grid.
- D3 hero "?" cut by board top edge: NOT FIXED. The "?" marker and hero head are clipped by the board's top edge. No coach bubble could be judged (hook).
- D4 coach and dock give two instructions: UNCHECKED (hook skips the tutorial). Dock shows one line only, good.
- D5 phone bubble vs Bug tab, gold wash: FIXED. Hero clear, no wash. The Bug tab (dev only) now sits on the instruction line's left end.
- D6 phone map zoomed to the hero only: NOT FIXED. Only about 1/6 of the board is visible, no sense of the whole map.
- D7 desktop small text: PARTLY FIXED. Log, dice faces and step labels are ~16px. Card body text is ~13px (UI-BAR 1 wants 16px at >= 1024).
- Critique-3 title-phone clipping (item 11): NOT FIXED. Blue flag still cut at the left edge, volcano and smoke cut at the right.
- Phone step pill unlabelled: FIXED. The active step is now named ("Embassy") with 4 dots, and the chip says "You . Embassy 2/6".
- Phone dice tray: PARTLY. Says "Your dice come back here" (13px, dim on maroon, low contrast).

## New defects
- N1 HIGH, desktop: the dice tray (row of dim dice icons under the step strip, ~30px tall) is almost invisible; as a first-time player I cannot tell it is where dice go. The big empty column beside it has room for a real tray.
- N2 MED, desktop: the hand grid is 5 cards, 2 columns, with the odd card centred; cards are wide flat boxes with no art, so they feel like a text list, not cards (UI-BAR 8 natural aspect).
- N3 MED, phone: the hand is a fan of 7 cards cut off at both screen edges, and the card text is truncated ("Ambush at the Ford" starts off-screen, bodies cut). UI-BAR 9. Titles ~13px.
- N4 MED, phone: the 4 top buttons plus step pill fit, but the instruction line (15px) is below the map, far from the hero it concerns (UI-BAR 10).
- N5 LOW, desktop: step strip block (6 labels in 2 rows) floats centred in the right column with a large gap above the cards; reads like a popup, not a bar.
- N6 LOW, desktop: board HUD labels ("RELIC ROAD 0/11" etc.) are crammed at the top of the board frame, ~14px, close to the frame edge.
- N7 LOW: dev Bug tab overlaps content on both sizes (dev only).

## Scores (1-10)
- layout 6 (three columns is a real improvement, but empty gaps remain)
- legibility 7
- clarity of state 7
- feel 7
- phone 6 (cards clipped, map too tight)

Top 3: (1) empty gaps in both side columns and a nearly invisible dice tray on desktop; (2) phone hand clipped at the screen edges with truncated card text; (3) hero "?" cut at the board top and phone title art clipped at both edges.
