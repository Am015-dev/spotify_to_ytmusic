# FLIGHT-FOES 3, third job: two fresh judges, two times YES, both "narrowly" (29 Dec)
Faults first. Not published: sources only, the coordinator publishes.
1. **foes-path.cjs: 1 red line of 130.** Stage 12, hand 2: a falling foe covers the boss for just over .5 s (limit .5). The other 9 runs are green.
2. **What judge 2 still names** (own words, shortened): the gunship of the transport act "banks without moving ... then holds the same spot. It only grows"; the pull-up: "the nose snaps ... the turn-over itself is missing"; the second ship far off "weaves and banks believably but stays about the same size for nearly 2 s"; the pink line of a shot "stays in the air after the ship moves up"; a follower "turns away while still small ... the reason is unclear". All in OPEN.md.
3. **Random taps win stage 6 in 6 of 8** (12 of 120 over all stages, limit 13). Stage 6 was 3 of 8 in the build I started from: the sum is kept, this stage is worse.
4. **The good robot lost 2 of 60** (stages 13 and 14, one each, 3 of 4 is the limit). Eight flights or fewer a stage: these are dice, not exact rates.
5. **events-test.js: 6 FAIL**, before 7, all "least time of a shot" (worst .71 s, before .67).
6. "Within 6 m for at most 1 s" for heavy ones is only proven for 2 s (forms-test). Glow without a shot is not counted by code: the rule is changed and neither judge saw one.
7. Not run: laptop size, Easy and Hard, stages other than 1, 3, 5, 8, 12 for the path. Nobody but robots has played it.

## The way in the picture in 2 s (new in foes-path.cjs), in widths of its own hull
| | before | now | wanted |
|---|---|---|---|
| small ones, windows over 1.5 | 46 to 100 %, 9 of 10 runs red | at least 95 % in all 10 runs | 95 % |
| heavy ones, windows over .8 | 14 to 100 %, the mirror ship .1 widths | at least 95 % in all 10 runs | 95 % |
| red lines of foes-path | 16 | 1 | 0 |
| play-judge, stages 1 and 3, seeds 1 and 2 | 4 of 4 red, nearest 32 m, small foe .41 of my ship | 4 of 4 green, nearest 49 m | green |
| robot, parked, random | 60 of 60, 0 of 60, 15 of 120 | 58 of 60, 0 of 60, 12 of 120 | 3 of 4 each, 0, 13 |
| hunt.cjs | 0 failed | 0 failed | 0 |

## What is different
- Nobody holds a place. A foe flies one pass: 3.7 s out of the haze in a wide S, a run at me with one or two salvos, pull-up over the roofs, and in again from the front. The next one starts 1.2 to 1.5 s later.
- Turrets and gunships in a wave fly a slow S from wall to wall, two at most. The gunship of the transport act flies one run for each salvo. Mirror, cargo and runaway sway and climb.
- An act waits until the street is empty (6 s at most): foes called away crossed the ships of the act.
- A shot of an attacker is never slower than he is: he overtook it (judge 1).
- The beam across the street is gone in the new flight: no foe fired it. Parked still loses 60 of 60.
- While a boss is there his escort dives over him, higher than my shots are drawn; my shots still count.

## Where I changed the measure, so that nobody is misled
- foes-path: cargo lifters count as heavy (.8). The runaway's nose is measured over the ground, as it flies down the street before me.
- play-judge: the gunship of the transport act counts as "on an attack run", like every other pass.
- forms-test is written anew: the old one checked places, and there are none any more.
- In r5-leaving.jpg my gun is switched off and my ship steers away, else no foe lives to break off. The judge was told about the gun.
- r5-entry.jpg and r5-transport.jpg were taken before the last small changes (first salvo .1 s later, mirror sways a little less, wrecks before a boss go sooner).

## The faults he named
- "Enemies ship fly like idiots": two judges of two say they fly on purpose, points of 2 open (foes-path, r5 strips).
- "Enemies way too close": gone on stages 1 and 3 (play-judge).
- "Bullets make no sense they are everywhere": 0 shots from a foe one can not see, always a gap (foes-path); the pink line that stays is open.

| rule | kept | proof |
|---|---|---|
| 1 skills first | yes | all four read before the first change |
| 2 owner's words first | yes | the held place is gone, same phone size, r5 strips |
| 3 four laws | yes | parked 0 of 60, random 12 of 120 |
| 4 measure, change, measure | yes | the way in the picture: 16 red lines before, 1 now |
| 5 no tricks | yes | the rule of the place is taken away; changes of the measure are listed above |
| 6 tests by code | no | foes-path takes 60 to 80 s, not under a minute |
| 7 rule against loops | yes | passes instead of a better weave; the gunship too, after its S still hung |
| 8 faults first | yes | points 1 to 7 on top |
| 9 the example's way | does not apply | only movement |
| 10 order camera to surface | does not apply | camera and light untouched |
| 11 twelve passes | does not apply | no look changed |
| 12 no flat, no plain | does not apply | no surface changed |
| 13 references | does not apply | none used |
| 14 weight | yes | judges 1 and 2 YES, narrowly; the snap of the nose is open |
| 15 buttons and pick-ups answer | does not apply | none changed |

## PICTURES
- r5-entry.jpg | two come in, stage 1 | top, 1 to 8: the second one swings wide but hardly grows
- r5-attack.jpg | attack run, stage 5 | centre, 6 to 7: nose to belly in one step; 8: the pink line ends beside the ship
- r5-leaving.jpg | breaks off, the next follows, stage 2 | centre, 3 to 4: the same snap of the nose
- r5-transport.jpg | gunship of the transport act, stage 3 | upper left, 5 to 7: leans, but only grows
