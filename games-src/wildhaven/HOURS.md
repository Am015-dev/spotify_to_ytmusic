# Wildhaven journey: play-time estimate

Source: `node camp-sim.js` (AI stand-in for the human, `normal` tier limited to the unlocked features, against the scenario rival; 14 seeded attempts per scenario, no charter perks, choice branches a/b alternate). Numbers are stored per scenario in campaign.json `bal`.

## Formula (assumptions)
- minutes per attempt = decisions x 20 s + rival turns watched x 4 s + 60 s (story, goal sheet, opening draft).
- decision = a move of the player seat with more than one legal choice (the page auto-plays forced moves); a game stops at its win, its loss or its round limit.
- 20 s per decision is the top of the 12-20 s range: a phone player who reads card text, taps a card, previews the hex and confirms (Wildhaven cards carry long effect text). At 12 s the total would be about 27 h, at 16 s about 35 h.
- retries: the player retries a lost scenario until a win (1+ star); `tries` = mean attempts until the first win over the seeds, walked in order.
- optional star replays (half the scenarios once more, at the win length) are listed separately and not in the total.

## Result (45 scenarios)
| | hours |
|---|---|
| Act 1 | 2.7 |
| Act 2 | 5.9 |
| Act 3 | 7.0 |
| Act 4 | 7.9 |
| Act 5 | 8.8 |
| Act 6 | 10.2 |
| **Main path (with retries)** | **42.6** |
| Optional star replays | 10.7 |
| Total with replays | 53.2 |

Balance: AI-as-human win rate per scenario 36% to 79% (gate 35-85%). Charter perks and choice bonuses make the real game easier than this table, so retry time is lower for players who buy perks; the numbers are the floor-perk case.

## Per scenario
| id | act | title | rounds | win | 2 stars | 3 stars | decisions | rounds played | tries | minutes (with retries) |
|---|---|---|---|---|---|---|---|---|---|---|
| s01 | 1 | First Fence | 8 | 71% | 50% | 21% | 18.7 | 7.5 | 1.36 | 10.6 |
| s02 | 1 | The Wombat Crate | 10 | 50% | 36% | 50% | 16.8 | 7.6 | 1.71 | 12 |
| s03 | 1 | Opening Week | 12 | 57% | 29% | 57% | 22 | 11.2 | 1.57 | 14.3 |
| s04 | 1 | Cards in the Mail | 14 | 57% | 43% | 21% | 27.2 | 11.6 | 1.93 | 21.4 |
| s05 | 1 | Full House | 16 | 71% | 50% | 21% | 26.5 | 11.2 | 1.36 | 14.9 |
| s06 | 1 | Meet the Association | 16 | 79% | 43% | 29% | 28.4 | 13 | 1.21 | 13.6 |
| s07 | 1 | Busy Saturday | 18 | 50% | 36% | 21% | 37.6 | 16.4 | 2.21 | 31.7 |
| s08 | 1 | Ribbon Day | 30 | 50% | 29% | 14% | 56.6 | 28.9 | 1.93 | 43.2 |
| s09 | 2 | Patron's Offer | 22 | 50% | 29% | 21% | 35.6 | 16 | 1.64 | 20.6 |
| s10 | 2 | First Break | 24 | 50% | 29% | 21% | 44.1 | 19.9 | 1.86 | 30.4 |
| s11 | 2 | Rubble Rows | 24 | 57% | 43% | 29% | 47.1 | 20.2 | 1.86 | 33.5 |
| s12 | 2 | Save the Marsh | 28 | 50% | 29% | 21% | 72.5 | 26.7 | 1.79 | 49 |
| s13 | 2 | Tight Purse | 26 | 50% | 36% | 21% | 56.5 | 24.1 | 2.57 | 56.8 |
| s14 | 2 | Friends Abroad | 28 | 64% | 36% | 21% | 80 | 25.5 | 1.43 | 41.4 |
| s15 | 2 | Rainy Week | 28 | 50% | 36% | 21% | 81.5 | 26.3 | 1.79 | 56.5 |
| s16 | 2 | Crestmoor Visit | 34 | 43% | 21% | 14% | 92.6 | 32.6 | 2 | 67.9 |
| s17 | 3 | Campus Day | 30 | 50% | 29% | 21% | 86.7 | 28.2 | 1.93 | 60 |
| s18 | 3 | Many Kinds | 32 | 50% | 29% | 50% | 86.9 | 28.5 | 1.79 | 56.5 |
| s19 | 3 | Reptile Row | 30 | 50% | 29% | 43% | 71.6 | 25.9 | 1.71 | 45.5 |
| s20 | 3 | Final Marks | 36 | 64% | 36% | 14% | 107.2 | 34.6 | 1.57 | 60.9 |
| s21 | 3 | Upgrade Day | 30 | 50% | 29% | 21% | 80.2 | 26.6 | 2 | 59 |
| s22 | 3 | Bird Season | 32 | 57% | 36% | 21% | 76.3 | 27 | 1.71 | 46.2 |
| s23 | 3 | Small Wonders | 32 | 71% | 43% | 21% | 75.6 | 26.8 | 1.36 | 37.9 |
| s24 | 3 | The Lab Race | 40 | 64% | 36% | 14% | 105.7 | 33.9 | 1.43 | 55.2 |
| s25 | 4 | Two Rivals | 44 | 57% | 29% | 14% | 124.2 | 39.4 | 1.57 | 74.4 |
| s26 | 4 | Big Cats | 36 | 57% | 36% | 21% | 85.2 | 29.2 | 1.57 | 46.5 |
| s27 | 4 | Quiet Inspection | 24 | 50% | 29% | 43% | 65.2 | 23 | 1.93 | 44.1 |
| s28 | 4 | Four Continents | 36 | 50% | 29% | 50% | 100 | 33.6 | 1.93 | 72.1 |
| s29 | 4 | Donor Night | 40 | 50% | 36% | 21% | 108.1 | 37.9 | 1.93 | 76.9 |
| s30 | 4 | Ten Points Ahead | 44 | 50% | 29% | 14% | 124.3 | 38.8 | 2 | 88.7 |
| s31 | 4 | Buyout Bid | 48 | 64% | 36% | 14% | 120.1 | 37.9 | 1.57 | 68.5 |
| s32 | 5 | Frozen Pipes | 40 | 64% | 36% | 21% | 103.6 | 34.7 | 1.57 | 59.7 |
| s33 | 5 | Long Shadows | 26 | 57% | 43% | 21% | 75.9 | 23.6 | 1.71 | 44 |
| s34 | 5 | Sponsors' Ball | 40 | 36% | 21% | 14% | 105.8 | 37.1 | 2.5 | 98.5 |
| s35 | 5 | Great Apes | 40 | 50% | 29% | 21% | 83.1 | 28.2 | 2 | 64.2 |
| s36 | 5 | Race to the Top | 52 | 50% | 29% | 21% | 121.4 | 39.4 | 1.86 | 80.7 |
| s37 | 5 | Open Range | 44 | 43% | 29% | 14% | 118.7 | 37.9 | 2.71 | 113.1 |
| s38 | 5 | Blizzard Cup | 52 | 57% | 29% | 14% | 121.6 | 37.7 | 1.5 | 70.5 |
| s39 | 6 | Full Map | 56 | 50% | 36% | 29% | 125.7 | 48.4 | 1.64 | 75.7 |
| s40 | 6 | Conservation Gala | 56 | 50% | 29% | 21% | 132.3 | 46.9 | 1.79 | 86 |
| s41 | 6 | Splash Season | 48 | 36% | 21% | 29% | 109.3 | 39.6 | 3.21 | 129.5 |
| s42 | 6 | Cliff Days | 48 | 57% | 36% | 29% | 88.6 | 31.4 | 1.71 | 58.5 |
| s43 | 6 | Crestmoor's Last Offer | 52 | 50% | 36% | 14% | 115.6 | 36 | 1.71 | 72 |
| s44 | 6 | Open Day | 63 | 50% | 29% | 21% | 134.8 | 45.4 | 2 | 99.2 |
| s45 | 6 | Juniper's Zoo | 63 | 57% | 29% | 21% | 122.1 | 38.7 | 2.14 | 93.6 |
