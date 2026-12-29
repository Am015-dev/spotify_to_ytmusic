# HUNT, the city (OD-CITY), 29 Dec. NOT PASSED

## Not repaired
1. The person hung over a tree: not reproduced, cause not found. One lead: in 8 game minutes of wild driving, one passer-by was drawn 3.5 m above the ground (near x 360, z -463), stored height 0.3, drawn about 3.5 higher.
2. Arch of event sp2 (mountain): by numbers both feet are now on the ground, in the picture it still stands well above the visible hill. Drawn hill and driven height may differ there.
3. Delivery of quest q_cider: 15.9 m under the ground (final run). Quests are placed by chance, so it did not show in the earlier runs.
4. Wild driving, 30 game minutes: 243 lines, but that version read stored positions, not drawn figures, so it overcounts. Re-run on drawn figures, 8 minutes: 5 lines (4 of them -0.8 to -0.9 m on one slope, 1 of 3.5 m). Not green.
5. After merging other workers' changes the city check sees 6 passers-by near the marks instead of 1832 (110 exist, 52 drawn, 1 within 80 m at the first mark). The people numbers of the final run prove nothing. Check who cut them.
6. Fewer than 10 faults repaired, and the numbers are not green.
7. The dark wall: colour changed to brick, never photographed afterwards (both pictures came out black).
8. Boats not tested. "Start under an arch": not seen at the phone start.
9. My wild-driving numbers were not re-run after the last merge.

## Repaired (source only, nothing published)
| fault | cause | repaired | before, after |
|---|---|---|---|
| arches of sp2, cl2: one foot in the air, one in the ground | arch stood level on a slope | 89-live-city.js: rolls to the slope | 4 feet off by 2.2 to 2.7 m, 0 (see 2) |
| coins of cl2 under the mountain | fixed height 2.2 | build.py: on the ground | -138.4 m, 0 |
| coins and smash piles cannot be taken on a hill | pick-up only below car height 4 or 6 | build.py: height above the thing | by code reading, not driven |
| smash piles at height 0 | fixed height | build.py | by code reading |
| ball of q_ball under the hill, no kick there | height 4, kick below 6 | build.py: above the ground | -8.3 m before; that number was the check's own error (object at the origin), ball not measured before |
| dark grid wall beside the road | near-black plates | 84-real-world.js: brick colours | not seen |

Check: `python3 build.py && node qa/hunt-city.cjs` (146 s, over the one-minute rule; `LONG=30` adds wild driving). Final run: red 1 (fault 3). It is red, so publishing that runs it will stop.

## PICTURES
- arch.jpg | arch of sp2 on the mountain | both feet stand well above the visible hill
- phone-start.jpg | phone: start, driving, stopped | no get-out button at 0 km/h in the third; block in the sky at the start hangs on a thin crane line
- start-around.jpg | start seen from four sides | a tree fills the fourth view; no hung person in any

## Rules
| rule | answer | proof |
|---|---|---|
| 1 skills | yes | karpathy-guidelines, ponytail, i-have-adhd read; fun-game-design not read, no design choice made |
| 2 owner's words first | no | the hung person was looked for first and not found |
| 3 four laws | does not apply | no rule of play changed, except pick-up height on hills |
| 4 measure, change, measure | no | arches and cl2 yes; piles, ball, wall not measured before and after |
| 5 no trick | yes | heights set at the source of each thing |
| 6 tests by code | no | the city check takes 146 s; phone size was 402x760 |
| 7 rule against loops | yes | three ways to find the person: heights, rays, drawn figures |
| 8 faults first | yes | this page |
| 9 method of the examples | does not apply | repair job, no look work |
| 10 order of look work | does not apply | repair job |
| 11 twelve passes | does not apply | repair job |
| 12 no flat colour | no | wall plates stay flat blocks, only the colour changed |
| 13 references | does not apply | no look work |
| 14 weight | does not apply | no movement changed |
| 15 buttons answer | no | buttons checked for overlap and icon only, not each pressed |
