# FLIGHT-FOES 2: NOT PASSED (29 Dec)
1. **Faults left, largest first.** Two fresh judges, after round 2 and after round 3 (same maker, seen at once, stands in the scene, materials, boss, gems, light and walls): 5 6 6 5 5 4 6, then **6 5 6 6 5 5 6**; goal 7 everywhere, three rounds used up. Largest difference to the example: no strong light models the form, foes are dark shapes with drawn panel lines. "Seen at once" FELL from 6 to 5 with the layered plates of round 3: thin lit rims on dark walls look like fire escapes. Boss: black mass, its ring looks to the side, one cannot tell where to shoot. Gems still read as small dark icons. Other way for the next one: one key light for foes alone from the front and above with a lighter haze behind them; not more plates.
2. **Room between foes is NOT kept.** Two middles nearer than 1.3 widths: 45 % of all pairs on the phone, 40 % on the laptop (before my step aside 100 and 96 %); nearer than one width, so wings can cover each other: 18 and 12 % (before 94 and 93 %); seen in strip.jpg, pictures 5 to 8. With a wider step it was 5 and 3 %, but then the place that counts lay outside the hull in 118 of 246 pictures; I took that back. More room needs other places in the waves, that is a rule of the game.
3. **What is new, only with `?shot=1`** (`foes=0` = old foes): six foes with new bodies of broad tapered blades out of one wedge (drone, charger, turret, gunship, diver, carrier); every boss gets eight blades, four slabs of armour and a red eye, and is drawn 17 % larger than its hit place asks; red and blue siren blobs gone; edge light in the street's two colours instead of cream; signs, tubes and their light on the walls in blue and orange; the light of a kill lasts about .25 s instead of seconds and reaches 10 m instead of 17, the front no longer turns orange (step-1.jpg, laptop); gems of dark glass in steel edges. All other normal enemies keep their old shapes in worn plates.
4. **Measured:** the game run is the same with and without (every 20th of 3000 steps compared), hit circle inside the hull's width in 246 of 246 pictures, no page errors, 69 of 69 movement checks. Phone at 14.5 s: 46 draw calls (limit 80) but 478 000 triangles (479 000 before): the limit of 225 000 is NOT kept, 187 000 of them are the street and its cars in the main picture, not my files; bosses +7 %.
5. **Not checked:** the gold badge has a new worn metal face and I never saw one in a picture; eight of ten bosses, later enemies, gunship, diver and carrier in play; speed on a real card or phone; no owner's reference frame for foes was compared. The page was not published, games/ is untouched.

Pictures: step-1.jpg to step-3.jpg (before above, after below), bosses.jpg, checks.jpg (each pass off alone, and grey), strip.jpg (8 pictures, .2 s apart). Again: `film/actor-fleet-test/foes-shoot.js`, `foes-near.js`, `foes-same.js`.

| rule | kept | proof |
|---|---|---|
| 1 skills first | no | karpathy, ponytail, i-have-adhd read (the last two only in part); fun-game-design not loaded, no rule of play was touched |
| 2 owner's words first | yes | two colours and foes of one shape first: step-1.jpg, same phone, same second as before |
| 3 four laws | no | foes still cover each other in 18 % of the pairs on the phone (foes-near.js) |
| 4 measure, change, measure | yes | pairs nearer than one width 94 % to 18 %; pale foes came from a hero value of .49, with a clean switch they turned black (step-2.jpg) |
| 5 no tricks | yes | places, shots, dice untouched; only the picture steps aside, never past the hit circle: 0 of 246 (foes-same.js) |
| 6 tests by code | yes | foes-near.js and foes-same.js under a minute each, 402x874 touch, iPhone name |
| 7 rule against loops | yes | stopped after round 3 of 3, no fourth try |
| 8 faults first | yes | line 1 and 2 of this report |
| 9 the example's way | yes | dark body, blades, layered plates, dressing at the root: BODY and blade() in film/actor-fleet-plated.js |
| 10 order camera to surface | yes | outline and size step-1.jpg, light step-2.jpg, surface step-3.jpg; camera is not my file |
| 11 twelve passes one by one | yes | checks.jpg, ?pass=N, numbers below |
| 12 no flat, no plain, no bare lamp | no | second judge: large flat panels with an even line grid; siren blobs without housing are gone |
| 13 references only for camera and light | yes | surfaces after the space example, no picture or name of others in the repo |
| 14 weight | yes | strip.jpg: foes bank, blades fly off; 69 ok in actor-act-test.js |
| 15 buttons and pick-ups answer | does not apply | only the look of gems and badge was changed, not what they do |

| pass | seen? | where, share of the pixels round the three foes that changes when it is off |
|---|---|---|
| 1 film curve and light | seen | 94 %, picture turns pale and brown |
| 2 noise | seen | 27 %, tone from plate to plate |
| 3 bumps | seen | 14 %, the layers of plates are gone, only bare blades stay |
| 4 rough and shiny | not seen | 5 %, too weak |
| 5 dark corners | seen | 24 %, gaps between the plates turn light |
| 6 soft shadow | not seen | 2 %, too weak |
| 7 light through thin things | does not fit | 0 %, nothing thin on armoured machines |
| 8 mirror | not seen | 7 %, only on the road, not on the foes |
| 9 water light | does not fit | 0 %, they fly in the air |
| 10 rim light | seen | 14 %, violet and orange edges are gone |
| 11 fog in layers | seen | 67 %, the street behind them; on the foes themselves weak |
| 12 glow of lamps | seen | 99 %, whole picture; slits and engines go dull |
