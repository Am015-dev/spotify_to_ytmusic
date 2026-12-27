# Tidewake in 3D: the critic's list worked off
The same seeded position in all three looks: after-phone.jpg, after-laptop.jpg. New film: sea-3d-phone.mp4 (23 s). The old 3D pictures are gone, they show a look that no longer exists.

| Critic's point | Now |
|---|---|
| Phone: junk, pale junk, ring, dots and crosses in one small square | Fixed. No pale junk, no ring while a tile is held, no small dots on the phone. One thick gold line ends in one gold dot. |
| Phone: gold way thin and under the junks | Fixed. As thick as today's and drawn over everything, also in the far row. Its moving stripes are calmer. |
| Two junks of my colour read as two ships | Fixed. The pale junk is left only where I choose my start and have no junk yet. |
| Board smaller, narrows to the back | Mostly fixed. The eye stands higher and further away: the far edge is about 95 % as wide as the near one (was 91 %). On the phone the squares are as wide as today's and about 3 % less tall. The falls are lower for it. |
| Caption: tiny on the laptop, on the falls on the phone | Fixed. Laptop: today's size. Phone: on a paper-coloured label. |
| Junks stand on end | Fixed. They stay upright as on the chart, a small arrow shows the course. They still dive over the edge. |
| Compass rose almost gone | Fixed. Clearly visible under the water. |
| "Gold dot" hard to find | Fixed: the only gold dot on the board. |
| Map of the voyages flat | Not done: it has its own drawing and nothing is decided there by depth. The separate rule lessons were not looked at one by one. |

Scores, my own and not an independent audit: readable 8, beautiful 9, feels like a game 8, clear next step 9, fits the style 9.
On the laptop small dots for the other three turns stay, a third smaller, because there is room.
Cost: at most 28 draw calls, 40,000 triangles, one file of 58 KB.
Tests: sea3d-test.js all ok (same seeded game of 51 turns with and without, missing file, lost context, reduced motion, release); sea3d-play.js ok (a game by taps to its end on phone and laptop, no page error). The page without the switch is the same byte for byte except the address of the lazy file. guard.py ok.
Hook lines unchanged. Not good yet: never run on a real phone; gate and whirlpool still lie flat.
