# Stitchwise, `?look=3d`: the critic's points repaired (27 Dec)

Still off by default. Today's look: 5 pictures (my turn, a picked patch, journey; phone and laptop) are the same to the pixel as before.

| Critic's point | State |
|---|---|
| 1 A picked patch already looks sewn | Fixed. It floats over the quilt with a shadow and a white cord round it. The pins are gone: they said "fixed". |
| 2 All possible squares strong orange | Fixed. Pale straw, quieter than the patch. |
| 3 Window shadow over tape and rival's quilt | Fixed. A faint light only; the numbers stand on clean tape. |
| 4 Patches overlap while they slide to new cards | Better. They move in half the time; for a blink two can still cross. |
| 5 "need 5 more" covers the patch (phone) | Fixed in 3D: the words sit on the card's upper edge. Found with it: these patches were not to be seen at all in 3D (the card lay over them); now they are. |
| 3D missing: end screen | Added. Both finished quilts lie on the result card, the winner's in a gold frame. Not on the card of a journey stop. |
| 3D missing: journey map | Added (`map3d.js`): houses, trees and way padded and lit, worked out once. |
| 3D missing: talks | Left flat on purpose: acted by drawn faces, there to be read. |

My scores (the maker's, not a stranger's): readable 8, beautiful 9, feels like a game 9, clear next step 9, fits the style 9.
Most seen: 24 draw calls, 121k triangles. File 715 KB, 184 KB packed.
Hook lines: `journey-map.js` one line (tells when the map is complete), `build.py`.
Tests: `look3d-test.js` all pass: whole game by taps, phone and laptop, same result with and without 3D, lost WebGL, all given back at the title. After it only the frame round the prize pictures was changed (seen on both sizes). `guard.py` ok.
Not good yet: never run on a real phone. Two players, paper rival and online were not looked at again.

Pictures: `repair-phone.jpg` (today, before, now), `repair-laptop.jpg` (before above), `repair-map-laptop.jpg` (today above), film `repair.mp4`.
The pictures and film of the first round showed the old state and are gone (they are in git).
