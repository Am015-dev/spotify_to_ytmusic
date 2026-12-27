# Vale of Banners in 3D: repairs after the critic (CRITIC.md)

Same seed and same moments before and after, phone 402x724 (touch) and laptop 2048x1085 (mouse), software renderer; no real phone. Pictures: `after-*.jpg` (today, 3D before, 3D now), film `after-film-phone.mp4` (one building in each of four seasons, played ahead by the computer in between).

| Critic's point | Now |
|---|---|
| 1 Upper middle crowded | Fixed: keeps are a quarter lower, buildings a sixth, and the camera looks down more steeply, so the building behind stays in sight |
| 2 Lore stall behind the tag, stray "+4" | Fixed: a field tag now lies inside its own empty space and covers no neighbour; the "+4" sits at the foot of its stall |
| 3 Tags lose their count | Fixed: every tag shows count and points on both sizes, also where today shows only "+12" |
| 4 Borders covered by roofs | Better: with lower buildings the walls between the front rows are in sight; flags still cross a border here and there |
| 5 Rows lower on the phone | Rows are 37 px apart (33 before, 38 today); a space I may fill is now 50x42 px to touch (54x33 before, 46x44 today) |
| 3D missing: rival's estate, result window | Both done: the rival's estate beside my table on the laptop and when I open it on the phone, and my finished estate in the result window |
| 3D missing: journey map | Not done: a drawn page of its own, not a small change |

Judged like a stranger (maker's own eyes, not an independent review): readable 8, beautiful 9, feels like a game 9, clear next step 8, fits the style 9.
Drawing: at most 40 draw calls and 46,536 triangles; the small pictures are drawn once for each change.
Changed: `src/estate3d.js`, `src/models3d.js`; hook lines in `src/ui.js` `renderEstate` and `showResult`, and the `.est3` rules in `src/table.css`.
Tests: `test/estate3d-test.js` phone, pc and rest passed: whole games by touches (204 and 188) without a page error and with the same result with and without 3D, fallbacks, reduced motion, leaving. Today's look: 7 pictures (phone 4, laptop 3) pixel-identical. `guard.py` ok.
Not good yet: on the phone a tag touches the lower edge of the number above it; the spaces are 5 px narrower than before on the phone, in exchange for the height; the solo river land keeps its flat drawing; never run on a real phone; 3 and 4 players were not looked at.
