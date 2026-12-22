# Redline Rally HANDOFF (table redesign, 22 Dec 2026)
Third owner rejection: the dashboard is gone, the real table is built. Status: please retest (only the owner closes it).

Files in src/
- table.js: drawing. Cards, mats (mine and the rivals' are the same parts), SVG track, cars, ghost, notes, camera, flying cards.
- play.js: the round. planFor -> drawPlan -> commit -> startRound ("Reveal!") -> driveResolve -> playEvents -> planFor. One question at a time: ask().
- first.js: the first game in four parts (gear and cards; heat; rivals, slipstream, boost; full race). `hide` = what is not on the table yet.
- title.js: title, race choice, menu, rules, results, championship. engine.js, ai.js, track.js, data.js: rules, no drawing.
- head.html: one look for both sizes. --cw (card width) drives every size. The laptop block starts at min-width 900px and 5/4; isWide() uses the same line.

Know this
- The engine resolves a whole turn at once. UI.vis[i] is what the table shows; playEvents() moves it step by step. Never draw from G.cars while UI.busy.
- On the phone the scale is fixed (zoom()): about nine spaces wide. The camera pans only for something off screen.
- Pace: SPEEDS and wait() in play.js. window.AIDELAY is for tests only, never set it on load.
- The old dashboard, its tutorial and the tests that tapped them are deleted. AUDIT-R2, COPY-FIX, DESIGN-FIX, HANDOFF-R2, LESSONS-SPEC, PLAYABLE, REVIEW-R2, TUTORIAL-COVERAGE and STORY describe the old screens.
- Pictures in media/ are only used by the journey now; cards, cars and track are drawn in code so they are one family.

Tests: `node logic-test.js`, `node rules-test.js`, `node table-test.js` (first game and a race by real taps, four sizes), `node lessons-test.js`, `node sim-levels.js 60`.

Open: the journey map is the shared chapter map in light colours, not a new map. Pass-and-play and garage cards run through the new table but were not filmed.

## Full rules in the engine (22 Dec, gate A)
Done and tested, no screens yet: garage, weather and road signs, automated rivals, season, four full circuits. NEW-PARTS.md is the interface for the drawing. rules-notes.md has the table published / before / now / source.
engine.js from "THE FULL RULES" down is a second turn (fullReveal to fullEnd); newGame goes there only when a new option is set. The four circuits already stand in the track menu.
Run `node golden-test.js` after every engine change, and `node full-test.js 640 1/4` to `4/4` side by side.
Next: wait for the new table on the branch, then wire the screens in its style, give the new content its art slots, delete the old house versions (list at the end of NEW-PARTS.md).
