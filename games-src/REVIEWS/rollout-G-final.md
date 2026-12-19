rollout-G (meadowfold, via-tessera): done.
Each game: src/dev.js defines GXDEV_GAME (summary + full G clone); build.py and body.html inline dev.js and shell/gx-devreport.js.
Verified (headless Chromium on the built html): without ?dev=1 there is no Bug button, no GXDEV, no GXDEV_GAME; with ?dev=1 the Bug button shows and F1 opens the note box; no page errors; node --check passes.
Not run: the full scripts/devreport-test.js (needs devserve) and a mid-game state capture (title screen only); shell files untouched.
Not deployed; one commit per game pushed to alex/brave-carson-rbpmlk.
