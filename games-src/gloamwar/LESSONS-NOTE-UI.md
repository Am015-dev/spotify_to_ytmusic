# Gloamwar UI round (1 Dec 2026): coach, skin, less on screen

- Coach (src/guide.js): every human step shows ONE gold ring + a one-line prompt; the move is AI.move(G,'hard') (AI.s restored, so the rival's
  randomness is untouched). Turns 1-3 add a bubble beside the target (over the map, never over the dock or a window). Undo = last own move
  with no random outcome (UI.undo snapshot in apply()). Steps with one legal move play themselves (step()). Off in tut/lesson modes.
  Test: node tools/coach-test.js (plays only by tapping the ring, 402x874 + 1366x768).
- Skin (src/skin.css, last style in head; ART('x.webp') is embedded by build.py from src/art or games/shipwreck-isle/media).
  Map: src/art/terrain.webp (mirrored Shipwreck plains crop) as a multiply wash, softer nation tints, gilded army tokens (mapview.js).
- Top bar: Menu, Rules (?), Log, Cards, Company, Nations + score chips. Dock: prompt strip, dice, this step's buttons. Bulb hidden (coach).
- The campaign worker's markNext() ring still runs in lessons; in a game the coach owns the ring.
- Deploy: no build-all slug; copy gloamwar.html to games/gloamwar/index.html, run scripts/stamp-copyright.py.
- Open: scenarios 'menu' fails at all sizes, as on the old live page (pannable-map labels cut at the edge, settings drawer over the title).
  lessons-test.js fails on the PC picker before and after this round. Quick gauntlet (4 games) gave Gloam 4/4: engine untouched here, re-run 40.
