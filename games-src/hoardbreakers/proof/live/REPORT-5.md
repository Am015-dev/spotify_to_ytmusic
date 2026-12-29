# HOARD-5 (29 Dec): test page renewed. NOT PASSED: "I understand what happened" stays at 4 of 10, asked are 7
Eight fresh newcomers played by pictures (first game with all stages, then a normal one; most of the late game was played for them).

| when | know what to do | understand what happened | tell things apart | want to go on |
|---|---|---|---|---|
| page before (2 phone, 1 laptop) | 3, 3, 4 | 3, 3, 4 | 4, 4, 5 | 3, 3, 5 |
| second step (2 phone, 1 laptop) | 6, 4, 5 | 4, 3, 4 | 5, 4, 5 | 5, 4, 6 |
| third step (phone, laptop) | 6, 5 | 4, 4 | 4, 4 | 5, 5 |

1. **The normal game was hardly judged.** The calls ran out: setup and story were seen, no fight of their own there. Nobody has tried a real phone.
2. **The last repairs (22 to 27) were seen by no fresh judge**, only measured or looked at by me.
3. **The heap round the chief** is named by all eight; not tuned again (rule of the fifth set): OPEN 2.
4. **A lesson is still lost** in 41 % of 200 games by the companion brain in both seats (as before); two newcomers stop or are cross there.

## The fault behind most of the others
After the first chest, new tile or boss every touch lay 134 px beside the picture: the lit space was dead, a touch on a monster sent my hero away. All three first newcomers would have stopped there. Cause: the cave camera looks down 54 degrees, the film of the great moments always gave it back at 59. Switched: 10 of 10 turns off before, 0 of 62 after (eight runs, both sizes; `proof/newcomer/touch.js`). The live game has no cave camera and is not hit.

## Faults repaired, by number
1 touch beside the picture. 2 hearts float away from their owner: at the foot. 3 floor signs, walls, rock answer a touch (old 5). 4 "+11" without "to hit" (old 7). 5 eyes in the dark: gone (old 4). 6 who hurt me: "Since my last move" with lost, healed, left and by whom. 7 throws told in two ways: only "threw 9, needed 5". 8 monster throws name attacker, victim and number. 9 "miss 1": "even a miss does 1". 10 surge or bottle: "surge bottle". 11 two windows a stage: one. 12 stage 1 won without me: the first blow is mine, no End before it. 13 stage 2 won without me: a tile of my own. 14 "bad cards" tip: out. 15 why an encounter after a new tile: the dark arrow is named. 16 no order after "They Hurry": there is one. 17 ten heroes and ten cards before the first game: heroes, how hard, Go in; the rest behind one button. 18 my chosen card was swapped: never. 19 "Out of your reach" beside me: "I have struck already this turn". 20 "Red Hood" in purple: Dark Hood. 21 space glows behind the story: no. 22 empty sheet behind a monster's die: gone. 23 "-1" over empty floor: over its owner. 24 my hearts vanish on the laptop until the shield is drawn: a row stands in. 25 answers lay on the question (laptop): under it. 26 long throw text ran off the screen: two lines. 27 green edge that is blue: "light blue". 28 empty black faces at the rim: wait for their picture. 29 title still lit "First game", end said "On the mountain": Play, Next adventure; a lost lesson leaves a tip.

Rules of the game stay; new is only that stage 1 waits for my blow. The words reach the live game with its next build. Tests: rules 36 of 36, cards 18 of 18, look 13, way in at four sizes, first game won 59 % as before; whole games by robot on both sizes, no page error, no missing file.

## PICTURES
- r5-setup.jpg | before the first normal game, before and after | right: big empty cloth, ten heroes without a word what they can
- r5-first.jpg | stage 1: window, End touched too early, hit | "Find the bell" and "touch it" in one line; board is still a strip
- r5-blow.jpg | a card and the viper strike me | order text of the viper stands before the throw and is a rule, not an event
- r5-question.jpg | question on the laptop | card stands far left of the hero it asks about
- r5-crowd.jpg | nine turns in, laptop | Anselm and the chief cut by the upper edge, flame before them
- r5-boss.jpg | late crowd and loss, phone | trap cards half under figures; loss is quilted cloth; three guards look like my heroes

## The 15 rules
| rule | yes / no | proof |
|---|---|---|
| 1 | yes | karpathy-guidelines, ponytail, i-have-adhd, fun-game-design read |
| 2 | yes | what stopped all three newcomers (touch) first |
| 3 | no | "always clear what next" 5 and 6 of 10; random moves not measured again |
| 4 | yes | touch.js before and after, same seed |
| 5 | yes | camera angle repaired, touch fields not shifted to fit |
| 6 | yes | touch.js, round2.js under a minute and a half, 402x874, touch |
| 7 | yes | heap round the chief not tuned a further time |
| 8 | yes | first lines |
| 9 | does not apply | no new 3D shape or surface; the job was playing |
| 10 | does not apply | the job was playing, look only where it hinders |
| 11 | does not apply | the job was playing |
| 12 | does not apply | the job was playing; flat title and end stay in OPEN 8 |
| 13 | does not apply | no reference used |
| 14 | does not apply | no movement changed |
| 15 | no | face at the rim still makes no sound; "Since my last move" closes at a touch, silent |
