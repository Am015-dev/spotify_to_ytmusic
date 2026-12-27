# Redline Rally in 3D: the critic's points, second round
The critic saw the version before all circuits were in 3D. Checked on today's: points 1 to 6 were still true. My stop and my car were measured on all circuits, every second space.
Pictures: r2-laptop-start.jpg, r2-laptop-corner.jpg, r2-laptop-stop.jpg (above before, below after); r2-phone-far.jpg and r2-phone-start-rival.jpg (before, after, before, after). Film: r2-phone.mp4.

| Critic's point, worst first | Now |
|---|---|
| New, worse than the list: on the laptop a stand's roof covered my own car (at the start, after corner 1) | **Fixed.** The land was laid out for the title's camera and kept for the race on the same circuit; now it is laid anew for the race |
| 1. My stopping place hidden behind buildings | **Fixed.** The see-through car and the way shine through whatever stands before them |
| 2. Spaces cannot be counted | **Fixed.** One big round dot per space I drive over, every fifth one yellow |
| 3. Phone, far corner: camera too high, my car tiny | **Fixed.** The camera stays at about a third of its old height (330, before up to 900); only where the road curls back does it climb further (590 at most), so that my stop stays in the picture. My car is never shorter than 28 px (before 19). If the corner does not fit, my stop has priority and the note says how far it is |
| 4. Start: gate and portraits over the road | **Fixed.** The gate turns to glass while I stand up to 4 spaces before it; the road runs below the portraits |
| 5. Laptop: small map without limits | **Fixed.** The small map is larger and shows every corner's limit |
| 6. Phone: a rival's cards cover the next sign | **Fixed.** The open cards step aside just far enough |
| 7. Grain on the phone | **Not a fault of the look.** Without a graphics chip the game leaves out smoothing. To be seen on a real phone |
| 3D missing: other circuits, full race | **Done before this round** (all circuits). Journey map, talks and the podium are flat |

Scores, my own look as a stranger, not independent: readable 9, beautiful 9, feels like a game 9, clear next step 9, fits the style 9.
Cost: 77 draw calls, 69k triangles at the start on the laptop; file 791 KB, 208 KB zipped (+5 KB).
Hook lines: none; the wider card under the laptop's small map is styled by the 3D file and goes with it. Flat page: the same, letter for letter.
Tests: same seeded race with and without 3D; about 750 random taps in 3D without a page error; the last spaces of a race driven over the line by taps, phone and laptop (a whole race was not, a random driver is slow); guard.py ok.
Not good yet: at 5 of the sampled spaces on the phone and 1 on the laptop, all in tight bends, my stop 11 spaces ahead still lies outside the picture ("Whole track" shows it); on circuits with many corners the limits on the small map touch.
