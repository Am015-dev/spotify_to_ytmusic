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

# Game2 round (1 Dec 2026): map reads at once
- Map (mapview.js MV.paint/setTarget/edge): regions in side colour (Dawn blue, Gloam red, neutral muted), only strongholds/cities/step names,
  the coach's region (COACH.get().pr, also for die steps) pulses gold and the rest dims (soft dim when the tap target is a die); phone auto-zooms to it.
- Dice: light tiles, coloured icon + one word (FACE_WORD in ui.js), tip toast on the first tap of each face (localStorage gw-tip-<f>).
- PC panel: large choices, goal bars beside a live mini-map (miniMap() in ui.js, tap pans), six last moves. PC sheets and menu are centred windows.
- First battle (B.luck, set in ui.js apply() only): player dice all hit, rival at most one; coach rings only press-on choices. coach-test asserts it is won.
- Coach rings an open sheet's close button when the sheet hides the target; no ring/bubble over menu or rules.
- Scenarios: every gw-* opens its own window (scn.js), new gw-menu. Shared `menu` still fails on phone: one army number cut at the pan edge.
