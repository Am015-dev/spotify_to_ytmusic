# PART PEOPLE (`next/44-people-sizes.js`), 29 Dec. `?who=0` = without the file, `?sizes=0` / `?folk=0` = one half
## Faults that are left
1. **28 closed cars: the driver is only 1.05 to 1.35 m tall** (table row "driver" is the open car). The cabin allows no more; at true size the head came out of the roof. Repair = higher cabins, 50-cars.js or the car sets.
2. **My cars are 2.7 m wide, a real one 1.9 m.** Not touched: it is the shape of the owner's cars.
3. **Crates are 38 percent too large.** They stand on each other, smaller ones would hang in the air.
4. **Rivals sit still.** Only my driver moves; the seven others have their own outline, face and colours, but no gesture in the car.
5. **The poses are made by formula, not from recorded movement** (rule 14 says no). Runners lean so far that trunk and hips part a little (picture 4).
6. **Waving to me is still the same movement for all** (80-near.js); only the hand that carries something stays down.
7. **Street things are smaller, so what stops a car there is smaller too** (cone, sign, container and others): free city and races through the city. City race, robots nothing / gas / middling, 2 races each: 5th of 5 with and without the new sizes, times within 1.5 percent. **The middling robot is put back on the road 15 to 18 times a race and comes last in both: not from the sizes; whether it comes from the people half was not tested.** On circuits nothing was changed: 0 numbers, 0 throws of the dice in a whole race.
8. No real phone, no player and no judge has looked at it. Traffic drivers behind the panes are the old painted ones.
## Causes found
- Four sizes for a grown person side by side: my driver 0.98 m, on foot 1.80, passers-by 2.70 (80-near.js made them 1.5 times as large), groups at the road 4.10.
- The bolts of the helmet flew 1.2 units to the left and right of every driver (error of the game, repaired).
- The suit in the garage has no shape for its shirt and stopped the building of the whole car (error of the game, repaired for all who wear it).
- Everybody within 14 m of a fast car leapt into the air. Now those in my way run aside, the others stand and look.
## Numbers
| what | before | after |
|---|---|---|
| things more than 15 percent off, of 37 (`sizes.md`) | 24 | 1 |
| passers-by who differ in build, head, clothes, thing carried | shirt, trousers, hair colour only | 110 of 110; any two share at most 2 of the 4 |
| nearly alike side by side (over 2000 pairs) | not counted | 0 |
| named drivers with an own outline | 0 | 15; 7 of 7 rivals differ in the race |
| heads through a roof, 40 cars and rivals | 0 | 0 (28 before the repair of this file) |
| 10 people on the road, car at 72 km/h | leap | 10 ran, 10 out of the way |
| my driver in one race of 2 minutes | nothing | about 10 fists, 12 to 18 braces, 3 to 6 glances back |
| city: draw calls, triangles | 332, 1.11 million | 343, 1.19 million (+3 and +8 percent) |
| race, same moment: draw calls, triangles | 292, 1.178 million | 282, 1.177 million |
| script a picture | | race +0.04 ms, passers-by +0.03 ms (own processor of the test machine) |

Tools: `node next/sizes-check.cjs`, `node next/people-check.cjs`, 50 s each. Small hooks: 30-race.js (winners), 80-near.js (factor 1.5), 84-real-world.js (groups, their shade).
For others: FUN: at the start of the race "BARGE IN THE TUNNEL" lies over "TAKE THE FREE HALF"; the prize on the result card has an empty picture. CITY: houses fit (door 2.62 m, storey 2.98 m).
## PICTURES
people-1-stall-before-after.jpg | market, same place | left four near twins of 2.70 m hide the stall; right all five stand with their backs to the goods
people-2-pass-before-after.jpg | just passed a rival, same moment | left no driver is to be seen; right the face is turned to the side, not to me, and the fist covers half of it
people-3-winners.jpg | win | Voss is black on a dark crowd, his outline is lost below the hat; crowd still all of one build
people-4-run.jpg | people run from the car | trunk and hips part at the runner in front, the box floats before his face
people-5-garage.jpg | menu, driver | the small pictures below show the old flat faces, not these persons
people-6-beside-car-laptop.jpg | seven people beside my car | the newspaper lies flat instead of being read; road very dark at the bottom
## Rules
| rule | answer | proof |
|---|---|---|
| 1 | yes | karpathy-guidelines, ponytail, i-have-adhd read; one new file, three small hooks; fun-game-design not opened, no rule of play was changed |
| 2 | yes | "sizes make no sense", "no variety": people-1 and people-2 show the same place before and after |
| 3 | yes | the eye stays on the car; nothing new to press; result of a race unchanged; nobody missing (7 of 7 rivals) |
| 4 | yes | `sizes.md`: measured before, changed, the same measured again; `?who=0` brings the fault back |
| 5 | yes | the factor 1.5, the 14 m leap and the broken suit were taken out where they are made |
| 6 | yes | people-check.cjs and sizes-check.cjs, 50 s each, 402x874 touch; the phone's own name was not set |
| 7 | does not apply | no marks were given; each round removed another fault |
| 8 | yes | faults first, above |
| 9 | yes | shapes by code in the game's own figure; no scan used |
| 10 | no | size and outline first, but light and surfaces are the game's; the reference was looked at once, not every round |
| 11 | no | the twelve passes were not gone through one by one: this part owns sizes and people, not surfaces |
| 12 | no | passers-by are plain plastic without wear or seams; my driver and the rivals carry the car's dust and scratches |
| 13 | yes | from the reference only the size of a person beside a car (a third to half its length) |
| 14 | no | formula instead of recorded movement, see fault 5; no strip of 8 pictures made |
| 15 | does not apply | no new button and no new pick-up |
