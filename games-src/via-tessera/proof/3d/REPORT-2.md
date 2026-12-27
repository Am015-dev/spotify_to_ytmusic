# Via Tessera, `?look=3d`: the critic's points repaired (27 Dec)

Still off by default. The page itself is byte for byte the same as before, except for the version stamp of the 3D file.

| Critic's point | State |
|---|---|
| 1 Region borders hard to see | Fixed. Each region has its full colour, and a double row of dark stones in its own colour where two regions meet. |
| 2 Heaps look like goods | Fixed. Bricks, grain, stone, sheep and vines are gone; only trees and bushes are left. |
| 3 Red ship beside red cart | Fixed. The ship has a white striped sail and lies on a patch of water; the cart keeps its coloured arch. |
| 4 Far regions pressed together | Fixed. Flatter perspective, more air between signs: Umbrola and Apulara stand apart. The map is about 5 % narrower. |
| 5 Names on towns and roads (phone) | Better. Names keep clear of towns and avoid roads. On the crowded phone map some still touch a road or a house (Spolara, Casina). |
| 3D missing: closing scene | Added. The winner's houses come down once more and their regions light up. Laptop: the score lies beside the map. Phone: the sheet follows after about 3 seconds, or on a tap. |
| 3D missing: title | Added for the small map: a still of the 3D map (`title3d.webp`, 181 KB, made by `tools/title3d.js`). Other maps keep the mosaic. |
| Lessons | Were there already. This game has no journey. |

Found on the way and fixed: on the laptop the sign Toscara could lie over a ship's stop, so a tap missed it. Checked in five games: all signs free.
My scores (the maker's, not a stranger's): readable 8, beautiful 9, feels like a game 8, clear next step 7, fits the style 9.
Most seen: 20 draw calls, 72k triangles over all 19 maps. File 708 KB, 182 KB packed. Hook lines: none, `map3d.js` wraps the page's own functions.
Tests: one whole game by real taps in 3D on phone (54 turns) and laptop (49), no page error; same seeded result with and without 3D; all 19 maps open on both sizes; `guard.py` ok.
Not good yet: the closing scene on a phone shows only the middle of the map. Extras were not played by taps. Speed on a real phone is not measured.

Pictures: `repair-phone.jpg` (before, after: early game; before, after: end), `repair-laptop.jpg` (before above, after below), `repair-end-title-laptop.jpg`, film `repair.mp4`.
