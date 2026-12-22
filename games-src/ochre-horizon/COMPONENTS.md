# Ochre Horizon: components and how they map to the original

Names, wording and pictures are our own; the function of every card, company, goal, prize and map space is the published one
(base game with corporate-era cards). data/compare.js and rules-test.js check it.

| Component | Count here | Original structure | Notes |
|---|---|---|---|
| Project cards | 208 | 208 (base + corporate era) | published functions, our names: data/deck.py |
| - automated (green "Project") | 112 | 112, counted from a public list | |
| - active (blue "Lasting") | 59 | 59, counted | 35 with an action, as published |
| - events (red) | 37 | 37, counted | |
| Tags | as published, card by card | | data/compare.js |
| Prices | as published, average 12.05 | 12.05 | data/compare.js |
| Requirement types | temp, oxygen, oceans (min and max), tag counts, production, cities, greeneries | same types | |
| Card resources | microbe, animal, science, fighter | same cards | data/compare.js |
| Corporations | 12 + 1 beginner | 12 corporate-era corporations + beginner | published start and power |
| Map | 61 hexes, rows 5-6-7-8-9-8-7-6-5 | same shape | the published bonus layout |
| Ocean spaces / ocean tiles | 12 / 9 | 12 / 9 | |
| Named spaces | 4 volcanic, 1 reserved city site, 2 off-map city spaces | same count and kinds | Mount Ember, Cinder Crown, Ash Throne, Red Anvil; Rift City Site; Lantern Moon Port, Far-Moon Habitat |
| Special tiles | the published cards place them | same | data/compare.js |
| Milestones | 5 (claim max 3, 8 credits, 5 VP) | 5 | the published five by function, our names |
| Awards | 5 (fund max 3 at 8/14/20; 5 VP, second 2 with 3+ players) | 5 | the published five by function, our names |
| Temperature track | -30..+8°C, 2° steps, bonuses at -24, -20, 0 | same | |
| Oxygen track | 0..14%, bonus at 8% | same | |
| TR start | 20 | 20 | |
| Standard projects | sell 1, power 11, comet 14, aquifer 18, greenery 23, city 25 | same costs | |
| Players | 1-5 | 1-5 | |

## Notes
- A card's own tags fire its own effect only where the published card says so (`self` in data/CARD-SPEC.md).
