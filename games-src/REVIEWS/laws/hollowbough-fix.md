# Hollowbough: laws 1 to 3 (23 Dec)

| | before | after | limit |
|---|---|---|---|
| Laptop 2048x1085: far jumps / median | 28 / 724 px | **1 / 283 px** | 0 / 350 |
| Phone 402x724: far jumps / median | 36 / 312 px | **2 / 179 px** | 0 / 181 |
| Silent waits | 31 of 70 | **0 of 70** | 0 |
| Stranger | 9 of 10 | **8 of 10**, before the last fix | 10 |
| Random Normal / Easy, always the hint, one move only | 2.5 / 12.5 / 45 / 8.1 % | not touched, not run again | 10 / 20 / 60 / 25 |

**Two causes, two changes**
1. The order stood in the top left corner. It now lies in one strip between the boards and the hand, its buttons under it. On the phone the hand and the meadow lie in rows of four: nothing to swipe.
2. After every rival move an unseen layer covered the whole table until a tap. It is gone when my turn is next. What the rival did stands small in the top bar until I act.

**Also changed**
- Laptop: map and meadow a little narrower, my city wider; the forest places in the lowest row of the map.
- Each turn opens on what its order names (places, meadow, or the ridge when only a climb is left).
- "Prepare" is pale while workers are left: both strangers wanted to press it. On the phone, cards that cannot be built are dimmed.

**Still red**
- Laptop, 1 jump: a worker may visit a card in my own city, which is a column of its own (819 px).
- Phone, 2 "scrolled" touches (none longer than 317 px): a list moved by itself between two touches. For one of them the cause is not proven.
- Stranger: the second reader took the locked "Prepare" for the thing to press (2 pictures) and could not see on a small phone picture which card is lit (1, right by guess). Both were changed after that reading. No third reader (two at most), so the change is not proven.

**Lost on the phone:** hand cards show name, points and cost; the power shows when the card is held.

**Pictures:** pics/hollowbough-lawsfix-laptop.jpg, pics/hollowbough-lawsfix-phone.jpg

**Checks:** gate-wide 58, the live build has the same 58 (title and journey map). Scenarios 36 of 46; the same ten are red in the live build. choice-check passes. `lessons-test` (Lessons button) and `extras-ui` (box line on the title) are red before and after. Whole-game sweep not run. Nothing deployed.
