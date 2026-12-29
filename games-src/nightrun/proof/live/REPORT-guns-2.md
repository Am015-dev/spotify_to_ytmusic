# NR-GUNS-2, flight of ?shot=1, 29 Dec: balance PASSED by robot, weapons at a glance NOT PASSED (judge 6 5 6, 7 is needed)
Source files only. Open points: `OPEN-guns.md`. Tools: `humanbot.js`, `qa/guns.cjs` (new foe `two`), `qa/weapons-shots.js` (new `ROW=4`), `qa/guns-answer.cjs`.

## Faults first
1. **The game is easy again for every ship since the merged 10 s events** (c492418c): the plain ship clears stages 7 and 11 in 77 and 75 %, before that merge 0 and 0 %. My limit "clear rate within 5 points" is met at 98 to 100 %, so it proves little there. Not mine, needs a decision.
2. **Weapons: 8 of 16 named with certainty** by the fourth judge (first judge: 6). Weak: mines, rockets, beat cannon, fan gun, burst shell, disc, rail, frost. The beat cannon stayed a violet ball after two repairs.
3. Hits on far foes are a small glow; foes do not react except to the fan gun.
4. By accident I started `parts/build.py --help`, which builds into `games/`. The 16 changed files were put back at once from git; nothing of it was committed.
5. Robot flies the laptop size (960 x 540), 48 flights a cell: chance alone moves a clear rate by about 6 points. No phone, no person.

## 1. Strong ship, robot that sees late, Normal, final code, 48 flights a cell (middle ship 24)
| stage | plain: hits a minute | strong: hits a minute | share (60 % needed) | strong with the rule off | strong clears: off > on | plain clears |
|---|---|---|---|---|---|---|
| 3 | 1.57 | 1.52 | 97 % | 0.23 | 100 > 100 % | 100 % |
| 7 | 3.00 | 2.47 | 82 % | 1.80 | 100 > 100 % | 77 % |
| 11 | 3.77 | 3.16 | 84 % | 2.70 | 98 > 98 % | 75 % |

Middle ship: 1.49, 2.82, 2.45 hits a minute; clears 100, 92, 92 %. Kills a minute, plain and strong: 19.5 and 26.4, 28.1 and 35.7, 21.5 and 28.9: stronger, but not safe.
Cause: a foe that fell took its shots with it and never got to fire. Switched alone: shots survive their shooter plus foes that ask to fire = strong ship 0.1 > 3.8 to 4.9 hits a minute in stage 3. Now `KEEP` (a shot of a fallen foe flies on, the more the stronger I am) and `LULL` (nobody fired for 3.5 s: the nearest foe that stands right does). Loading time, speed and number of shots are as before; the plain ship is not touched.
Trap for the next worker: `humanbot.js` never resets the weapons of the plain ship. Put `fresh` first in BUILDS, otherwise it keeps the rockets of the strong one.

## 2. Levels, upgrades, reach (stand, seconds to break a foe; measured before the last changes to mines and storm)
| point | before | after |
|---|---|---|
| 3 mines, level 1 > 10, turret and gunship | 3.22 > 2.88, 6.68 > 6.68 | 2.72 > 1.38, 4.18 > 1.14 |
| 4 fan gun 1, 3, 6, 10 (turret) | 3.38 2.82 2.38 1.88 | 3.38 2.72 2.05 1.48 |
| 4 disc 1, 3, 6, 10 (turret) | 4.05 at every level | 3.28 2.72 2.05 1.45 |
| 5 Rapid Coil 12 (drone, turret) | 1.76, 3.11 | 1.43, 2.65 |
| 5 Piercing, two foes in a row | not measured | 4.06 > 3.38, both fall at once |
| 5 Chain Lightning, hull taken from each neighbour | 2.6 of 6.5, the pace rule swallowed the rest | 6.5 |
| 6 gunship in the back row, level 10: arc, blades, well, storm | 6.68 each | 1.42 1.02 1.35 1.62 |
| 6 flame | 6.68 | 6.28, short on purpose |

## 3. Judge's list of round 1
Blades reach the foe ahead and strike it; my hull glows round the wound instead of flat pink; the flame was drawn 2.7 times shorter than it burned, now as long; laser and frost are one ray from nose to foe; shots no longer shrink to dots.
Four fresh judges, marks told apart / strikes the foe / game of 2027: 5 3 5, then 5 4 5, 5 5 5, 6 5 6.

## Tests
`guns-answer`: 9 of 9 answer (the shot of the test had to be marked, a merged rule drops shots fired from so near). `weapon-test` 6 red lines and `abil-test` 2, the same in the build from before my work. `volley-test` red with my rule on and off, small sample.

## PICTURES
guns2-weapons-before.jpg | all 16 weapons at level 1, one second in four pictures, after the first step | O, I, K, C, H are dots or scratches at the foe
guns2-weapons-after.jpg | the same at the end, letters shuffled: A rockets, B beat, C arc, D well, E flame, F laser, G disc, H mine, I fan, J storm, K wave, L rail, M drone, N blades, O shell, P frost | H no mine seen, A brackets instead of a rocket, B violet ball
guns2-hits.jpg | hit on the nose, five pictures later, left wing, shield | the shield is thin lines with corners; the red veil on top hides the points

## The 15 rules
| rule | yes / no / does not apply | proof |
|---|---|---|
| 1 | yes | the four skills, their first 5000 letters |
| 2 | no | owner's words from the brief; his picture not opened |
| 3 | no | doing nothing and random taps not measured |
| 4 | yes | same robot, same dice, rule off and on; table 1 |
| 5 | yes | cause (shots die with the shooter) repaired, no bent shots, no hidden parts |
| 6 | no | robot at 960 x 540; grids of up to 288 flights took over a minute; weapons test at 402x874, iPhone name |
| 7 | yes | larger did not help twice, then body and shape instead; beat cannon stopped after two tries |
| 8 | yes | faults first, NOT PASSED in the title |
| 9 | no | the example was not opened, only the lines of light it gave us were used |
| 10 | does not apply | no new scene |
| 11 | does not apply | no new surfaces of the world |
| 12 | no | shield and rings are lines of light |
| 13 | does not apply | no references used |
| 14 | no | strips of 4 a second judged, nobody saw it move |
| 15 | yes | qa/guns-answer.cjs, 9 of 9 |
