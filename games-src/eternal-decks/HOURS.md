# Eternal Decks: hours of play (simulated)

Method: `node hours.js 3` runs 3 fresh profiles. The bot plays every run of the meta: unlocks by Embers (relics, upgrades, shop, events, heroes, Eternal slots),
acts opening one by one, then Ascension 1 to 10 for each of the 4 heroes (it always plays the hero with the lowest Ascension). Each run's time =
turns x 22 s + rooms x 25 s. The bot previews every card, so it plays about as well as a careful player; a real player loses more
early runs, so these numbers are a floor, not a ceiling.

| Milestone | Hours (average of 3) |
|---|---|
| All 4 heroes unlocked | 6 |
| First full win (3 acts) | 1.5 |
| First hero at Ascension 5 | 13.9 |
| Every hero at Ascension 10 (completion) | **46.3** |

Runs to completion: 94 on average. Profiles: 56.4 h / 122 runs, 38.8 h / 73 runs, 43.6 h / 87 runs.
Target 40+ h: met.
