# HOARD-6 (29 Dec): test page renewed. NOT PASSED: "I understand what happened" stays at 4 of 10, asked are 7
Three fresh newcomers played by pictures, all on the page of 07:35. The two rounds of repairs after them were measured and looked at by me, seen by no fresh judge (three judges were the limit).

| who | know what to do | understand what happened | tell things apart | want to go on |
|---|---|---|---|---|
| phone, first game | 5 | 4 | 4 (crowd 3) | 6 |
| laptop, first game | 5 | 4 | 4 (crowd 3) | 6 |
| phone, normal game, three fights of their own | 6 | 4 | 6 | 6 |

1. **My first way of fading hurt**: smoke and a grid of dots lay on the hero beside a wall ("Berta dissolves", r6-ghost). Repaired after the judges, not judged again.
2. **My salve button covered the paper** for all three. It is at the top of the phone now; not judged again.
3. None of the judges reached the chief's end by themselves; the calls ran out at turn 3 to 5. No real phone tried.
4. A crowd of 14 monsters still costs 82 drawings; an ordinary crowd 54 to 69 (asked: 70).
5. `adv-test.js` has one red line of 22 ("goal got 25 want 26"); it is red on the commit before this work too.

## The list, by number
| line of OPEN | what changed | measured |
|---|---|---|
| 2 heap | neighbours pushed apart in the drawing, at most half a space, touch field goes with the figure; flames before a body go down, walls and bowls open; a heart lies on nobody else's body; red edge round every enemy, Berta's base gold | figures a tenth or more behind another: 10 to 12 % before, 1.5 % now; behind a flame 3 to 5 %, now 0; `heap.js`, both sizes |
| 3 what happened | the paper names who healed whom, who fell, who hurt whom, who came, who came to me, who missed me, what a condition does; "encounter" before the name of a card | `told.js`, no page error |
| 5 normal game | a line for each hero, "cards may differ"; one fight judged | setup picture |
| 6 salve | a button when I am hurt and may use it; "it is in my pack" when I take it | told.js |
| 7 aim | the line of a throw names the monster and why it says more than the card. A judge found it WRONG when a run spoils "did not move": repaired | says 4, needs 4, one case (hammer and Rush In) |
| 8 laptop | one button "end turn", the encounter turns itself over; cards can be dragged onto a monster (worked for the judge at once) | judge |
| 9 flames | broad, narrow, low, tall, two tongues; bowls to be seen. The strip of the first turn is NOT touched | r6-laptop |
| 12 cost | an empty head was drawn twice for each figure | dearest 100 and 87 drawings, now 54 to 69 |
| 4 companion | rules stay; red warning at 2 hearts or less, his hearts pulse | seen by the normal game judge, "good" |

Also repaired: tips that explained but named no next step are out (surge, once, waits); End glows only when nothing better is left; blows on me stay longer; no empty picture on a monster's card; only the chosen monster keeps its ring; nobody stands under the paper; faces at the rim keep off buttons.
Tests: rules 36 of 36, cards 18 of 18, look 13, first game won 59 % as before, way in at four sizes; whole games by robot on both sizes, no page error, no missing file; touch.js after every change of the camera, last 0 of 14 turns off (phone and laptop).

## PICTURES
- r6-heap.jpg | the same crowd of 14, before and after | after: Anselm, down, still lies half under two jellies; the chief is pale beside the bowl
- r6-paper.jpg | my turn, poisoned and dazed, phone | five lines and two of them break: a fifth of the picture is paper
- r6-laptop.jpg | crowd, laptop | jelly at the back half behind the front one; "The Shakes" on Anselm without a word what it does
- r6-ghost.jpg | what the judge saw at the wall, before the repair | smoke on Berta's head, dots on her base, button on the paper
- r6-setup.jpg | before the normal game | half the picture is empty red cloth
- r6-over.jpg | loss | flat cloth, not the cave

## The 15 rules
| rule | yes / no | proof |
|---|---|---|
| 1 | yes | karpathy-guidelines, ponytail, i-have-adhd, fun-game-design read |
| 2 | yes | the heap, named by all eight newcomers before, first |
| 3 | no | "what next" 5, 5, 6; random moves not measured again |
| 4 | yes | heap.js on the old and the new page |
| 5 | yes | touch field goes with the figure, no rule changed |
| 6 | yes | each run under 90 seconds, 402x874 with touch |
| 7 | yes | another way for the heap: pushed apart in the drawing |
| 8 | yes | first lines |
| 9 | does not apply | no new 3D shape; the job was reading the board |
| 10 | does not apply | no new look, only what hides a figure |
| 11 | does not apply | no pass changed |
| 12 | no | title, setup and end stay flat cloth: OPEN 10 |
| 13 | does not apply | no reference used |
| 14 | does not apply | no movement changed |
| 15 | no | face at the rim still makes no sound |
