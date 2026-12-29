# REAL WORLD (next/84-real-world.js), 29 Dec: NOT PASSED
1. **Two fresh judges, unnamed pictures beside the reference: world 5, then 4 of 10; whole picture 5, then 4; road ahead read at once 7 and 7; things told apart 6, then 5; materials in grey 4. Needed 7.** The second mark fell because I made joints and bumps stronger so that every pass is seen: the roadside broke into loud little squares. Afterwards I took them back (coarser far trees, no studs, calm metal rail); that last state has NOT been judged. Four rounds are used up, no further try with other numbers.
2. **Still worst in the world:** trees read as voxels, not as toy leaves (another way is needed: a few real leaf pieces, larger, instead of cells); the town's houses (blue, mint) are plain beside the towers, their own material was not touched; the hill still has a pattern like scales; crowd and flowers are small pieces of many colours; signs, gantry and the game's ring pile up far ahead. Not mine but named by both judges: empty brown road that ends black, thin white lines and a green patch in the sky at speed (LIGHT), speckled traffic (CARS).
3. **What is there now:** trees of bricks in five tints, lawn with dry patches and earth, hill in three rows with crowns against the sky, kerb stones, rail that falls over when touched (speed unchanged, 20 before and after), blades and flowers, five groups of people with a reason, walls of plates, picture boards, lit arrow walls on the outside of bends, and gantry, airship, pennants, footbridge or crane every 130 m (3 s at 150 km/h). Tower: two causes found, a 128 point picture with 40 windows repeated every 12 m, and the upper half turned by 4 degrees; now straight, 6 x 7 m windows; flicker per contrast .068 before, .036 after a hair's turn of the camera (measured before the last change of colours).
4. **Cost of this file alone, counted, traffic left out, software drawing:** owner's place +26,000 triangles of 684,000 to 804,000, shopping street +70,000 of 741,000 to 882,000 (8 to 9.5 percent), bend +47,000 of 643,000 to 752,000; +12 to +15 draw calls of 204 to 249. The first filling of the roadside took 56 to 98 ms once, behind the start; later 0 to 3 ms every 11 m. No device was measured, no speed is claimed.
5. **Not done, not checked:** night (windows of the towers light up by code, not looked at), Athens (switched off there), computers with a real shadow picture, two players. A page left open for long threw "byteLength of null" after many test pictures, with `?real=0` too, so not from this file; cause not found. `04-start-programs.js` is older than these surfaces: the coordinator should record it again. Pictures: world-final.jpg, world-strip.jpg, world-passes.jpg, world-step1.jpg, world-step2.jpg; the reference is not in them, it must not enter the repo.

## The 15 rules
| rule | yes / no / does not apply | proof |
|---|---|---|
| 1 | yes | karpathy-guidelines, ponytail, i-have-adhd read; fun-game-design not loaded: look job, no rule of play touched |
| 2 | yes | owner-0055.jpg; same place (-1628, -331) at 402x874 @3 as iPhone in world-final.jpg |
| 3 | yes | arrows only outside bends, none sideways on a straight; rules of play untouched |
| 4 | yes | picture and count before any change (own place, 244 calls, 808,420 triangles with traffic), same again after |
| 5 | yes | seam and flicker of the tower repaired at the wall itself (lmBuildAll, window surface), nothing hidden |
| 6 | no | iPhone name, touch, 402x874 yes; but pictures are the 3D view without buttons, and one check needed two runs |
| 7 | yes | stopped after round 4, second judge gave no better mark |
| 8 | yes | line 1 says NOT PASSED |
| 9 | no | 18-code-only.md followed; the taxi's and space example's own source and pictures were not opened, only the race references |
| 10 | no | order kept, but the reference stood beside ours only in the two judge sheets, not every round |
| 11 | yes | FILM.world.on[N], ?nopass=N, world-passes.jpg |
| 12 | no | own pieces have joints, dirt and sizes in metres; the town's blue and mint houses are still plain |
| 13 | yes | D5-owner-2 used for camera, density, large things overhead |
| 14 | yes | world-strip.jpg, 8 pictures; the rail tips, bounces and settles (upright 1.00, .93, .43, .20, .10, .09, .07) |
| 15 | does not apply | no button or pick-up; the rail answers with a fall and a sound, sound not listened to |

## The twelve passes, this file only (mean change in the crop when switched off alone; repeat noise .04 to .3, pass 12: 1.0)
| pass | seen / not seen | proof |
|---|---|---|
| 1 film curve and light | does not apply | 86-real-light.js, part LIGHT |
| 2 noise | seen | 12.2, world-passes.jpg: hill, lawn, trees |
| 3 bumps | seen | 2.7, 11.5 % of the points |
| 4 rough and shiny | not seen | 2.4 is measured, but by eye it is too weak |
| 5 dark joints | seen | 1.6, 6.3 % of the points, best on the near tree |
| 6 soft sun shadow | seen | 1.0, long shadows over the road, weak |
| 7 light through leaves | seen | 2.3, crowns to the left of the road |
| 8 mirror | does not apply | dry road, the owner's wish |
| 9 water light | does not apply | no shallow water beside the road |
| 10 edge light | not seen | 1.9 is measured, by eye it only makes trees a little warmer |
| 11 haze in layers | seen | three rows of hill in world-final.jpg; the haze itself is LIGHT's, not switched here |
| 12 glow | seen | 1.6, lit arrows; weaker than the reference's |
