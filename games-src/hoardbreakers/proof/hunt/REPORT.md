# HUNT, Parts Hoard (games/test/hoardbreakers-new): NOT PASSED

Asked: 10 faults repaired, or green numbers over 30 minutes of play. Repaired: 8. Green: only runs of about one minute after the last repair.

Check: `node hoardbreakers/qa/hunt.cjs` (shared part: `scripts/hunt-lib.js`; pictures with `HUNT_OUT=<folder>`). Publishing does not call it by itself.

## Open

- No 30-minute green run; the last long runs still found new faults, so more are likely.
- The check does not see things in the 3D picture itself (parts apart, standing in the air, true size).
- Another worker's Blender figures that do not exist yet answer 404 (old figure drawn); excluded in the check.
- Small and odd reds seen once in long runs ("nothing to press" while a window opens) are not traced.

## Repaired

| fault | cause | repaired | before | after |
|---|---|---|---|---|
| build stamp lay over card numbers | test page stamp stays for good | gone after 6 s | red | green |
| laptop: long card text cut through the letters | text shrank before the picture | picture gives way | cut x6 | 0 |
| setup: long card name ran out of its card | no word break | wraps | 1 | 0 |
| laptop: card names cut by the next card | no room kept for the overlap | room kept | "Left and Rig" | 0 |
| goal button 20 px high | min-height 0 | 28 px | 20 | 28 |
| narrow phone: cards of rug and hand cut at both edges | row wider than the screen, no scroll | row scrolls | x21 | 0 |
| healing text half off screen | placed at the figure without bounds | pushed inside | 1 | 0 |
| pack sheet: way out half below the screen | button scrolls with the sheet | sticks to the foot | half hidden | whole |

## PICTURES

before-cards.jpg | laptop hand and story window | card name cut by the next card; a button caught narrow while the window opens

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
