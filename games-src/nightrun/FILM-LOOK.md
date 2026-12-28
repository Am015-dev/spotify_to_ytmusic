# Nightrun in film look (trial, 28 Dec; owner: "the mainhattan nightrun would be appropriate for this style")
Knowledge: skill `film-look` (wiki pages 2 to 7, `code/`), prompts in `games-src/PROMPTS-FILM-LOOK.md`. Rules of the game: WORKER-RULES.md 15 to 19, skill `game-look`. Nothing of the live game changes until the owner has said yes to the pictures.
## Today (seen 28 Dec on the live build)
The city is one flat dark picture that hardly moves, the ships are small and look pasted on, only shots and explosions glow. The street level has colour and light, the flight has none.
## The idea
The game stays a 2D shooter: same plane, same rules, same shots, same hit boxes. BEHIND the plane a real 3D Frankfurt rushes past: laptop = we fly sideways past the towers, phone = we fly upwards into the canyon. In the plane: ships that really lean and are lit by the neon they pass.
| Part | Owner | Files |
|---|---|---|
| city, street, rain, air, light | worker CITY | `film/city*.js`, proof/film/city* |
| ships, enemies, shots, hits | worker ACTORS | `film/actor*.js`, proof/film/actor* |
Border between both (keep it this small): `CITY.make(gl or three renderer, {w, h, portrait, quality, seed})`, `CITY.draw(t, scroll)`, `CITY.light(x, y, t)` -> colour and strength of the light at a place of the play plane, `ACTORS.draw(list, t, CITY.light)`, `CITY.flash(x, y, colour, power, t)` for hits that light up the walls. Units: play plane = the game's own pixels.
## Must hold
- Live: 60 pictures a second on a laptop with a graphics card, 60 aimed and 30 accepted on a phone (402x724); the page measures itself in the first seconds and steps down (rain, far houses, mirrors) before it stutters; without WebGL2 the old look.
- Play first: enemy shots have a colour nothing in the city uses; the city behind the plane stays darker and calmer than anything in the plane (squint test: only ships, shots and pick-ups remain). Correction 28 Dec (owner: "look shitty"): calmer through smear, haze and quieter signs, NOT through blackness. Whole picture: mean brightness 65 to 90 of 255, 10 to 33 % below 40 (the old flight had 30 and 81 %). Numbers: `film/still-numbers.py`, scene: `film/still.html`, `proof/still/REPORT.md`; no smear on anything in the plane.
- The owner's pictures (ships, enemies, bosses, story) are never unwired: 3D versions of ships are an offer beside them (switch), built from the owner's own ship as seen in media/.
- No names, logos or signs of real companies; towers may have Frankfurt's shapes (pencil tower, twin towers, pointed tower, dome of the opera), signs say invented words.
- Flashes under three a second.

# Owner's yes, 28 Dec: "Nightrun replace with the new style"
The new city, ships, shots and hits become the NORMAL look of the flight. The old look stays in the code as the fallback (no WebGL2, too slow device) and as a switch "Look: new / classic" in Settings; the owner's art stays wired in classic and wherever no new version exists yet.
| Part | Worker | Owns | Deliverable |
|---|---|---|---|
| JOIN | 1 | the flight draw path, `film/city*.js`, build, settings switch | city behind the running game, ACTORS drawn from the game's own lists (ship, three enemies, shots, hits); everything else stays the owner's sprite on the new city, toned to its light |
| FLEET | 2 | `film/actor-models*.js`, new `film/actor-*.js` | the other flight enemies and the bosses by code, each after the owner's own picture (`proof/film/` sheet: owner's picture beside it), registered so that JOIN's table picks them up by the game's own type name; until one is there or better, the sprite stays |
Border: `ACTORS.has(type)` is true for every type that has a model. (JOIN, 28 Dec: it is wired as `film/actor-fleet.js` describes it; `parts/render/film.js` sends rot, arm, ldr, up, ph. A new file `actor-models-*.js` or `actor-*.js` is built in by itself, names ending in -sheet, -shoot, -shots, -stand, -test, -check, -film, -rec stay out; `street*.js` is not built in yet. A ship `ship-<id>`, a boss `<name>` or `boss-<name>` and the mood `athens` are used as soon as `ACTORS.has` / `CITY.MOODS` know them. See it in the game: `qa/film-shots.js`.) FLEET never edits the game's files, JOIN never edits models.
## Must hold for JOIN
- Rules, hit boxes, speeds, positions, seeds: not one change (same seed = same run; compare with the flag off).
- The game's canvas order: city, front of city, actors, shots, HUD. No second full-size canvas read back; one WebGL2 context, lost context goes back to classic.
- Speed: the page measures itself in the first seconds and steps down 0 to 3; if step 3 still misses 30 pictures a second it changes to classic by itself and says so in Settings. It never changes in the middle of a fight. `?fps=1` shows it.
- Play first: squint test in dense fights on 402x724 and 2048x1085; enemy pink only for enemy shots; signs dimmer near the play on the phone (known weak spot).
- Levels: map today's city, docks and boss places to the moods of CITY; a place without a mood keeps its old picture until it has one. Name them.
- Street levels keep their look; no visible jump of colour between flight and street.
- Credits page: "Motion code: cab-9-chase, Ez Jones, MIT" plus licence text.
- Finished = build passes with the new look as default, played from the title through one whole flight and a boss on phone and laptop, film under 4 MB, report of 10 lines in `proof/film/JOIN-REPORT.md`. NOT published by the worker: the coordinator looks first and publishes.

# More workers (owner, 28 Dec 12:46: "Use multiple workers for nightrun")
JOIN and FLEET go on. New, each with its own files so that nobody waits:
| Worker | Owns | Deliverable |
|---|---|---|
| BOSS-A | `film/actor-boss-a.js`, `proof/film/boss-a*` | bosses `tresor-wart`, `sek-adler`, `bruecken-waechter`, `flusskrake`, `schranken-wart` |
| BOSS-B | `film/actor-boss-b.js`, `proof/film/boss-b*` | bosses `zentral-ice`, `messe-waechter`, `kronos`, `hoplite`, `talos` |
| ATHENS | `film/city-athens.js`, `proof/film/athens*` | the mood for Athina: rock with temple, white cube houses, harbour, warm night; `CITY.mood('athens')` |
| SHIPS | `film/actor-ships.js`, `film/actor-weapons.js`, `proof/film/ships*` | the other player ships of the hangar, every weapon's shots, pick-ups, dash and EMP |
| FLEET-2 | `film/actor-fleet-rich.js`, `proof/film/rich*` | richer versions of the twelve plain enemies (list at the end); loaded after `actor-models-fleet.js`, replaces an entry only when it is better |
| STREET | `film/street*.js`, `proof/film/street*` | the street levels: real 3D street behind and before the owner's figures, same rain, lamps and neon as the flight |
FLEET builds the ENEMIES only; bosses belong to BOSS-A and BOSS-B. FLEET owns the renderer (`actor-fleet.js`), JOIN owns `city*.js`, `parts/render/film.js`, `parts/build.py`: whoever needs a line there asks for it in his report or adds ONE small hook line and says so in the commit.
Same names, sizes and `ACTORS.has('boss-<name>')` as in `FLEET.md` and `parts/render/film.js`. All of "Must hold" above counts for everybody.

# Coordinator's look at the fleet sheets, 28 Dec 12:49
Good enough for the game: drone, fk-diver, gunship, charger, turret, gate, flank, swarm, mine, kamikaze, splitter, einterceptor, sniper, ecruiser, zdrn.
**Plainer than the owner's picture, so the OWNER'S SPRITE stays in the game until the model is at least as rich:** `gtank`, `gturret`, `gwalker`, `efdrone`, `fk-crawler`, `fk-bait`, `minelayer` (reads as a pistol), `ebomber`, `bomber`, `ecarrier`/`carrier`, `shielder`, `healer`. What is missing: broken-up outline, layered plates, pipes, dark gaps with light inside, several sizes of detail; today they are smooth tubes with a tile pattern. (JOIN: done in `parts/render/film.js`, `PLAIN`; FLEET-2 sets `rich: 1` in the entry of `MODELS.TYPES` and the model flies.) Compare at 100 % beside the owner's picture before saying done.
