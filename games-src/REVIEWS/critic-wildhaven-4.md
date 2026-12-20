# Wildhaven G3 vision critic, round 4 (2026-12-20): PASS, no HIGH

| layout | legibility | clarity of state | feel | phone |
|---|---|---|---|---|
| 7 | 8 | 8 | 7 | 7 |

Pass bar (every row >= 7, no HIGH): met.
Build: build-all wildhaven --no-check to a staging dir, served over http, Chromium 2048x1146 and 390x763 (touch), 0 page errors.
Shots: title, ?scn=wh-board, wh-build, wh-event, wh-result (pc and phone).

## Round-3 defects
- MED pc title off-centre, bare left panel: FIXED. Title, tagline, Play and the three mode tiles are centred on the screen (x 500-1545 of 2048).
- MED hand cards with bare tinted blocks: FIXED. Missing art now shows a type icon (paw on animals, star on sponsors, hex mark on conservation) in the art slot on pc and phone, in board, build and result.
- LOW label padding: FIXED. Number badges sit left of the labels and no longer cover text ("Animals", "Association", "Sponsors" all clear).
- LOW phone hand tiny fan: PARTLY FIXED. "Tap: open hand" now has a chevron, but the fan is still ~4 cards of ~35 px bottom right.
- LOW pc event board off-centre: FIXED. Board is centred in its column; only the story card at the far right is small.

## Defects
- LOW pc action cards (board, build, result): each has an empty beige box left of the label, so cards read as unfinished. Fix: draw a 40 px type icon in `.action-card .art` when no art is wired, or hide the slot and centre the label.
- LOW phone hand fan: cards ~35 px wide. Fix: `.hand-fan .card{width:56px}` with overlap, or auto-open the hand on the player's turn.
- LOW pc event story card: ~280 px wide in a 340 px wood strip, text 13 px. Fix: widen to 360 px and raise body to 15 px.
- LOW pc build: "1" badge floats off the card's left edge on the collapsed action list. Fix: `left:6px` inside the card.

## What works
Centred pc title with full-width Play, hand cards always showing something, event log, result card hierarchy (one primary), phone board and story card with both options in view.

Review only; no game code changed.
