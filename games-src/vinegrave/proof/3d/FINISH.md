# Vinegrave: 3D is the normal look on the laptop, the phone keeps today's chart (DEFAULT_3D = 'laptop')
- Repaired: the picture rests when nothing moves; on a phone (?look=3d) at most 34 plants instead of 70, so the ground behind the labels is calm; the temple stairs are wider, light and dark steps, seen at once.
- Not repaired: a little jaggedness on the guardian heads; journey map, story and end screen stay flat. There is no newcomer/REPORT-2.md for this game.
- Draws at rest: 0 in 2 s (28 and 32 s after the last touch), phone and laptop. Before, up to 20 pictures a second all the time. One picture is 81 draw calls; 117,854 triangles on the laptop, 72,714 on the phone (86,724 before).
- Ways out: node scripts/look3d-ways.js vinegrave, 12 of 12, with "phone stays flat".
- Tests: play-test in 3D, a whole game by taps: laptop 2048x1085 80 touches, phone 402x724 101 touches, no page error. guard.py ok.
- Fail the same way before my change: scenarios menu, vg-board and vg-overcome (phone).
- Not tested: a real graphics chip or phone.
- Pictures: finish-laptop.jpg (above flat before, below now), finish-phone.jpg (3D before and now).
