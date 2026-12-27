# Cauldron Fair in 3D, second round: every point of CRITIC.md
Judged from pictures at the critic's moments, phone 402x724 and laptop 2048x1085 (2-phone, 2-laptop, 2-journey, 2-end). The scores are the builder's own; an independent critic has not seen this round.

| Critic's point | Done |
|---|---|
| Laptop day: bright tents, hard shadows | Fixed. Everything round the pot loses colour and light with its distance from it; soft, weaker shadows; brushed cloth instead of smooth stripes. |
| Phone: hats and aunt button on the glowing rivets | Fixed. The rivets keep to the free middle of the lower rim, always the same places. The buttons did not move: no other corner is free. Tested: no rivet under a button. |
| Phone: the fair is only a strip | Not changed. The pot needs the full width or the numbers shrink. The strip now changes with the place of the journey. |
| White chips on pale yellow brew | Fixed. Brew under the track is darker at every heat, deeper amber and olive, stronger shadow under each chip. |
| Peg people and smooth tents simpler than the painting | Better: arms, hands, hair, belts and collars, brush strokes on all cloth. Still simpler than the painting. |
| Choice box covers the bottom of the pot (laptop) | Not changed: the same in both looks and not in the 3D files. |
| Lessons | Lessons 1, 3 and 7 opened: all play at the 3D pot. The list stays flat (text). |
| Journey | Filled. Each part of the map has its own 3D place: fair, Market Street, swamp, castle yard. The cloth and the judges' tent won on the way now stand in that place (before: on blank paper). Map and talks stay flat: drawn and painted pages for reading, the map is shared with the other games. |
| End screen | Filled. After a win the folk hop, the pot throws gold, rockets rise over the tents; the page is dimmed less and paper scraps fall behind the text. None with reduced motion. |
| Jump from day to the shop's night painting | Softer: the same painting in morning or evening light. |

- Scores before (critic) -> now (own): readable 8 -> 8, beautiful 8 -> 8.5, feels like a game 9 -> 9, clear next step 8 -> 8.5, fits the style 8 -> 8.5.
- Cost: most seen 44 draw calls, 69k triangles; the lazy file is about 800 KB as before. Hook lines: none added.
- Tests: look3d-test.js on the merged code: one nine-day game by taps on phone and laptop, no page error, same result, same dice and same log with and without 3D (22-36); on the 3D files as committed: missing file, lost context, release on leaving, reduced motion, all 54 spaces: pass; new: the four places, the won table, free rivets, the feast. The page without 3D differs only in the version number of the lazy file.
- Not good yet: "The pot explodes!" still stands about a second before the bang (the text is not in the 3D files); on the phone the end card hides the feast until "Look at the table"; speed on a real phone not measured.
- The six older 3D pictures and the film showed the first round and were replaced.
