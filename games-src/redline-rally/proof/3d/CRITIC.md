# Redline Rally in 3D: independent critic
**Better than today's look: yes, clearly on the phone; on the laptop yes for the feeling of racing, but counting spaces is worse there.**

| | Today | 3D | Why (3D) |
|---|---|---|---|
| Readable | 8 | 7 | Signs and labels are strong; my stopping place is not (1 and 2) |
| Beautiful | 8 | 9 | The best picture of the five games: cars, stands, evening sky |
| Feels like a game | 7 | 9 | I sit behind my car and see the corner come |
| Clear next step | 8 | 8 | Same dashboard, same line, same button |
| Fits the style | 9 | 9 | Same flat inks, same cars |

**Hidden, cut, small or confusing in 3D**
1. My stopping place can be hidden. In round 3 the pit building covers the see-through car and the road under it; only a red triangle floats above the roof. Today shows the car, the dots and every space (critic-laptop-hidden-stop.jpg). It is the main question of each turn.
2. The dots along the way are small grey-white patches between other white lines. Spaces cannot be counted from them.
3. Phone, when the next corner is far (23 spaces): the camera goes so high that my car is tiny and pressed against "Show again" (critic-phone-far-corner.jpg). Today keeps the car large there, but shows no stopping place.
4. At the start the finish gate and the rivals' portraits cover the road ahead.
5. Laptop: today shows the whole circuit all the time. In 3D the small map shows cars but no limits; those need "Whole track".
6. While a rival's cards are shown on the phone, they cover the next corner signs.
7. The picture was grainy with stair-steps on the phone. It may be the lower quality for slow machines; look on a real phone.

**Better than today**: the corner and its limit ahead of me (critic-phone-good.jpg), the small map on the phone, coloured tracks of who drove where.

**Where 3D is missing**
- Only the first circuit in the basic race has it (road3d.js:137). Full race (garage, weather), Season and all other circuits are flat; at most 3 of the 14 journey races are on the first circuit.
- Title, journey map and talks are flat; the result card has a flat podium over the 3D track.
- Present: the first guided game and the first journey race.

**Fix first**: draw the see-through car and its path through buildings, bigger dots, and a limit on how high the camera goes.

How: real taps, same seed and same 11 rounds in both looks, 88 of about 138 spaces, phone 402x724 and laptop 2048x1085, 3 rivals, same position in every pair. The result card was opened through the test scene. Software graphics, so speed was not judged. No page error. There is no maker's report in this folder to compare with. Pictures: today left, 3D right.
