# Nightrun live, PART NR-LIVE-6: better than before, LOOK NOT PASSED (3 of 10, three fresh judges)
Source files only, nothing built into games/.

1. **Faults that stay.** All three judges saw the home made one within two seconds; marks 3, 3, 3. Named worst: foes are white paper darts; cargo looks like a shelf; my shots are blue sticks; the hit is a spray of equal dashes; street smeared, cars boxy.
2. **No judge saw the last step**, the one that changes the foes most (steel instead of white): three judges were the limit. Also after the last judge: steel off a hoop that reaches me, the glass shield of NR-GUNS.
3. **Untouched from the list:** 6 awnings, 10 bins and shop shelves, 14 real phone, 16 harbour, 19 cars, 23 pavements, 24 mirrored signs, 25 both streets on the card. 3 (wreck) not touched here.
4. **play-judge is not green.** The two numbers of the brief are, but 6 of 8 runs still have one or two others red: metres before my ship, width of a foe, once the time of a shot.
5. **One try made it worse:** a warm glow far down the street. Two judges took it for a smudge; it is out.
6. **Side effect:** no danger in the first 35 s of stage 1 for the robot (OPEN 34).

## The numbers of the brief (play-judge, final merged code)
| number | wanted | before (11 runs) | now (8 runs: stages 1, 2, 4, 7, 9, 11, laptop) |
|---|---|---|---|
| first foe seen to first danger | 3 s or more | 4.8 s at least | 4.8 s at least; three runs without any danger |
| looks with hulls over each other | at most 5 % | 3 % at most, once 45 % of a hull | 4 % at most (stage 7), once 90 % of a hull (stage 9) |
| each foe seen before its danger | 1.5 s or more | red in stages 1, 2, 7 (13 to 50 % outside) | 0 % outside, 1.6 s at least |
The 2.5 s of the brief was already gone when I began. Cause of the third line: react.js gave the foes of an event an ordinary gun as they came (events.js takes it off now), and the guns of the carrier loaded too early.
In between, stage 2 showed 266 hits in one run. The same count came from the build of NR-FOES without my work: the robot stood in the line of the new mirror, and near the last hull the counter repeats itself. Not mine, not repaired; in the last run 0.

## What is new
| thing | before | now |
|---|---|---|
| foes | white, flat | steel, plates, lit edges, colours of the street on the flanks |
| rings, pick-ups | lines on the glass | steel with depth, a tube of light in it |
| my shots | brighter than any foe | thinner, shorter, paler near the foe |
| nose gun | lace of rods | one painted cowl |
| flat purple shell round my ship | drawn on top of the shield | gone |
| railway bridge | flat bar | two open girders; borrowed light, nothing baked again |
| before the first shot | 14.2 MB | 10.1 MB (live-start, one run each) |
| word at the frame | could lie across another foe | looks for a free place |

## Judges (old = this morning's build; sides mixed)
| judge | new better | foes easier in the new | what was different |
|---|---|---|---|
| 1 | 2 of 4 | 1 of 4, old 3 | glow still in, foes and shots old size |
| 2 | 3 of 4 | 4 of 4 | wire rings round my ship lost the fourth |
| 3 | 3 of 4 | 4 of 4 | a hoop across my ship lost the fourth |

## Checks
| check | result |
|---|---|
| live-test phone and laptop: draws, under 150 calls and 300,000 triangles, same flight as the old street | 0 failed; the phone was at 300,793 once, repaired in my girders, the limit stays |
| live-switch change, broken, lost, weak | 0 failed; weak failed once with others beside it, alone it passes |
| events-test | all ok (one line was red before I began) |
| street on foot, 20 s | green, before the last merges |
| foes against the street (Lab step) | 28 to 46 before the steel, 28 to 46 with it |

**For the coordinator:** nothing new to copy. Conflict with NR-GUNS in avenue-arms.js: their glass shield was taken.

## PICTURES
- round-6-play.jpg | 6 s and 9 s, old and new | the dashes of the hit are all alike; the far foe is still small
- round-6-foes.jpg | runaway near, step before and now | edges are jagged; the lamp in its middle hides the cockpit
- round-6-pickup.jpg | pick-up, before and now | the frame looks like a tyre
- round-6-hoop.jpg | chase, old, new, new | right: a ring hangs before the foe; middle: the light still crosses my ship

## The 15 rules
| rule | answer | proof |
|---|---|---|
| 1 | no | karpathy, ponytail, i-have-adhd read in part; fun-game-design not opened |
| 2 | yes | REPORT-5's worst first: foes, blur, rings; 402x874 |
| 3 | no | OPEN 34: no danger in the first 35 s of stage 1 |
| 4 | yes | foes: rim light switched alone, round-6-foes.jpg; guns: who fires, by code |
| 5 | yes | the gun taken from the event foes, no shot bent |
| 6 | yes | by code, 402x874, touch, each check about a minute |
| 7 | yes | brightness of foes twice without change, then the cause; glow taken out |
| 8 | yes | not passed, faults first |
| 9 | no | 18-code-only.md and the example not opened again |
| 10 | no | games on sale stood beside ours for the judges only |
| 11 | no | passes not switched one by one |
| 12 | no | cars and cargo still plain |
| 13 | yes | references only looked at, kept outside the repo |
| 14 | no | stills only, movement not judged |
| 15 | does not apply | no button changed; a pick-up looks new, does the same |

Twelve passes: not looked at one by one, so none is claimed as seen. All new shapes are our own code: no scan, no licence needed.
