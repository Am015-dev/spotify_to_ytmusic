# HUNT, the ground (OD-GROUND), 29 Dec. Heights PASSED by number (three runs, red 0); four things open. Source only, nothing published

## Open, faults first
1. The check takes 95 to 101 s, not under a minute: loading the city alone is 45 s with four pages at once.
2. Quest q_cider at 15.9 m under the ground was not seen again, before or after. The same fault was seen at cp1, sm2, sm3 (3.5 to 4.1 m under a ramp) and repaired by one rule for all missions. No picture of a delivery on a bridge.
3. Two passers-by stand inside a wall (-228,982 and -861,-732), 7 before. Older check `qa/hunt-city.cjs`, not in this job, not repaired.
4. More height questions are asked in play now (every person each picture, cars every .5 m). One question is 2.6 times quicker, but the time of a picture was not compared, and nothing was tried on a phone.
5. Not measured: pigeons, bins and puddles that 70-alive.js puts in my way; flags, ship and bridge pieces of 84-real-world.js.

## The hung person: found
A passer-by who was moved to another street kept the height of the OLD place, for up to 48 pictures (`pedPlace` did not clear it, and the height was asked only every 8th picture). Measured before: up to 47 m in the air and 38.8 m under the ground. The lead at x 360, z -463 (3.5 m) fits the river bank there: the height was held at 0 over water at -3.2.

## One ground
The game had two heights: the hill as drawn and driven, and a smooth formula (`groundY`) on which things were placed. `08-ground.js` makes `groundY` give the drawn ground; `build.py` holds the door for it. `?ground=0` = without.

| what | before: faults, worst | after | cause and repair |
|---|---|---|---|
| persons | 137, 47 m | 0 | height cleared when moved, asked every picture; no hold at 0 on the bank; no fans on a cliff |
| trees | 647, 4.6 m | 0 | one ground; woods laid again when their hill has come |
| crates, benches, fences, bushes and other things | about 1300, crates 107 m under | 0 | one ground; stacked crates and awnings had a fixed height from flat days |
| boats | 240, 30 m up | 0 of 15 000 | a boat under a bridge was lifted onto it |
| my car as a boat | not red | 0 of 144 | driven at 6 places |
| birds | 85, 3.2 m | 0 | stood on air over the river |
| missions (coins, piles, rings, deliveries) | 54, 4.1 m | 0 | on a bridge or ramp they stand on top of it (`GROUND.top`) |
| arches | 0 in this check | 0 | stand again when the hill is laid; sp2 seen in the picture with both feet on the slope |
| hill drawn against driven | 5, .5 m | 0 of 9580 | seams between pieces |
| all | 2596 | 0, 0, 0 | seeds 1, 2, 3 |

Limits: .3 m; .36 for persons, because somebody who cheers hops .3; things on water .5. Rammed cars in the air and leaping persons are not counted. For things with a width the ground under their whole foot counts.
Cost: my first version added 4 s of loading. An index over the ground pieces brought that from 4.8 to .7 s; 200 000 places compared, no difference.

## The other questions
- Who cut the passers-by from 1832 to 6? Nobody. The version from before this job shows 1837 in the same check, now 1779. The 6 did not come back; its cause is not known.
- The wall: photographed, brick, stands on the grass.

Check: `python3 build.py && node qa/hunt-ground.cjs` (`SEED=2` = other drives). It covers the whole city's things, 40 places, all missions with 3 sorts of chance, boats, 5 minutes of wild driving at 20 pictures a second. People off the car: `ONLY=foot node qa/hunt-city.cjs`, 14 places, 0 faults.

## PICTURES
- ground-arch.jpg | arch of sp2 on the mountain | feet stand; the grass is one flat yellow, the hill behind it has no trees near
- ground-wall.jpg | the wall beside the road | flat blocks without depth; the top rail hangs on two short posts; the load of a crane hangs close to it
- ground-bank.jpg | river bank at x 360, z -463, place of the lead | no person in the air; a light plank seems to float over the road before the car, not looked into
- ground-hill.jpg | steep park at x -452, z 585 | a parasol fills the right side; crates of a mission hide the view ahead

## Rules
| rule | answer | proof |
|---|---|---|
| 1 skills | no | karpathy-guidelines, ponytail, i-have-adhd read; fun-game-design not read, no design choice made |
| 2 owner's words first | yes | the hung person was followed first; ground-bank.jpg, but 402x760, not the owner's own place |
| 3 four laws | does not apply | no rule of play changed |
| 4 measure, change, measure | yes | same check on the old and the new version: 2596 to 0 |
| 5 no trick | yes | the height is repaired where it is made |
| 6 tests by code | no | 95 to 101 s, over the minute; page was 400x224, no phone size |
| 7 rule against loops | yes | first index gave no gain, second was built another way |
| 8 faults first | yes | this page |
| 9 method of the examples | does not apply | repair job, no look work |
| 10 order of look work | does not apply | repair job |
| 11 twelve passes | does not apply | repair job |
| 12 no flat colour | does not apply | no surface changed |
| 13 references | does not apply | no look work |
| 14 weight | does not apply | no movement changed |
| 15 buttons answer | does not apply | no button changed |
