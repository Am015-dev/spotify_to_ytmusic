# Meadowfold in 3D, second round: the critic's points

**What changed the picture:** the board now lies exactly in today's frame, just as large, and what stands on it rises straight up. Every landscape has the shape of its printed sign. Still `?look=3d`, off by default.

| Critic's point | Now |
|---|---|
| 1. Animals cover their ground, or a tree covers them | **Fixed.** The printed block of the cards stands in the front half of its hex; peak, roof, crown or corn rises behind it. A tree in the hex below never covers an animal. |
| 2. Board 21 to 23 % lower than today | **Fixed.** Same frame, same hexes, same size as today, on both sizes. |
| 3. Echo piece small and at the edge | **Fixed.** Same block, same size as an animal; smaller only when it shares the hex with one. |
| 4. Two languages, cards and board | **Mostly fixed.** Crowns are the leaf with its white veins, peaks are white, the field has three dark ears, water has today's three waves. A single red is a house without a roof, so its sign is met halfway only. |
| 5. Leaf alone and tree look the same | **Fixed.** A leaf alone is a low bush on a green disc; a tree stands on a trunk on a brown one. |
| Water, trunks and single reds were flat discs | **Fixed.** Water fills its hex and joins into a river; trunks are stumps with roots; a red has walls. |
| Journey map, story scenes and end screen are flat | **Not done.** Outside this task (only the 3D files). |

**My own scores, not an audit** (today / 3D before / 3D now): readable 8 / 5 / 8; beautiful 7 / 7 / 8; feels like a game 7 / 7 / 8; clear next step 8 / 7 / 8; fits the style 8 / 7 / 8. I would now choose 3D on both sizes; the independent critic should look again before it is switched on.

**Pictures** (`round2/`: today, 3D before, 3D now): the critic's boards, copied hex by hex from their pictures, so pockets and cards differ. Film: `round2/valley-3d.mp4`, 20 seconds, my turn and part of the rival's.

**Cost:** at most 31 draw calls and 16,000 triangles for my board in the positions pictured (before 41 and 24,000); up to 20,000 triangles at the end of a game. The game's own part of the download is 39 KB, 14 KB packed, as before; the 3D library comes on top, unchanged.

**Tests:** a whole game by taps in the middle of the hexes, phone 402x724 and laptop 1366x768, with and without 3D from the same seed: same boards and scores (41:87 and 40:93), no missed tap, no page error. One more whole 3D game at 2048x1085 without an error. Missing file, no WebGL and lost context give today's picture; leaving three times leaves nothing behind. Today's look: the page differs only in its version stamp, and a phone picture is identical. guard.py ok.

**Hook lines:** none changed. Files: `src/land3d.js` and the built `games/meadowfold/models/look3d.js`.

**Not good yet:** with an animal on it, a house shows mostly its roof and a field only the tips of its ears. **Not tested:** a real phone (software drawing only, so nothing about speed), a phone held sideways, four players; the other three board sides were only looked at once, partly under a window.
