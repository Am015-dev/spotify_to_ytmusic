# FLIGHT-FOES 3: numbers passed, the judge NOT fully (29 Dec)
1. **Faults left:** the second judge says "mostly yes, but five movements look unmotivated" (first judge: "mostly no: they hang and tilt more than they fly"). The six open points are in OPEN.md; largest: the gunship of the transport act hangs, then rises like a lift.
2. **Some numbers pass with nothing to spare:** noses on stage 1 95.0 %, banks on stage 8 95.0 % (limit 95). Another seed can fall just below. Only seeds 1 and 2 were run, 45 s each, stages 1, 3, 8, phone.
3. **How the check counts, decided here:** the path is the way in MY picture; slower than 10 m/s, or while it fires, "at me" is right; the runaway of the chase must point AWAY from me; the bank may come up to .2 s BEFORE the push, never after it. Foes that lost a part, bosses, cargo and things on the ground are not counted. The live version was measured with the same file.
4. **Rules of the waves were changed, because the flight itself was a cause** (forms.js, events.js), list below. Places where hits count are still where the hull is drawn (picture aside at most 1.9 m, as before by the step aside; hull 12 m wide). Nobody but the robot has played it.
5. **Not passed, and not passed live either:** qa/events-test.js, "least time of a shot": 6 lines live, 6 lines now. Stage 1 (.66 s) is new on that list, stage 3 with the bad hand is gone from it.
6. **Pictures:** attack runs mostly end by my shots; "holding and firing" happened in the dark act of stage 5, so that strip is hard to read. A foe rarely lives long enough to hold its place at all (stage 1: .3 s of 70 s, live 2.2 s).

## Cause, proven
The pose came from the flat game seen from above. Same check, same stages, before and after:

| stage | nose right | bank right | roll, degrees/s | in a wall | longest cover |
|---|---|---|---|---|---|
| 1 live, new | 16.7 %, 95.0 % | 60.6 %, 99.2 % | 1129, 108 | 9.2 %, 0 | .1 s, .4 s |
| 3 live, new | 41.1 %, 97.7 % | 56.5 %, 95.2 % | 1124, 103 | 35.9 %, 0 | .2 s, 0 |
| 8 live, new | 61.5 %, 97.2 % | 46.7 %, 95.0 % | 2658, 109 | 17.4 %, 0 | 0, .1 s |

## What is new
- `film/avenue-game.js`, `flies()`: nose, bank and pitch from the real way in metres, looked up .22 s ahead (`FRM.fly`); settles without swinging past; wings stay out of the walls; the dead drop nose first and are gone after .8 s; our transport flies level. The stretch far down the street begins softly (they braked from 60 to 20 m/s in one picture).
- `forms.js`: they slow down before their place instead of stopping dead; the S in the street leaves room to the walls and no longer jumps to the other side when the formation changes; the attack is one bow round and home (they flew home backwards); leaving = turn round and up; in place at most 9.5 m/s; wheel .62 to .45; two that push each other apart do it softly; before a dive it draws back instead of trembling.
- `events.js`: the runaway dives in ahead of me already fleeing; mirror and gunship start and stop softly; the gunship stands 4 m, not 10 m, from the middle (23 m wide, its wing was in the house); the transport comes in on the other side of it.
- `qa/foes-path.cjs`: the check, three stages side by side, 25 to 70 s.

## Balance
- stages.cjs 1 to 15, normal: 60 of 60 won. In the middle of the work stage 13 once won only 2 of 4; 16 runs each: live 12, new 13.
- Random wins 7 of 60 (live 9 of 60), parked 0 of 60 (live 0). hunt.cjs 0 failed. actor-act-test 69 ok. forms-test ok.

| rule | kept | proof |
|---|---|---|
| 1 skills first | yes | all four loaded before the first change |
| 2 owner's words first | yes | stage 1 on the phone; entry.jpg, noses 16.7 to 95.0 % |
| 3 four laws | yes | random 7 of 60 (live 9), parked 0 of 60 |
| 4 measure, change, measure | yes | table above, same file on both versions |
| 5 no tricks | yes | cause repaired in pose and ways; hits unchanged |
| 6 tests by code | no | foes-path took up to 72 s with two running at once, 25 to 40 s alone; stages.cjs 104 s |
| 7 rule against loops | yes | two rounds, then stopped, rest in OPEN.md |
| 8 faults first | yes | points 1 to 6 on top |
| 9 the example's way | does not apply | only movement, no surface touched |
| 10 order camera to surface | does not apply | camera and light untouched |
| 11 twelve passes | does not apply | no look changed |
| 12 no flat, no plain | does not apply | no body changed |
| 13 references | does not apply | none used |
| 14 weight | yes | strips entry.jpg, holding-firing.jpg, leaving.jpg; open points 1 to 3 |
| 15 buttons and pick-ups answer | does not apply | none changed |

## PICTURES
- before-live.jpg | live, attack, stage 1 | upper left: yellow foe stands on its wing; top: noses point anywhere
- entry.jpg | two come in, stage 1 | both lean at the same moment, pictures 6 to 8
- holding-firing.jpg | stage 5, dark act | upper left, 6 to 8: shot to pieces, but it does not sag
- leaving.jpg | breaks off, transport act, stage 3 | centre left, 1 to 8: gunship hangs, then rises; top, 2: roll comes all at once
