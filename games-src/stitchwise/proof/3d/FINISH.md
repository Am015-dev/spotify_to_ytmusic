# Stitchwise: 3D is the normal look, phone and laptop (27 Dec)
- Switch: `DEFAULT_3D = true` in `src/look3d.js`, through `shell/gx-look3d.js`. The live page gets it with the next deploy.
- Repaired: a picked patch still floats with cord and shadow, but is seen exactly over the squares it will take (checked against the page's own squares, phone and laptop).
- Not repaired: "need 5 more" still hides the top of a patch on the phone. Tried 6 px higher: it covers the income line above and slips under the top bar.
- At rest, patch in hand, 10 seconds: 0 draws, 0 frames, phone and laptop (about 1 timer tick a second).
- Ways out: `look3d-ways.js stitchwise` 10 of 10 (it has no shared journey; its own journey opened while 3D loads was checked by hand).
- `look3d-test.js` all pass: whole game by taps, same result with and without 3D. Scenarios: 104 of 106 flat, 11 of 12 in 3D (menu and `sw-` ones). `menu` (laptop, flat) and `sw-zoom` (laptop) fail the same way on the live page.
- Not tested: a real phone or graphics chip.

Pictures: `finish-phone.jpg` (before left), `finish-laptop.jpg` (before above).
