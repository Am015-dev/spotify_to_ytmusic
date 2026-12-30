# Pancake Derby: rules and boxes, checked 30 Dec

## Faults first
Owner's words (style gate): "search for expansions" gone (two built, below); "make sure all rules apply correctly" gone (86 rule tests, robot in the page); "no journey with difficulty increase gradually" STILL THERE (the next job).

What was wrong in the live game (the rules engine itself agreed with the book in every paragraph):
- A debt that was forgiven was not said: the leg window's lines did not add up to its total, and a wrong finish card showed -1 although nothing was taken. Repaired (no red test was run first: it is on screen only).
- The rules page did not say where the screen decides what the book leaves to the players (who begins, start stacks, own napkin lifted before it is moved, partner's best ticket taken for you). Said now.
- Touching the slice of your own napkin gave the wrong reason ("napkins never lie together"). Repaired.
- No extra box was offered.

Still open:
- Not built: the longer track (the painted table holds 16 slices), 9 and 10 seats (need all four parts), the stray promo.
- Not checked: that no single plan gains more than 15 points from a box; the first game by robot after this change (it has no boxes); a painted camera picture (a drawing stands in).
- The older edition's own base book could not be fetched (its server's certificate has expired); its differences come from the big extra box's book.
- One copy of the rule book was refused (403) and left closed; another copy of the same printed book was read.

## Which edition
Newer edition (2018), book of 6 pages, read in full. Older edition (2014): no waffles, three tickets a pancake (5, 3, 2), and the big extra box was made for it. Public questions searched for the open points: no publisher answer found, so ours stay and the rules page says them.

## The book, paragraph by paragraph (engine lines: engine.js; "R" = proof/rules-check/robot.js, played in the built page)
| Paragraph | What the book says, in our words | Engine | What the player sees and touches | Same? |
|---|---|---|---|---|
| Box | 20 tickets, 5 shake coins, 80 coins, 40 finish cards, 8 napkins, 8 partner cards, 5+2 racers, 6 dice | content/game.json | rules page "What is in the box" | yes |
| Set-up 1-6 | piles 5,3,2,2; 3 coins; 5 finish cards and 1 napkin a seat; partner cards from 6 | newGame, VAL | title, table | yes |
| Set-up 7 | die 1-3 = start slice; shared slice stacked in any order | newGame | table | yes (order by lot) |
| Set-up 8 | waffles by grey die: 1=16, 2=15, 3=14; second on top | newGame | table | yes (which first by lot) |
| Set-up 9 | youngest starts | newGame starter | table | by lot: ours, said |
| Stacks | runner takes all above; lands on top; higher is ahead; waffles never count | run, rank | R: riders, tie in a stack | yes |
| Money | open; never under 0, the rest forgiven | pay | R: debt; now says "forgiven" | yes (was not said) |
| Turn | one of: ticket, napkin, shake, finish card; clockwise | legal, act | dock | yes |
| Ticket | top of any pile, any number | act | Bet; R whole games | yes |
| Napkin | empty slice, never 1, not beside another; either side; move to a different slice | spots | Napkin, lit slices | yes (own lifted first: ours, said) |
| Shake | one die, run it, die stays out, shake coin = 1 at leg end | act | Shake | yes |
| Waffle die | colour picks; only one carrying pancakes: that one; one directly on the other: upper | waffle | R: three cases, one against the colour | yes |
| Napkin hit | owner 1 coin at once; syrup 1 on, on top; crumbs 1 back, underneath (also after a carry); waffles the other way | run, act | R: crumbs; bubble names the owner | yes |
| Finish card | face down on first or last, stays | act | Race bet | yes |
| Leg end | fifth die (one stays); start to the left of the last shaker; leader 5/3/2, second 1, others -1, each shake +1; added, then paid; all goes back, cards stay | scoreLeg | R: leg with one die left, debt | yes |
| Game end | at once when any group crosses the line, also a waffle backwards; one more leg count | act, over | R: waffle carries over the start | yes |
| Final cards | first pile then last, in the order laid: 8,5,3,2,1; wrong -1; last = bottom of the hindmost stack | finish | R: finish cards, debt then win | yes |
| Waffle over the line | pancakes carried back over it are the last | rank | R | yes |
| Tie | shared | finish | R: shared win | yes |
| Partners (6+) | a free seat picks a free seat, no refusing; at the count each may add one ticket or shake coin of the other | act, scoreLeg | Partner; R | yes (best one taken for you: ours, said) |

## Boxes
| Box | Year | Pieces | Rules | State |
|---|---|---|---|---|
| base | 2018 | 13 kinds, all counted | 21 rows | in |
| x1 camera | 2015 | camera, its tile | set on an empty slice; 1 coin a pancake of the group ending there; no napkin there; back at leg end | in, on in Play |
| x2 place bets | 2015 | 4 tiles 2nd-5th | cover a ticket; +3 exact, -1 else; partner may copy | in, on in Play |
| x3 longer track | 2015 | 4 slices, 5 more dice, stand, 6th shake coin | second die for the last pancake | not built |
| x4 two more seats, copy partners | 2015 | 2 more characters | 9-10 seats only with all parts | not built (partners from 6 are in) |
| x5 stray promo | 2015 | 1 black figure | promo sheet not found in full (English, German searched) | not public / not built |

Ours in x1: that box was made before waffles existed, so waffles are not counted in a photo.

## Numbers
- rules-test.js: 86 passed. Both boxes' tests were written with the code; a game with the boxes off is move for move the base game.
- 1,000 games each: a random seat against Normal wins 0.0 / 0.1 / 0.0 % at 3 / 4 / 8 seats, and 0.0 % at all three with both boxes. No errors.
- Hint stand-in (Normal thinking in my seat, 4 seats, 600 games): 24.7 % base, 23.5 % both boxes. No errors, money never under 0.
- Robot in the page: every case above, then whole games at 3 (boxes off), 4 and 8 seats (boxes on) to the end; 0 page errors.
- scenarios.spec.js phone and phone-s: 4 passed. The picture check's race (seed 6) is started with the boxes off.
- For the journey job: camera could enter at a middle stop, place bets one stop later.

## PICTURES
play.jpg | six buttons at 6 seats on the phone | they fit; the small line under each is dropped when there are more than three
play.jpg | camera set, stack beside it | the camera is small and its owner's mark is only a colour square
play.jpg | race bets opened | nothing
boxes.jpg | title and boxes page, 402 and 360 wide | on 360 the title's row of four buttons is tight, "First game" breaks in two
boxes.jpg | "New on the table" | the text column is narrow beside the two drawings

## Playbook rules
| rule | answer | proof |
|---|---|---|
| 1 skills first | yes | ponytail read; karpathy-guidelines, i-have-adhd followed |
| 2 the owner's own words first | yes | rules read against the book before any code |
| 3 four laws | yes | numbers above; every new button is lit and the line says what next |
| 4 measure, change, measure | yes | sim and robot before the report |
| 5 no trick repairs | yes | rules in engine.js only |
| 6 tests at machine speed, phone | yes | 402x874 and 375x553, ?speed=12 |
| 7 rule against loops | does not apply | no mark was judged |
| 8 faults first | yes | this page |
| 9 3D method from the examples | does not apply | no 3D look changed |
| 10 order camera to surfaces | does not apply | same |
| 11 twelve passes | does not apply | same |
| 12 no flat colour | no | the camera and place tiles are flat drawings until a painted picture comes |
| 13 references | does not apply | same as 9 |
| 14 weight of movement | does not apply | no movement changed |
| 15 every button answers | yes | robot: each new button changes the table or the coins |
