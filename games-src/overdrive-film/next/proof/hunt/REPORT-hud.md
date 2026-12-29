# OD-HUD: three things on the screen (29 Dec)
Not passed: no fresh judge has looked at it; nobody has played it by hand; open points in `OPEN-hud.md`.
Files: `46-hud.js` (new, `?hud=0` = without it), `hud-check.cjs` (new check). Nothing built into games/.

What stands there now: **place** (in events decided by the clock: the seconds) with a thin bar for the way driven, **speed with boost**, **one line of news** at the upper edge. In free ride the map takes the place of the place, in missions the clock.
The line: alarm, thing on the road, the race itself, hint, pass, talk, in this order; what is too late is dropped; under it stands what is always true (count of the event, gap, arrow and metres to the goal).

| fault | cause | repaired | before | after |
|---|---|---|---|---|
| up to 8 things at once in a race | every part of the game had its own box | one queue | most 8, mean 4.8 to 6.0 (phone) | most 3, mean 2.5 to 3.0 |
| up to 7 at once in a mission, city race | the same | the same | most 7 | most 3 |
| words over one another (talk on points, event count on passes) | boxes at fixed places | one line | in all 8 kinds of track race on the phone | 0 |
| talk, points, hints in the middle, alarm and flying picture over the car | the same | upper edge; flying picture off | in all 8 | 0 |
| empty weapon square | slot drawn without a weapon | not there while empty | always there | 0 looks with an empty square in three whole races (a look every 10 steps) |
| WRONG WAY in the middle over the car | own box | red line with the arrow to the goal | 5 of 20 looks | 0 |
| points cut at the right edge | wider than its box | points gone | in 4 of 8 kinds of race (phone) | 0 |
| BACK TO ROAD stood on BOOST (phone) | fixed distance from below | 26 points higher | covered | free |
| my own: the arrow to the goal was lost in missions | the mission name comes first in that box | read by name; now a red number in the check | 10 of 22 looks had a line | 22 of 22 |
| my own: boost bar in the city hidden with its words | same box | only the words hidden | none | there |
| my own: news box on the round map button (phone) | the check measured the word, not the box | moved; the check measures the box | on it | free |

Before: `proof/hunt/hud-before.txt` (80 red). After: `node hud-check.cjs`, all twelve kinds of play on 402x874, 402x760 and 1280x720, green. The city jobs were repeated after the last change on 402x874 and 1280x720, on 402x760 only ride and mission; of the track jobs only race and delivery on 402x760 (the change was in the city part and its place on the page).
Reading: three whole races read as a log (race, delivery, takedown): smallest letters 17, nothing cut, 33 to 38 lines a race.
Not counted by the check: the target mark on a rival (weapon in hand), names on the podium, buttons (on the phone the small map is a button). News over a road point in the top 110 points of the picture is not red: that is the upper edge itself.
Time: the three sizes together take over a minute; start one size for each run (`node hud-check.cjs phone`).

## PICTURES
race-before-after.jpg | same moment, left before, right after | before: empty square, talk and pass over the houses; after: the place box is wider than it needs to be
deliver-phone.jpg | delivery, boosting | the glass count is not there while a pass is told (about 1.5 s)
cityrace-phone.jpg | city race just started | "Go · 1840 m": the word Go says little
ride-phone.jpg | free ride, small phone | speed stands lower than in a race, left under the map: two layouts
mission-laptop.jpg | mission, off the road | the clock is gone after 5 s (it was so before)

## The 15 rules
| rule | yes / no / does not apply | proof |
|---|---|---|
| 1 | no | karpathy-guidelines, ponytail, i-have-adhd read in the repo; fun-game-design not loaded, no rule of play changed |
| 2 | yes | empty square and sign over the car first; race-before-after.jpg, phone |
| 3 | yes | arrow to the goal always in the line, checked as "no way to the goal"; nothing changed in who wins |
| 4 | yes | hud-before.txt 80 red, then the same check |
| 5 | yes | one queue instead of moving boxes |
| 6 | no | robots at machine speed on 402x874; one size about a minute, all three longer |
| 7 | does not apply | no fault came back twice |
| 8 | yes | this report, faults first |
| 9 | does not apply | no 3D work |
| 10 | does not apply | no 3D work |
| 11 | does not apply | no 3D work |
| 12 | does not apply | no 3D work |
| 13 | does not apply | no 3D work |
| 14 | does not apply | no movement changed |
| 15 | no | a weapon picked up is seen in the slot and heard as before; not measured again after the flying picture went |
