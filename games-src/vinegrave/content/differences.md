# vinegrave: ours against the printed pieces (read 27 Dec from the public table-top mods and the free solo story app; source "photo")

## Differences
- src/data.js:195 `sum` (temple tiles): Object.assign overwrites a shared good instead of adding it. CLIMBS.mimic 11-tile: ours coin 1, printed coin 2. CLIMBS.ember 11-tile: ours tablet 1, printed tablet 2. The other climbs have no shared good.
- scholar.js CARDS, solo story (x1): ours 23 invented cards; printed 47, all now public (content/x1.json).
- scholar.js CARDS[11]: ours 8; printed 10 shuffled + 1 special guardian card.
- scholar.js CARDS[12], CARDS[14] (chapters 2 and 4): ours a two-way gift at rows 2 and 6, one gift in the temple (drawn 1 of 2). Printed: 1 of 4 per row (2, 6, 8), and the card is an OPTION that replaces something: 2 coins of a climb row / the Dread of a row / the research bonus tile. Plus one special card at the rescue space (chapter 4 has a second special card).
- scholar.js CARDS[13]: ours 3 two-way cards; printed 8 single-effect cards (3 drawn) + 1 closing card.
- scholar.js CARDS, chapter 1: printed cards are "one side or the other" gifts and actions; none of ours matches.
- data-x*/engine: a later card expansion (30 artifacts, 20 items, 2 level 2 ruins) is not in the game and not in the coverage table (content/x8.json).
- coverage x2 / x6: the four extra cards are public (content/x2.json, x6.json), not built.
- coverage.json x1 "not public" and boxpage.js x1 text ("printed story cards are not public") are now wrong.

## Compared, no difference found
- Base box: 40 items, 35 artifacts (cost, travel, points, effect, free action), 15 guardians (price, gift), 12 helpers (silver, gold), 10 level 1 and 6 level 2 ruins, 16 basic idols (kinds and counts).
- Research boards, all 8 base/x4/x5 overlays or sides: step prices, magnifier and notebook points, arrival points, temple tile base prices.
- x4 / x5 item and artifact cost, points and travel signs (counts per combination; one mod data entry disagreed with its own card picture, the picture agrees with ours).

## Not compared
- x4 and x5 card effects (read from pictures before), x4/x5/x7 guardians, helpers, idols, ruins; x7 board and pieces; bonus tile positions and step connections on the boards.
