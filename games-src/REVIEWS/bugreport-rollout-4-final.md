bugreport-rollout-4: DONE for rampart-and-vine, sands-of-qamar, shipwreck-isle, short-fuse.
Each game: new dev.js (window.GXDEV_GAME -> {summary, G}, inert unless ?dev=1) + its build.py appends dev.js and shell/gx-devreport.js before </body> and stamps __GX_BUILD_MD5__.
Files: carc/game/src/{dev.js,build.py}, ft/src/{dev.js,build.py}, rc/{dev.js,build.py}, short-fuse/game/{dev.js,build.py}. Shell, devserve.py, gx-mcp.js untouched; no rollout notes needed.
Evidence: all 4 builds pass; Chromium check (per game, ?scn=<x>-board): without ?dev=1 no Bug tab, no F1 box, no __devState/GXDEV_GAME/GXDEV; with ?dev=1 Bug button shown, F1 queues a note with a PNG shot, state has build md5 + full G, no page errors (12 PASS lines, 0 FAIL).
Remaining: not run here: devserve Send path, WebKit/iPhone Bug tap (devreport-test.js needs slug wiring in devserve); not deployed (coordinator deploys).
