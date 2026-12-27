# Final Approach, `?look=3d`: the critic's points repaired (27 Dec)

Still off by default. The page itself is the same as before, except for its version stamps.

| Critic's point | State |
|---|---|
| 1 Phone: the message covers the route strip | Fixed. It now appears in the sky; the strip and my yellow marker stay in sight. Same on the laptop. |
| 2 The sign "Airport" reads as a second airport | Fixed. The sign is gone; planes at the last space fly right above the airport's own sign. |
| 3 Phone: plane signs crowded and under the tilt scale | Fixed. Planes fly inside or outside the scale, only the nearest ones carry a number, and the scale no longer runs under the small plane picture. The strip is still the place to count. |
| 4 Laptop: weak words on title, altitude list and buttons | Fixed. White on dark instrument plates. |
| 5 The runway looks near from round 1 | Fixed. It starts much farther away and comes nearer with every space; the sign says "Port Alder: 6 to go", as on the landing list. |
| 3D missing: result sheet | Added. The landed plane stays in sight beside the sheet (laptop) or above it (phone). |
| "Play a first flight" | Opened in 3D on phone and laptop: the window is there. |
| Journey map, story scenes | Left as they are. They are the owner's paintings, which are never replaced, and the critic found them fine. |
| Painted fields beside the clean window | Not changed, for the same reason. |

Found on the way: the painted panel was blank for about 2 seconds in my first film, probably the fault the newcomer saw once. It is now drawn again every 0.4 seconds while 3D is on; the second film had no blank panel. Cause not proved, and only seen on a machine without a graphics chip.
My scores (the maker's, not a stranger's): readable 8, beautiful 8, feels like a game 9, clear next step 8, fits the style 7.
Most seen: 51 draw calls, 28k triangles. File 708 KB, 182 KB packed. No new hook lines, only `cockpit3d.js` changed.
Tests: a whole flight by real taps in 3D on phone (landed) and laptop (lost: spin), no page error; same seeded result with and without 3D; `guard.py` ok.
Not good yet: the result sheet of a journey stop is unchanged. The landing in the pictures comes from a finished computer flight. Speed on a real phone is not measured.

Pictures: `repair-phone.jpg` (before, after: round 1; before, after: round 5; result), `repair-laptop.jpg` (before above, after below), `repair-end-laptop.jpg`, film `repair.mp4`.
