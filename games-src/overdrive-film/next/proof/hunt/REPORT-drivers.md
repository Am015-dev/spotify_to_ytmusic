# OD-DRIVERS: sober drivers (29 Dec). NOT PASSED on `grand`, passed on `nord`
Faults first: the wanted "1 turn back per 10 s on straights" is not reached (1.2 to 2.5), `grand` got 6 from three fresh judges, 7 was wanted. City traffic and city rivals were measured, not judged. All open points: `OPEN-drivers.md`. Source files only, nothing built into games/ or published.

## Causes and repairs
| fault | cause | repair |
|---|---|---|
| body up to 55 degrees across its way | 37-slide.js swung the tail of every rival out in every bend | rivals: at most 4 degrees, more only in a real mistake |
| weaving | 32-rivals.js chose a new place on the road 30 times a second, plus a sine wave | one move, then 3 s hold; earlier only if something is in the way |
| crossing the road for nothing | the line used the full width even for bends driven flat out | such curves are followed; on straights he keeps his lane, one move before the bend |
| trembling, door-shutting twitch, brake tapping | noise in 35-race-feel.js | removed |
| front wheels against the bend, lamps wrong | wheels countered the tail, lamps guessed | wheels follow the way, lamps follow the foot |
| thrown sideways in the tunnel | FU.way (43-race-fun.js) forgot a moving barge after its starting place | seen the whole way |
| slow after the merge | rivals held a lane on the new grass of 47-feel.js | lane ends at the grass; pace set again for all circuits |
| street cars sway, blink wrong, turn on the spot | 70-alive.js characters; corners without a curve | sway, idle slowing and false lamps removed; a car turns only as far as it rolls |

## Numbers (rival, seed 1; `drivers-check.cjs`, `traffic-check.cjs`)
| | before | after |
|---|---|---|
| turns back per 10 s, whole lap, grand / nord / akro | 4.6 / 3.9 / 4.2 | 2.0 / 2.2 / 2.1 |
| the same on straights | 4.5 / 3.2 / 4.0 | 1.5 / 2.5 / 1.2 |
| more than 6 degrees off the way, share of time | 25 / 45 / 37 % | 3 / 6 / 4 % |
| front wheels wrong way | about 50 % (all distances) | about 10 % (within 240 m) |
| city race, turns back per 10 s on straights | 1.4 good, 1.2 middling | .3, .3 |
| street cars more than .3 m off the lane | 15 to 21 % | 5 to 9 % |
| street cars, right lamp before a turn | 22 to 26 % | 67 to 76 % |
| street cars, turns on the spot per car and minute | 3.6 to 4.5 | 1.0 to 1.9 |

Places, robots: nothing, two boosts, gas only, random = 8th in all 48 races on 12 circuits; again 8th in 16 races on 4 circuits after the last change. Good driver won 24 of 36 (3 seeds), after the last change 19 of 24; middling 1st to 8th. Page errors: none.
Judges, blind, groups swapped each time, grand / nord: old 3 / 3.5, 3 / 4, 3 / 4; new 6 / 5.5, 6 / 7, 6 / 7.

## PICTURES
proof/hunt/lap-grand.jpg | whole lap from above, before and after, tunnel in row 4 | orange thrown aside by the barge in row 4; lamps on straights in row 1
proof/hunt/lap-nord.jpg | twisting circuit, before and after | pack brakes inside the bend in rows 3 and 4

## Playbook
| rule | answer | proof |
|---|---|---|
| 1 | yes | karpathy-guidelines, ponytail, i-have-adhd read; fun-game-design not loaded |
| 2 | yes | owner's words "drive like drunk" repaired first, first push before the rest |
| 3 | yes | random and idle 8th in 48 of 48 races |
| 4 | no | measured before and after; causes found by reading and by counts, not each one switched alone |
| 5 | yes | rules of steering changed, no hidden cars |
| 6 | no | machine speed, runs under a minute; one was longer; no phone view opened |
| 7 | yes | grand 6 three times: written down in OPEN-drivers.md with another way |
| 8 | yes | faults are the first lines of this report |
| 9 | does not apply | no new look, only driving |
| 10 | does not apply | no new look, only driving |
| 11 | does not apply | no new look, only driving |
| 12 | does not apply | no new surface or model |
| 13 | does not apply | no reference game used |
| 14 | no | lean and dive kept; judges saw laps from above, not strips of 8 |
| 15 | does not apply | no button or pick-up changed |
