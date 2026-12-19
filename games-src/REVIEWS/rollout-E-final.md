1. Done: twin-thrones, vale-of-banners, wildmark, vinegrave each build gx-devreport.js plus a new src/dev.js (GXDEV_GAME returns summary + full G); one commit per game, pushed.
2. Builds pass (node --check ok); the F1/Bug flow works with ?dev=1 and nothing is added without it.
3. Evidence: scripts/devreport-test.js on chromium, all PASS for the four games (tt-board, vb-board, wm-board, vg-board).
4. Remaining: the WebKit iPhone half of the test was not run (webkit is not installed here); nothing deployed.
5. Note: vale's phase is numeric 0, so its summary shows "phase 0" as a string; shell files untouched.
