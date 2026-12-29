# HUNT, Pancake Derby (games/test/pancake-derby): NOT PASSED

Asked: 10 faults repaired, or green numbers over 30 minutes of play. Repaired: 6. Green: only runs of about one minute after the last repair.

Check: `node pancake-derby/qa/hunt.cjs` (shared part: `scripts/hunt-lib.js`; pictures with `HUNT_OUT=<folder>`). Publishing does not call it by itself.

## Open

- No 30-minute green run; the last long runs still found new faults, so more are likely.
- The check does not see things in the 3D picture itself (parts apart, standing in the air, true size).
- On 375x553 the top slices still lie behind the score: that is the framing of the table, the look worker's part.

## Repaired

| fault | cause | repaired | before | after |
|---|---|---|---|---|
| shortest phone: lit slice under the score | ring larger than the free room | score see-through, lets the tap pass | covered | seen |
| same slice under the order line | same | line lets the tap pass | covered | tappable |
| eight seats: "You" token overflows | equal columns | columns by content | 93 in 73 px | fits |
| buttons with partner: note off the left edge | note may not wrap | wraps | x = -9 | inside |
| five seats and more: score pushes the menu off a narrow phone | one row | two rows from five seats | menu off screen | edge 367 of 375 |
| four seats: menu 7 px off a 375 px phone (new score bar) | tokens do not shrink | they shrink up to 430 px | 382 of 375 | 367 of 375 |

## PICTURES

before-seats.jpg | five seats, narrow phone; lit slice at the top | menu and last coins off screen; slice under the score

## Playbook

| rule | answer | proof |
|---|---|---|
| 1 | yes | karpathy-guidelines, ponytail, i-have-adhd read; fun-game-design not opened (no design work in a hunt) |
| 2 | does not apply | no picture of the owner for this game in the job; the faults come from the check |
| 3 | yes | nothing removed; random taps and rules untouched |
| 4 | yes | red lines of qa/hunt.cjs before, green after |
| 5 | yes | causes repaired in style, markup or code; excluded lines are named with their reason in qa/hunt.cjs |
| 6 | no | phone size is 402x760, 402x874 and 375x553 with touch, but not under the iPhone's own name |
| 7 | yes | each repair seen by a new run |
| 8 | yes | this report |
| 9 | does not apply | no look work |
| 10 | does not apply | no look work |
| 11 | does not apply | no look work |
| 12 | does not apply | no look work |
| 13 | does not apply | no look work |
| 14 | does not apply | no movement work |
| 15 | does not apply | no new button or pick-up |
