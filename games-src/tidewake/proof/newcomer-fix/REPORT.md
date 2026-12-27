# Tidewake: the newcomer's faults, fixed (not published)

| # | State | What changed |
|--:|---|---|
| 1 | fixed | Strip, tile note and Hint say "Every tile sinks you. Pick one." when no turn of any tile is safe |
| 2 | fixed | Squares are named by the board's gold and blue numbers ("gold 3·4, blue 2", "the left edge, blue 5"), start-mark list too |
| 3 | fixed | A risen leviathan "rose under it"; one that moved still "swam onto it" |
| 4 | fixed | "Reefwyrm rises under you", square lit |
| 5, 6 | fixed | Rules book and Boxes: the Perils pieces are in; the cannon leaves the game, the leviathan goes under its pile |
| 7 | fixed | The start text stays in the strip, never over the chart |
| 8 | fixed | Stage 2 teaches the block; in the first game the red mark stays after the "Sunk!" card is closed |
| 9 | fixed | Wave drawn over the leviathan, "roll 3+" on the wave itself; the rim token is gone |
| 10 | fixed | `?look=3d`: the junk hangs back and its sail is drawn over the leviathan |
| 11 | fixed | Question and help card say which wake and why |
| 12 | fixed | "Stage N of 4 lost"; the refill line says why a leviathan rises |
| 13 | fixed | Where Turn has the gold frame, Place says "Turn the tile first." until one turn is made |
| 14 | fixed | "You are / You sail / Your junk" |
| 15 | fixed | tile, wake, leviathan |

Tests: newcomer-test 28/28 (faults 1-9, 11-15; fault 10 by picture only). first, lessons, journey, ui-play, sea3d, rules, printed, hidden, tutscript, guard, Boxes scenario: pass.
Red before this change and unchanged: logic-test R69, R71, R72, R92; tutor-test "no tutorial button"; drag-test exit 1 with 0 fails; menu scenario (title font).
Test edits: logic-test expects "lays a tile"; first-test taps Turn when the lesson asks. Pictures: phone 402x724, laptop 2048x1085.
