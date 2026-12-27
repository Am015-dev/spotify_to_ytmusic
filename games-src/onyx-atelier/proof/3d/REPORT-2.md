# Onyx Atelier, `?look=3d`: the critic's points repaired (27 Dec)

Still off by default. Today's look: 7 pictures (rival's take, choosing, end, journey; phone and laptop) are the same to the pixel as before.

| Critic's point | State |
|---|---|
| 1 Onyx is grey, looks faded | Fixed. Black with sharp glints. Faded stones now go pale, never dark, so black always means free. |
| 2 Faded gold turns grey-brown | Fixed. It stays gold, only paler. |
| 3 What the rival took is a thin ring in a brown hole | Fixed. A light disc with a dark red rim, like today. |
| 4 Stones smaller, lifted one covers its ring | Fixed. Stones 13 % larger, lifted less; its place is a light disc with a blue rim. The lifted stone still covers part of it. |
| 5 Purse stones thin and pale | Fixed. Larger, darker, with an edge. |
| 6 Laptop: the row of ten places is gone | Fixed. Ten small places stand under "5/10 held". Not with The Glassworks. |
| 7 Laptop: tiny jewels, touching numbers, large empty cases | Better. A bay with jewels is twice as wide, two jewels stand side by side, every bay is lined in its colour, so an empty case says what belongs where. From four jewels in one colour they are small again. |
| 3D missing: end screen | Added. The winner's glass case stands on the result. Not on the card of a journey stop. |
| 3D missing: journey map | Added (`map3d.js`): mountains, houses, ships and road raised and lit, drawn once. Stops, signs and people as today. |
| 3D missing: cards, talks | Left flat on purpose: they are for reading. |

My scores (the maker's, not a stranger's): readable 8, beautiful 9, feels like a game 8, clear next step 8, fits the style 8.
Most seen: 67 draw calls, 109k triangles (laptop, tray and two cases). File 700 KB, 180 KB packed.
Hook lines: `ui.js` one more `data-case` on the result, `place.js` a group round every thing of the map, `build.py`.
Tests: `test/look3d.js` ok: whole game by taps, 57 moves, same end in all four; no file, no WebGL, lost context and reduced motion play on. After it only the contrast of the purse stones was changed (seen on the phone, not tested again). `guard.py` ok.
Not good yet: never run on a real phone. The "You" panel was seen on the phone; The Glassworks and two people were not looked at.

Pictures: `repair-phone.jpg` (today, 3D before, 3D now), `repair-laptop.jpg` (before above), `repair-end-map.jpg`, `repair-map-laptop.jpg` (today above), film `repair.mp4`.
The pictures and film of the first round showed the old state and are gone (they are in git).
