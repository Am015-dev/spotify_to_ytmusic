# Crown City Smash in 3D, second round: every point of CRITIC.md
Judged from pictures at the critic's moments, phone 402x724 and laptop 2048x1085 (2-phone, 2-laptop, 2-journey). The scores are the builder's own; an independent critic has not seen this round.

| Critic's point | Done |
|---|---|
| Phone: tray, cards and curse box cover every monster while I roll | Fixed. Up to seven dice lie in one row (44 to 50 px each) and the camera frames the free strip between curse box and cards. Tested with 3, 4 and 6 monsters: all seen, with their red rings. With 8 dice the tray keeps two rows and the strip is lower (132 px). |
| Laptop: a name label on another monster's face | Fixed. A label takes the next free place (over the head, the shoulder, beside, at the feet); the back row stands further out. Tested with 2 to 6 monsters. |
| Busy pastel roofs behind small texts | Fixed. Plain roofs, and the town sinks into haze away from Downtown. |
| Claw marks and "-1" cover the one who is hit | Fixed. The claws strike the near edge, the flash stands behind, the number beside the head; the monster only turns red. |
| Painted boar next to flat ink monsters | Better. The paintings get flat steps of light and ink lines, the flat drawings get round light; the owner's files are untouched. The two hands can still be told apart. |
| Phone: empty streets while the tray is closed | Better. The frame follows the free space in half a second (at once with reduced motion, never while blows fall). Some street stays: the city is wider than a phone. |
| Lessons | Lessons 1 and 4 opened: in 3D, monsters free under the lesson card. The other eight use the same table, not opened one by one. |
| Journey | Filled. Four districts after the map: old town; harbour with sea, lighthouse and freighter; Spire Hill at sunset with pines; the station with train and portal. The map stays flat: a drawn page for choosing a stop. |
| End screen | Filled. The winner hops on the plinth, star bursts and confetti for half a minute; none with reduced motion. |

- Scores before (critic) -> now (own): readable 7 -> 8.5, beautiful 8 -> 8.5, feels like a game 8 -> 8.5, clear next step 7 -> 8, fits the style 9 -> 9.
- Cost: most seen 65 draw calls, 75k triangles on High with shadows and six monsters; the lazy file grew from 49 to 60 KB. Hook lines: none added.
- Tests, look3d-test.js: a whole game by taps on phone and laptop without a page error; the same seeded game line for line with and without the city; no file, lost graphics card, drawing error, reduced motion, nothing loaded without the address: pass; new: strip, signs, places, feast. The page without 3D is byte for byte the same.
- Not good yet: with six monsters on the laptop the curse box lies behind the player list (both looks, not in the 3D files); speed on a real phone not measured.
- For the next deploy: the live page already asks for models/arena3d.js, so ?look=3d shows this round as soon as it is pushed; offline.json needs offline-manifest.py.
- The five older 3D pictures and the film showed the first round and were replaced.
