bugreport-rollout-D: DONE for stitchwise, sunglaze, thornbound, tidewake.
Each game: new src/dev.js (window.GXDEV_GAME -> {summary, G}, inert unless ?dev=1) + its build.py appends dev.js and shell/gx-devreport.js before </body> and stamps __GX_BUILD_MD5__.
Files: stitchwise/{src/dev.js,build.py}, azul/game/src/{dev.js,build.py} (sunglaze), thornbound/game/{src/dev.js,build.py}, tidewake/game/{src/dev.js,build.py}. Shell, devserve.py, gx-mcp.js untouched.
Evidence: all 4 builds pass; Chromium check (?scn=<x>-board): without ?dev=1 no Bug tab, no GXDEV_GAME/GXDEV; with ?dev=1 Bug button, GXDEV_GAME returns summary + full G, F1 opens the note box, 0 page errors (12 PASS, 0 FAIL).
Remaining: not run here: devserve Send path, WebKit/iPhone Bug tap; not deployed (coordinator deploys). Sunglaze/Tidewake builds need `npm install` in games-src for three.
