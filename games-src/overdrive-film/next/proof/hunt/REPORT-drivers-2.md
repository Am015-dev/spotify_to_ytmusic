# OD-DRIVERS-2: rivals and city traffic (29 Dec, 04:01 to 05:02). NOT PASSED: 5 on both laps, 7 was wanted
Faults first: no fresh judge gave a lap 7. Pushed state: laps 5 and 5, strips from behind 5 and 6 (one "yes, a cautious one"). Bends are often driven down the middle, the field runs in a train, whole packs brake together before a bend. City traffic and city rivals were measured, not seen by eye. In the city the closer field touches more (3.5 to 23.5 contacts a race). Source files only, nothing built into games/ or published. Open points: `OPEN-drivers.md`.

## Causes and repairs
| point | cause | repair | proof |
|---|---|---|---|
| 2 barge | the game set a hit rival 6 m aside in one step | he slides there (43-race-fun.js) | sideways steps over .6 m per rival and lap .70 to .09 |
| 3 brakes on straights | top speed fell after a boost or a tow, and he braked for it; braked at once behind others | he rolls; lifts first, keeps a longer gap | time on the brake 10.5 to 8.9 %, not for a bend 56 to 33 % of it |
| 3 brakes inside the bend | braking ended where the bend began, harder than the brakes can | finished .45 s earlier, gentler | 14.7 to 12 % of braking (the first version alone: 7.5) |
| swings to the edge in a bend | bonus studs pulled him up to 12 m off his line, one met the wall at 72 m/s | he takes only what lies within 3 m | turns "in the way" about 130 to 41 in 8 races |
| meets the wall in tight bends | planned with more grip than the tyres have | less grip, more top speed on all circuits | trial on 4 circuits: 116 to 67 wall hits in 8 races, same pace |
| too many mistakes | own and forced ones added up | one per rival and race in all (also in 47-feel.js); weapon spins stay | mistakes and spins per lap did not fall: .78 to .92 |
| 6 city field | every next car 3 percent slower | a quarter of that, more tow, 10 percent faster | first to last at my finish 414 to 127 m (2 races each) |
| 5 cars in one place | several cars entered a crossing at once | it belongs to whoever is in it, 8 s at most; pairs stuck out of sight are moved | 43 to 21 car-seconds a minute (3 runs each) |
| 5 lamps | the lamp for the next corner came on inside this one; the check counted cars set down elsewhere as turns | first out of this corner; check repaired | wrong lamp 8 to 4 to 6 %; right lamp 94 to 92 %, was never 70 |
| 1 turns back | see above | see above | 2.67 to 2.45 per 10 s; straights 1.49 to 1.47: NOT better, wanted 1 |

Rows 2, 3 and 10: 12 races before, 8 after, on grand, nord, akro, pana. In between 47-feel.js changed the pace of the field as well, so not every difference is from this job.
Places, 12 circuits, 2 races each: good robot won 18 of 24 (wanted about 6 of 10; other seeds earlier 8 to 17), middling 1st to 8th. Nothing, two boosts, gas, random: 8th in 16 of 16 (grand, pana, sky, sachs).
City: good driver 1st in 2 of 2, the test's middling driver did not finish in 2 of 2 (as before; it hangs on house corners).
Tried and taken back: the game's own traffic law (looked better in 30 s, worse in 5 minutes), a bumper rule for street cars, knowing two corners ahead for the lamp, rivals looking at the next obstacle too, the "outside" driver nearer to the kerb (judge 4 and 5, good robot 8 of 24).

## Judges, blind, a fresh one each round, grand / nord / two strips
| round | old laps | new laps | strips |
|---|---|---|---|
| 1 | 3 / 3 | 4 / 5 | 6, 3 |
| 2 studs left alone | 2 / 3 | 5 / 6 | 5, 4 |
| 3 grip of the tyres = PUSHED | 3 / 3 | 5 / 5 | 5, 6 |
| 4 taken back | 2 / 3 | 4 / 5 | 5, 4 |

## Checks changed
drivers-check.cjs: brake, inBend, noBend, jumps. traffic-check.cjs: several seeds in one page (opening it is the slow part), a moved car is no turn. city-robots.cjs: field. robots.cjs: field. feel-strip.cjs: `follow`, `pack` (the eye behind a rival).

## PICTURES
proof/hunt/drivers2-grand.jpg | whole lap from above, A before, B after | B row 5 right: red and brown go wrong in the same bend, orange and purple run to the edge
proof/hunt/drivers2-nord.jpg | twisting circuit, A before, B after | B row 4 left: the whole field brakes in one bundle on one line
proof/hunt/drivers2-behind-pana.jpg | pack in a right bend | pictures 4 to 8: green stays in the middle and never goes to the inside kerb
proof/hunt/drivers2-behind-grand.jpg | alone behind two others | pictures 1 to 8: purple holds the middle, stiff, as if on a rail

## Playbook
| rule | answer | proof |
|---|---|---|
| 1 | no | karpathy-guidelines, ponytail, i-have-adhd read in part (first pages); fun-game-design not loaded |
| 2 | yes | the barge first, table row 1 |
| 3 | yes | nothing, gas, random 8th in 16 of 16 |
| 4 | no | measured before and after; studs, grip and box switched alone, the other causes not |
| 5 | yes | rules of driving changed, no hidden cars in sight |
| 6 | no | machine speed, but several runs took 60 to 90 s; strips at 402x560 instead of 402x874 |
| 7 | yes | after the last round without a better mark: taken back, written down with another way |
| 8 | yes | first lines of this report |
| 9 | does not apply | no new look, only driving |
| 10 | does not apply | no new look, only driving |
| 11 | does not apply | no new look, only driving |
| 12 | does not apply | no new surface or model |
| 13 | does not apply | no reference game used |
| 14 | no | strips of 8 judged: 5 and 6, "stiff, no visible steering" |
| 15 | does not apply | no button or pick-up changed |
