# Wildhaven G3 vision critic (2026-12-20): FAIL, 1 HIGH (phone story choice)

| layout | legibility | clarity of state | feel | phone |
|---|---|---|---|---|
| 6 | 8 | 8 | 7 | 5 |

Pass bar (every row >= 7, no HIGH): NOT met. Build: build-all wildhaven --no-check, served over http, Chromium 2048x1146 and 390x763 (touch), 0 page errors.
Shots: title, board (?scn=wh-board), build choice (wh-build), lesson ghost hand (wh-ghost), story event (wh-event), stage end (wh-jstage), result (wh-result).

## What works
- Board: one instruction line, lit actions and tiles glow, 5 numbered action slots, appeal and conservation tracks readable at both sizes.
- Phone board: whole zoo visible, action cards in a row with ghost hand on the one tap, tiles row for Build is clear.
- Stage end and result: one big primary (Next scenario / Play again), stars with their goals, score breakdown tidy at both sizes.

## Defects
- HIGH, phone, story event (?scn=wh-event, 390x763): the card sits at the bottom; option 1 is y 693-745, option 2 is y 761-813, viewport ends 763. The second
  choice is off screen, so the "pick one of two" choice cannot be made. Fix: on phone shrink the board above it (board has ~80 px dead space under the zoo)
  and anchor the card with bottom:8px; max-height:calc(100dvh - 120px); overflow:auto so both options show, or set the options side by side.
- MED, pc title: the Play block is pushed to the right third (x 1200-1930) with a 1100 px empty dark panel on the left. Fix: centre the block
  (margin auto) or fill the left with the hero art slot; the same left-heavy emptiness reads as broken.
- MED, pc board: the left column (two small seat maps) leaves ~600 px of empty brown below; the board is not centred between the seat column and the action cards.
  Fix: put the log or the rival hand count under the seats, or centre the board with margin auto.
- MED, pc board: hand cards with no art (Green Thicket Return, Predator Scholar) show a bare coloured block; add the type icon centred in the art slot.
- MED, phone board: ~70 px of beige dead space under the zoo and the hand is a tiny fan (about 40 px cards) at the bottom right, near-unreadable.
  Fix: let the board grow to fill, and make the hand tray one tap to expand (it is the only way to read animals).
- LOW, pc build: action-card list collapses to five thin bars with the "1" badge overlapping the text of "Animals"; add 6 px left padding.
- LOW, pc board: "Association" label touches the card edge and the badge (x 1780). Same fix.
- LOW, both: the test label ("Test: ...") shows bottom-left over the instruction line only in scenario mode; ignore.

Review only; no game code changed.
