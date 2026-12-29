# The Great Crumb Robbery, the real look: NOT PASSED (29 Dec, 4 rounds, 75 minutes)
1. **Marks of three fresh judges, unnamed pictures: "same maker" 4, 4, 5 on the phone and 4, 4, 4 on the laptop (needed 7); "I see at once what to do" 6, 5, 6 on both (needed 7).** A fourth, shown only before and after without names: light 5 > 7, not cluttered 4 > 6, readable 6 = 6, what to do 6 = 6. That is why it is on the test page; `?look=old` shows the former.
2. **Worst:** (a) raccoons on the roofs still look laid on top: each is lit once, for car 2, and takes no light from its real neighbours; named by all three judges, so a third try with other light numbers is a loop. (b) The flat cream cards, the empty dark below and "nothing shows where Dash or Pop would lead" lower both marks; screens made calm on 28 Dec were not to be touched. (c) Three rows and a chain still read as three trains. (d) Rock is smeared, the water shows no readable mirror, the smoke is five loose clouds.
3. **Over the limits:** one drawing lays 33 pictures in a normal turn (26 before, +27 %) and 41 on the title (34, +21 %); 20 % was allowed. It covers about 4.3 screens instead of 2.2, and up to 3 dots a pixel instead of 2.5, so it costs more to fill. At rest: nothing drawn. On 402x874 and 390x844 the lowest raccoon's touch area reaches 10 px into the empty margin above the line (picture seen: no text or figure is covered).
4. **Done:** own small path tracer (`real/`, no Blender, nothing loaded): carriages from planks, rivets, bogies, lamps with cloth shades; camera from the left and near; one lamp a room, one low moon; robbers rebuilt with fur strands and knitted jumpers; far land passes and the ground smears while the plans run. Rules, numbers, computer players, cards and header untouched.
5. **Checked by code:** page test all ok, rules 75 of 75, whole first games on phone and laptop and one normal game with 4, no fault; 13 moments on 402x874, 390x844, 402x670, 375x667: nothing cut, text 13 px or more, touch 44 px or more, only the 10 px of line 3. The laptop's 13 moments and its whole game ran before the last change, which touched the phone only. NOT checked: a real iPhone, real speed, a person playing, the picture after the last bake (wider, same scene) by a judge.

Next, another way: draw the cards and the lower third as things in the same scene (needs the coordinator's yes, because of the calm screens), and bake every raccoon at each of the ten places instead of once.

Pictures: `0-before.jpg`, `1-camera-light.jpg`, `2-moves.jpg` (my dash, a rival's shot), `3-rounds.jpg` (before, rounds 1, 2, 4), `4-laptop.jpg`, `checks.jpg`.

| pass | seen? | where, measured (`checks.jpg`, mean change of 255 at its place) |
|---|---|---|
| 1 film curve and light | seen | cold roofs, warm rooms; 40.2 |
| 2 noise | seen | roof rust, quilt, planks; 22.4 |
| 3 bumps | not seen | only weak on rock and roof; 5.4, a judge calls it weak |
| 4 rough and shiny | seen | rails and brass against wood; 7.2, weak |
| 5 dark corners | seen | far end of each room, between the carriages; 11.5 |
| 6 soft shadow | seen | under the train, crates, pink raccoon's roof; 57.2 |
| 7 light through thin things | seen | lamp shades glow, dark without; 12.9; two judges did not notice it |
| 8 mirror | not seen | the pond is there but too dark; 5.3 |
| 9 water light | does not fit | night, still dark water without sun |
| 10 rim light | seen | moon edge on roofs and end walls; 17.1; on the raccoons weak and not switched by `?pass=10` |
| 11 fog in layers | seen | valley behind the engine, rock wall; 21.6 |
| 12 glow of lamps | seen | head lamp, saloon, stove, lamp post; 21.3 |

PASS list: (a) no, bumps and mirror; (b) not asked of a stranger, only a grey picture made; (c) yes in three of four crops, the water crop is one smear; (d) no; (e) no, 10 px and see line 3.

| rule | answer | proof |
|---|---|---|
| 1 | no | karpathy-guidelines and ponytail read, i-have-adhd only its first part, fun-game-design not opened: no rule of play was changed |
| 2 | yes | owner's "old style, not the 3D cab": camera and train first, `1-camera-light.jpg`, same phone and moment |
| 3 | yes | rules untouched, rules-test 75 of 75; line to touch median 85 px in `tools/play.js` |
| 4 | yes | `0-before.jpg` and its table pushed first; `proof/real/shots.js`, `count.js`, same moment after each round |
| 5 | yes | short phones: the baked picture was too narrow, made wider instead of hiding the line |
| 6 | no | iPhone name, 402x874 at 3 dots, touch; but `moments.js` took 64 s, over the minute |
| 7 | yes | "stickers" named twice: relighting thrown away, robbers rebuilt in the scene (`real/cast.h`) |
| 8 | yes | this file, NOT PASSED in the title |
| 9 | yes | `real/core.h`, `scene.h`, `trace.cpp`: tools, dressing by chance, wear on marked edges, as in page 18 |
| 10 | yes | rounds in that order, `3-rounds.jpg`; the example's pictures were beside ours for each judge, not on the sheet, because they stay out of the repo |
| 11 | no | all but water light have `?pass=N`, on the phone only; bumps and mirror are not really seen, `checks.jpg` |
| 12 | no | lamps have housings, plates have seams; the mirror and the rock still look smeared |
| 13 | does not apply | no reference of a real game was used |
| 14 | no | `2-moves.jpg`: hops, squash and dust are the former ones; raccoons are toys on a coin, not recorded movement |
| 15 | does not apply | no button or pick-up was changed |
