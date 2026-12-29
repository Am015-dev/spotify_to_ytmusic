# Open after ../distance/REPORT-fights-4.md (PART NR-FIGHTS-4). Start with W
**W. The lost weapon (3, 3, 2).** It flies and lies there (`drop`, street-rag.js) but no judge can follow it. Tried: falls from the open hand; pushed clear of the legs; knocked up and out. Other way: not more physics: a glint and a clink at the landing, true size (foes' weapons are drawn 1.3 times too large, scan.js), away from the body's outline in the picture (choose the side by the camera).
**K. Fall (4, 4, 3).** Three recordings are in (ko, ko2, ko3), the marks stand. What is named every time: hips stay up while the back is flat, arms up. Other way: whole recorded body until the hips touch the road (muscles let go at .5 m now), and the struck man drawn half a body further from Kai in the hook (they overlap at the hips). ko3 (struck from behind) was never seen in the street.
**L. Kai stands in the legs of a man on the ground** (.74 %; named by all three judges). `around()` moves him at most .22 m.
**R. Ram (4, 5).** Reads as driven back. Left: the shield covers the contact, no mark on his body; arm straight at +.4 s.
**C. Fist (4, 5, 5).** Pistol is away now. Left: no mark at the jaw, the head leaves before the shoulder goes through; the backpack hides the fist in the hook.
Check: `node qa/rag-grey.js check` (new scenes neck, ram).

# Before that: Open after ../distance/REPORT-fights-3.md (PART NR-FIGHTS-3). Start with R
**R. The ram (both judges 2 of 10).** No picture shows the shield on Kai's chest, he crouches in place and fires at +.21 s. The barrier of the site stands before both. Tried: hand lower, hips higher, stronger arms (RAMK, street-rag.js): no better mark. Other way: a recorded shove as goal of the muscles, as the fall now has; Kai seen going back a metre (the camera follows him, so nobody sees it); the barrier is a solid model that the cut (`NF`) does not touch.
**Pistol while he reels:** holding it .5 s was tried and taken out: a weak player then needs 81 to 129 s for the pair at the crossing (33 s without).
**K. Knock-out (judges 3, then 4):** the second still says "stiff arch, a limbo plank" at +.24 to +.44 s on the phone. Only ONE recorded fall (90_18, a man whose rug is pulled); men struck from behind and one of four from the side still fall the old way. Next: a second recording. A man struck at Kai's left leaves the phone's picture because Kai runs on.
**C. Contact (4, then 3):** fist beside the face at +.14 s; the pistol in the hand makes the punch read as a shot; "SHOOT HIM" stands while he punches.
**W. The weapon** stays in the hand of a man out cold.
Done in this part: 2 (recorded fall, slide with less grip) as asked, but not passed by eye; 6 (who reels lowers his weapon); 5 (fist stays out .03 s longer); 1 better by number: head of a punched man behind Kai 64 -> 20 of about 600 pictures; 13.9 s, the shield man, is still hidden.
Check of the crash repaired here: `node qa/rag-grey.js check early`.
Measure and strips: as in the next lines; the older list follows.

# Open after ../distance/REPORT-fights-2.md (PART NR-FIGHTS-2). Start here
Worst for the last judge: 2 (weight 2 of 10): .3 s after the blow nobody is on the ground, the weapon still up. New: a man punched at Kai's back lays his arm over Kai's chest, the fist is lost behind it (../distance/fights2-back.jpg, 2 to 4).
Done: 1 (the man was a struck body already, by the pistol that fires by itself; street-impact.js), 7 and 8 (0 on the final code; dice 77 and 900 of 7 not run again), 10 (ring: lowest 3 cm of the bin). 4 better: body and fist rest .05 s; the flash now reads like a shot.
Measure: `GAME_DIR=<build> SEED=4321 FISTS=1 node qa/foot-rag.js proof 60` (also 77, 900), `node qa/foot-seen.js 402x874 100 <dice>`. Strips: `... FISTS=1 STILL=0 node qa/foot-rag.js strip out.png 402x874 k3 .09 .20`, ram = `HIS=1 ... r1`. Build with real folders for scan, scan-ground and live, not links: the build writes into them.
1. **Blow under a shop roof on the phone cannot be read** (judge 2: "no blow visible", blows-9-shop.jpg). Kai's back hides the man; the camera now goes 56 degrees round, but the two stand one behind the other in depth (z). Next: draw the struck man at Kai's own depth before the fist goes, as the shield man is now (street-impact.js, g.z).
2. **Falls: "tips over like a plank", "no slide, no bounce seen".** Tried: knees that bend more (then he "sits"), legs that hold .09 to .33 s, arms and shoulders that come down later (hands 0 to .5 s after the seat). Next: one recorded knock-out as the goal of the muscles until the hips are at .5 m, as done for the ram; slide by less grip of cloth on wet road (mu .62).
3. **Kai rammed: arm with the pistol stays up "like a wave", then he "sits on air".** The row of poses is RAMK (avenue-street.js), hips at .38 s too low, right hand at .10 to .22 s too high. He can also fire while he reels (rule of the game).
4. **Contact flash and hold.** No picture in which the fist rests on the jaw: the game goes on at once, sparks fly before the contact when the blow before still sparks. Next: hold both drawn bodies for .05 s, one flash at the knuckles.
5. **Follow-through short**: the arm folds back at once (blowAt, from .105 s).
6. **Struck men who stay up "dance"**: leg out, blade overhead while they reel (blows-9-blow.jpg, last three pictures). The recorded wind-up shows through the reeling body.
7. **A knocked-out runner's foot slides 7.1 cm** (limit 5) at 8.5 s, all three dice. Tried: grip until the hips are lower: no change.
8. **A gunner fires from 21 m behind Kai**, never seen (dice 77, 97.5 s). Came with the new fights (parts/street/fights.js): a foe left behind must not fire.
9. **Fallen man under the stick** 0.9 to 2.3 % of the time (was 2.7 to 6.3 % on the same tool). Tried: tipping to either side in the fall: no steady effect. He lies there because Kai walks past him.
10. **A black ring stays on the kerb** where a bin dissolves in front of a fight; stumps of the railing at the edge of the gap. The cut is `NF` in street-real-glsl.js and props.js; which thing draws the ring was not found.
11. **Skin of a body that lies right before the phone's camera breaks into plates** (judge 1).
12. Not measured: fist on a dog, how far Kai is moved in the picture of the contact, cost of a picture, balance with the later hit over a whole street.
