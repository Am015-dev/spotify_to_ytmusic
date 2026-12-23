# Shipwreck Isle: laws 1 and 2 fixed (23 Dec 2026)

| | Limit | Before | After |
|---|---|---|---|
| Laptop 2048x1085: median, far, longest | 350, 0, 700 px | 527, 18, 1636 | 237, **1**, 773 |
| Phone 402x724: median, far, longest | 181, 0, 362 px | 271, 11 (4 by scrolling), 520; stopped at 26 touches | 119, 0, 346; 35 touches |
| Waits without a clear order | 0 | 36 of 99 | **1** of 71 |
| A stranger, ten pictures | 10 | 7 | 10 |
| Law 3 (old numbers, rival and hint of the first island not changed) | | random 0 / 0, hint 0, no choice 17.7 % | not run again |

**Two causes, two changes**
- The order and the pawns lay in the bottom left corner, the jobs everywhere else. Now stores, pawns, order and Start stand between camp and island (laptop); on the phone order and pawns lie right under the board, and island and camp change places without scrolling. The island is a quarter smaller on the big laptop.
- The text of a card stood where the order had been. Now the order has its own line that nothing replaces, the card text has its own box, and the pawns that can be taken glow.

**The measure changed too** (`laws-map.json`): before, every place counted as lit while a pawn was in the hand, also dark ones. Now only what the player sees lit; pawns that may be swapped are touched as well, as "allowed, not lit".

**Still red, and why** (one more round was done, then stopped)
- Laptop, 1 jump of 773 px: from the right pawn of the top row to "Rest", the lowest job on the left. Next step: put "Our things" above the pawns and make the camp 40 px narrower.
- Phone, 1 unclear line: "Which tool should the Hammer and Nails make?" with only one tool possible: a question with one answer is no order. Next step: "Choose a tool to make".

Pictures of the changed turn: `shipwreck-isle-fix-laptop.jpg`, `shipwreck-isle-fix-phone.jpg`. Code measured: the commit in `rc/laws.json`.
