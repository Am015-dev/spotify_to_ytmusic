# Part 6, BLOWS, third try, simulated body: NOT PASSED (three rounds, three fresh judges). Only with ?shot=1
Pictures: blows-7.jpg (laptop: knock-out by one blow, end of a chain, Kai rammed), blows-7-phone.jpg (402x874), rag-grey.jpg (one body, six blows, in grey). The reference clip stayed outside the repo. Nothing written to games/, nothing published.
1. **Marks** (weight, contact, fall, striker, Kai struck, phone): 3 4 4 4 2 3, then 4 6 3 5 4 4, then 4 6 4 5 2 5. Pass is 7 on weight, contact and fall; reached 4, 6, 4. Sum 20, 26, 26 of 60: round 3 brought no better sum. These rows are not the rows of REPORT-6, so the sums cannot be compared with it.
2. **Worst faults left** (judge 3): rammed Kai hardly answers and is back at the shield too soon; my last change there (the shield now touches his chest) took this mark from 4 to 2. The falling man lies level in the air for a moment, on the phone he "sits" with his arms up. Knock-outs to the head all go over backwards. No bounce or settling at the landing. The next foe's legs still cross the fallen man. The striker's rear leg is stiff, the wind-up is hardly seen (the game leaves .083 s between press and hit).
3. **Proof by code, on my own base before the last merge** (qa/foot-rag.js proof 60, a robot that only punches, two dice, 111 blows): fist to skin under 3 cm in 108 of 111, so this proof FAILS. Misses: twice a ninja who strikes in the same instant (19.8 and 7.0 cm), and one on the second dice (gunner, below). Feet under weight slide 4.7 cm at most: PASS. No joint past its limit by more than .8 degrees: PASS. Weight over the feet, or a step, or he falls, longest without .037 s: PASS. Same input, same fight: PASS. Second dice, misses: gunner at 23.86 s, 11.2 cm.
   **After merging the new distance rules (room.js: more foes near, another scale): worse.** Two dice, 146 blows: under 3 cm in 131, misses 3 to 120 cm: FAILS. Feet: 8.2 cm at worst: FAILS. Joints, balance, same input same fight: PASS. Rules unchanged by ?shot=1: PASS. One cause found and repaired after the merge (Kai aimed at a man already knocked out); the rest is open: gunners and heavy men whom the game strikes while they are drawn 1 to 2 m away. The judges saw the state BEFORE this merge; the camera now stands farther back.
4. **How these numbers are bounded:** a foot counts as carrying above a quarter of the body weight and while the hips are higher than .4 m; a lying man's feet are not counted. The recorded pose may start past a limit and gets up to .58 s to come inside; that time is not counted as a fault. Balance is a force on hips and chest, bounded by where the feet stand, not torque in the ankles. The foe's own weapon: shield .2 to .3 cm from Kai, ninja's sword 17 to 31 cm short, dog not measured.
5. **What was built:** film/street-rag.js, 13 parts with masses, 12 joints with limits, muscles that hold the recorded pose and let go at the hit, road contact, steps that catch the weight. Where, how hard and from which side the blow lands decides the fall: jaw over the heels, ribs fold and sit, from behind on the face (rag-grey.jpg). Pistol goes to the holster for a punch. The contact is now the picture in which the game does the damage (before, a fixed .06 s after the press). Kai stops at arm's length instead of the foe being pushed along the road.
6. **Rules, damage, times, reach unchanged:** qa/foot-impact-same.js PASS, 8 s, 2 runs each. The score differs between runs (240 or 360) in the build before this work too.
7. **Another way I propose, no more numbers:** the ram and the light hits need a recorded reaction as the goal of the muscles (today they pull back to "standing", so he straightens too early); a landing needs softer contact with a bounce; the wind-up needs either time from the game (owner's decision: the hit would come later than .083 s) or a fighting stance as soon as a foe is within reach.
   A step back: a fallen man lies under the phone's stick 0.8 to 1.2 % of the time (0.0 % in REPORT-6), because bodies now lie where they fall and are not drawn towards the houses. Foes seen before they strike (qa/foot-seen.js, 3 dice): phone 0 of 77 missed, laptop 2 of 84, the gunner at 84 s, 0.37 s as before.
8. **Not checked:** no real phone, no graphics card, nobody saw it move, no sound. Strips were made with the robot letting go of the buttons after the blow; a player who runs on sees less of the fall. Cost by plain code here: 2.0 ms a picture for one struck man, pose and simulation together; several at once on a phone were not measured. Laptop picture 60 to 70 draw calls, about 235 000 triangles. Less movement: seen in one strip, works. FLASH not tested.

## PICTURES
blows-7.jpg, row 1 and 2 | one blow to the head, laptop | folds like a hinge at the waist, one leg kicks up, next foe's legs cross him at +.52 s
blows-7.jpg, row 3 and 4 | end of a chain of four, laptop | body level in the air at +.38 s, no bounce at the landing
blows-7.jpg, row 5 and 6 | Kai rammed by the shield, laptop | hardly thrown back, kneels at the shield at +.62 s
blows-7-phone.jpg | one blow, phone 402x874 | fallen man sits in the air at +.22 s, arms up; at +.62 s he touches the right edge
rag-grey.jpg | one body, six blows, grey | blow from behind: hangs over the hands too long

| rule | yes / no / does not apply | proof |
|---|---|---|
| 1 | yes | karpathy-guidelines, ponytail, i-have-adhd and fun-game-design opened, the first part of each read, not to the end |
| 2 | no | no picture or words of the owner about blows exist in the job; worked from the faults in REPORT-6 |
| 3 | no | before the last merge: foes seen before they strike: phone 0 of 77 missed, laptop 2 of 84 (0.37 s, limit 0.40); random taps were not tested |
| 4 | yes | every cause traced by numbers before the change, e.g. the sinking hips: .93 to .67 m, the recorded hard stop, switched off for a blow |
| 5 | yes | contact taken from the game's own hit; the momentum of a stepping leg goes against the hips; no pose drawn over the fault |
| 6 | no | code at machine speed, phone 402x874 with touch and the iPhone's name; but some strips took 60 to 80 s, and no real iPhone |
| 7 | yes | simulated body in place of hand-made falls; stopped after round 3, point 7 names another way |
| 8 | yes | NOT PASSED in the title, marks and faults first, the failed proof is called failed |
| 9 | no | 18-code-only.md and the taxi's source not opened; this part is movement, worked from 2-movement.md and G1 |
| 10 | no | reference and ours went to each judge as separate strips of the same kind; one sheet with both only in round 1, in the scratch folder |
| 11 | does not apply | surfaces belong to other workers, no pass changed |
| 12 | does not apply | no surface, lamp or thing made |
| 13 | yes | G1 used for camera, size and fight only |
| 14 | no | punches recorded, falls simulated, judged by strips of 8; weight got 4 of 10 |
| 15 | no | the punch starts in the picture of the press and the damage falls in the picture of the contact; sound not checked |
