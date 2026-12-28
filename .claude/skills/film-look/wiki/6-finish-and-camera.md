# 6. Finishing and camera
## Order after the picture is calculated
clean (denoise) -> rain -> spray -> flames -> sparks -> bloom -> lens -> colour -> film curve -> grain.
| Step | Numbers |
|---|---|
| rain | 30,000 drops in a box that travels with the camera; streak = way of the drop while the shutter is open; colour = picture blurred 32 times smaller at that place x 0.85 + a little blue grey; long streaks fainter |
| sparks | streaks from the same shutter; hidden behind things by depth |
| bloom | 7 sizes, each half of the one before; about 11 % added, picture x 0.9; very bright points damped first |
| lens | colour fringe 0.4 % at the edge, corners darker |
| colour | shadows a little blue (x 0.90, 1.0, 1.13), saturation x 1.06, then the film curve (ACES) |
| grain | 1.3 to 2.5 %, stronger in the dark; also hides colour steps in night skies |
Page: `finish()` does lens corners, colour, curve, grain in one pass. Rain on the phone: three layers of stripes in the shader (demo) instead of 30,000 drops.
## Smear (motion blur)
Shutter open 0.4 of a picture. **The hero and the two chasers are taken at the middle moment, the world over the whole time:** the hero stays sharp, the city streaks. In our games only in films; never on anything that is read.
## Camera of the example (for films and trailers only)
One take, never a cut. Rows like the cars: ahead, sideways, up, lens angle (40 to 56 degrees), and how much it looks at rival A or B (0 to 0.3). It lags behind by 0.05 s like a person. It rolls with 30 % of the taxi's lean. **Framing help:** before the hero would leave the picture the lens opens, 0.22 s ahead of time, by up to 1.85.
Hand tremble: three speeds of noise (about 2.7, 6.9, 15 a second), stronger at speed and after hits.
Hit: kick away from the contact in ONE picture, ringing at 4 to 7 a second, gone after 1 s (`FILM.kick`), harder when near.
## Our films
2 to 5 s, begin and end on the table picture, camera may go low and close in between. Nothing else in a game may move the picture.
