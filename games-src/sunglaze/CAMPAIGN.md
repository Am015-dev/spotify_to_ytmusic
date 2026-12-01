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

## Areas (25 levels + boss each; boss opens at 60 of 75 area stars)
1 Courtyard (basics) 2 Kiln Hall (rival first, head start) 3 Prism Garden (prism tiles) 4 Lantern Row (3 players) 5 Glazed Gallery (rival pre-set tiles)
6 Frost Gate (unmarked wall) 7 Ash Archive (column bonus, 4 players) 8 Black Kiln (deep-thinking masters). Flag `OPEN` in quest-core.js: 3 areas live now.

## Prizes and market
Stars: 1 = win, 2 = win with score >= s2, 3 = win by >= m3 points (shown on the level card). Coins = base x stars + 2 x base per new star
(base rises with area and level, boss x4); a loss pays a quarter. Area chest 500 + 600 x area. Six palette milestones by total stars. Trophies window.
Market: 33 items in 5 tiers (tier k opens after 0/1/3/5/7 bosses): 25 permanent skills (start points, hints, coin bonus, easier star targets,
rival slips, take first, smaller rival head start / set tiles / column bonus, weaker look-ahead), 5 one-use items, slots 4-6. Equip/unequip is free.

## Playtime model (a model, not a playtest)
Run 1 (before tuning, gate 40): novice 134 h (stuck from area 5), average (median) 19.7 h, expert 12.6 h; x3300 real time over 3 bots, 167 sim h in 180 s wall.
Tuning applied after run 1: gate 60 stars, lower rival slip curves, normal rivals in late levels of areas 3-7. Run 2 (gate 60): average (median)
23.2 h, expert 13.3 h, novice 491 h (stuck from area 4); x2371 real time, 527 sim h in 801 s wall. Still short: the bots win most levels in 1-2
tries, so the next lever is sharper rivals in mid-area levels (normal from level 10, hard in areas 6-8), not more grind. Target: 40-50 h median, >= 25 h expert. Open: final boss is still won 4/12 by the expert bot (target <= 25%);
raising its head start does not change it (the hard rival plays the lead away), so the next lever is the boss's look-ahead or a minimum score.
