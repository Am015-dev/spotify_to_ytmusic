# Perch and Plume in 3D, second round, 27 Dec: every point of CRITIC.md

Pictures: before-after-phone.jpg and before-after-laptop.jpg (today, 3D before, 3D now), full-mat-*.jpg (15 birds, today and 3D), the same position in each. The critic's own save is not in the repo, so I made one of the same kind. 402x724 and 2048x1085.

| # | The critic's point | Now |
|---|---|---|
| 1 | Phone: birds disappear behind nests, signs and buttons | Fixed. Each bird is measured by what can be seen of it and fitted into its own space above its nest. Signs stand on the tail side, so faces stay free. |
| 2 | The next space stands out less | Fixed. The next one is today's white card, the later ones are pale and dashed as today. |
| 3 | The ground competes with the numbers | Fixed. Reeds, flowers and mushrooms are small and stand on the banks; the later spaces and the row's end have a light veil under the numbers. |
| 4 | Tucked cards hang between two rows | Fixed. The sign lies at the foot of its own bird's space, clear of the eggs; on the phone it passes the edge by a dot or two. |
| 5 | Free places in a nest cannot be counted | Fixed. Dashed eggs, as today. Up to four eggs lie in one row, so none hides another. |
| 6 | Rival's mat flat, dice small | Rival fixed: the same land, the birds stand on it without frames (pictures, not live 3D). Dice larger than before, on the laptop still a little smaller than today. |
| - | The feeder's outline is jagged | Fixed. One ink line round the tray, round forms on the tower. |
| - | Journey, story, title, end screen, hummingbirds flat | Not done: not worse than today, and outside the 3D files. |

Also found and fixed: a bird was missing for a moment until its 3D figure was ready (today's picture now stays until then).
**My scores, as a stranger (phone / laptop):** readable 8 / 8, beautiful 8 / 9, feels like a game 8 / 8, clear next step 8 / 8, fits the style 8 / 8. My own judgement, not an independent one: the critic should look again.
**Cost:** full mat of 15 birds, shadows included: 91 draw calls, 144k triangles on the laptop, 122k on the phone (limit 150 and 150k).
**Tests:** tests/look3d.js PASS: whole games by taps with and without 3D, same end (phone 41:62, laptop 35:72), no page error; leaving, lost graphics, missing file and reduced motion checked. guard.py ok. The page without ?look=3d is identical but for the version stamp of the 3D file. index.html is not touched.
**Weakest now:** on the phone eggs in a nest for four or more are small (about 8 dots wide). The full mat was filled by hand, not played.
**Not checked:** a real phone or graphics chip, phone landscape, more than one rival, wide birds and hummingbirds in their spaces.
