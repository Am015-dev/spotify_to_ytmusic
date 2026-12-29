# OD-HUD-2: what do I do next (29 Dec)
**Not passed.** Two fresh judges, eight pictures each, "what do you do next?" in one second: 4, then 4 overall (7 needed). By picture (city start, way, arrival, mission, city race, takedown, zone, lap): 6 5 2 5 5 4 5 4, then 6 6 2 5 5 4 6 5. After the second judge three more repairs (button text, stronger light, clock says "lap"), not judged. Open: `OPEN-hud.md`, 11 points.
Source files only, nothing built into games/. New file `91-city-way.js` (`?way=0` = without it).

| point of the list | cause | now | proof |
|---|---|---|---|
| 1 no judge | - | two judges, not passed | above |
| 2 mission clock gone after 5 s | an old rule of the game hides that box | clock in the first box, in the whole mission | check "no clock in the mission" |
| 3 hints up to 10 times a race | every hard bend asked again until eight slides | at most twice a race, never again once done | `hud-check.cjs phone hints`, two whole races: 1, 1, 1, then 0, 0, 0; "Tap boost on go" stays until a perfect start |
| 4 two layouts | the free ride had boxes of its own | same boxes: place, clock or map; speed with boost; line | pictures |
| 5 cut lines | texts longer than a line | shorter texts; a cut line is now red | check "line cut in two" |
| 6 "quick race" twice | said by the title and by the name | once | check "said twice" |
| 7 lap, damage, arena, zone, duel unseen | not in the check | jobs `arena zone duel lap` | green on phone and laptop |

**The city's first minute.** Before: the line said "follow the yellow arrows" and no arrow could be seen; the goal vanished when one drove through it at speed; the line then named whatever was nearest. Now: goal within a second, yellow arrows on the road, a yellow light over the goal with its pay, the signs of other places away, the bend said before it comes, the button already 45 m before and for 7 s while driving on, the next goal 1.5 s after the event. Job `first`: start to button 18 s at about 180 km/h, card, event, next goal; green on phone, small and laptop.
Why the game's own arrows were not seen was not found; they are replaced.
Also found by eye: the small arrow in the line was a triangle with nearly equal sides, turned right it read as left. Slim now.

Checks: `hud-check.cjs`, state of the hand-in: phone race relay deliver duel zone arena lap first ride mission cityrace hints; laptop the same without hints and first; small first ride mission cityrace. Before the last text changes only: phone elim chase takedown lastout time foot; laptop elim chase takedown foot first; small race relay takedown time lap duel. Not run: small elim chase lastout deliver arena zone foot; laptop lastout time.

## PICTURES
hud-2/first-before-after.jpg | first seconds in the city | before: no arrow on the road; after: the nearest arrow stands half behind the car
hud-2/arrive.jpg | at the goal, 190 km/h | plate cut at the left edge; line and button both speak for a second
hud-2/mission.jpg | mission, before a bend | the bend itself cannot be seen, nothing says what one wins
hud-2/cityrace.jpg | city race, just started | BACK TO ROAD louder than the gate, no arrows on the road
hud-2/takedown.jpg | takedown | rivals are specks at the left, unmarked
hud-2/zone.jpg | zone | shortcut sign doubled, no turn-off to be seen
hud-2/duel.jpg | fastest lap | taken before the last change: the clock says "time", now "lap"; no time to beat

## The 15 rules
| rule | yes / no / does not apply | proof |
|---|---|---|
| 1 | yes | karpathy-guidelines, ponytail, i-have-adhd, fun-game-design read in part (first pages) |
| 2 | yes | the list first, phone 402x874; first-before-after.jpg |
| 3 | no | next step clear: judge 4 of 7; nothing changed in who wins |
| 4 | yes | phone count before and after with the same check; new red numbers added |
| 5 | yes | goal kept by rule until its card was open; no help that drives |
| 6 | no | robots at machine speed, but `first` on two sizes takes 60 to 90 s |
| 7 | yes | arrival marked 2 twice: button text changed another way, not judged again |
| 8 | yes | this report |
| 9 | no | small signs only, the example was not opened |
| 10 | does not apply | no look job |
| 11 | does not apply | no look job |
| 12 | no | arrows and plate are flat, plain colour: signs, not things |
| 13 | does not apply | no reference used |
| 14 | does not apply | no movement of cars changed |
| 15 | yes | job `first`: button, Enter and card answer at once |
