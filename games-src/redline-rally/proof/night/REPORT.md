# Redline Rally at night in the rain, in the running game (28 Dec, 4 rounds, 40 minutes). Weakest first
**Not passed: no round got 7 in every mark.** A big step from today's look, still clearly behind the taxi film. It is off by default; nothing is published.
See it: `python3 build.py`, open `redline-rally.html?look=night`, or Menu > Settings > Look: Night, rain. Pictures: `round-1.jpg` to `round-4.jpg`, `round-4-after.jpg`.

## Marks (a new judge each round, from still pictures, none could play it)
| Round | what to do | me / enemy / thing | world makes sense | play on (guess) | light | material | depth |
|---|---|---|---|---|---|---|---|
| 1 | 7 | 6 | 6 | 6 | 5 | 5 | 6 |
| 2 | 7 | 5 | 6 | 6 | 7 | 5 | 7 |
| 3 | 7 | 6 | 6 | 7 | 7 | 6 | 7 |
| 4 | 7 | 6 | 6 | 6 | 7 | 5 | 6 |

After round 4 I took the headlight glare on the road back to about half, dimmed the rivals' tail lamps while one chooses, and fixed two technical faults. **That last state (`round-4-after.jpg`) was seen by no judge.**

## Still behind
1. **Start grid:** the camera stands behind my car, so the cars behind me are larger and cover it. It has a "You" plate and the rivals dim their lamps, but every judge named it. Next step: another camera on the grid.
2. **Material:** spectators and grass look dry and plain beside the wet road; the cars look a little like toys.
3. **Reading while cars drive:** spray, glare and the white ring come close to the white spaces. The judges say spaces read worse than today; measured (below) they are better in the middle and worse in the weakest places.
4. Phone, cards laid: the sign of the corner after next is not in view, today it is. Rivals' coloured trails look like lanes. Finish: the words come only with the next message (as today).
5. Cars larger: on the laptop and while driving, yes. On the phone, while a far stopping place must be seen, as small as today.

## Checked
- **Rules:** whole seeded races equal state by state in flat, 3D and night (Red Canyon 27, riviera 28 states); `golden-test` 60 races the same; all rules tests green. Today's look: old and new build differ no more than the old build from itself (2 circuits).
- **Reading**, lightness distance to the road, phone, 6 circuits, middle value today -> night (weakest fifth): spaces 44 -> 52 (29 -> 23), corner line 30 -> 39 (15 -> 18), my stop 49 -> 56 (44 -> 32), my way 42 -> 54 (40 -> 22). Laptop: not measured, the check does not finish in a minute here.
- **Brightness**, laptop: mean 78 to 89, 20 to 37 % under 40; taxi film 65 to 85, 13 to 33 %.
- **Safety**, `night-check.js`: one context, all shapes and textures given back; at rest 8.7 pictures a second, hidden page none; 21 window sizes in a row = 2 new canvases; at most 2.1 million points in a picture; no new picture while one is unfinished; three steps down (no smoothing, small mirror without smear, no mirror), then back to day by itself, also when the card gives up. The choice can be changed in the middle of a race.
- **Table test by real taps:** flat table passed in full. Night: 2 of 4 parts passed, the rest did not finish within 290 s of software drawing; no fault seen, but not proven.

## Cost, counted. No graphics card here: NO speed is claimed
| | phone 402x670 | laptop 1366x768 |
|---|---|---|
| draw calls, all passes | up to 155 | up to 160 |
| triangles, all passes | up to 310,000 | up to 379,000 |
| passes | 12: mirror (half size), world (4 samples), 5 down, 4 up, finish; +1 for the small window with a far rival | the same |
| programs | 23, all asked for before the first picture | 23 |

That is about 3 to 5 times the triangles of today's look (57,000 to 77,000). Try the owner's laptop before this goes to anybody.

## Files
`src/cars3d.js` car bodies, `src/film3d.js` light, surfaces, passes; small hooks in `road3d.js`, `scenery3d.js`, `live.js`, `table.js`, `title.js`. `build.py` writes `models/film3d.js` and `models/race3d.js` under `games/`: both were put back, so the live game still has the older trial behind `?look=film`. Again: `night-shoot.js` (six moments by real taps), `night-check.js`, `film-check.js`.
Ideas and some short formulas after cab-9-chase (MIT, 2026 Ez Jones), named in the file head.
