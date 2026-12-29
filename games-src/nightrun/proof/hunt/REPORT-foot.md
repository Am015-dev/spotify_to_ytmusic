# HUNT, Nightrun on foot (first street, `?street=new&sky=avenue&shot=1`), 29 Dec

**Not passed as asked: 3 faults repaired, not 10.** The other way of passing is met: the check is green on 6 seeds, about 30 minutes of game time. Source only; nothing built into `games/`, so the live page has none of this yet.

## Repaired
| fault | cause | repaired | before -> after |
|---|---|---|---|
| a live foe stands behind Kai's back, most often in a fist fight and at the boss | the camera looks almost along the line Kai to foe | `film/avenue-street.js`: the camera goes round Kai until the foe shows beside him | share of foe time more than 60 % hidden, same seed: runner 5.1 -> 0.9 %, shield man 16 -> 3 %, boss 27 -> 12 % (on the merged code: men 0.2 to 0.8 %, boss 0 to 1.8 %) |
| "SHOOT HIM", "STEP ASIDE" with that foe not in the picture | `way-new.js lesson()` took any foe the rules call seen (the rules' road is wider than the picture) | only foes in the picture (`AVST.on`) | seconds per run 1.4 -> 0 to 0.3 |
| BOMB button bright with 0 bombs, pressing it does nothing | no empty look; the street starts with 0 | button faded while empty | opacity 1 -> 0.35 |

## Open (seen, not repaired)
1. This street saves no checkpoint: after a full run `S.cp` is still empty, so dying at the boss starts the whole street again. That is a rule; not changed.
2. Right after a barrier the near camera stands in it and the striped rail fills the lower left of the phone picture (`before-phone.jpg`, left).
3. The check's robot is kept alive, so it says nothing about whether the fight is fair or too hard.

## Check
`node games-src/nightrun/qa/hunt-foot.cjs [built folder]`, 54 s. Named `-foot` because `qa/hunt.cjs` is the flight worker's file. Nothing runs it by itself: the publisher has to call both.
Seen green: whole street won, no foe lost off the picture, no stuck place, everything-at-once / forward only / back only / 50 ms pictures without error or walk through a barrier, every touch button and key does something, pause, resume, retry, quit, 402x760 and 1366x768.
Foot judge on the merged build: GREEN, 12 of 12, seed 1.

## PICTURES
before-phone.jpg | start and boss, 402x760, before | left: barrier rail across the near lens; right: boss half behind Kai, BOMB bright with 0 bombs
before-laptop.jpg | laptop after all keys pressed, before | "SHOOT HIM [J]" with no foe anywhere in the picture
after-phone.jpg | boss enters, 402x874, after | boss stands free beside Kai, BOMB faded; boss bar covers part of the sky under the top bar, nothing hidden by it

## Playbook
| rule | yes/no | proof |
|---|---|---|
| 1 skills first | no | not loaded as files; task was a hunt by numbers |
| 2 owner's picture first | does not apply | the owner named no on-foot picture for this hunt |
| 3 four laws | no | only "clear what next" and "eye stays" touched (advice, hidden foes); random-loses not measured here |
| 4 measure, change, measure | yes | table above, same seed for the camera |
| 5 no trick repair | yes | camera and advice rule changed; no rule of play, no aim help, nothing hidden |
| 6 tests by code | yes | hunt-foot 54 s, phone with the iPhone's name, at machine speed |
| 7 no loops | yes | camera: first try did nothing on fist fights (measured rule place, not drawn place), then another way |
| 8 faults first | yes | first line and Open |
| 9 3D method from the examples | does not apply | no look work |
| 10 camera, size, outline, light first | does not apply | no look work |
| 11 twelve passes | does not apply | no look work |
| 12 no flat things | does not apply | no new things |
| 13 references | does not apply | no look work |
| 14 weight, movement | does not apply | belongs to NR-MOVE and NR-BLOWS |
| 15 every button answers | yes | hunt-foot: 5 touch buttons and 11 keys change a number; empty BOMB shows empty. Sound not checked |
