Rollout B (final-approach, hollowbough, kaiten-kitchen, lantern-dive): dev bug report wired in all four, one commit each, pushed.
Per game: new game/dev.js (window.GXDEV_GAME -> {summary, G}, inert unless ?dev=1 or -devreport scn) + build.py injects dev.js and shell/gx-devreport.js before </body> (short-fuse pattern) and stamps __GX_BUILD_MD5__.
Evidence: all four build and pass node --check; headless Chromium: without ?dev=1 no Bug tab and no GXDEV_GAME; with ?dev=1 tab present, F1 opens the note box, no page errors.
Remaining: summary fields were not checked mid-game (only the title-screen "no game" branch ran); the full devreport-test.js was not run because devserve --src looks for games-src/<slug>/<slug>.html, not game/<slug>.html (kaiten builds to kaiten.html).
Not deployed; shared files (gx-devreport.js, devserve.py, gx-mcp.js) untouched.
