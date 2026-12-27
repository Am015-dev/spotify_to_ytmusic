# Wildmark: 3D is the normal look on phone and laptop (switch: DEFAULT_3D in src/look3d.js)
- Repaired: while the line says "Tap a ringed tile" only the tiles to tap have rings; the white flash of the grown land is gone there, elsewhere it is green.
- Repaired: signs on tiles with three animals 11 % larger; corn and marsh calmer (8,800 triangles in mid-game, was 9,850).
- Found and repaired: on the phone the picture of my finished valley pushed "Play again" off the screen (770 px of 724); it now stands below the buttons, "Play again" at 578 px.
- Draws at rest: 0, on phone and laptop, from 2.6 s after the last touch on (it was 0 before too).
- Ways in and out: look3d-ways.js wildmark, all 11 pass. look3d-test.js passes on phone and laptop (whole game by taps, 93 to 89 in both looks); guard ok.
- Scenarios: 22 of 24, flat and in 3D; the 2 fails (menu font) are the same without this change.
- Not done: the lost first click on a spot for the extra keystone (laptop, flat look) was not looked into. Never run on a real phone or graphics chip.
- Pictures (left before, right now): finish-phone.jpg, finish-laptop.jpg. Not published: the built page and models/valley3d.js come with the next deploy.
