# Wickdeep: the road is in (22 Dec 2026)

- A new campaign starts on **the road**: the 25 published adventures (ids 301 to 325) on their own map. Our 34 old ones are behind the button **Extra adventures**; old saves keep them and get the road too.
- Files: `src/pub.js` (one entry per adventure: map, foes per party size, things, rules, win, lose, reward, links, teaching text), `src/pubrules.js` (reads the rules; Q = what a rule may ask and do), `src/pubcamp.js`, `src/pubevents.js`, `src/roadui.js`.
- To change an adventure: edit its entry in pub.js, then `node --test test/pub.test.js` (foes are compared with `test/pub-foes.json`, taken from the public data).
- Players for testing: `test/pubsim.js` (quick player and random), `test/road.js` (grown parties, easy to hard, played by the Hint helper of src/plan.js), `tap-play.js <w> <h> <out> <id> <heroes>` (real taps).
- Floor plans and goals of all 25 are as printed (27 Dec, src/maps-*.js). Open: the two extra adventures (2021, 2023) were paid files for backers; no public source shows them.

## Helper and balance of the road (23 Dec)
- `src/plan.js` = the player of the test parties. The Hint button (`WDAI.plan`, src/ai.js) asks it again since 27 Dec, 0.7 s at most: the plain helper before it won 2 % of the road. With no foe in sight every turn must lead nearer to a door, chest, lever or exit, and only an empty hand rests. Law 3 (always the hint under 60 %) is measured with `test/road.js`. For a hero's cards it plays candidate pairs (and resting) through the round on copies of the game, on his turn every sensible line; it shuffles
  all face-down piles first, so it never peeks (test/plan.test.js). `PL.W` = what a position is worth, `FIRST` = whom to beat first in ten adventures. Browser: 0.7 s at most (`ms`). `src/ai.js` stays the quick player inside the copies.
- `node test/road.js 7 309,313 2,3,4 -1 plan` (`SIDE=1`: side adventures played before 15 to 17) = tries with parties that have grown as the campaign lets them (levels, cards, perks, things, gold). `WEIGHTS='{"turn":6}'` tries other weights. `LOG=1` prints every game.
- `PLAN=1 LEVEL=-1 node tap-play.js 402 724 <out> 301 warden,ringer` = real taps, played by the planner.
- Fixed: undo and saved games lost the hit points and marks of things in rooms not opened yet (6, 12, 15, 19, 21, 25 could not be won any more); adventure 4 was won before the last foes had come.
- Our floor plans of 9, 13, 15, 16, 17, 19, 23, 25 are new (foes, numbers, goals as published). Results per adventure: ../REVIEWS/publish/wickdeep-balance.md.

# Wickdeep handoff (8 Dec 2026, 14:30 UTC, owner stop order)

Done: fidelity audit. RULES-TRUTH.md (329 rules, independent), RULES-DIFF.md (baseline basic 78%, overall 70%), engine fixes, truth-test.js
(basic 195/195, overall 312/320), stat tables, 2 unlockable heroes + legacy layer, modifier decks on the table, rulebook chapters, fuzz.js
(random bot 2.3%), oracle.js (500 states, 0 mismatches), gauntlet all 22 scenarios 35-85%, monkey 3x1000 clean, blind tester passes. FIDELITY.md has it all.
Not done: deploy (refused by the session permission check; run VIS_SLUGS="," python3 scripts/build-all.py --deploy wickdeep, stamp, verify md5);
second rules review result not folded into FIDELITY.md; casual tester still "understood: no" twice (needs the teaching ladder: scenarios 1-5
with fewer components, explaining initiative numbers, modifier cards and card loss); wound damage negation, armour as reaction (deferred).
Next: teaching ladder, then a casual re-test; fold review3 (scratch, not in repo) into FIDELITY.md; deploy.
Tests: rules-test 815/815, truth-test 312/0 fail, fuzz 0 errors, gauntlet 0 errors, oracle 0 mismatches (all on the last commit).

## 22 Dec: the player's turn
`G.hands` (set by startScenario and the opening rooms, off in lessons, ?scn= and old saves) makes the engine ask instead of decide: end of turn, steps left (`more`), order of
targets, foes' ties (`place`, once per foe group), equal foe numbers (`mtie`), short rest while picking cards. Table side: `TURN` in src/ui2.js. Tests: test/hands.test.js,
`HANDS=1 node test/sim.js 300`, `FAST=20 node test/turn-count.js wickdeep.html 3 phone 7 1` (choices and taps per round, also runs on older builds). Pictures: proof/turns-before.jpg, turns-after.jpg.
Not built: a move split around an attack (the real rules forbid it, RULES-TRUTH TURN-18). src/style.css is 0.3 KB under the 120 KB guard limit: trim before adding.

## Places, adventures, story (22 Dec)
In: 11 regions with own floor, walls, things and one rule each (REGIONS.md, regions.js, look.js), 34 adventures (scen.js), the Old Well with three depths (delve.js),
story in the rooms, 8 choices, 3 endings (STORY.md, story.js, place.js), the campaign as one drawn map (journey.js). No function is redefined: ui2/ui3/ui10/ui16/ui17 call PLACE and JOURNEY.
Tests: maptest.js, test/regions.test.js, test/delve.test.js, story-flow.js (real clicks, both sizes), map-shots.js, play-through.js, scen-shots.js. hand.js = play by hand in the shell.
Balance: `node balance.js 32 <ids> tune` writes tune.js; an id may name one party size (`12:3`). See "Play, my things, difficulty" below.
Hold-outs and cage races (5, 7, 28, 32) last only 5 to 6 rounds; doors still use the borrowed picture.

## Play, my things, difficulty (22 Dec, evening)
- Start: `Play` = src/party.js: 2 to 4 heroes as standees, nobody picked for me, then each hero's mat (cards, 30 gold), then adventure 1 or the map. `First game: learn while you play` = the three rooms
  (`WDROOMS.first`), at their end the same hero choice. showHero (between adventures) is the same mat. Test: test/start.test.js (real taps, both sizes).
- src/ui19.js: the fan (`WDHAND.arc`, called by ui11.fitHand), a card under a held finger grows and follows the finger, heart (`WDHAND.heart`), piles, items as things (first tap tells, second uses).
  Look: src/table.css (hands, mats, briefing sheets). style.css is still at its size limit: new rules go into table.css.
- src/around.js: the world round the rooms, one per region, painted once; `WDAROUND.tone` colours the floor of the 2nd, 3rd... adventure of a region. Test: test/look.test.js.
- 25 of 34 adventures opened in an empty room: now the nearest door stands open from the set-up (`knock` option, engine.firstDoor; page and balance.js set it, rule tests do not).
- The scenario level was shifted by tune.js in 14 adventures. That is against the published rule (half the average level, rounded up), so it is gone; tune.js holds only foe HP (h, hd = Harder) and extra foes (x, from the
  sixth on elites). truth-test.js checks the level of every adventure, party size and difficulty.
- Title picture: slots `bg-title`, `bg-title-phone` tried with a test picture at both sizes, they work; the owner's borrowed picture stays until his own comes (prompts in ASSET-SLOTS.md).
- Measured (40 games per value, computer heroes): Easier 84, Normal 66, Harder 43 %. 22 of 102 Normal values lie outside 50 to 80 %. Too easy whatever foes come: 5 with 3 and 4 heroes, 20 with 2 (short hold-outs:
  foe HP does not matter there, a longer hold would). Too hard on Harder: 34 with 2 (15 %).
- The gate's robot cannot choose heroes (it presses Play / Next only), so src/dev.js offers the hero choice and the packing as legal moves; they press the real buttons.
- Taller buttons, sheets and standees for 1366x768 are in table.css under max-height 880.

## Published heroes, foes, items (22 Dec, night)
- Files: src/cards.js (hero cards, perks), src/foes.js (foes, decks, bosses, stand-ins for old kinds), src/gear.js (items, shop), src/craft.js (all special card words: one hook per moment). content.js and stats.js are gone.
- Tests: `node test/published.js` (numbers), `node test/effects.test.js` (one test per effect kind), `node tap-play.js 402 724 <out> <id> <heroes>` (an adventure to its end by real taps). `node balance.js 24 all tune` tunes extra foes only.
- Saves: campaigns are upgraded (C.upgrade: old items are paid back in gold), a half-played old adventure is dropped.
- Open: on a big TOUCH screen (tablet layout at laptop width) the two cards stretch into tall strips and the plain Move button is cut; with a mouse the desk layout is right.
- Next: SCENARIOS-PLAN.md.

## 3D trial (`?look=3d`, off by default)
`src/stage3d.js` fetches `games/wickdeep/models/dungeon3d.js` (three + `props3d.js` things, `crew3d.js` figures, `crypt3d.js` camera, room, floor sheets) only when asked. Hooks: `ui1.drawNow` asks `WD3.paint()` first; `drawOnHex`, `drawMarks`, `drawClaps`, `drawHints` (ui1.js) and `WDLOOK.kind`, `WDLOOK.face` (look.js) are the same drawing code, cut out so that both views use it. Taps, floats and effects find their place through `toScreen` / `fromScreen`, which look through the 3D camera while it is on. A new thing in look.js needs a body in props3d.js, a new figure a cut line in `art/cuts3d.png` (without one it stands as a whole card); `node test/dungeon3d.test.js` tells.
