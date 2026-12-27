# Vinegrave in 3D, second round: the critic's points

**What changed the picture:** the stepped mountain, its stairs and the hedge are gone. The climb lies on a level sandy hill with today's outline; its stones fill exactly today's rings, and magnifiers and notebooks are today's own. Still `?look=3d`, off by default.

| Critic's point | Now |
|---|---|
| 1. Markers on the climb hidden | **Fixed.** Today's magnifiers and notebooks, handles and all, at today's size and place, above the reward signs. They also travel as today. |
| 2. Ways between the steps unclear | **Fixed.** One straight board for every way, a little stronger than today's line; nothing stands on it. |
| 3. A waiting guardian is hidden | **Fixed.** It stands in front of its place, at today's spot. Checked on eight places, the Gilded Stones among them. |
| 4. The hedge | **Fixed.** Gone; the sandy bank is the border, as today. |
| 5. Phone: upper travel signs cut | **Fixed.** Whole again. |
| 6. Temple mostly a red roof | **Fixed, one weak spot.** It leans back: door and stairs face me. It is lower than today's drawing and its stairs are paler. |
| Jagged edges of heads and gilded stones | **Fixed.** Smooth cut-outs, and the laptop draws at least 1.5 pixels for each one. |
| Smooth models beside cut-out pictures | **Partly.** Fewer kinds of things on the climb; the added boxes' places and all guardians are still cut-outs beside models. |
| Journey map, story scenes and end screen are flat | **Not done.** Outside this task (only the 3D files). |

**My own scores, not an audit** (today / 3D before / 3D now): readable 8 / 5 / 8; beautiful 7 / 7 / 8; feels like a game 7 / 7 / 8; clear next step 8 / 7 / 8; fits the style 8 / 7 / 7. Laptop: I would choose 3D. **Phone: closer.** Nothing I need is hidden any more and the island is richer, but at 58 px a place today's flat drawing is still a little crisper. The independent critic should look again before it is switched on.

**Pictures** (`round2/`: today, 3D before, 3D now): picture 1 is the critic's own position "Result"; the others are the same moments in positions I set up. Film: `round2/island-3d.mp4`, 20 seconds: a ruin is discovered, its guardian wakes, the rival answers.

**Cost:** at most 87 draw calls, 91,000 triangles on the phone and 124,000 on the laptop in six positions (before 95, 107,000 and 139,000). The laptop now draws 2.25 times as many pixels. The game's own part of the download is 51 KB, 19 KB packed (before 54 and 20); the 3D library comes on top, unchanged.

**Tests:** a whole game by 57 taps, all five rounds, phone 402x724 and laptop 1366x768, with and without 3D from the same seed: same end state, no page error (3D drawn at low resolution there to save time). Missing file, no WebGL and lost context give today's picture; leaving and coming back does not pile up. Today's look: the page differs only in its version stamp, and a phone picture is identical. guard.py ok.

**Hook lines:** none changed. Files: `src/island3d.js`, `src/places3d.js` and the built `games/vinegrave/models/island3d.js`.

**Not tested:** a real phone (software drawing only, so nothing about speed), a phone held sideways, a whole game by taps at 2048x1085, the added boxes' own climbs (caves, altars, the snake).
