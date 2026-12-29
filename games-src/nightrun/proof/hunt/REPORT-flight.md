# HUNT NR-FLIGHT, 29 Dec (deep view `?shot=1`, my ship ends at x 330)

## Still wrong or not checked
- ORBIT weapon does no damage to a standing foe: its blades reach 62, the front row is 215 away. Not changed (a design choice, not a number).
- Flat-layer extras of zoo, fleet, react, variants, up2, checkpoint ring and explain pointers are still drawn onto nothing in the deep view; not checked whether any of them warns of a hit.
- Boss floor warnings that the 3D world draws itself (walls, zones) were not judged by picture.
- Hits from unseen things were not counted (the played run cannot be hit). No real phone, no fresh judge. Sound not checked.
- Two numbers changed that touch balance: close-range bonus reach 140 -> 360 (full inside 230), flame reach +130. Deep view only.
- games/ not built, not published. No portals exist in the flight.

## Faults repaired (`qa/hunt.cjs`)
| # | fault | cause | before | after |
|---|---|---|---|---|
| 1 | flight school rings cannot be flown through | placed by field width | x 403, 653, 480 | all under 330 |
| 2 | bullet rain: safe column out of reach | same | x 332 | reachable |
| 3 | bridge drop: safe pier out of reach | same | x 467 | reachable |
| 4 | "fly through the signals" rings out of reach | same | x 386 | reachable |
| 5 | "DASH-RAM the plate" impossible | boss stands past the ship's end | dash does nothing | dash from the front breaks it |
| 6 | "DASH the medic link" impossible | same | dash does nothing | works |
| 7 | dash without a direction from the front edge | picked "forward", where the field ends | moves 0 | moves 80 or more |
| 8 | close-range bonus and hull repair unobtainable | 140 px; front row is 215 away | bonus 0.00 | above 0 |
| 9 | flame does not reach the front row | reach 114 to 190 | 0 damage | hits |
| 10 | supply drop "fly to the beacon" out of reach | x 520 to 800 | unreachable | 200 to 310 |
| 11 | flight school ring never seen | flat layer drawn onto a blank canvas | 0 strokes | on the street |
| 12 | warnings never seen: edge, flanker, anti-camp, static beam, crossfire, ram line | same | 0 strokes | on the street |
| 13 | laser fence, "LASER SOON" band never seen | same | 0 strokes | on the street |
| 14 | gate rings, supply beacon, rescue capsule never seen | same | 0 strokes | on the street |
| 15 | boss signal rings and hiding stalls never seen | same | 0 strokes | on the street |
| 16 | phone: weapon news over the flight school line | both at the top | overlap | news below |
| 17 | phone: boss bar over the weapon label | label did not move | overlap | label below |

Run: 40 stages, 30.0 min of game, 40 with a boss, 402x760 (also at 50 ms a picture), 402x874, 1366x768: no page error, no NaN, ship inside its field, 0 standing foes behind the front edge. 28 s.
Buttons by robot: pause, resume, retry, title, dash, EMP, page hidden and back all did something.

## PICTURES
flight-school.jpg | boss, flight school phone and laptop after repairs | ring is large and partly behind the ship's line; laptop ring cut by the HUD row
flight-boss-phone.jpg | boss on the phone | boss fills the upper half; label position here is from before the last repair
flight-fence-phone.jpg | laser fence on the phone | lines run along the street, the green safe gap is faint

## Playbook
| rule | answer | proof |
|---|---|---|
| 1 skills first | no | not loaded in this run |
| 2 owner's thing first | does not apply | foes behind the ship were already repaired before this job |
| 3 four laws | no | random taps and doing nothing not tested here |
| 4 measure first | yes | hunt.cjs red on 6 checks before, green after |
| 5 no trick | yes | the placing rules and the draw layer were changed, nothing hidden |
| 6 tests by code | yes | hunt.cjs 28 s, phone 402x760 |
| 7 no loops | does not apply | no judged rounds |
| 8 faults first | yes | first section of this report |
| 9 method of the examples | does not apply | no look work |
| 10 order of look work | does not apply | no look work |
| 11 twelve passes | does not apply | no look work |
| 12 no flat colour | does not apply | marks are flat warning lines, no objects |
| 13 references | does not apply | no look work |
| 14 weight | does not apply | no movement work |
| 15 buttons answer | no | numbers change (EMP 2 to 1, dash starts); sound not checked |
