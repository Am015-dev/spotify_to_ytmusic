# Clockwork Cadets hunt (test page games/test/clockwork-night)

Faults first. Still red in 1 of 3 runs: "You" over a space number on a 375 phone. Not covered: phone held sideways (broken, see OPEN.md), 50 ms slow pictures (the robot plays with animations off), loudness and sound.
Play time: each run of qa/hunt.cjs is 8 parts, about 720 presses, 49 s by robot. Not 30 minutes of play; the other way of the brief (10 real faults) is used.

| fault | cause | repaired | number before, after |
|---|---|---|---|
| Title screen showed a dead "Whole yard" button and edge sign | hidden only by pointer-events | yes | button covered 43, 0 |
| "goal" word under the "goal" edge sign | tag drawn when its space is out of sight | yes | sign on sign 13, 0 |
| Heart and king numbers cut at the screen edge | no clamp | yes | text cut 130, 0 |
| King's "safe behind glass" over the step bar | clamp at y 26, bar ends at 78 | yes | seen in picture, gone |
| Card count x2 cut off | badge outside a card with overflow hidden | yes | text cut 56, 0 |
| 375 phone: page 404 wide, menu button off screen | step bar could not shrink | yes | off screen 11, 0 |
| 375 phone: card off the left edge in a pick of 5 | cards could not shrink | yes | off screen 4, 0 |
| Edge signs stacked on each other | placement ignored placed signs | yes | covered 38, 0 |
| Names cut at the edge, on each other, on numbers and signs | no check | yes | text cut 52, 0 |
| Card not offered to me looked pressable and did nothing | lit even when not an option | yes | dead press 8, 0 |
| Edge sign did nothing when zoomed by hand | see() returns when not "close up" | yes | dead press seen, 0 |
| "Whole yard" under the panels after switching to the drawn yard | old inline position kept | yes | covered 43, 0 |
| "Touch a lit space" while only arrows are lit | one fixed sentence | yes | seen in picture, gone |

## PICTURES
title.jpg | title, phone | nothing: no yard button, no edge sign
small-phone.jpg | 375x620, placing a card | the test build time lies over the "new" labels of slots 3 and 4 (open)
king.jpg | mission 10, choosing which way to look | showed "Touch a lit space" under "Touch an arrow" (repaired after this picture)
laptop.jpg | mission 5, laptop, pick | the floor word's thin line runs past the heart number (open)

## Playbook
| rule | yes / no / does not apply | proof |
|---|---|---|
| 1 skills | no | only karpathy-guidelines opened in part; job was a narrow hunt |
| 2 owner's thing first | does not apply | no owner picture for this game |
| 3 four laws | yes | qa/hunt.cjs: something can always be pressed, words match the buttons |
| 4 measure, change, measure | yes | table above, same robot before and after |
| 5 no tricks | yes | fixes in placement and layout; the robot's own false alarms were corrected, listed in OPEN.md |
| 6 robot speed | yes | 49 s a run, 402x760 iPhone, touch |
| 7 loop rule | yes | each red number fell or was traced another way |
| 8 faults first | yes | this file |
| 9 3D method | does not apply | no look work |
| 10 order | does not apply | no look work |
| 11 twelve passes | does not apply | no look work |
| 12 surfaces | does not apply | no look work |
| 13 references | does not apply | no look work |
| 14 weight | does not apply | no movement work |
| 15 buttons answer | no | every press changes the screen (robot); sound not checked |
