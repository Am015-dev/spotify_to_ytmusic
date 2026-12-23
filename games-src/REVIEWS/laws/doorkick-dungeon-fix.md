# doorkick-dungeon: laws 1 to 3 after the fix (23 Dec 2026)
Tool: `LAPTOP_H=1085 measure-laws.js`, 35 touches a size. Local build, not deployed.

| | before (live build) | after |
|---|---|---|
| 1 laptop: far / median (0 / 350) | 30 / 773 | **4** / 319 |
| 1 phone: far / median (0 / 181) | 5 / 194 | **5** / 167 |
| 2 silent waits (0) | 14 of 80 | 0 of 77 |
| 2 stranger (10) | 10 | **7** |
| 3 random Normal / Easy / hint / one move | 0 / 2.5 / 45 / 16.5 | same: rival and hint were not touched, not played again |

## Changed
- Laptop: the line stands over its buttons between table and hand; the hand is at most 1420 px wide; a card's window opens near the card, toward the middle.
- Phone: cards I can play now come first in the hand (once, when my turn or a fight starts); the main button stands on the right, under the thumb, where Continue is.
- Every question has its own order line. New-card lines are orders ("Play the Gnome: ..."); before they were facts. The line about the dungeon card is gone, the card says it itself.
- While a card is picked, Kick! / End turn is dimmed (after the measurement; seen in a picture only).

## Still red, and why
- Laptop, 4 far: all come from looking at the face-up discard pile at the table's edge, which is no step of a move. Moving the piles would change the table for a number.
- Phone, 5 far: no long jump (longest 328 px); all five are turning the page of a hand with more than three cards. Smaller or overlapping cards would break "every card whole and readable".
- Stranger, 7: unsure on two short captions without a button that go on by themselves ("You roll 6: you get away!"), and on a picked card while Kick! was lit. Two strangers is the limit, so the dimmed button was not shown to a third.

## Tests
turn-test 7 of 7 at 402x724 and 2048x1085; lessons-test passes at 1366x768. At 402x874 it fails in "gear" and "charity": the live build fails in the same two lessons. Scenario tests and sweep were not run (they run with --deploy).

Pictures: doorkick-dungeon-fix-laptop.jpg, doorkick-dungeon-fix-phone.jpg
