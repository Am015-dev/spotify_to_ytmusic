# Dev bug notes (Wildhaven proof, not rolled out, not deployed)

- Built: `shell/gx-devreport.js` (F1 / a small "Bug" tab on the left edge -> frame frozen first, note box, Add queues it; red counter tab opens the queue to review/delete; "Send all" posts once), `wildhaven/src/dev.js` (`GXDEV_GAME`: phase, whose turn, step, selected card, seed, players, last log + full engine state, behind `window.__devState()`), `scripts/devserve.py` (serves games/, `--src` serves local builds, POST /__report -> `games-src/.reports/<UTC>/report.md` + shot-N.png + state-N.json, gitignored), build md5 baked in by `wildhaven/build.py`, scenario `wh-devreport`.
- Capture: DOM clone at the key/tap moment (before any UI) -> images/CSS urls inlined -> SVG foreignObject -> canvas PNG; no libraries, no getDisplayMedia. Fallback if POST fails: iPhone share sheet (PNGs + bug-notes.txt), else download PNGs + text to the clipboard.
- Evidence: `scripts/devreport-test.js` ALL PASS (36 checks) on Chromium 1912x936 (F1 + mouse) and WebKit iPhone 15 portrait + landscape (real taps): shot matches a real screenshot in the note-box area (diff 0.1 Chromium, ~12 WebKit vs ~90 with the box), 3-note queue survives resize, delete works, batch saved end to end, fallback works, without `?dev=1` no button/dialog/F1 listener/API. `?scn=wh-devreport`, `wh-board`, `wh-menu` green at 390x763, 375x553, 1366x768.
- Remaining: rollout to other games (add `gx-devreport.js` to their build + a `GXDEV_GAME`); WebKit share path is tested with a stubbed `navigator.share` (no share sheet in Linux WebKit); real-device check on the owner's iPhone.
- Phase 2 design: `REVIEWS/bugreport-mcp-design.md`.

## Session workflow (how a session exposes it)
1. Build: `python3 games-src/wildhaven/build.py`.
2. Serve: run `python3 games-src/scripts/devserve.py --src` with Bash `run_in_background` and `timeout` 7200000; read the port from its `DEV_URL` line.
3. Call `report_preview_port` with that port; tell the owner to open `http://localhost:<port>/wildhaven/?dev=1` (add `&scn=<id>` for a scenario).
4. Owner plays, presses F1 / taps Bug for each problem, then taps the counter and "Send all" once.
5. The session sees `REPORT games-src/.reports/<UTC>/report.md (N notes)` in the server output and reads that folder (report.md first, shots and state-N.json only as needed).
It only reaches the session that serves the preview; the live GitHub Pages site falls back to share/download.
