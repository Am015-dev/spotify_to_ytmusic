# Rampart and Vine in 3D, second round, 27 Dec: every point of CRITIC.md

Pictures: before-after-phone.jpg and before-after-laptop.jpg (today, 3D before, 3D now), the same position in all three. The critic's own save is not in the repo, so I made one of the same kind (all boxes on, 47 tiles, the computer played both sides). 402x724 and 2048x1085.

| # | The critic's point | Now |
|---|---|---|
| 1 | Followers lose their shape | Fixed. Every piece is the owner's painting, as in today's look, sawn out of thick wood: front to the eye, upright, a thin white rim, the thickness behind it, a shadow on the ground. |
| 2 | The mitre cannot be seen | Fixed. Mitre and crook have today's size and drawing. The pale shadow helper stays pale. |
| 3 | They reach into the next square, frames lie over them | Fixed as far as today goes: same place and size as today's picture, above the yellow frames, the nearer piece in front. Three pieces on one spot still overlap, as today. |
| 4 | Laptop: little 3D at whole-map size | Fixed. On a small map walls, houses and trees are drawn up to 1.5 times as high; up close they have their true height. |
| 5 | Two kinds of pieces | Fixed. Wagon, shepherd and reeve are wooden pieces from the same saw. Still flat: gold, messenger, wyrm, buildings, sheep counters (not followers). |
| 6 | Tile in hand and lit squares are flat | Fixed. Both show the tile in 3D, turned as it lies. |
| - | Journey map, title, end screen flat | Not done: not worse than today, and outside the 3D files. |

**The owner's follower models:** the 3D view no longer loads the four .glb models; it shows the owner's paintings of the same pieces, as today's look does. The models are untouched and still used by the page (players 5 and 6, end screen). Why: turned to the front they are still narrower than the known outline and carry no player colour of their own. The pieces are pictures made once from the painting, not turning models.
**My scores, as a stranger (phone / laptop):** readable 8 / 8, beautiful 8 / 8, feels like a game 8 / 8, clear next step 8 / 8, fits the style 9 / 9. My own judgement, not an independent one: the critic should look again.
**Cost:** most measured now 45 draw calls and 80k triangles (84 tiles, 2 players); 60 KB, only with ?look=3d.
**Tests:** look3d-test.js ok: four whole games of 84 tiles (phone, laptop, with and without 3D), all 56:130, no page error. It failed three times first: its bot tapped while the map was still gliding and hit the neighbouring square, in the game WITHOUT 3D. The bot now waits for the map. guard.py ok. The page without ?look=3d has the same code as before; only the version stamp of the 3D file differs. index.html is not touched.
**Not checked:** a real phone or graphics chip, landscape, more than 84 tiles in this round. Lying followers and a table of six were looked at in single pictures.
