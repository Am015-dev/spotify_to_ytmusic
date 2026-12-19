# Wickdeep small phones final (19 Dec 2026, Chromium touch 360x640 and 375x553, scenarios wd-move and wd-board)
1. Result: NO fix landed. src/ui11.js is unchanged; the lost fix was not found in git (last change is 2eb78bcc) and I could not rebuild it blind.
2. Measured on the current build: no sideways or vertical page overflow (scroll size equals viewport), 0 page errors, no button or card under 36 px; wd-move board 326 px (360x640) and 277 px (375x553), whole room and both figures visible.
3. Weak spot left: wd-board (10-card grid hand) leaves the board only 266 px at 360x640 and 188 px at 375x553 (figures z 26), because the grid hand needs a ~311-320 px dock.
4. Tried: shrinking that dock to 276 px (board 308 / 223 px). It clips the plan row and the Go button, so it was reverted. A real fix needs a more compact grid card face on phones under 640 px tall.
5. Not run: the Playwright scenario suite (games-src/node_modules is missing in this container), so wd-move and wd-board were checked with a hand probe and screenshots only. Nothing deployed.
