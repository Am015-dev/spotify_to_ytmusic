# Crumb Robbery: the journey, 30 Dec

**Faults first**
Style page (quick.md): "no journey": gone (20 stops, scenes `j-*`). "also include any expansion": partly gone, the two that can be played on the page have a stop each (Velvet stop 14, The Inspector Plays stop 20); x1 and x7 became playable while this job ended and have no stop yet; the rest is not playable. "not the cab style": the map, my engine and the stages are rendered in the look of the train; the judge says the dark real train and the bright toy map do not quite match.
- Judge's marks 6, 6, 7, 6: under 7 in three of four. Repairs after the judge were not judged again.
- Random taps reach the goal of stops 1 to 4 in 13 to 17 %.
- No person has played it. All numbers come from computer players.
- The rest: `OPEN.md`.

**What is in:** title offers Learn to play, New game and Journey. A toy railway through a house at night, 4 regions, 20 stops, 4 bosses with a habit that is told on the card and under "This round". Region 1 base game; then a new raccoon a stop; two raccoons each, with Velvet at stop 14; expert play; the last boss is the Inspector himself at the table. Stops 18 and 19 use five and six seats with five and six cars as soon as those pictures are in the build. Each stop won lights lamps on the line and puts one thing on the table at its end.

**Found on the way, repaired:** `ai.js`: with two raccoons each and expert play a rival could crash while choosing a card (also in the normal game).

## Numbers (`JOURNEY.md` has the table)
| Asked | Measured |
|---|---|
| Medium, region 1: 70 to 85 % | 71 to 85 (400 games a stop) |
| Last boss 35 to 45 % | 42 |
| Neighbours at most 10 apart | most 10 |
| Easy about 15 up | 15 on average, 9 at least |
| Hard about 15 down | 16 on average |
`node journey-test.js`: data and words 235 of 235; 21 scenes with one touch each at 402x874, 375x553, 1366x768 and 2048x1146, all green (one time-out of stop 19 at 2048x1146 while the machine was full, green when run again; after the last small change only the scenes it touches ran again). 30 older scenes of the table on phone and laptop: 28 green, the two red ones lacked the three-car pictures, which have arrived since. `rules-test.js` 85 of 85, all box tests green. After the last merge stops 14, 18, 19, 20 measured again on Medium, 200 games: 55, 48, 47, 45 %. `build-all.py` was not run.

Judge (fresh, 8 pictures): "A toy railway across a living-room floor, with knitted raccoon thieves robbing a cake train." What grows: "lit golden track, lamps, cakes". Go on: "charming world, new places, borrowed hats with new powers, a cat waiting at the end"; against: "lamps and cakes seem to buy nothing".
Repaired after it: rounder line on the laptop, "Today you are Upshot", "shoot" for "pop", place and crumbs after a loss, yellow focus ring.

## The 15 rules
| Rule | | Proof |
|---|---|---|
| 1 skills first | no | i-have-adhd refused by the tool; the other four loaded |
| 2 owner's words first | yes | journey is on the title; two expansions in, the others named |
| 3 four laws | no | 13 to 17 % for random taps in stops 1 to 4; eye path not measured |
| 4 measure, change, measure | yes | goals of stops 3, 4, 8 and 12 changed on numbers, then measured again |
| 5 no trick repair | yes | rivals differ by thinking only, no hidden advantage |
| 6 tests at machine speed | yes | nothing played on the page; the scene test runs in parts |
| 7 loops | yes | one judge round |
| 8 faults first | yes | this file |
| 9 3D method | does not apply | still pictures, no live 3D |
| 10 camera first | yes | trial pictures before the final ones |
| 11 twelve passes | does not apply | no live 3D look |
| 12 no flat colour | yes | every surface has noise, bumps and own light, `journey-map/render.py` |
| 13 references | yes | own train scene as the mark; no other game's picture used |
| 14 weight of movement | does not apply | the engine piece only rides from stop to stop |
| 15 every button answers | yes | scenes with one touch each on title, map, card, stage, results |

## PICTURES
1-map-start.jpg | phone, nothing done | Play plate covers a house
2-map-seven.jpg | phone, seven stops done | raccoon of stop 5 cut by the lower edge
3-map-laptop.jpg | laptop, seven stops done | dark bands above and below
4-story.jpg | first scene | lowest third of the stage is blurred carpet
5-card.jpg | stop 8 before it starts | much text for a phone
6-last-boss.jpg | stop 20, the Inspector at the table | the cage and he are small, "Goals?" is not explained
7-lost.jpg | boss 2 lost twice | "Go on" is unclear
8-last-won.jpg | last boss won, table full | the card covers most of the way travelled
