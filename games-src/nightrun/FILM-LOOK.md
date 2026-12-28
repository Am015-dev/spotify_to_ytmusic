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
- Play first: enemy shots have a colour nothing in the city uses; the city behind the plane stays darker and calmer than anything in the plane (squint test: only ships, shots and pick-ups remain); no smear on anything in the plane.
- The owner's pictures (ships, enemies, bosses, story) are never unwired: 3D versions of ships are an offer beside them (switch), built from the owner's own ship as seen in media/.
- No names, logos or signs of real companies; towers may have Frankfurt's shapes (pencil tower, twin towers, pointed tower, dome of the opera), signs say invented words.
- Flashes under three a second.
