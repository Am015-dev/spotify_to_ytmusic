# nebula-aces: laws 1 to 3 after the fix (23 Dec 2026)
Tool: `LAPTOP_H=1085 measure-laws.js`, 35 touches a size. Local build, not deployed.

| | before (live build) | after |
|---|---|---|
| 1 laptop: far / median (0 / 350) | 10 / 255 | **3** / 270 |
| 1 phone: far / median (0 / 181) | 8 / 139 | **1** / 166 |
| 2 silent waits (0) | 5 of 68 | **1** of 70 |
| 2 stranger (10) | 10 | 10 |
| 3 random Normal / Easy / hint / one move | 0 / 0 / 40 / 15.3 | same: rival and hint were not touched, not played again |

## Changed
- Laptop: questions stand in the bar under the ships, story in small print, then the question, then its buttons. Before: a full-width sheet with the words at the far left. The dial opens beside the mat, no longer in the corner.
- Phone: line and buttons always stand at the top of the tray, right under the board; ship cards and dice lie below them.
- The question itself is never cut off any more (the 8-word cutter had cut some).
- A picked move asks "Set bank left 3?" instead of only naming the move. Shoot and Lock chips of far rivals hang under them.

## Still red, and why
- Laptop, 3 far (longest 861): Lock on a rival at the other end of the mat, and the next action button after it. The mat is about 900 px high.
- Phone, 1 far (406): from a planned move on the board to the dial's bottom row.
- 1 silent wait: "Evin Tull Choose the maneuver of the launch." The colon after the name was missing; added after the measurement, not measured again.

## Seen on the way
- Two phone runs stood still: the live build after 33 touches, mine after 16. In mine the tool had opened the Squads window itself after 60 s without a move of mine. The last two phone runs went through. Cause not proven (slow machine or a wait in the game); worth a look.
- My first version let the dice cover "Use focus" on the phone; the lessons test caught it, repaired.

## Tests
lessons-test passes at 402x874 and 1366x768 (at 402x874 one check, the card over the ship ring in the last lesson, failed in 2 of 4 runs of this code; the finished screen shows nothing covered). bf-test: 0 problems at 390x844 and 402x724. rules-test, place-test, box-x18 and box-x19 pass. Scenario tests and sweep were not run (they run with --deploy).

Pictures: nebula-aces-fix-laptop.jpg, nebula-aces-fix-phone.jpg
