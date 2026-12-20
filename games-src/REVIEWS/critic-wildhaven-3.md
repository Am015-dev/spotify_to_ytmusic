# Wildhaven G3 vision critic, round 3 (2026-12-20): FAIL on layout row (6), no HIGH

| layout | legibility | clarity of state | feel | phone |
|---|---|---|---|---|
| 6 | 8 | 8 | 7 | 7 |

Pass bar (every row >= 7, no HIGH): NOT met. Layout stays 6 because the pc title is unchanged and the hand cards still show no icon.
Build: build-all wildhaven --no-check to a staging dir, served over http, Chromium 2048x1146 and 390x763 (touch), 0 page errors.
Shots: title, ?scn=wh-board, wh-build, wh-event, wh-result (pc and phone).

## Round-2 defects
- MED pc title block in the right third, left panel bare: NOT FIXED. Title, Play and the three mode tiles sit at x 1200-1930; x 80-1190 is empty dark green. Phone title is fine.
- MED pc board empty column under the seat maps: FIXED. Under the rival map there is now a "Last moves" log (list of events); the left rail reads full.
- MED hand cards with no art: NOT FIXED. Green Thicket Return, Alpine Woods Return, Predator Scholar, Hoof Patronage, Scale Patronage, Sand Goanna, Little Lives Study still show a bare tinted block; no type icon is visible in the art slot (pc board, build, event, result).
- MED phone hand tiny fan: PARTLY FIXED. A "Tap: open hand" label now sits above it, but the fan is still ~4 cards of ~35 px at the bottom right.
- LOW label padding: NOT FIXED. pc build (wh-build): the "1" badge still covers the A of "Animals", "Association" and "Sponsors" are flush to the card edge. pc board: "Association" touches its badge.
- LOW result "How the score is counted" bare line: FIXED (now an outlined secondary button, then green Play again, then Title).

## Defects
- MED pc title: left 1100 px empty. Fix: `.title-block{margin:0 auto;max-width:720px}` so it is centred in the panel, or place the hero art in the left half.
- MED hand cards: draw the card-type icon (about 48 px, 40% opacity, dark on the tint) centred in `.card-art` when no art is wired. Check the icon code from 2ba58bbc actually renders on the hand cards.
- LOW action labels: `.action-card .label{padding-left:30px}` so the number badge never covers text. The label then reads clean in both the board rail and the build list.
- LOW phone hand: make the fan cards at least 70 px wide, or add a visible chevron on the "Tap: open hand" label.
- LOW pc event: the board sits left of centre with a dead strip right of it (x 1440-1700) and the story card is small at the far right; centre the board in its column.

## What works
Event log, phone board fill, phone story card with both options in view, result card hierarchy (score tiles, outlined breakdown button, one primary), pc build tiles.

Review only; no game code changed.
