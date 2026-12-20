# Wildhaven G3 vision critic, round 2 (2026-12-20): FAIL on layout row (6), no HIGH left

| layout | legibility | clarity of state | feel | phone |
|---|---|---|---|---|
| 6 | 8 | 8 | 7 | 7 |

Pass bar (every row >= 7, no HIGH): NOT met, only because layout is 6 (pc title and pc board unchanged). The HIGH is fixed.
Build: build-all wildhaven --no-check to a staging dir, served over http, Chromium 2048x1146 and 390x763 (touch), 0 page errors.
Shots: title, board (?scn=wh-board), build (wh-build), lesson ghost hand (wh-ghost), story event (wh-event), stage end (wh-jstage), result (wh-result).

## Round-1 defects
- HIGH phone story choice off screen: FIXED. At 390x763 the card ends y~693 and both options show in full (y 595-635 and 643-683).
  The pc event card is a small card at the right (x 1740-2010), both options visible.
- MED pc title Play block in the right third, 1100 px empty panel left: NOT FIXED (Play block x 1200-1930, left half bare).
- MED pc board empty column under the two seat maps (~450 px brown) and board off centre: NOT FIXED.
- MED pc hand cards with no art show a bare coloured block (Green Thicket Return, Alpine Woods Return, Hoof Patronage, Scale Patronage, Predator Scholar): NOT FIXED.
- MED phone board dead space under the zoo: FIXED (board now fills to the Conservation track).
- MED phone hand is a tiny fan (~40 px cards) bottom right: NOT FIXED (still unreadable without a tap; no hint it expands).
- LOW pc build action list five thin bars, "1" badge over "Animals": NOT FIXED (badge still clips the A; Association and Sponsors flush to the card edge).
- LOW pc board "Association" touches card edge and badge: NOT FIXED.

## New
- LOW phone result (wh-result): "How the score is counted" is a bare text line with a gap and no affordance; make it a secondary button or open the list.
- LOW pc stage end: the 7 scenario dots row is fine; Replay and Journey map buttons have no visible border (read as plain text), give them the secondary outline.

## Fixes to reach 7 on layout
1. pc title: `.title-block{margin:0 auto}` (centre in the panel) or put the hero art in the left half.
2. pc board: under the seat maps add the event log (last 3 events) or centre the board column with `margin:0 auto`.
3. pc and phone hand: draw the card-type icon centred in the empty art slot; on phone make the fan one tap to expand to 4 cards at >= 90 px.
4. Add `padding-left:6px` on action-card labels (build view and board).

## What works
Phone story choice, phone board fill, one-line instruction, lit actions, stage end and result (one primary button, stars with goals, tidy score tiles).

Review only; no game code changed.
