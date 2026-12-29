# Nightrun live, round 2, PART SCAN: NOT PASSED (no judge has seen it; my own look finds the faults below)
Pair for the owner: `pair-code-scan.jpg` (left `&mat=code`, right `&mat=scan`, same second, same camera, 402x874). Scan is the default of the test page; the game itself is untouched.

1. **Faults, most seen first.** House fronts still cannot be named from the ship: brick, plaster and sheet are clear from 20 m straight on (`scan-near.jpg`), but in flight they are seen at a flat angle and get too little light. With the baked light switched off for a flat one (`?pass=1`) they are a little clearer, not clear. So it is light AND contrast. The bottom third of the road is still dark. In flight the blur draws the road grain into streaks. Bumps (pass 3) change 0.2 to 0.9 of 255 in flight: not seen.
2. **Also wrong.** Awnings look like wood. Shutters flicker blue and brown in fine lines when seen from near. The roof signs are too flat to read from below. The row of barriers looks like a brown band from above. No scanned poles; air units are still the boxes of world.js. A pale L-shaped gap at the recessed doors (`scan-near.jpg`, right) shows the sky: hole in world.js, left side near z 25 to 30, not mine. Cars, ship, far towers, white discs: not mine, unchanged.
3. **Done.** 11 photographed surfaces at true size; road with patches, tar seams, wheel tracks, oil, broken places, pools with an outline; paving stones; walls with run-down water, splash, fallen plaster over brick, sheets with joints and rivets. 32 tall and 36 wide signs on four sheets, tubes, lit plates, letters, pictures, dead letters. Bins, rubbish, cardboard, crates, switch boxes, hydrants, barriers.
4. **Numbers, same second (t = 5.6).** Calls 91 -> 107, triangles 187,000 -> 226,000 (most in 40 s of flight: 108 and 264,000; limits 150 and 300,000). Software drawing about 1240 -> 1480 to 1610 ms, so 20 to 30 percent slower; no phone measured. Start 15 -> 7 s, software. Pictures and models loaded: 5.0 MB with the light (limit 8). Texture memory 224 MB, computed; code look 208 MB; that is much for a phone.
   After the merge with the new cars, same second: 374,000 triangles with scans, 335,000 with `&mat=code`: OVER the limit of 300,000 in both. The things add 39,000; the cars must lose the rest. The pair shows this merged state; the other two pictures are from before the cars.
5. **Hooks for others.** `draw.js`: two places take their text from `LIVE.SCAN` (surfaces, signs). `fly.js`: `await L.surf`, then `L.things(w)`. `index.html`: `surf-scan.js`, `things.js`. `world-view.js`: `await`. `film/scan-ground/models.mjs`: two optional arguments. For PART BLENDER: light on the fronts is the largest gain now; give `world.spots = [{k:'air', p:[x,y,z], yaw}]` and leave out the box, and the scanned air unit hangs there. Mean colours of the surfaces are the ones the light was baked with, except that walls are drawn lighter (1.9 before dirt).

## PICTURES
- pair-code-scan.jpg | under the bridge at the crossing, code and scan | fronts left and right dark and without a nameable material; road grain drawn to streaks at the bottom
- scan-near.jpg | four places from near: red brick, plaster, sheet, pavement | awnings like wood; pale gap at the door on the right; ground floors almost black
- scan-barriers.jpg | another place, barriers in the middle of the road | barriers read as a brown band; bottom right almost black

## The 15 rules
| rule | answer | proof |
|---|---|---|
| 1 | no | karpathy, ponytail, i-have-adhd: only their first page read; fun-game-design not loaded, no play was changed |
| 2 | yes | first fault of the brief, the even brown road, repaired first, same camera: pair-code-scan.jpg |
| 3 | does not apply | no rule of play touched |
| 4 | yes | numbers before and after in line 4; `?mat=code` brings the old look back |
| 5 | yes | no bent shot; the pair is one camera, one second |
| 6 | yes | 402x874 by code, 20 places in 40 s of flight without a graphics error, under a minute; not with touch or the iPhone's name |
| 7 | yes | fronts: after two rounds of surface numbers I stopped, cause handed on as light |
| 8 | yes | faults first, not passed |
| 9 | no | 18-code-only.md and the example not opened in this round; the material rule of 02:05 was followed instead |
| 10 | no | two reference pictures of set top looked at once beside ours, not every round; difference: there a sign lights its whole wall, here it does not |
| 11 | yes | table below, five passes switched and measured at t = 11.4 |
| 12 | no | shutters, awnings and the ground floors are still weak, see line 1 and 2 |
| 13 | yes | references only looked at, nothing taken from them |
| 14 | does not apply | nothing that moves was changed |
| 15 | does not apply | no button or pick-up |

## The twelve passes (mean change of 255 when switched off, road / fronts)
| pass | answer | proof |
|---|---|---|
| 1 | seen | with `?pass=1` the street turns grey and flat |
| 2 | seen | 7.7 / 16.9 |
| 3 | not seen | 0.2 / 0.9 in flight; seen only from near |
| 4 | seen | 6.1 / 2.9, pools against dry road |
| 5 | seen | 4.3 / 2.2 |
| 6 | not seen | not switched in this round; dark ground laid under the things, scan-near.jpg |
| 7 | does not apply | no thin cloth lit from behind |
| 8 | seen | 3.2 / 0.3, signs in the pools |
| 9 | does not apply | no water to look into |
| 10 | not seen | ship, not mine, not switched |
| 11 | seen | haze over the far street, unchanged, not switched |
| 12 | seen | glow of the signs, unchanged, not switched |

Licences: `live/data/SOURCES.md` and `film/scan-ground/SOURCES.md`, all CC0. Not taken: a manhole cover with a maker's name.
