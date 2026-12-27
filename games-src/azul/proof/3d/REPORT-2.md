# Sunglaze, `?look=3d`: the critic's points repaired (27 Dec)

Still off by default. Today's page is byte for byte the same as before (only the file stamp of the 3D file differs).

| Critic's point | State |
|---|---|
| 1 Middle does not glow | Fixed. The same gold edge as the plates, only when I may take from it. |
| 2 Empty plates as loud as full ones | Fixed. They fade and lose their shadow and ring. |
| 3 Sun token nearly vanishes | Fixed. A bright gold coin with a pale rim on a calm teal tray. |
| 4 Busy wooden fan | Fixed. The painted tray stays, under a teal glaze like today's. |
| 5 Red and black wall patterns shrink to a dot | Fixed. The whole pattern shows on every wall space. |
| 6 "+1" covers the pattern | Fixed. The number sits at the lower edge of its space. It can touch the next tile on a phone. |
| 7 A rack that gains two looks like a mistake | Fixed. Green gain and red price side by side: "+2, 2 break -2". From rack 2 down (phone) only the numbers. |
| 8 Laptop: loud bench, empty lower right | Fixed. Sun only where we play, shade round it. The rival's board is a third larger. The lower right is still empty, but calm. |
| Tiles flatter and smaller | Better. The view is 7 degrees steeper: rounder plates, taller tiles. |
| 3D missing: lessons | Added. A lesson opened from the title is in 3D (lesson 1 seen, phone). |
| 3D missing: journey map | Added (`map3d.js`): the palace in relief, niches, ledges, glazed tiles, raised sun. Drawn once; numbers, faces and taps as today. |
| End screen after a real game | Checked, phone and laptop: the 3D table stays under the result. |
| 3D missing: talks | Left flat on purpose: acted by drawn faces, there to be read; no decision hangs on them. |

My scores (the maker's, not a stranger's): readable 8, beautiful 9, feels like a game 8, clear next step 9, fits the style 9.
Most seen in the pictures: 53 draw calls, 25k triangles; the first round's 98 calls were not measured again. File 52 KB, 20 KB packed. No hook line in the page; `build.py` adds `map3d.js` to the lazy file.
Tests: one whole game, phone and laptop, with and without 3D: 28 moves, 70 to 58 in all four, no page error. Three of the 28 picks were set by the script because its tap did not lift the tile, in today's look too. `guard.py` ok.
Not good yet: never run on a real phone, so speed is unknown. 3 and 4 players, landscape, online and lost context were not looked at again.

Pictures: `repair-phone.jpg` (today, 3D before, 3D now), `repair-laptop.jpg` (before above), `repair-lesson-end-map.jpg`, `repair-map-laptop.jpg` (today above), film `repair.mp4`.
The pictures and film of the first round showed the old state and are gone (they are in git).
