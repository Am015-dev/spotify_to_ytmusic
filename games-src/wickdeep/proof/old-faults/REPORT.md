# Wickdeep, old faults (30 Dec)

## His sentence
- "not much variety": **gone by numbers, with one weak spot.** The road's 25 adventures have 25 places, 11 floor looks, 18 goal texts, 20 with a rule of their own (counted from the page's data). Weak spot: adventures 1 to 3, where he starts, are all "Beat them all" with no own rule. That is published content; not changed.
- "poor narrative": **was still there in two places, repaired** (live page is still the old one until the coordinator publishes).
  - Briefing of adventure 1 printed the same two story sentences twice and pushed the goal under the Enter button. Now once; goal visible. Check: scene `wd-road-brief` (red on old code, green now). Every adventure with a "New in this scenario" box (road 1 to 5) takes this path.
  - A room line was spoken only if its hero was in the party: with Wickwarden + Bellringer, 27 opening and door lines were silent (adventures 2 and 3 opened with nothing). Now a hero who is there says it. Check: scene `wd-road-lines`.

## Also seen (1.6: covered, cut, doubled, contrast)
- Repaired: foe turn label cut at the left screen edge on 402x874 ("36–85" at x = -2). Check inside `wd-road-lines` (red, then green).
- Contrast: axe found nothing under 4.5:1 on title, briefing and first room, 402x874 and 2048x1146. It cannot measure text over painted pictures.
- Still there, not his sizes: on 375x553 the "+" zoom button is cut at the top and the goal chip covers "−" (many scenes, live too; `wd-road-lines` fails phone-s for this only).
- Still there: on the phone briefing the sticky Enter button covers the lines under it until scrolled.
- Not checked: the style page's "give gamers more of a role in the turns" (not in faults.json).

## Tests
- Scenarios phone + phone-s, old and new code built the same way: only new red is `wd-road-lines` on phone-s (the zoom fault above). 14 reds remain, among 15 on the old code.
- rules-test.js 753/753. test/*.test.js 353 pass, 3 fail (eleven regions; start phone; start laptop), the same on the old code.
- Shared files: nothing needed. Table and turn layout unchanged, so measure-laws not run.

## The 15 rules
| rule | yes / no / does not apply | proof |
|---|---|---|
| 1 | no | read karpathy-guidelines and part of ponytail only |
| 2 | yes | his sentence checked first, pictures 3 to 5 |
| 3 | yes | no rule or turn changed, rules-test.js 753/753 |
| 4 | yes | intro count 2 then 1; silent lines 27 then 0; label x -2 then inside |
| 5 | yes | causes repaired in ui10.js, story.js, style.css |
| 6 | yes | scenes by code at 402x874 and on the test sizes; old code run again only to compare |
| 7 | does not apply | one round |
| 8 | yes | this report |
| 9 | does not apply | no 3D work |
| 10 | does not apply | no 3D work |
| 11 | does not apply | no 3D work |
| 12 | does not apply | no 3D work |
| 13 | does not apply | no 3D work |
| 14 | does not apply | nothing that moves changed |
| 15 | does not apply | no button or pick-up changed |

## PICTURES
1-title-live.jpg | first screen, phone, live | story card readable; nothing wrong seen
2-party-live.jpg | who goes down, phone, live | unpicked heroes dimmed, names still readable
3-briefing-before.jpg | first briefing, phone, live | story printed twice, goal under the Enter button
4-briefing-after.jpg | same, repaired | story once, goal visible; Enter still covers the star lines
5-room-after.jpg | first turn of adventure 2, repaired | room line shown, turn label whole
6-first-board-live.jpg | placing the first hero, phone, live | lower rooms off screen; nothing covered
7-briefing-before-pc.jpg | first briefing, 2048x1146, live | story printed twice; glow ring wider than Enter (test speed-up, gone at normal speed in picture 8)
8-briefing-after-pc.jpg | same, repaired | story once; nothing wrong seen
