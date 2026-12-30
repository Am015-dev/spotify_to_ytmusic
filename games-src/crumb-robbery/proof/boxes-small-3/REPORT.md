# Crumb Robbery: small boxes x7, x8, x6, 30 Dec

"Crumb robbery has no journey and tutorial also include any expansion" (owner, 30 Dec 12:20).

**x7 (Moth, the cake hunter) and x8 (Bramble, the outlaw) can be played. x6 (Riffle, the gambler) cannot and stays off.** Nothing was published; nothing was written into `games/`.

## Faults and what is open
- x6: the worth of its six stakes and the trick of its sixth cork are not public. Looked at: the rule sheet in English, French and German, a rules copy, reviews, shop pages; the largest game site and the publisher's shop refused automatic access and stayed closed. The boxes page names it as "Not playable yet" with this reason. No rule of it is built.
- Bramble is strong: it won 42 of 120 games against four Normal players (60 of 120 before the rivals watched its crumbs). The printed rules were not softened.
- When Bramble swaps places, the line says "Bramble whistled the cat onto Kickback" for whoever is caught by it.
- One extra raccoon at a time (printed: base box only), so there is no other box to mix them with. On the page with 2 to 4 seats; not with three seats of two raccoons. The rules run 200 games with 3, 4 and 5 seats, x7 also with 2.
- Velvet (x3) stays the one that is on in a new game; Moth and Bramble need one tap.
- Pictures are drawn by the game's own live 3D; no prompt cards for painted pictures were written.
- The journey, the lesson and the other boxes: not looked at.

Repaired on the way, both also in x3:
- The end of every game with an extra raccoon broke before the result window (the plank asked for a seat that is not there). Scenes x7-lost, x8-lost go through the real end.
- A cherry stolen by Velvet was counted on the plank as a bag, and the line spoke of a bag.
- Its cards showed the name of the base card ("Whistle" for "Charm"); now their own names.

Our own reading where the sheet says nothing: the Inspector in the same car as the cake, or as Bramble, walks to the front (from the engine to car 1); Bramble on a roof runs up to three cars; a swap in the same car does nothing; a poster you won cannot be shoved out of you. Posters are counted for each raccoon (French sheet), the English one says player: the same with one raccoon each.

## Checks
- Rules: `boxes/x7-test.js` 19/19, `boxes/x8-test.js` 14/14, red first. Each: 200 games with random moves and 6 with computer players, no fault, every piece counted after every move.
- Random seat against Normal, 4 seats, 200 games each: x7 0 %, x8 0 %.
- A Normal seat among Normal ones, 4 seats: x7 20 %.
- `rules-test.js` 85/85; x1 81/81, x2 53/53, x3 14/14, x4 26/26, x5 22/22 after the last merge of rules.
- Scenes, own checks and the shared ones, at 402x874, 375x553, 2048x1146: 5 of x7, 6 of x8, 2 switches, x6 off: all green. `node proof/boxes-small-3/scenes.js 'x7-|x8-|cr-'`.
- `coverage.py`: x7 and x8 have 0 rows missing or part.
- Not run: `build-all.py` (its scene build writes into `games/`), the axe contrast check, a real phone.

## The 15 rules
| Rule | | Proof |
|---|---|---|
| 1 skills first | yes | all six named in the job |
| 2 owner's words first | yes | two more expansions that can be played |
| 3 four laws | yes | first line says who joined and what to do; random seat 0 of 400; 0 rows open |
| 4 measure, change, measure | yes | tests red, then green; Bramble 60, then 42 of 120 |
| 5 no trick repair | yes | the end of the game repaired in `seats()`, not hidden |
| 6 tests at machine speed | yes | no game played on the page |
| 7 loops | does not apply | one round |
| 8 faults first | yes | this file |
| 9 3D method | does not apply | no new scene; two figures and two pieces in the existing live 3D |
| 10 camera first | does not apply | camera unchanged |
| 11 twelve passes | does not apply | light and surfaces of the train unchanged |
| 12 no flat colour | yes | cake, poster, cap, hat are modelled in `src/live.js`, pictures 1 to 8 |
| 13 references | does not apply | none used |
| 14 weight of movement | does not apply | existing movements; the poster flies like the loot |
| 15 every button answers | yes | scenes x7-grab, x7-shove, x8-whistle, x8-shove, cr-switch-x7, cr-switch-x8 |

## PICTURES
1-x7-new-402x874.jpg | first plan with Moth | the cake on the engine is small, its price tag is read before it
2-x7-grab-402x874.jpg | which piece do I grab | "Royal Cake 1500" takes two lines, the others one
3-x7-shove-402x874.jpg | Moth has the cake, I shove it | that it holds the cake is seen only on the plank, not on the figure
4-x7-lost-402x874.jpg | Moth wins | "0 hits, 1000 each" reads odd when nobody popped
5-x8-new-375x553.jpg | first plan with Bramble, smallest phone | figures in cars 1 and 2 are tiny
6-x8-shove-2048x1146.jpg | shove Bramble to the Inspector | dark hat in a dim car, the lit cars pull the eye
7-x8-swap-402x874.jpg | the swap, somebody is caught | the line blames a whistle, it was a swap; the cut-in is caught half faded in
8-cr-off-x6-402x874.jpg | boxes page | "Off" for the gambler looks like a switch that is missing
