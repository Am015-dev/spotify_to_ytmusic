Rollout C (nebula/xw, perch-and-plume, redline-rally, deep-signal): bug report hook done, one commit per game, pushed.
Each game: new dev.js (window.GXDEV_GAME -> {summary, G}) and build.py appends it plus shell/gx-devreport.js; inert unless ?dev=1.
Evidence (chromium 1912x936, ?scn=*-board): all builds + node --check pass; without ?dev=1 no Bug tab, no GXDEV tool, F1 inert; with ?dev=1 Bug tab shows, F1 opens the note, a note queues with shot and game state, no page errors.
Remaining: webkit/touch (Bug tap) run not done (webkit not installed here); nebula build needs games-src/node_modules/three (installed locally, not committed); nothing deployed.
Notes: nebula slug dir is xw but html is nebula.html, so devserve.py --src cannot serve it (tested via --root copy); shared files untouched.
