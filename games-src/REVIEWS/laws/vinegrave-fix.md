# Vinegrave: laws 1 to 3 (23 Dec, measured on 5389fada)

| | before | after | limit |
|---|---|---|---|
| Laptop 2048x1085: far jumps / median | 29 / 585 px | **13 / 341 px** | 0 / 350 |
| Phone 402x724: far jumps / median | 2 / 171 px | 3 / 162 px | 0 / 181 |
| Waits without a clear order | 58 of 70 | **0 of 70** | 0 |
| Stranger | 9 of 10 | 9 of 10 | 10 |
| Random Normal / Easy, always the hint | 0 / 0 / 50 % | not measured again: rival and hint untouched | 10 / 20 / 60 |

The same tool on the old code today: laptop 28 / 562 px, phone 4 / 152 px, 54 of 71 silent. So the phone did not really change.

**Two causes, two changes**
1. The line lay bottom left, Pass in the sea, my cards far right. Now the order is a sign in the middle of the table, lamp and Pass beside it, my hand right under it, the score book at the edge under the stall. A slip opens above the sign and never covers it.
2. After "Your turn." came the rival's move. Now the line is an order and names only what glows: "Touch a glowing place or card.", with a slip open "Press "Dig here", or touch something else.". The rival's move stands small beside it (phone: under it). Questions of cards are orders too. What can be touched glows clearly; "Ready" shows only on my turn.

**Still red**
- Law 1, 13 far on the laptop, 3 on the phone. Every one is a touch on something that does NOT glow (a card or deep ruin I cannot pay) or the touch right after it. No jump between glowing things was far in this run. But the stall is 870 px and more from the sign, so buying a glowing stall card would be far too; the run never did it. Only moving the stall would help, and the brief says no.
- Stranger 9: on the phone many things glow at once at the start of a turn. That is the real game: many moves are allowed.

**Changed after the measurement:** "Ready" hidden on the rival's turn; a long report on the phone drops whole items instead of being cut. The order and its place are the same.

**Checks:** whole games by touch (phone and laptop with every box, phone on its side, phone base box), gains, first game, card questions pass. Lessons pass, but failed once at 1366 px while other browsers ran; passed alone. Scenarios 15 of 18; the same 3 are red in the old code (hand card at 375x553, small signs covered on the menu check). The normal scenario runner is not installed here, its checks were called directly. Picture baselines not run. Nothing deployed.

![laptop](pics/vinegrave-fix-laptop.jpg) ![phone](pics/vinegrave-fix-phone.jpg)
