# Flight shooter
Games: mainhattan-nightrun (flight)
Read this page and nothing else before work on these games. The four laws and COST (6.16) of `PLAYBOOK-MISTAKES.md` hold for all.

## His words, and what they mean here
| He said | So, always | Checked by |
|---|---|---|
| "Enemies ship fly like idiots" (29 Dec) | nose along the path, bank from the turn and before it, no foe across the street or at a wall | `nightrun/qa/foes-path.cjs` (job of 29 Dec, not there yet) |
| "Enemies way too close" | 45 to 90 m before my ship | `orch/play-judge.cjs ... flight` |
| "photoshop layers, there is no reality of a game" | ship, foes, shots and street share light, shade, fog and size | own eyes: enlarge what one PLAYS with |
| "Bullets make no sense they are everywhere"; "The enemy bullets do nothing" | few shots, each from a foe one sees, on a readable line; a hit always costs | `qa/volley-fair.js`, `qa/guns.cjs` |
| "Weapons and upgrade not doing anything" | each weapon and card changes a number AND a picture | `qa/garage-truth.cjs`, `qa/guns-answer.cjs` |
| "dash button and emp still useless", "I can win without clicking anything" | parked and random lose, each button saves a life when pressed in time | `qa/stages.cjs` with BOTS=parked,random |
| "so many unexplainable visuals" | nothing on the screen that is not named once in flight | list every thing on the screen, one line each |
## Order of work
1. Distance and size of foes. 2. How they fly: enter, hold, attack, leave. 3. Shots and answers. 4. Boss and stages. 5. Only then light and surfaces.
## Numbers
All 15 stages won at least 3 of 4 on Normal; first danger 3 s after the first foe or later; two hulls never cover each other for long; what is drawn is what is hit.
## Failed, do not repeat
Foes that fly to a place and HOLD it while they shoot: they hang like lamps, whatever the pose (six judges, 29 Dec). Numbers of nose and bank were green and the judge still said no: measure the way in the picture. Poses made for a picture from above used in a street seen from behind; springs that swing past; larger foes instead of better placed ones; more rounds on surfaces while the flight was wrong.
## Open only these
`knowledge/3d-look/2-movement.md`, `nightrun/WORKER-RULES.md` 15 to 19.
