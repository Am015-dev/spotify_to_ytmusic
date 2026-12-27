# Wildmark in 3D: repairs after the critic (CRITIC.md)

Same seed and same moments before and after, phone 402x724 (touch) and laptop 2048x1085 (mouse), software renderer; no real phone. Pictures: `after-*.jpg` (today, 3D before, 3D now), film `film-phone.mp4` (one move, the rival's move, one more move, the result).

| Critic's point | Now |
|---|---|
| 1 Keystones | Fixed: a full gold rim with a dark edge, over trees and hills, also round a tile with an animal. A ring that asks to be tapped has a white edge instead, so the two are never mixed up |
| 2 Split tiles | Fixed: the white line between two lands is back, over trees and rocks, under the animal; the border winds less. The animal still stands on the line's middle, both ends stay in sight |
| 3 Animals reach over the tile behind | Fixed: a little smaller and further to the front of their tile. Only the tips of ears and antlers touch its edge, where the two tiles behind meet |
| 4 Land seen at a slant | Better: the camera looks down more steeply (60 instead of 52 degrees), tiles and rows are 10 % higher at the same width. On the phone the width is the limit, so some height above and below stays free |
| 5 Tile changes its face | Fixed: the tiles in the market and in my hand are pictures of the same 3D land |
| Numbers over animal signs | Unchanged, the same as today |
| 3D missing: rival, result, market | The market, the rival's valley beside mine on the laptop, his valley when I open it, and my finished valley in the result window |
| 3D missing: the rest | On the phone the small map on the tray during the rival's turn stays flat: tried in 3D, its animals were too small to read. The journey map stays drawn: it is a page of its own |

Judged like a stranger (maker's own eyes, not an independent review): readable 8, beautiful 8, feels like a game 8, clear next step 8, fits the style 8.
Drawing: 13 draw calls and about 13,000 triangles in the middle of a game, 11 and 18,000 at the end.
Changed: `src/country3d.js`, `src/valley3d.js`; hook lines in `src/ui.js`: `mkTile`, `rivSvg`, `showResult`, `safeRect`.
Tests: new `look3d-test.js`, all passed: a whole base game by taps in 3D on phone and laptop without a page error, same result (93 to 89) with and without 3D, no 3D file without `?look=3d`, lost context and leaving. Today's look: 10 pictures (5 moments, both sizes) pixel-identical before and after. `guard.py` ok.
Not good yet: the ground is still busier than the flat tiles; never run on a real phone; 3 and 4 players and the later lessons were not looked at.
