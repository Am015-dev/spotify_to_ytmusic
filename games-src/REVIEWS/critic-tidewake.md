# Tidewake G3 vision critic

Build: games-src build-all tidewake --no-check, staged, Chromium at 2048x1146 and 390x763 (touch), real play to defeat, plus Lessons "lay" and "wake". Shots: title, start board, tile choice, mid-game with lesson bubble, defeat card, lessons.

## Scores (1-10)
| Row | PC 2048 | Phone 390 |
|---|---|---|
| Layout | 6 | 6 |
| Legibility | 8 | 7 |
| Clarity of state | 8 | 7 |
| Feel | 8 | 8 |
| Phone | - | 6 |

Verdict: NOT PASS. Rows below 7 (PC layout, phone layout, phone) and 2 HIGH defects on phone.

## HIGH
1. Phone, lesson card covers the choice. In lessons the card ("2/9 Lay a current", "5/9 Leviathans wake") sits at the bottom and hides the Turn / Place buttons and the dock; "Place" is half cut. The in-game tip ("Lay a current ... Got it") sits over the middle of the board and hides tiles and a leviathan. Fix: on phones anchor the lesson card to the top strip above the board (or directly beside the glowing target on the side with room, per UI-BAR 10) and never over the tray / Place row; cap height to 2 lines; minimise to a chip by default once read.
2. Phone, defeat card clips its content. The art banner takes ~70px and the text block is cut: "You were sunk: ..." is half hidden under the sticky button row, the standings list (who is sunk/afloat) is not visible at all, with no scroll cue. Fix: drop or shrink the banner under 520px height (hide it at max-height 800px), put the buttons in a non-overlapping footer, make the body scroll with a visible fade, and keep "You were sunk: reason" always visible.

## MED
3. Phone, floating "Lessons" pill sits on top of the "Crews" dock button (and on top of the board top-left in lesson mode), cutting the Crews label. Fix: put Lessons only in the dock (it already is there) or move the pill to the title screen and Menu; hide it during play.
4. PC, right panel is ~65% empty dark teal below the Skip / tiles / Goal strip, and the result card and lesson card float in the top corner. Dead band under UI-BAR 8. Fix: centre the tray block vertically in the panel or put the last 3 events and a larger current-tile preview in the empty area; at least make the lesson card sit next to its target.
5. PC, title screen uses only the middle ~48% width, the bottom half is empty art; "Quick game: you vs 2 computers" is a small chip with the big blue "New here?" bar reading as run-on text ("Learn in 5 minutes  Short, one tap at a time, no reading" with two spaces and no divider). Fix: split the label and subtitle into two lines, make Quick game full width like Story.
6. PC and phone, turn chip ("Turn 4 / 43 tiles") is clipped by the top edge of the bar (the "Turn" line is cut at the top on PC). Fix: 4px more top padding or drop the second line.
7. Lesson bubble on PC is ~700px from the board target, against UI-BAR 10 (arrow touching the target, not a panel far away). Fix as in 1.

## LOW
8. Phone, "This way: 65% risk." red text on dark teal is ~4:1; use a lighter red (#ff9a8a) or a chip background.
9. Phone, before your turn the tray shows only "Your turn: the dice roll first" with a large empty gap (about 130px) above the Goal strip; move Goal up or show the last event there.
10. Title tagline on PC is small for a 2048 screen (16px, bright on a busy sky); bump to 20px.
11. Defeat card says "Rewind to my last move" as the primary: good, but "Play again" and "New game" look equal; fine.

## Good
Board art, tile glow, leviathan cards with arrows, tile choice row with check/star badges and risk line, one-line "Your turn" instruction, Sunk! card with a red mark on the board, and the Defeat card with Rewind are clear. Phone tile choice: every option fully visible (3 tiles, Turn x2, Place, Use star). Start-mark choice: both options fully visible (2 buttons). No console errors.
