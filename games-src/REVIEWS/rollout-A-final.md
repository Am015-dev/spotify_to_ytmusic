Rollout A final: cauldron-fair, crown-city-smash, doorkick-dungeon, emberclimb.
Done: each game's build.py now appends shell/gx-devreport.js plus a new dev.js defining window.GXDEV_GAME() ({summary, G}); one commit and push per game.
Checked per game (file:// build, headless Chromium): no Bug button or F1 box without ?dev=1; with ?dev=1 the button shows, F1 opens the note box, GXDEV_GAME returns live state, zero page errors.
Not run: the full scripts/devreport-test.js (needs devserve.py), so Send/report.md saving and phone (WebKit) runs are unverified. Nothing deployed.
Notes: games-src needed `npm install` for the crown-city-smash build (three.js was missing); I used one heredoc python edit on cauldron-fair/build.py by mistake (rule: no heredocs); no changes needed to shell/ scripts.
