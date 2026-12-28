# Overdrive in film look, inside the real game (28 Dec)
Owner: "Overdrive use more workers and update the races and the garage". The trial (`FILM-LOOK.md`, `proof/REPORT.md`, `proof/before-after.jpg`) is the look to reach: real shiny plastic bricks, low warm sun, haze, wet patches, soft far view, bright colours.
**The live folder `games/mainhattan-overdrive/` stays locked: read it, never write, copy over or publish it.** The test version: `python3 games-src/overdrive-film/next/build.py` reads the published page, puts `next/*.js` at the end of its module script and writes `games-src/.staging/overdrive-next/`. Serve that folder. `?film=0` = as today. Same scope as the game: `setupRace`, `startRace`, `garageUI`, `updateCam`, `renderer`, `scene`, `composer` can be wrapped or replaced (checked 28 Dec 12:58). Start: PLAY, about 25 s in software, ArrowUp drives.
| Worker | Owns | Deliverable |
|---|---|---|
| BASE | `next/10-base*.js` | light, sky, haze, film curve, far blur, brick surface on the game's standard materials, road with wear and puddles, one reflection cube; quality steps 0 to 3 by itself; `FILM.mat(material, {kind:'brick'|'road'|'metal'|'glass'|'rubber'})`, `FILM.q`, `FILM.mood(name)` for the others. First push in 30 minutes, the others build on it |
| TRACK | `next/20-track*.js` | how the races look: every circuit and mode (race, duel, elimination, time trial, arena, junction, zone): start gantry, stands with moving brick people, barriers, kerbs, tyre stacks, sponsor boards with invented words, balloons, weather; one unmistakable landmark per circuit; next corner always readable |
| RACE | `next/30-race*.js` | how a race feels: grid and countdown, camera with weight (never hides the road), overtakes, close calls, wreck that bursts into bricks, last lap, finish, podium, clear result page with one next step; HUD tidy on 402x670 |
| GARAGE | `next/40-garage*.js` | the garage as a brick workshop: turntable, lamps, tool wall, own car big and turning in real plastic; parts snap on with a click and show what they change (speed, grip, boost as bars before/after); buy, paint, choose in at most two touches; phone first |
| CARS | `next/50-cars*.js` | every car and boat of the game in the new plastic with rims, glass, lamps, dirt; squat, nose, lean from the real acceleration (`motion.js` idea); loose bricks at damage; shapes stay the owner's |
## Must hold for everybody
- Speeds, grip, rules, rewards, unlocks, prices and saved games do not change. Camera and pictures only follow.
- The owner's models and music stay. No names, logos or plates of real companies, brick makers included.
- Live: aim 60 on a laptop, 30 on a phone; the game is heavy already, so measure before and after (draw calls, triangles, ms in software) and keep the sum of all parts within +25 % at quality 2. No graphics card here: say measured or estimated.
- Files are joined in the order of their names; a worker's file must also run without the others' (`build.py <file>`).
- Look at the running game, phone 402x670 and laptop. Buttons under the thumb, text at least 15 px, no emoji as icons in new parts.
## Hand in
`next/proof/<worker>-REPORT.md` (10 lines), pictures before/after, one film under 4 MB. Not published by anybody: the coordinator plays it, the owner decides about the lock.

# LADDER (28 Dec 13:50, after the owner's two links about racing games)
| LADDER | `next/60-ladder*.js` | six named steps with `?step=0..6`, skill `wiki/12-words.md`: 1 detailed geometry on the plain house walls near the road (doors, frames, ledges, balconies, signs with invented words, all bricks), 2 wear and roughness seen at play speed, 3 ambient occlusion and contact shadows under cars, trees, people, houses, 4 light shafts and dust between the houses, dust behind wheels, 5 reflections only in puddles and on the car, 6 glow on lamps and boost, film curve. Sheet with all seven, ms and draw calls under each, phone and laptop |
