# FLIGHT-FOES: NOT PASSED (29 Dec)
1. **Faults left, largest first.** Two fresh judges, after round 2 and after round 3, pictures unnamed: same maker 4 and 4, seen at once 5 and 5, stands in the scene 6 and 6, materials 4 and 4, boss 3 and 3 (goal 7). Both name the same difference: the example has few broad dark blade planes with detail only at the core; ours are small round bodies with thin blades and noise all over. Same difference twice = stopped by the loop rule after round 3, no fourth try with other numbers.
2. **Not in my files, both judges name them:** the soft red and blue blobs beside every foe (sirens in `avenue-game.js`, "police? pickup?"), green gems over foes, my sparks over their hulls, foes and boss too small (size comes from the hit place), the cream edge light of the hull shader, which makes black paint look brown. Other way for the next one: broad tapered bodies drawn as one blade shape (not a pod with blades added), and siren and edge light for foes changed in `avenue-game.js`.
3. **What is new, only with `?shot=1` (`foes=0` = before):** `film/actor-fleet-plated.js`: new bodies for drone, charger, turret, carrier after the owner's pictures; gunship and diver keep their shape with new paint and light; all other enemies and bosses keep their shape and get dark worn plates; red is the only lamp colour; every second hit tears a plate off (3 a new body, none on the others); one cold hard light with own shadow. Tentacles of the river boss now swing from the shoulder instead of waving, and bosses no longer lose plates by phase in this look.
4. **Measured:** draw calls equal (49 and 49, 54 and 54), triangles +2 to +4 % with normal foes, +13 % with the river boss (limit 20). The game run is identical with and without (80 checks, 40 s). Seen before the first tell or shot, middle value: drone 1.58 s laptop, 1.47 s phone, charger 1.78, turret 2.05 to 2.25, gunship 2.47; the shortest is a drone on the phone with .42 s, so 1.5 s is NOT kept for every foe; when they appear is the game's rule and was not touched. The blades reach past the place that counts: a shot of mine can pass through a blade without a hit; not measured how often.
5. **Not checked:** speed on a real card or phone; movement only in stills .2 s apart; only two of ten bosses were looked at (the eagle in round 2, the river boss at the end), and most later enemies never. The boss name on the pictures is wrong because the test calls the boss out of its place. The page was not built or published, only a scratch copy for the pictures.

Pictures: `first-1.jpg`, `first-2.jpg` (before any change), `step-1.jpg`, `step-2.jpg`, `step-3.jpg` (before, after), `checks.jpg` (each pass off alone, and grey), `strip-foe.jpg` (8 pictures, .2 s apart: hit, plate off, roll, end), `last-play.jpg`. Again: `film/actor-fleet-test/foes-shoot.js`, `foes-seen.js`.

| rule | kept | proof |
|---|---|---|
| 1 skills first | yes | karpathy, ponytail, i-have-adhd, game-look read; fun-game-design not loaded, no rule of play was touched |
| 2 owner's words first | yes | "photoshop layers", "enemy ship is missing": first-1.jpg beside last-play.jpg, same phone, same second |
| 3 four laws | no | 1.5 s before a foe matters is not kept for every foe: shortest .42 s on the phone (foes-seen.js) |
| 4 measure, change, measure | yes | hull brightness .64 to .80 against .11 to .21 in the example; hard light changed 0 % of the picture, now 17 % (checks.jpg) |
| 5 no tricks | yes | hits, places and dice untouched, same run in 80 checks |
| 6 tests by code | no | avenue-test needs more than a minute here when other browsers run; all others under a minute, 402x874 touch |
| 7 rule against loops | yes | same difference named twice, stopped after round 3 |
| 8 faults first | yes | line 1 of this report |
| 9 the example's way | yes | dark body, plates, rims, dressing in film/actor-fleet-plated.js; source and pictures outside the repo |
| 10 order camera to surface | no | camera and size are not in my files; outline and light came after the first surfaces, that cost round 2 |
| 11 twelve passes one by one | yes | checks.jpg, ?pass=N, numbers below |
| 12 no flat, no plain, no bare lamp | no | the red and blue siren blobs have no housing (avenue-game.js) |
| 13 references only for camera and light | yes | surfaces after the space example, no name or picture in the repo |
| 14 weight | yes | strip-foe.jpg: foes bank, are thrown, plates tumble; 69 ok in actor-act-test.js |
| 15 buttons and pick-ups answer | does not apply | no button or pick-up in this job |

| pass | seen? | where, share of the foes that changes when it is off |
|---|---|---|
| 1 film curve and light | seen | 17 %, upper left sides go dark; the curve itself is not my file |
| 2 noise | not seen | 3 %, too weak at play size |
| 3 bumps | not seen | 2 %, too weak at play size |
| 4 rough and shiny | not seen | 5 %, both judges: one speckled metal |
| 5 dark corners | seen | 39 %, gaps between the plates |
| 6 soft shadow | seen | 5 %, blade and brow on the body; weak |
| 7 light through thin things | does not fit | nothing thin on armoured machines |
| 8 mirror | not seen | not switched alone, the wet road is not my file |
| 9 water light | does not fit | they fly in the air |
| 10 rim light | seen | 24 %, edges against the street |
| 11 fog in layers | not seen | 2 %, too weak on the foes |
| 12 glow of lamps | seen | 8 %, slits, seams, engines |
