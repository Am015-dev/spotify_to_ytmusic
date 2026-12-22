# Stitchwise journey: 30 games, one quilt

The normal game is untouched (`sim/base.test.js` compares seeded games move by move with the engine as it was before the journey).
Words, stops, prices and rival strength: `journey.json`. All stop rules are **house rules, not published ones**; they hold for BOTH players and are
said in one sentence on the stop card. Nobody starts ahead.

## What the engine understands: `G.rule` (engine.js, null in a normal game)
`swUse(rule)` puts the rule into `SW` and `PATCHES` (and puts the normal values back first); it runs in `swNew` and when a saved game is loaded.
Cell maps are 9 rows of 9 signs split by `/`, `#` = marked.

| Key | Meaning |
|---|---|
| start n, inc n | both start with n buttons / with n income |
| gold [..], lea [..], track n | gold spots, leather spots, last space (spots behind the end fall away; the end is always a gold spot unless `gold` is given) |
| offer n | patches for sale |
| ribbon {size, pts} | the full-block bonus |
| price [{min, max, pay, cost, time, half}] | for patches with min..max squares (pay: with buttons on them): cost + n (never under 0), time + n (never under 1), half price rounded up |
| noflip, touch | patches only turn / a new patch must share an edge with a sewn square (once anything is sewn; leather is free of it) |
| torn, off, pre maps | squares worth 99 (empty for ever), -2 (no cloth: not empty, not full, nothing fits), 101 (already sewn) |
| mend | leather may also go on a torn square |
| jump n | after an Advance the needle moves n patches on |
| rain {at, cells} | the token passes space `at`: marked squares that are still -1 become 99 on that player's quilt |
| pat {cells, pts, second, name} | all marked squares filled: pts points; with `second` the later player gets only that |
| rows n | each row that becomes full pays n buttons at once |
| incpts | income counts as points at the end |
| lonely n | each empty square without an empty neighbour costs n more |
| strict n | every empty square costs n more |
| finish n | first token on the last space: n points |
| blocks n | each full block of the nine 3x3 blocks: n points |
| tool id | both players hold this tool |

Values on a board: -1 empty, -2 no cloth, 0..32 patch, 99 torn, 100 leather, 101 begun. Extra points appear as `swScore().ex = [[label, points], ...]` and are in `total`.

Tools: `G.tool = [id, id]`, a move `{t:'tool'}` before the buy or advance of a turn, once per game, then `G.tool[s] = null`; it does not end the turn.
thimble: next patch cost -3 (not under 0), time +1. needle: cost +2, time -2 (not under 1). square: pay 3, place a 1x1 at once. basket: pay 1, the
needle passes all patches on sale. purse: +5 buttons, -7 points at the end. bell: income is paid once, then the token moves 2 spaces.
`G.arm = {cost, time}` while a thimble or needle waits for its patch; `swPriced(G, s, p)` is the patch as player s would pay for it now.

## Progress: `journey-core.js` (no page, no clock)
- A stop pays 6 coins the first time it is played to its end, won or lost: 30 x 6 = 180 = the price of everything in the market. Each star pays 1 coin
  extra, so stars only bring things sooner. Full refund.
- Star 1 = win. Stars 2 and 3 are the stop's two goals; they count in a lost game too. Best of all tries is kept.
- The next stop opens after a win or after two losses on this one (a loss can be followed by "Easier": the same stop with the rival of the Easy level).
- You start on odd stops, the rival on even ones.
- Old story save (`gns-campaign-stitchwise`): each beaten chapter counts as 3 stops walked and won, at most 27, with their coins. The old save is left in place.
