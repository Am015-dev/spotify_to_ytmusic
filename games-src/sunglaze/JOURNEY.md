# Sunglaze journey, market, orders: how it works

Story: `azul/STORY.md`. Code: `games-src/azul/game/src/`: `engine.js` (stop rules, tools, orders), `ai.js` (styles, skill per seat), `journey-core.js`
(progress, coins, conversion, surprise; no DOM), `journey-map.js` (the palace, SVG only), `journey-ui.js` + `journey.css` (title, quick game, map, cards,
Market, tools in play, result lines). Words, stops, prices and tuned numbers: `games-src/azul/journey.json`.

A normal game is untouched: `sim/base.test.js` compares 24 seeded games move by move with a stored fingerprint.

## Rules of the house
- `G.rule` holds for everyone at the table; nobody starts ahead. Difficulty is only the rivals' skill (0 to 100: slips, then look-ahead), their number, and the rule.
- A stop pays 5 coins the first time, won or lost: 24 x 5 = 120 = the price of everything in the Market. Full refund, nothing is used up.
- Losing never blocks. A lost stop is tiled in plain clay until it is won.
- Stops 15 and 23 end later than a normal game, so they stop after 9 rounds (an unmarked wall can make a full column impossible).
- Old saves (`sgz_quest1`, `gns-campaign-sunglaze`) are read once and left in place: stops, chests and what was bought become stops and coins.

## Tests and simulations (from `games-src/azul/game`)
`node --test sim/*.test.js` | `node sim/tools.sim.js 2000` (fair market, exit 1 over 5 points) | `node sim/orders.sim.js 400 [write]` |
`node sim/styles.sim.js 1000` | `node sim/stops.sim.js 300 [tune]`. Last outputs: `sim/*-last.txt`. The player in all of them is a bot, not a person.
