# Sunglaze Journey (long campaign)

Code: `games-src/azul/game/src/quest-core.js` (pure rules: generator, stars, coins, market, save; no DOM, no clock, no Math.random),
`quest-ui.js` + `quest.css` (map, level card, market, trophies windows), data `games-src/azul/quest-levels.json` (one row per level).
Tests, no browser: `cd games-src/azul/game && node --test sim/quest.test.js`. Playtime model: `node sim/playtime.js` (3 bots in worker threads).
`sim/harness.js` runs the game's own rule files (data.js, engine.js, ai.js, campaign.js) in a Node vm with seeded Math.random and a fake clock.
No engine refactor was needed: the engine was already DOM-free; `golden.json` pins seeded match results so any rule change shows up.

## Core loop
A level is one match on the normal board against 1-3 computer rivals. Take all tiles of one colour from a kiln, fill racks, set tiles on the wall,
highest score after a full wall row wins. Win -> stars + coins -> unlock the next node -> spend coins in the Market -> harder areas.
Measured (sim fake clock, 10/7/5 s per human decision, 0.9 s per rival move, 4 s per round): 3-4.5 min per attempt.

## Difficulty levers (the ONLY things that change between levels)
rival count `np`, rival brain `lv` (easy+`slip` chance / normal / hard with look-ahead `K`,`roll`), `prism` tiles, unmarked wall `gray`,
rival head start `head`, rival pre-set tiles `glaze`, rival column bonus `colb`, rival takes first `first`, your minimum score `min`,
tutorial gift points `gift` (first 5 levels only). `rating()` folds them into one number; tests require it to rise inside each area and reset lower at the next.

## Areas (25 levels + boss each; boss opens at 70 of 75 area stars)
1 Courtyard (basics) 2 Kiln Hall (rival first, head start) 3 Prism Garden (prism tiles) 4 Lantern Row (3 players) 5 Glazed Gallery (rival pre-set tiles)
6 Frost Gate (unmarked wall) 7 Ash Archive (column bonus, 4 players) 8 Black Kiln (deep-thinking masters). Flag `OPEN=8`: all 8 areas live (each
mechanic plays clean in the real engine: test 'every area plays clean'). Level x-1 of every new area is a safe practice level (gentlest rival,
6-point gift, a 'New here' box explaining the mechanic). Areas 2-3 have their own table art and music slots (Kiln Hall, Prism Garden: the repo's free tracks).

## Prizes and market
Stars: 1 = win, 2 = win with score >= s2, 3 = win by >= m3 points (shown on the level card). Coins = base x stars + 2 x base per new star
(base rises with area and level, boss x4); a loss pays a quarter. Area chest 500 + 600 x area. Six palettes unlocked by total stars, worn from the
Trophies window (cosmetic: recolours the Journey windows). Market: 32 items in 5 tiers (tier k opens after 0/1/3/5/7 bosses): 24 permanent skills,
5 one-use items, slots 4-6. Equip/unequip and 'Clear all slots' are free (respec). Final boss: win with 45+ points.

## Proof per skill (`node sim/skills.sim.js 40`, paired seeds, average bot)
Every non-slot skill raises the win rate, stars or coins on the level where its lever matters (exit 1 otherwise; last run: no gain = none).
Examples: Deep Ward 48% -> 80% win (5-12), Deep Smoke 15% -> 33% (8-20), Oracle 60% -> 78% (4-12), Sunfire 63% -> 73% (2-20).
The run found and fixed: 'take first' skills LOWERED the win rate (rivals with the Sun token do better), so they became start points; the sim
harness ignored smoke skills (rivals used the level's look-ahead, not the reduced one); Column Seal / Kiln Ward were too weak to measure.

## Playtime model (a model, not a playtest)
hours = sum over the 208 levels of the bot's simulated attempts x simulated seconds per attempt (10/7/5 s per human decision, 0.9 s per rival move,
4 s per round) + the grind replays needed for the 70-star boss gates; the bot buys skills in a fixed priority order whenever it can afford them.
One seeded player life per bot, so +-10% noise between runs. Tuning knobs: boss gate 60 -> 70 stars, star targets +5 (TUNE in quest-core.js).
Result (`node sim/playtime.js 8 average,expert`): median player (average bot, normal brain) **47.3 h**, skilled (expert bot) **18.1 h**, nothing stuck.
Earlier record: run 2 (gate 60) median 23.2 h, expert 13.3 h. Novice bot (run before the final tuning): 274 h, stuck from area 4: a weak player needs the market or will not finish, as intended.
NOT MET: skilled >= 25 h. Raising star margins/gates hurts the median player more than the expert (gate 72 + targets +10: 78.5 h vs 26.7 h);
next lever: expert-only content (score goals on late levels, harder bosses) rather than global targets.
Gates: first 5 levels novice >= 90%; final boss expert without upgrades 4/24 (17%); difficulty monotonic per area, resets lower each area.
Economy: replaying beaten levels buys the cheapest skill of every newly opened tier within 120 plays (tier 5 is optional luxury, 250).
Speed: x1400-x2700 real time (about 65 simulated hours in 2 minutes on 4 cores); one level about 60 ms.

## Browser
Thin smoke only: `node azul/game/journey-smoke.js <url> <out>`: 402x874 (insets 62/34), 375x667, 1366x768; map opens, 1-1 is won by the bot
(moves chosen by the page's own AI and executed through its go(), not by synthetic taps), market and trophies open, tap outside closes, 0 pageerror.
