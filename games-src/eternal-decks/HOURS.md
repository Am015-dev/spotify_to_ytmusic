# Eternal Decks: hours of play (simulated)

Method: `node hours.js 3` runs 3 fresh profiles. The bot plays every run of the meta: unlocks by Embers (relics, upgrades, shop, events, heroes, Eternal slots),
acts opening one by one, then Ascension 1 to 10 for each of the 4 heroes (it always plays the hero with the lowest Ascension). Each run's time =
turns x 22 s + rooms x 25 s. The bot previews every card, so it plays about as well as a careful player; a real player loses more
early runs, so these numbers are a floor, not a ceiling.

| Milestone | Hours (average of 3) |
|---|---|
| All 4 heroes unlocked | 4.5 |
| First full win (3 acts) | 0.8 |
| First hero at Ascension 5 | 13.2 |
| Every hero at Ascension 10 (completion) | **42.3** |

Runs to completion: 81.7 on average. Profiles: 33.1 h / 61 runs, 36.4 h / 69 runs, 57.5 h / 115 runs.
Target 40+ h: met.
