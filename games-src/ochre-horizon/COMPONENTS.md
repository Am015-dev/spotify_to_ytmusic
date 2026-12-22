# Ochre Horizon: components and how they map to the original

All names, card designs, effects, map geography, milestones and awards are our own; counts and structure follow the original
base game with corporate-era cards. Structure numbers from memory are marked [unverified]; rules-test.js asserts every count.

| Component | Count here | Original structure | Notes |
|---|---|---|---|
| Project cards | 208 | 208 (base + corporate era) | own designs, see data/cards.json |
| - automated (green "Project") | 112 | 112, counted from a public list | |
| - active (blue "Lasting") | 59 | 59, counted | 35 with an action, as published |
| - events (red) | 37 | 37, counted | |
| Tags (cards carrying) | see `node data/validate.js` | building 68, space 44, science 33, power 27, plant 25, earth 23, microbe 17, jovian 12, city 12, animal 11 | within 3 of each |
| Cost bands | 0-6: 52, 7-12: 80, 13-19: 44, 20-29: 20, 30+: 12; average 12.35 | 53, 79, 44, 22, 10; average 12.05 | |
| Requirement types | temp, oxygen, oceans (min and max), tag counts, production, cities, greeneries | same types | |
| Card resources | microbe 10, animal 10, science 3, fighter 1 cards | [unverified] | |
| Corporations | 12 + 1 beginner | 12 corporate-era corporations + beginner | own powers; balance-tested (forced-corp gauntlet) |
| Map | 61 hexes, rows 5-6-7-8-9-8-7-6-5 | same shape | own bonus layout |
| Ocean spaces / ocean tiles | 12 / 9 | 12 / 9 | |
| Named spaces | 4 volcanic, 1 reserved city site, 2 off-map city spaces | same count and kinds | Mount Ember, Cinder Crown, Ash Throne, Red Anvil; Rift City Site; Lantern Moon Port, Far-Moon Habitat |
| Special tiles (cards that place them) | 11 cards | [unverified] ~11 | raised from 8 to 11 (R99) by giving 3 existing projects a special tile; total stays 208 |
| Milestones | 5 (claim max 3, 8 credits, 5 VP) | 5 | the published five by function, our names |
| Awards | 5 (fund max 3 at 8/14/20; 5 VP, second 2 with 3+ players) | 5 | the published five by function, our names |
| Temperature track | -30..+8°C, 2° steps, bonuses at -24, -20, 0 | same | |
| Oxygen track | 0..14%, bonus at 8% | same | |
| TR start | 20 | 20 | |
| Standard projects | sell 1, power 11, comet 14, aquifer 18, greenery 23, city 25 | same costs | |
| Players | 1-5 | 1-5 | |

## Notes
- A card's own tags never fire its own "each time you play a tag" effect; rules-test asserts it.
