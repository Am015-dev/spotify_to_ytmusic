# Wildhaven, `?look=3d`: the critic's points repaired (27 Dec)

Still off by default. Today's look: 8 pictures (placing, crowded corner, end, journey; phone and laptop) are the same to the pixel as before.

| Critic's point | State |
|---|---|
| 1 "Build here" covers neighbours | Fixed. The button takes the nearest free land: never the piece, seldom a neighbour, a building or a sign. "Turn it" stays under the finger while that place is free. |
| 2 Crowded corner, umbrella roofs | Fixed. Pavilion: small roof, benches in front. Purple stall: its three animals ride outside the roof. Kiosk, pavilion and stall have today's orange frame. |
| 3 Brown, small barn; parrot on another space | Fixed. Red barn, a third larger. Animals stand on the same spaces as today (the cause was a rounding difference). |
| 4 Visitors look like pieces | Fixed. Small and pale, 14 at most, only between buildings, never beside a sign or on open land. |
| 5 Laptop: rival's zoo flat | Fixed. The rival's zoo is a still picture of the same model, drawn again only when it changes. |
| 3D missing: end screen | Added. My finished zoo stands beside the score (laptop) or on top of it (phone). Not in the end sheet of a journey stop. |
| 3D missing: journey map | Added (`valley3d.js`): trees, houses, tents, pens, wheel and gate as models, drawn once. Road, stops, people and animals as today. |
| 3D missing: story scenes, title | Not done. The story lives on drawn faces that move; the title would have to wait for a 740 KB file. |

My scores (the maker's, not a stranger's): readable 8, beautiful 8, feels like a game 9, clear next step 8, fits the style 9.
Most seen: 25 draw calls, 42k triangles. File 744 KB, 194 KB packed. Hook lines: `valley.js` (the plan is handed over), `play.js` (end screen).
Tests: `look3d-check.js` passes (every map, same seeded game as the old build, lost picture, missing file). Real taps in 3D from a mid-game save: phone 30 turns, laptop 26, no page error. No game was tapped from start to end. `guard.py` ok.
Not good yet: on a very full phone map the button can lie two spaces away from the piece. Speed on a real phone is not measured.

Pictures: `repair-phone.jpg` (before, after: placing; before, after: end), `repair-laptop.jpg` (before above, after below), `repair-journey-end-laptop.jpg`, `repair-buildings.jpg` (3D left, today right), film `repair.mp4`.
