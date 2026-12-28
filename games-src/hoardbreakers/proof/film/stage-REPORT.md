# STAGE: the die and the great moments (`?look=film`, not published)
Look: `stage-die-phone.mp4` + `stage-die.jpg` (die, 20, 1, monster's die; filmed before ACT was merged), `stage-moments-phone.mp4` + `stage-moments-phone.jpg` (rows: tile, villain comes, villain falls, chest, victory, defeat), `stage-moments-laptop.jpg`. Phone films are 25 and 20 pictures a second, stepped clock.
1. **Die** (`src/moments3d.js`): folded card with rubbed edges, small canvas of its own, out of the bowl, three knocks on the beats of the sound, then rolls over its real edges; at rest after 0.85 s. Worked out backwards from the thrown number, the other sides go into shade. A 20 gets a paper crown and hops, a 1 tips up to look for a better side and falls back. Monsters throw a violet one from their own place.
2. **Moments** (seconds, who, what they want):

| Moment | Length | Rows |
|---|---|---|
| tile | 2.0 | the dark wants to keep the room: 0 to .9 black leaves fold away, .4 to 1.4 walls stand up row by row from the hero's side |
| villain comes | 3.4 | he wants to frighten: .4 two eyes blink, 1.14 snaps up, 1.32 lands with a red flash and his shadow, 1.75 roars; heroes step back from 1.36 on, each a little later |
| villain falls | 3.4 | he wants to stay up: sways .3 and .7, stands proudly 1.1, falls 1.3, scraps 1.72, heroes jump 1.95 |
| chest | 2.3 | it wants to be opened: up at 0, wriggles .34 and .54, bursts open .86, the treasure turns to the hero until 1.7 |
| victory | 4.2 | everybody wants to be seen: jumps from .45, paper rain .35, .8, 1.3 |
| defeat | 4.0 | the dark wants the room back: torches go out .3 to 2.3, the last light stays with the fallen hero, 3.2 to 4.0 back |

3. **Hooks**: one line in `dungeon3d.js`, two in `table.js` (play, finale; without `?look=film` as before). Uses HB3L.flash and its lamps, HB3L's black leaves, HB3F.parts.
4. **Tested** (`node stage-test.js die|ends|over|taps|game`): 240 throws end on the thrown number, upright, in place; a tap at 160 ms shows it by 180 ms and it still stays readable for its full time; after each of chest, fall, enter, win, lose the camera and lamps are exactly the game's, and a tap ends it within 0.2 s; same seed, same moves, same game with and without the moments (8 moves; tile and chest came up); no page errors.
5. **Cost**: 16 to 37 draw calls, up to 45,000 triangles on the phone, 39 and 47,000 on the laptop, read at the end of each film. NOT measured: speed on a real device (only software drawing here). The die is a second small WebGL canvas.
6. **Game time**: a tile takes about 0.5 s longer than before, a treasure about 2 s, a villain's entrance about 3 s; "fast" in Settings shortens all, reduced motion skips the moments and lays the die down at once.
7. **Not good or not looked at**: only the first adventure was filmed; the other boxes, big villains (dragon) and crowds were not. In the victory the game's own bell covers the companion for 2.5 s. After a die is counted the bowl's small die is recoloured by a CSS filter.
8. **For the coordinator**: `motion.js` is now inside the game's 3D file, so the credits page must name cab-9-chase (Ez Jones, MIT) for Hoardbreakers when this goes live.
