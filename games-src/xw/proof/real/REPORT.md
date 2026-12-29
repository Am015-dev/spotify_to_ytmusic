# NEBULA, look like the space example, 29 Dec: NOT PASSED
1. **Two fresh judges, unnamed pictures: "same maker" 4 and 4 of 10 (before: 3 and 3), "I see at once what to do" 6 and 6 (before 6 and 6); needed 7.** Me, enemy and thing apart 7 (6), the world makes sense 5 (3). Ships close: Ember 5 then 5 (goal 7, not reached), talon 5 then 6, razor 4 then 5. Same first difference named twice (light: "still, nothing lights anything else"), so stopped by the rule against loops.
2. **Worst now:** in the planning turn nothing happens that throws light; the red talon lies over a rock and its own base; rocks still look like torn foil close up (the kept models have few corners and holes); plates all of one size, no chips or oil; Kael's name plate covers the stern on the laptop; ship cards show other colours than the board; my second ship (anvil) and all other classes are still the old kind; "glowing ship" is only a yellow frame.
3. **Not published: the test page `games/test/nebula-new/` is still the OLD build.** guard.py stops every build because of 7 Nightrun files (street-people-a/b, street-big-*: too large or not in the baseline). Not mine, baseline is the orchestrator's; not worked round. After that is settled: `make-test-pages.py`.
4. **Built:** talon, talonx, razor and the brute (second enemy of the very first battle) from plates; lit slits and lamps, engine light on the hull, less side paint; a dark world with the star on its edge instead of the dockyard (`?yard=1` shows that, `?world=0` leaves the world out); craters, grit and dust worked out on the kept rock models; grid crosses a third as strong, brighter round my ship; `?pass=N` leaves out one pass.
5. **Cost** (software drawing, no speed claimed): calls 81 -> 80 laptop, 73 -> 72 phone; triangles 268,157 -> 278,205 (+4 %) and 50,845 -> 60,893 (+19.8 %, at the ceiling). **Risk: the phone draws 1.8 times as many points (804 instead of 603 wide) and the sky and rocks are dearer for each point; no iPhone was tried.** `rules-test` pass, `film-act-test` 28 of 28, `space-same 80` SAME; after them only four numbers of light in the shaders changed, those tests were not run again. The last pictures (after the second judge) were seen by no judge.

Not looked at: the other three moods (ice, rift, grave), quality Low, damage and breaking up of the three new ships, great ships over the dark world, the double table, the arcs over the new ground.
Another way, for the next worker: not more surface. (a) Light that comes from play: shots, hits and engines lighting hulls and rocks, judged in a firing turn; (b) new rock models by code with real bowls; (c) ship lifted clear of a rock it stands over.
Sheets: `before.jpg`, `after.jpg`, `checks.jpg` (each pass left out, frozen clock, own flicker 0), `strip.jpg` (8 pictures of a rival and of mine).

## Pass conditions of the sheet
| Condition | Result |
|---|---|
| a, every pass seen when left out | yes in numbers (4 to 95 % of the picture); by eye 7, 8 and 10 are weak |
| b, materials in grey | not passed: painted metal and glass named, bare steel and burnt metal not |
| c, two sizes of detail in 320x180 | yes on ships and rocks, ground kept calm on purpose |
| d, fresh judge 7 and 7 | no: 4 and 6 |
| e, nothing covers anything, text, touch areas | no: talon over rock and base, name plate over the stern; words and buttons not changed and not measured |

## The 15 rules
| Rule | yes / no | Proof |
|---|---|---|
| 1 | yes | karpathy-guidelines, ponytail, i-have-adhd read; fun-game-design does not fit, no play changed |
| 2 | yes | smooth ships and black ground first, same staged turn, same phone: before.jpg, after.jpg |
| 3 | no | nothing in the rules changed, but "always clear what next" got only 6 of 10 |
| 4 | yes | MEASURED.md, then the same turn again; phone haze found by leaving out one part at a time |
| 5 | yes | no part hidden to win a mark; the dockyard was replaced and is named above |
| 6 | yes | rules-test, film-act-test, space-same, each under a minute; phone 402x874 @3 with the iPhone's name, emulated only |
| 7 | yes | stopped after 4 and 4 with the same difference named twice |
| 8 | yes | NOT PASSED in the first line |
| 9 | yes | example's source and stills opened outside the repo; plates, dark frame, paint by place on the ship |
| 10 | no | the board camera belongs to the game and was not changed; after it outline, light, surface |
| 11 | yes | `?pass=N`, checks.jpg |
| 12 | no | plates have seams, dirt, soot; the peg and base under each ship stay plain plastic |
| 13 | does not apply | no pictures of other games used, only the space example and the owner's portraits |
| 14 | no | strip.jpg: the rival flares, banks and settles; mine flies straight, hardly dips, and its name plate and the dial cover the flames; movement was not changed |
| 15 | does not apply | no button and no pick-up touched |

## The twelve passes
| Pass | seen / not seen | Proof |
|---|---|---|
| 1 | seen | 95 % changes, checks.jpg |
| 2 | seen | 21 %, patches and streaks on plates, rock tones |
| 3 | seen | 17 %, craters go flat without it |
| 4 | seen | 16 %, but steel and burnt metal are not told apart |
| 5 | seen | 13 %, gaps between plates |
| 6 | seen | 6 %, on the ship itself; the large shadow on the ground is weak on purpose |
| 7 | seen | 5 %, weak: star through the dust round the rocks |
| 8 | seen | 4 %, weak: glass and bare steel |
| 9 | does not fit | no water in space |
| 10 | seen | 7 %, weak |
| 11 | seen | 40 %, air, dark world, haze |
| 12 | seen | 4 % of the points, but the whole engine flame |
