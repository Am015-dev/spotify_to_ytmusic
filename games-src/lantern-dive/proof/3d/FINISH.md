# Lantern Dive: 3D is the normal look on the laptop, the phone keeps the flat table (DEFAULT_3D = 'laptop')
- Repaired in 3D: a dark place under the yellow frame of my own card; dark ground behind the whole hand, so its glow shows; no small stones behind the crew.
- Repaired from newcomer/REPORT-2.md: 1 hand cards keep one size all dive (phone 51 px at 9, 6, 3, 2 and 1 cards; was 124 at 3 and 185 at 2), the table keeps its size, and so (5) the seats keep their places. 2 step 6 says that a Lantern beats any colour. 3 the bulb names its card and rings it. 4 the step 6 bubble lies clear of hand and trick.
- Not repaired: 4 "Play anything" still touches the name plates under the trick (not the cards). 6 not seen again: no card moved after a signal in my try. The end scene is still flat. r2-2-tutorial-choice.jpg shows another game.
- Draws at rest: 0 in 2 s (28 and 32 s after the last touch), sea and card layer, phone and laptop. Before, both drew all the time. A picture of the sea is 27 to 30 draw calls. The card layer rests in the flat look too.
- Ways out: node scripts/look3d-ways.js lantern-dive, 12 of 12, with a new case "phone stays flat".
- Tests: tutor-test (2 sizes), newcomer-test, lessons-test 402x874, one whole dive by taps in 3D at 390x844: pass, no page error. guard.py ok.
- Fail the same way before my change: scenarios menu, ld-board, ld-boxes; px-test runs 3 and 6 ("did not settle").
- Not tested: a real graphics chip or phone; a whole dive by taps in 3D at laptop size. Pictures: finish-laptop.jpg (above flat before, below now), finish-phone.jpg (2 cards left, before and now).
