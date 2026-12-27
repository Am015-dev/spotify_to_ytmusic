# Thornbound: ours against the printed pieces (mod photos)
Checked 27 Dec also: 30 difficulty cards (both sides), 24 threat cards, 20 opponent faction cards, the 6 night Location faces (rewards), the 4 crew cards again and one faction (19 cards of the blue one, 14 basic and 5 advanced). One difference: threat card 9 (our "Torn Coats") shows 1 mist mark, we had 2; fixed.

Checked earlier: 12 solo wish cards, 12 solo plan cards, 15 strange Kingdom Cards, 4 crew cards. Regions: 0 north (book suit), 1 middle (sword), 2 south (coin); r = order.

## Differences
Wish cards (WILL): all 12 identical (order, arrow, steal). Strange cards and crew: all identical.
Plan cards (ROOT in solo-data.js): order and Supporter split identical, the Region named on the back differs on 6 of 12. Printed has its 3 lying backs on "all" cards (ours on "spread" cards).
- r[0,2,1] spread: back ours 1, printed 0
- r[0,2,1] all: back ours 0, printed 2
- r[1,0,2] spread: back ours 2, printed 1
- r[1,0,2] all: back ours 1, printed 0
- r[2,1,0] spread: back ours 0, printed 2
- r[2,1,0] all: back ours 2, printed 1
Fix: ROOT back values, all=1: 012:0, 021:2, 102:0, 120:1, 201:2, 210:1; all=0: 012:0, 021:0, 102:1, 120:1, 201:2, 210:2.
The notes "faces only partly public / own even spread" (boxpage.js, rules.js 'about', coverage.json) are then out of date.

## Ours that a player can start and that is not printed content
- Journey: 16 stops of our own (campaign.json): our rivals, story, short/standard/extended tables.
- Journey own start rules: both start with 2 Lore (stop 5), 2 Supporters home and 3 lost (stop 11), 3 Influence (stop 15).
- Journey rival styles (supporters, councils, lore, bluff, bids) and fine-graded skill: computer play only, no rule change.
- Guided first game with a fixed seed and faction.
- Our readings: trade promise is only "I do not claim this place this Round"; solo opponent never visits an expansion piece; fixed order for simultaneous solo texts; starting hand 6 and trait-icon meaning.
