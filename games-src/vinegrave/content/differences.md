# vinegrave: ours against the printed pieces (read 27 Dec from the public table-top mods and the free solo story app; source "photo")

## Differences
- src/data.js:195 `sum` (temple tiles): Object.assign overwrites a shared good instead of adding it. CLIMBS.mimic 11-tile: ours coin 1, printed coin 2. CLIMBS.ember 11-tile: ours tablet 1, printed tablet 2. The other climbs have no shared good.
- scholar.js CARDS, solo story (x1): ours 23 invented cards; printed 47, all now public (content/x1.json).
- scholar.js CARDS[11]: ours 8; printed 10 shuffled + 1 special guardian card.
- scholar.js CARDS[12], CARDS[14] (chapters 2 and 4): ours a two-way gift at rows 2 and 6, one gift in the temple (drawn 1 of 2). Printed: 1 of 4 per row (2, 6, 8), and the card is an OPTION that replaces something: 2 coins of a climb row / the Dread of a row / the research bonus tile. Plus one special card at the rescue space (chapter 4 has a second special card).
- scholar.js CARDS[13]: ours 3 two-way cards; printed 8 single-effect cards (3 drawn) + 1 closing card.
- scholar.js CARDS, chapter 1: printed cards are "one side or the other" gifts and actions; none of ours matches.
- data-x*/engine: a later card expansion (30 artifacts, 20 items, 2 level 2 ruins, 1 replacement ruin) is in the game now, off by default (content/x8.json, x8-test.js).
- coverage x2 / x6: the four extra cards are public (content/x2.json, x6.json), not built.
- coverage.json x1 "not public" and boxpage.js x1 text ("printed story cards are not public") are now wrong.

## Compared, no difference found
- Base box: 40 items, 35 artifacts (cost, travel, points, effect, free action), 15 guardians (price, gift), 12 helpers (silver, gold), 10 level 1 and 6 level 2 ruins, 16 basic idols (kinds and counts).
- Research boards, all 8 base/x4/x5 overlays or sides: step prices, magnifier and notebook points, arrival points, temple tile base prices.
- x4 / x5 item and artifact cost, points and travel signs (counts per combination; one mod data entry disagreed with its own card picture, the picture agrees with ours).

## Second pass (27 Dec): pieces compared one by one with photos and rule sheets, effects included
- Compared, no difference: base 40 items, 35 artifacts, 15 guardians, 12 helpers (both sides), 16 ruins; x4 18 items, 12 artifacts, 5 guardians, 4 helpers, 4 idols, 8 ruins, 23 of 24 leader cards, 6 leader boards; x5 21 items, 13 artifacts, 3 guardians, 4 helpers, 8 idols, 5 ruins, 8 leader cards, 2 leader boards; x7 4 guardians, 8 helpers, 10 idols, 4 ruins; x7 night and day crew tile schedules (rule sheet).
- Fixed, card text only: "pass for this round and ." on the round calendar; a single choice that may be skipped now says "you may".
- Base ruin with "2 compasses or a free item": a newer side (1 coin more) belongs to the later expansion x8; ours is the base side, correct.
- x7 solo crew temple tiles: the rule book (second round) confirms both tiles and what they do, as built. The arrow on their backs is still from one mod only (night left, day right, as built), and that mod's arrows on the base tiles disagree with the other mods' sheets: "?".

## Third pass (27 Dec): leader and promo rule sheets
- x4 parcel card (leader rule book): travel plane, free, bought item to the hand, back in hand every round: as built.
- Stones (promo rules), fixed: a solo rule exists (copy one of 3 random cards the rival has taken), copying nothing is allowed, a copied "exile this card" takes the Stones.

## Fourth pass (27 Dec): the second story for two players, from the campaign book and all 12 chapter cards
- Built: the version for two together (content/x5-two-player.json), 2 message birds, the 6 other chapter cards.
- Fixed, version for one: chapter 3 keeps 2 tiles in each 2-point pile (ours had 1); after a won chapter 1 the Beast Sketches join the items (ours left them out); the tinkerer lost the starting helper of chapter 4 (our bug).

## Not compared
- x5 monkey helper and the two simple starts, x5 encounters, x7 day tiles, altars and board, bonus tile positions and step connections on the boards.
