# NR-GUNS, flight of ?shot=1, 29 Dec: rules and answers repaired, LOOK NOT PASSED (judge 3 3 3 3, 7 is needed)
Sources only; games/ not built, not published. Numbers: `TABLE-guns.md` (before > after). Tools: `qa/guns.cjs` (seconds to break a foe), `qa/guns-answer.cjs` (does a press or a hit answer in the same picture).

## Faults first
1. **An upgraded ship now has it easy.** Robot that sees late and aims badly, 16 flights a cell, Normal, same build with the rule off > on, hits a minute: stage 3 middle ship 2.57 > 0.57, strong ship 1.39 > 0.04; stage 11 cleared 0 > 50 % and 6 > 12 %. So power is NOT inside the old balance for upgraded ships. Knobs in `parts/weapons/guns.js`: LV (weapon levels), RUN (level found), PERK (upgrades). Making it harder again also takes away what the owner asked for; decision for the coordinator.
2. Plain ship is as before (same way of measuring): stage 3 hits 2.75 > 2.73, kills 23.5 > 23.9; stage 11 hits 7.34 > 7.46, kills 32.9 > 33.2.
3. **MINE LAYER: levels still give 0 to 5 %.** Mines fall only when I move sideways and reach the row late. Red, open.
4. **Steps below 20 % in the stand:** one garage level of a weapon (about 7 to 10 %, most were not measured one by one); of the measured steps 1-3, 3-6, 6-10: laser, swarm, wave, shell and drone 1-3 (15 to 17 %), fan gun 3-6 (17 %), wave 3-6 (18 %), disc 1-3 and 6-10 (9, 7 %). Found levels: 2 gives 24 % or more except disc (17 %) and mines; 3 gives 19 % or more except rail, disc, mines.
5. **Red, upgrades that move the time by under 20 % even at the top:** Rapid Coil (14 %), Wingman Drone (17 %), Piercing (pit stop and garage), Chain Lightning, Ricochet, Overdrive (4 %). The last five need a second foe behind, a kill on the beat, an edge or a gauge, which the stand does not have: their worth is not measured, not shown to be zero. At level 1 Power Core, Sharp Beat, Critical Core and Beat Drone give 4 %. The side turret makes some of the large numbers in the table: it counts as reached or not reached. Rapid Fire 1 shows 0 % because stage 3 already starts with it.
6. FLAME, ARC, BLADES, WELL, STORM do not reach a gunship in the back row (740); only the nose guns hurt it. BOUNCE DISC never hits what is straight ahead.
7. Judge, open: blades pass beside and below the foe; the shot of BEAT CANNON 1 is a dot; the foes are pale shells without a front; my hull goes flat pink when hit (film/avenue-game.js, not my file); no lasting damage seen.
8. abil-test is red in the same 2 lines before and after (burn trait, EMP and ram against the boss cap). Not mine, not repaired.
9. Not checked: real phone, movement, sound by ear, two weapons at once, other ships, bosses after their first plate, share of shots that land in a real flight, Hard and Very Hard. Legend: 10 flights a cell, about the same, on an earlier build of today.

## Causes found and repaired
| owner's words | cause, by number | before | after |
|---|---|---|---|
| "Weapons and upgrade not doing anything" | a foe could not break faster than a fixed time after its entry, whatever hit it | drone 1.88, turret 3.72, gunship 6.02 s for nearly every weapon, level and upgrade | turret: fan gun level 1 3.38 s, level 10 1.88 s; beat cannon 2.72 and 0.88 s; Power Core 12 2.72 s |
| the same, boss | fixed length | first plate off after 24.55 s with every gun | 23.6 s plain, 16.1 s at weapon level 10, 18.2 s with Power Core 12 (measured before the last small change of the plain pace) |
| the same, in the ear | the sound code asked `window.WP`, which does not exist | all 16 weapons had the sound of the fan gun at level 1 | 16 voices, the nearest two 6.6 dB apart; deeper with the level |
| "Bullets make no sense", "transparent" | the deep view shows a unit ahead 2.7 times as long, the shape that counts was not made shorter | a shot counted and vanished about 90 points before the drawn nose | it ends on nose, wing or shield |
| the same, fairness | that shape was too long, so fewer hits now | robot, 24 flights: phone 33, laptop 32 hits | 27 and 30, with shorter pauses between volleys (.45 > .32 s, .30 > .24 s) |
| "Buttons don't work emp shield" | blocked shot had no shield shape; DASH without a charge was silent | sparks only; no sound | bubble lights up and opens; sound and red shaking button |
| - | blades and storm cells never reached the front row; DROP's blast was stopped by the fixed time | 0 damage at the front row | they reach it from the front half; DROP clears |

All 9 moments of `qa/guns-answer.cjs` (DASH, EMP, both empty, hull, shield, both wings, last hull) answer in the same picture, with a sound, and with a number where one can change.

## Judge (fresh, saw only the pictures, rows shuffled, no names)
"Which weapon, which is stronger?": 4 of 4 pairs right, 4 of 4 stronger rows right; blades only after searching. Hits: 3 of 5 surely right; the shield was unsure, the bubble was added after that and no judge has seen it. Only four weapons were shown; the other twelve were judged on level in round 2 of flight-weapons (16 of 16 pairs).

## PICTURES
guns-strips.jpg | four weapons at level 1 and 10, 8 pictures .33 s apart, A blades 10, B fan 1, C storm 1, D beat 10, E blades 1, F storm 10, G beat 1, H fan 10 | A and E: blades below the foes, no contact seen; G: the shot is a dot
guns-hit-place.jpg | hit on the nose before, then nose, left and right wing after | the whole hull turns flat pink and hides the wound
guns-shield.jpg | shield stops a shot, before, after, after 5 pictures | rings are thin lines with corners, not glass

## The 15 rules
| rule | yes / no / does not apply | proof |
|---|---|---|
| 1 | yes | karpathy-guidelines, ponytail, i-have-adhd, fun-game-design read (their first 5000 letters) |
| 2 | no | owner's words taken from the brief; his own picture was not opened again |
| 3 | no | not measured here: doing nothing and random taps |
| 4 | yes | TABLE-guns.md, same stand and dice before and after |
| 5 | yes | rule of the fixed time and shape that counts repaired, nothing hidden; the shorter pauses are named above |
| 6 | no | most runs under a minute, one group of the old tests took over two; 402x874, iPhone name |
| 7 | yes | three rules tried for power, two thrown away on robot numbers |
| 8 | yes | NOT PASSED in the title, faults first |
| 9 | does not apply | no look work beyond the shield flash |
| 10 | does not apply | no look work |
| 11 | does not apply | no look work |
| 12 | no | the shield is lines of light, not a surface |
| 13 | does not apply | no references used |
| 14 | no | strips of 8 judged, nobody saw it move |
| 15 | yes | qa/guns-answer.cjs, 9 of 9; pick-ups not measured again |
