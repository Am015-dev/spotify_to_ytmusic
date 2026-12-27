# Gloamwar in 3D: the critic's points, second round
Pictures: r2-laptop-army.jpg (above before, below after); r2-phone-army.jpg and r2-phone-battle.jpg (before, after, flat). Film: r2-phone.mp4.

| Critic's point, worst first | Now |
|---|---|
| 1. Lifting an army: the rest of the map stays bright, the gold runs over the border | **Fixed.** All other land steps back further than on the flat map; the lit lands, with their castles, woods and people, keep their full light. The soft wall of light is a clean band just inside each border: gold march, red attack, white home |
| 4. Castles and peaks reach over the border | **Fixed.** Where a castle or a peak covers a border, the border shines through it, never over the figures |
| 2. Phone battle: Chalkeia a plain grey shape | **Fixed.** Lit windows, a chimney with smoke; every 3D town now has windows. The walls are still a little darker than the flat ones |
| 3. The relic's road is a glowing band | **Fixed.** The flat map's row of round dots; a gentle light walks along it |
| Same in both: the name Sideros covers its army's strength | **Fixed in 3D.** A name on a strength moves aside as little as it must (here onto the hats of the Hydrea troop) |
| Same in both: "Show again" over the top of the phone map; the lamp choice over its sentence on the laptop | **Not changed.** Both belong to the flat page (desk.js), which had to stay as it is |
| 3D missing: small overview map, dice | **Not changed.** The critic calls both fine flat |

Scores, my own look as a stranger, not independent: readable 8, beautiful 9, feels like a game 8, clear next step 9, fits the style 9.
Cost: 18 draw calls, 101k triangles with an army lifted on the laptop (before 16 and 94k); file 726 KB, 188 KB zipped (+4 KB).
Hook lines: none new. Flat page: the same, letter for letter, but for the version stamp of the 3D file.
Tests: same seeded game with and without 3D (2 seeds, 260 moves each); 231 random taps in 3D on phone and laptop without a page error; guard.py ok.
Not good yet: the random taps stayed in round 1, so no whole war was played by taps. Not seen: a siege with ladders, a crowded late map, a real phone.
