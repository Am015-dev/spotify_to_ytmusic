# Meadowfold review 3 (2026-12-19 16:50 UTC): PASS (every column >= 7), overall 7.2

Review only, no game code changed. Built `games-src/meadowfold/build.py` at 0c76fa6b (meadowfold.html md5 `471e81a1`; note
games/meadowfold/index.html is still the 11:06 deploy). Played via game-dev MCP on iPhone 15 (393x659) and PC (1912x936):
one human turn + rival turn, one computer-vs-computer game to the end (77-72, 10 rounds). Playwright DOM checks at 375x553 and
390x844. 0 page errors on every size; no text under 13 px on phones or under 16 px on PC.

| understand | decisions | challenge | rules | stability | looks | layout | motion | pc | consistency |
|---|---|---|---|---|---|---|---|---|---|
| 7 | 7 | 7 | 8 | 8 | 7 | 7 | 7 | 7 | **7** (was 6) |

gameplay 7.4, visual 7.0, overall 7.2.

## Review-2 blockers, all verified fixed (commit 71c1d2f7)
- End screen: no pill over the result panel, no cut "Last round" banner (iPhone 15 shot).
- Rival status line is "Rival's turn. Tap to speed up." (5 words); points no longer repeated as "+2: trees +2".
- Log reads "You take pocket 1." / "You take Reed Frog."
- Card zoom drawer at 390x844: body 135-813 px, last preview svg ends at 692 px, nothing cut.

## Watch (not blocking, fix next pass)
- Copy: when the rival's recap is still up and the turn passes to you, the line flashes "You's turn. Tap to speed up."
  (ui.js:430 uses s.name + "'s turn" while UI.busy). Repro: Play now, end your turn, sample the tray line at ~8 s.
- Said twice: after a 0-point rival turn the tray line says "Rival +0." while the recap card says "No new points".
- Computer-vs-computer end title reads "You wins" (ui.js:605, AI seat named "You"); demo/dev mode only.
- Status after rival turn ("Rival +5: fields +5.") replaces the "your turn" instruction: no line tells you to tap a pocket.
- pc: ~280 px empty void between the animal cards column and the valley; 3 cards per row at ~170 px next to a 700 px valley.
- Phone side-rail labels (My cards / Scoring / Totals) overflow their buttons (scrollWidth > clientWidth, hidden).
