# PART PEOPLE, bodies and heads by code, 29 Dec: NOT PASSED (two fresh judges: 2, 2, 3 of 10 and again 2, 2, 3; needed 7). Only with ?shot=1&fit=1
1. **Faults first.** Both judges saw ours at once and named the same difference: no believable body and head under the clothes ("padded dolls", "clothes-textured puppets"). In detail: the bat man's cap, collar and neck meet in a lump and his face is not readable in the fight; the gunman's red jacket glows evenly; legs look like tubes, boots like pipes; the arms make no fold of their own when they are raised (folds are fixed in the rest pose); feet do not press on the ground; the shield man is round blue lumps. Skin in the forehead of Kai's hood (judge 2) is repaired since, but no judge has seen the last state.
2. **Stopped by rule 7:** same difference named twice, no better mark. Not a third try with numbers. Other way I propose: a naked body first (skeleton, chest, muscles as measured), judged naked in clay; then cloth that is hung on it in the POSE of the moment (folds from the bend of elbow, shoulder, knee, worked out per figure), and poses with weight.
3. **Not done as asked:** (a) only the HEAD was moved by a script until it fits; the body's sections were set by hand after the measured means, no error number exists for body or clothes; (b) the head uses about 140 numbers, not 80; (c) the spread between the men is measured but does not steer the five persons, their differences are my choice; (d) fold depth and spacing were measured on the library and used as a scale, ours were not measured back; (e) hair is tufts and paint, not strands, the beard is paint; (f) all references are of ONE library, eight men; (g) camouflage, tattoos, respirator, sleeve badge and leg lines of the owner's sheets are missing; (h) error by picture comparison (normals, colour, spectrum) was not made.
4. **Made:** `film/fit/people/`: measure.py, folds.py, fit.py (measuring, need the library outside the repo), measures.js, head.js, cloth.js, garments.js, people.js, hook.js, bench view.html. Five people: Kai, knife man, bat man, gunman, shield man. No scan, photo or table of points; one line in `parts/build.py`. Without fit=1 the hook does nothing; the old people and film/scan/data stay as they are.
5. **Lamp:** foes were 36 and 40 of 255 DARKER than the street behind them. Kai's lamp now reaches them (hook.js, `lamp=0` = off). The commit text of step 3 says +34 and +25; the code of that commit gave only +25 and +15. The last state is measured below.
6. **Not checked:** speed on a real card or phone; bat man's and shield man's contrast; the strip and the passes were taken in round 3, before the bodies were made slimmer; nobody compared score or hits with and without fit=1 (the hook changes only what is drawn). The judges recognised the reference pictures, so the test was not blind.

| measure | result | asked |
|---|---|---|
| head by code to the mean of 8 men (skin, without ears, eyes, hair) | .71 mm, face .67 mm (skull alone 4.44) | as small as possible |
| spread between the men, mean / most (with their hair) | 7.8 / 33.6 mm | - |
| creases of the library: spacing, height rms, length to width | sleeve 71 mm, 1.0 mm, 1.7; trousers 75 mm, 1.6 mm, 1.8; trunk 76 mm, .8 mm, 2.3 | - |
| foe against the street, head and shoulders, 402x874 | knife man +43, gunman +27 | 25 |
| laptop, two runners near | 81 calls, 466 000 triangles | 110, 600 000 |
| phone, worst of the moments looked at | 71 calls, 206 000 triangles | 80, 260 000 |
| script time for all five, this machine, laptop version | about 1.1 s (180 to 340 ms each), made one by one behind the title | 1.5 s |

Pictures: people-1.jpg (measured mean, before, now), people-2.jpg, people-3-phone.jpg, people-4.jpg (last state), people-strip.jpg, people-passes.jpg. "Measured mean" is the average of eight men, no single man.

| source | page | licence | used how |
|---|---|---|---|
| Rocketbox avatar library, Male_Adult_01, 02, 05, 06, 08, 10, 12, 14 | github.com/microsoft/Microsoft-Rocketbox | MIT | measured outside the repo; only means are in measures.js |

| rule | yes / no / does not apply | proof |
|---|---|---|
| 1 | no | karpathy-guidelines, ponytail, i-have-adhd read; fun-game-design not opened, no rule of play touched |
| 2 | no | owner's "blobs of clay": head repaired first, people-1.jpg; judges still say dolls |
| 3 | no | foes are found faster (+43, +27), but the other three laws were not tested |
| 4 | yes | same second with and without foes; the 3 mm error of the first fit was traced to a scrap of inner mouth in the map |
| 5 | yes | hood pierced by the skull: repaired by a rule (cloth 9 mm outside the skull), not by hiding |
| 6 | no | by code, phone 402x874 with the iPhone's name; several picture sets took 60 to 100 s |
| 7 | yes | stopped after two rounds with the same mark, other way in line 2 |
| 8 | yes | NOT PASSED in the title, faults in line 1 |
| 9 | no | 18-code-only.md read, the example's own source not opened: it has no people |
| 10 | no | outline before surface, yes; but the reference stood beside ours only in round 1 and for the judges |
| 11 | yes | people-passes.jpg, table below, each pass off alone |
| 12 | no | folds, seams and dirt there; boots and shield man still too plain |
| 13 | yes | store pictures only for the judges, outside the repo |
| 14 | yes | recorded movement unchanged, people-strip.jpg, eight pictures |
| 15 | does not apply | no button or pick-up touched |

Passes: mean change of 0 to 255 at 7.45 s, laptop 960x540, round 3.

| pass | seen / not seen | proof |
|---|---|---|
| 1 | seen | 34.1 on the people, 28.6 in the whole picture |
| 2 | seen | 4.2 / 3.0 |
| 3 | seen | 3.1 / 1.9 |
| 4 | seen | 7.0 / 6.5 |
| 5 | seen | 9.3 / 5.4 |
| 6 | not seen | 0.7 / 0.4, no lamp shadow falls on them at this moment |
| 7 | not seen | 0.3 / 0.1, no light through ear or fingers |
| 8 | seen | 2.9 / 4.5 |
| 9 | not seen | 0.6 / 0.5, no sunken ground in this street |
| 10 | seen | 3.7 / 0.6 |
| 11 | seen | 5.3 / 11.9 |
| 12 | seen | 11.3 / 11.0 |

## PICTURES
people-1.jpg | head alone, bench, measured mean, before, now | neck is a pipe, short hair a painted cap, ear without depth
people-3-phone.jpg | phone: first runner (before, now), Kai running, gunman, shield man | gunman's jacket glows evenly red; shield man's body lost behind the dotted pane; Kai's rear foot melts into the black road
people-4.jpg | laptop, two runners near; below it four people on the bench | bat man's face hidden by cap and sparks, cap meets collar in a lump; Kai's boots are pipes
people-strip.jpg | blow, throw and fall in eight steps, bodies of round 3 | sleeves keep the folds of the rest pose while the arm is up; muzzle flash bleaches the green pullover at 7.75 s
people-passes.jpg | one moment, one pass off at a time, bodies of round 3 | passes 6 and 7 change nothing on the people
people-2.jpg | first time in the street, before and now, round 2 | hood is a ball, hem wider than the chest; both repaired in round 4
