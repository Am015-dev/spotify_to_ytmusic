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
thimble: next patch cost -2 (not under 0), time +3. needle: cost +2, time -2 (not under 1). square: pay 2, place a 1x1 at once. basket: pay 2, the
needle passes all patches on sale. purse: +3 buttons, -15 points at the end. bell: income is paid once, then the token moves 3 spaces.
`G.arm = {cost, time}` while a thimble or needle waits for its patch; `swPriced(G, s, p)` is the patch as player s would pay for it now.

## Progress: `journey-core.js` (no page, no clock)
- A stop pays 6 coins the first time it is played to its end, won or lost: 30 x 6 = 180 = the price of everything in the market. Each star pays 1 coin
  extra, so stars only bring things sooner. Full refund.
- Star 1 = win. Stars 2 and 3 are the stop's two goals; they count in a lost game too. Best of all tries is kept.
- The next stop opens after a win or after two losses on this one (a loss can be followed by "Easier": the same stop with the rival of the Easy level).
- You start on odd stops, the rival on even ones.
- Old story save (`gns-campaign-stitchwise`): each beaten chapter counts as 3 stops walked and won, at most 27, with their coins. The old save is left in place.

## Measured difficulty (22 Dec, `sim/stops.sim.js`, 200 games per stop, level and player; last output `sim/stops-last.txt`)
Both players are bots, no person has played these games. Plain = plays sensibly, looks at no hint, but always finds a good place for a patch, which
people do not; expect people a little lower. Hint = does what the Hint button says every turn. With 200 games a number can be 7 points off.
Only the rival's skill (0 to 100) changes between the levels; weak rivals also place patches carelessly. Tuned with `sim/stops.sim.js tune 160`.
Rows of stop 20 measured again after the thimble was made dearer.

| Stop | Rival | Rule for both | Easy, plain % | Medium, plain % | Hard, plain % | Medium, hint % | Stars 2 / 3, Medium plain % |
|---|---|---|---|---|---|---|---|
| 1 Poppy's Kitchen | Dame Poppy | The plain game, nothing added. | 86 | **82** | 66 | 92 | 92 / 56 |
| 2 Tilly's Doorstep | Tilly | Both earn 2 extra buttons at every gold spot. | 86 | **80** | 70 | 86 | 72 / 49 |
| 3 The Closed Bridge | Marden | Both start with 12 buttons, not 5. | 82 | **80** | 64 | 84 | 81 / 49 |
| 4 Bram's Workshop | Bram Seam | Eight leather patches lie on the track, not five. | 88 | **76** | 58 | 83 | 65 / 48 |
| 5 Kite Hill | Hester Pinwheel | After every Advance the next patch in line blows away to the back. | 87 | **80** | 60 | 91 | 77 / 44 |
| 6 The Champion's Green (boss) | Granny Fernsby | Both quilts have a sewn corner before the first turn. | 84 | **73** | 62 | 77 | 72 / 36 |
| 7 The Sleepy Sheep | Sleepy Wat | Patches of 6 squares or more cost 2 buttons less. | 86 | **75** | 65 | 86 | 82 / 34 |
| 8 The Loom House | Odette Loom | An empty square standing alone costs 3 points more. | 82 | **75** | 59 | 84 | 76 / 36 |
| 9 Lady Mardella's Tea | Lady Mardella | Fill all four marked corners: 8 points. | 82 | **70** | 58 | 82 | 62 / 51 |
| 10 The Auction | Mr Gavel | Every patch costs 1 button more. | 79 | **64** | 48 | 78 | 72 / 42 |
| 11 The Post Road | Posy | Patches of 2 or 3 squares cost no buttons. | 76 | **70** | 48 | 85 | 74 / 50 |
| 12 Marguerite's Door (boss) | Marguerite | Three torn squares on both quilts can never be covered. | 74 | **66** | 50 | 81 | 74 / 50 |
| 13 The Leaky Boat | Captain Ivo | The boat is narrow: both quilts are 7 squares wide. | 72 | **64** | 43 | 72 | 80 / 38 |
| 14 The Customs House | Mrs Knott | A new patch must touch what is already sewn. | 72 | **62** | 44 | 74 | 71 / 46 |
| 15 The Forgotten Vest | Marden's mother | Pass space 26 and your marked squares, if still empty, are ruined. | 74 | **64** | 45 | 77 | 84 / 50 |
| 16 The Fish Stall | Coral | First to reach the end of the track gets 7 points. | 68 | **62** | 46 | 76 | 52 / 36 |
| 17 The Lighthouse | Tobias | Only 2 patches are for sale at a time. | 66 | **56** | 40 | 66 | 73 / 35 |
| 18 Only Marden (boss) | Marden | At the end every button of income is also 1 point. | 68 | **61** | 38 | 69 | 68 / 49 |
| 19 Luna's Moths | Lady Luna | Six squares are torn, and only leather patches can mend them. | 68 | **56** | 40 | 77 | 60 / 50 |
| 20 Two Heads, One Needle | Nip and Tuck | Both carry a thimble: once, a patch costs 2 less and takes 3 more time. | 64 | **49** | 34 | 70 | 38 / 30 |
| 21 The Mushroom Pot | Mushroom Bess | Every patch is half price, rounded up. | 68 | **53** | 34 | 71 | 77 / 30 |
| 22 The Silent Brother | Brother Hem | Only 4 gold spots are left on the track, not 9. | 68 | **50** | 36 | 72 | 74 / 30 |
| 23 The Queen's Purse | Tilly | Every full row, side to side, pays 3 buttons at once. | 68 | **50** | 36 | 66 | 74 / 48 |
| 24 What Is in the Basket (boss) | Aunt Wren | First to fill the marked heart gets 12 points, the second 4. | 63 | **49** | 38 | 70 | 64 / 60 |
| 25 The Tidy Gate | Sir Pleat | Every empty square costs 4 points, not 2. | 60 | **53** | 42 | 59 | 84 / 42 |
| 26 The Royal Oven | The Royal Baker | When the cake is done, so are you: the track ends at space 41. | 60 | **46** | 29 | 68 | 74 / 36 |
| 27 The Mirror Room | Mimi Mirror | As in a mirror: patches turn, but they never flip. | 52 | **48** | 36 | 60 | 76 / 41 |
| 28 The Judge's Table | Judge Plumb | The 7×7 ribbon is worth 14 points today, not 7. | 54 | **44** | 32 | 63 | 72 / 39 |
| 29 Nan's Own Piece | Marden | The quilt has a window: sew the marked frame around it, 10 points. | 52 | **40** | 42 | 48 | 89 / 57 |
| 30 The Glass Hall (boss) | Queen Aurelia | The quilt is nine blocks of 3×3: each full block is 3 points. | 44 | **40** | 26 | 64 | 69 / 34 |

Neighbours differ by at most 10 points on Easy and Medium. Two steps on Hard are larger: 25 to 26 (42 to 29) and 29 to 30 (42 to 27); the rivals of 25 and 29
already play at full skill there. Ten to fifteen minutes a game: about 40 moves in all, 20 of them mine.

## Measured fairness of the tools (`sim/tools.sim.js`, 250 games on each of six stops, last output `sim/tools-last.txt`)
A strong bot with the tool against the same bot without it, the better of its habits: thimble +3.3, quick needle +0.7, spare square +1.0, scrap basket
+2.1, borrowed purse +2.5, shop bell -1.3 points of win rate. In their first form the purse gave +28 and the thimble +21: early buttons snowball.

## Files
`journey.json` stops, prices, strength | `journey-story.json`, `src/journey-story.*` the acted story (STORY-JOURNEY.md) | `src/journey-core.js` progress | `src/journey-map.js`,
`src/journey-scene.js` the map | `src/journey-screens.*` map screen, stop card, end card | `src/journey-stall.*` the stall | `src/journey-looks.js` bought looks |
`src/journey-ui.js`, `src/journey.css` a stop at the table (marks, told events, tool bag, saved game under `sw_jgame`)

## Tests
`node --test sim/*.test.js` | `node journey-play-test.js 402x724 6 [win|lose|any] [fabric|classic]` plays one stop from the title to its end card with taps |
`node journey-screens-test.js 402x724` every screen, the stall by hand, an old save, a reload in the middle | `node journey-page-test.js 402x724` the marks on the table |
`node journey-map-shot.js <dir>` pictures of the map

## Where the extra boxes could come in (idea only, nothing of it is built; the journey knows neither box)
Small ribbon: from stop 8 (The Loom House) on, when the 7x7 ribbon is known. Paper rival: a rest day between two lands, after stop 12 or 24, as a game without stars.
