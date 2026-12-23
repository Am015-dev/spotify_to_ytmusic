# Redline Rally HANDOFF (race day, 22 Dec 2026)
## 22 Dec, evening: the real race is the default (read rules-notes.md first)
- Play = Red Canyon, 69 spaces, 2 laps, 3 normal rivals, grid behind the line. First game = ONE race of 1 lap with the whole table and three easy rivals; flags on the way part it in four (first.js, toStage()), nothing is hidden or restarted. Settings are kept in rr_set4; of the old rr_set3 only the pace and the full race's choices are read. A short practice circuit is never kept as the default.
- Turn: reveal and move, ONE reaction step (fullAsk: cool, boost, 1 further, last car's cooling, any order; Finish with keep cards or change cards, so no empty discard question), slipstream if possible, corners, discard, draw. The line above the dashboard (situation()) gives facts only: speed, limit crossed and its price, or the next limit and how far, heat left. No odds, no suggestion.
- Laptop dashboard: engine, dial, laid cards, gear stick, hand. #line stands above stick and hand: Ready or the row of choices (#react), then the text, verb first (choices() in full.js). On the phone Ready stays in the mat.
- Full race: corners carry letters (cornerName()), pages and event texts use the same ones.
- Rivals: one after the other from the front, each step shown (rivalSteps in play.js); those that change nothing for me are shorter and do not move the phone's view.
- Side by side: car.spot 0 = inside = ahead (park() in engine.js).
- Strength is only in AIP (ai.js). Measure with `node sim-race.js check`. Never change a rule for it.

Fourth owner rejection ("a spreadsheet"): rules, parts and order of play kept, the whole look replaced. Status: please retest (only the owner closes it).
Direction and pictures: proof/look/ (DIRECTIONS.md, stills, side by side with the journey map, films).

Files in src/
- world.js: the place. Kit() = parts (houses, palms, stands, pits, cranes ...), drawRoad(), LAND = one land per circuit. Painted once into #land.
- live.js: what moves, one canvas (#live): cars (thin slices stacked, so they turn and lean), dust, crowd, flags, boats, rain. carPic() = a car for lists.
- art.js: card pictures (SVG symbols), drivers' faces with moods, speedometer, the wooden dashboard.
- table.js: cards, my cockpit, rivals at the edge, camera, signs, notes, ghost. Draws from UI.vis.
- play.js: the round. planFor -> drawPlan -> commit -> startRound ("Reveal!") -> driveResolve -> playEvents -> planFor. My choices after the move: fullAsk() in full.js.
- first.js: the words of the first game and its flags. title.js: title (the grid of the circuit), race choice, menu, rules, podium, championship.
- engine.js, ai.js, track.js, data.js: rules, no drawing. head.html: one look for both sizes, --cw (card width) drives the cockpit.

Know this
- The ground is tilted for drawing only: picture y = world y * K (sp(), atp() in table.js do it). The rules never see K. Corner numbers and spaces are unchanged.
- One light: sun upper right (SUN), shadows are laid down in one pass (o.sh, layShade), so they never add up.
- Buildings must not hide the road: ask o.clear(...) first; stands and pits register themselves. A new land needs an entry in LAND, else it gets Sunline's.
- The engine resolves a whole turn at once. UI.vis[i] is what the screen shows. Never draw from G.cars while UI.busy.
- Behind the title stands a show grid (showGrid), so G exists there; "is a game running" = the title is hidden (dev.js).
- Laptop: the camera holds the whole circuit. Phone: one fixed scale (zoom()), about eight spaces wide; it pans only for something off screen.
- Pace: SPEEDS and wait() in play.js. window.AIDELAY is for tests only. Reduced motion (CALM): no dust, no crowd or flags moving, cars still drive.
- AUDIT-R2, COPY-FIX, DESIGN-FIX, HANDOFF-R2, LESSONS-SPEC, PLAYABLE, REVIEW-R2, TUTORIAL-COVERAGE, STORY and ASSETS (picture slots) describe older screens.
- Title font: Limelight, SIL OFL 1.1, fonts/OFL-limelight.txt.

Tests: `node logic-test.js`, `node rules-test.js`, `node table-test.js` (first game and a race by real taps, four sizes), `node lessons-test.js`, `node sim-race.js check` (win rates and gears on the real circuit).

Open: frame rate was measured without a graphics chip only; look at it on his phone.

## The full race and the season (22 Dec, gate A)
Rules: engine.js from "THE FULL RULES" down (fullReveal to fullEnd), one turn engine for every race. G.full only means that garage, weather, signs, automated rivals or an event are in the race. Table published / before / now / source: rules-notes.md. Interface: NEW-PARTS.md.
Screens: src/full.js (event sheet, garage, swap, reactions, zones and signs on the road, season). Hooks: startGame, driveResolve, playEvents, showCards, buildMap. Title: Full race, Season. The old six cards, weathers and championship are gone.
The four long circuits borrow a land (`land` in TRACKDEFS); stands and pits look for free ground there (room() in world.js). Each deserves its own land.
Tests: `node golden-test.js` (pins 60 races event for event) after every engine change; `--write` only when a rule changes on purpose; `node full-test.js 640 1/4` to `4/4` side by side; `node full-table-test.js` (a season race by real taps, both sizes).
Open: on the Riviera a few palms stand on the road edge and a boat can pass before a sign; no pictures for events, sponsors and the rivals' card; reading a card on the phone happens when you lay it; pass-and-play with the full race not filmed.

## The journey "The Yellow Cup" (22 Dec, night): read JOURNEY.md first; CAMPAIGN-DESIGN.md and STORY.md describe the old nine races
campaign.json = the 14 races, journey-story.json = all words. camp.js = set-up, goals, hooks of the shared map and stage; place.js = the drawn map and the paddocks behind the actors
(painted with Kit from world.js); cast.js = people and things; shop.js = Mara's workbench (save key rr_bench); journey.css = colours.
Difficulty = setup.mix only (letters g e m n h = AIP in ai.js); driving styles = STY in ai.js, on only with o.styles. o.kit = my three parts, rivals draw three.
Tests: `node journey-test.js 402x724` (one size a call, about a minute), `node shop-test.js`, `node sim-race.js journey 300` (about 5 minutes; name stops and levels for a part: `journey 300 c3,n4 medium,hard`).
Read the story: add `?story=all` to the address, or `?story=c7:before`.
