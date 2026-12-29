# The shield man: random pressing no longer beats him (29 Dec, not online yet)

## Faults first
1. The GUARD button and the line light up at once, but his window opens .25 s later and shuts at .6 s. A fast player who presses at once is jammed for 2.5 s. Only his dip says "now".
2. The dip is weak: a slight crouch, partly behind Kai's arm and lit by the muzzle flash (picture below). Judged by no one.
3. The good street robot arrives 11 of 12 on the first dice (brief: 12 of 12; old code 12). Dice 13 to 36: new 23 of 24, old 20 of 24. These runs were measured before the arm cap, which changes the picture only.
4. `play-judge.cjs` foot is RED on seeds 1 and 2 ("a foe over Kai or another", 6 %, at most 5), GREEN on 3. Before this job: seeds 1, 2, 3 red at 10, 8, 9 %. Not repaired.
5. `foot-bones` stays RED with the same 7 lines. Worst turn 137.9 to 73.6 (now the struck runner's left hand, there before). Pictures over 25 degrees: 87 to 92, because the jump is now spread over a few pictures.
6. An opening takes at most half of him, so he needs two. The brief did not ask for this. A new player needs 9 to 13 s instead of 5.6 s.
7. The robots were changed to guard on the dip (`hunt-foot.cjs`, `street-way.js`, `play-judge.cjs`). The old ones guarded during the swing, which now counts as too late.

Style page faults: "win without clicking" GONE for the shield man (`qa/shield-read.cjs`); "move like macaroni" STILL THERE (only one forearm jump removed); flight faults not touched.

## Why random won (by code)
- Any blocked blow opened him, also with GUARD pressed by luck or held from before.
- Three blows with GUARD tried also opened him.
- Shots from behind after a dash and hits at point blank got through the closed shield.

## The rule now (`parts/street/way-new.js`)
- GUARD pressed .25 to .6 s after his warning starts, shown by his dip: that blow opens him.
- Pressed at another moment while he is near: GUARD jams for 2.5 s.
- Closed, nothing hurts him; a punch throws Kai back. The three-blows rule is gone.
- A swing with no warning stance before it has the same window at the start of its wind-up.

## Numbers
| 20 fights each | before (6) | now | wanted |
|---|---|---|---|
| new player | 6 of 6 | 20 of 20 | 17 or more |
| holds GUARD | 6 of 6 | 11 of 20 | 14 or fewer |
| random | 6 of 6 | 0 of 20 | 4 or fewer |
| idle | 0 of 6 | 0 of 20 | 0 |

`hunt-foot.cjs` SEED 99 and 7: GREEN. Street robots: walking 0 of 10, random 0 of 10.
Forearm: `AV.land` (`film/avenue-street.js`) put Kai's arm on the struck man at contact with no top speed. Cap 50 degrees a picture: forearm 50.0, arm 50.0, hand 57.1.

## Playbook
| rule | answer | proof |
|---|---|---|
| 1 Skills first | yes | loaded before the first edit |
| 2 His words first | yes | random 0 of 20 |
| 3 Four laws | yes | idle 0, random 0 of 20 |
| 4 Measure, change, measure | yes | tables above |
| 5 No tricks | yes | the rule changed, the random robot did not |
| 6 Tests by code | no | shield check takes about 90 s, over the minute |
| 7 Rule against loops | does not apply | one round |
| 8 Reports faults first | yes | this page |
| 9 Method of the examples | does not apply | no new 3D |
| 10 Order camera to surfaces | does not apply | no look work |
| 11 Twelve passes | does not apply | no look work |
| 12 No flat colour | does not apply | no new things drawn |
| 13 References | does not apply | no look work |
| 14 Weight, strips of 8 | no | forearm measured by numbers only, no strip |
| 15 Button answers | no | the jam shows its seconds only on the next press |

## PICTURES
shield-rule-dip.jpg | before his dip, then in it, phone size | dip hard to see; he stands partly behind Kai's arm; GUARD button looks the same in both, so it does not say when
