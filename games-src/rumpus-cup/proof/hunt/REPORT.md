# HUNT, Rumpus Cup (games/test/rumpus-lamp): NOT PASSED

Asked: 10 faults repaired, or green numbers over 30 minutes of play. Repaired: 4. Green: only runs of about one minute after the last repair.

Check: `node rumpus-cup/qa/hunt.cjs` (shared part: `scripts/hunt-lib.js`; pictures with `HUNT_OUT=<folder>`). Publishing does not call it by itself.

## Open

- Red in the last run, after another worker's newest match film: figure buttons (`film>button.ff`) lie past the left edge on 402x874 (seen 20 and 30 times). Not traced, not excluded from the check.

- No 30-minute green run; the last long runs still found new faults, so more are likely.
- The check does not see things in the 3D picture itself (parts apart, standing in the air, true size).
- shell/gx-boxes.js changed: other games get it at their next build; not tried there.

## Repaired

| fault | cause | repaired | before | after |
|---|---|---|---|---|
| long names cut and running into the next | one word wider than its place | smaller letters for long names | 81 px in 68 | inside |
| "Base box only" and "All expansions" do nothing | this game has no expansion to switch | hidden when there is none (shell/gx-boxes.js, for every game) | dead | gone |
| laptop: "Grandfather Clock" cut off at the foot | three lines of 16 px | 13 px on low screens | cut | whole |
| drawn list on a phone: note off the right edge | may not wrap | wraps | right edge 410 of 402 | inside |

## PICTURES

before-names.jpg | choosing from five, two rounds | "Dishwasher" and "Trombone" cut at the right edge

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
