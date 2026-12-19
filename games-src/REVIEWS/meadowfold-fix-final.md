Fixed: mf-board failed because '#dockbody .acard' is hidden; the dock is now a slide-up panel (.pp, visibility:hidden until opened) and the cards the player sees sit in #strip.
Change: games-src/meadowfold/src/scn.js check selector '#dockbody .acard' -> '#strip .acard' (one line); no game code touched.
Evidence: mf-board passes at 390x763 (phone), 375x553 (phone-s) and 1366x768 (pc) after a meadowfold rebuild (build-all.py --no-check meadowfold).
Remaining: nothing for this scenario; other scenarios not rerun; modmap refreshed MODULES.md files during the build (not committed).
Not done by design: no deploy, no --approve-visual.
