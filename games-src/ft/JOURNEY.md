# Sands of Qamar journey: "Where Is the Sultan?"

A caravan crosses the desert in 24 stops and four regions. Every stop is the real game on the whole open table. The other 88 stages are free extra games at the place where they always were: three or four at each stop, open when the stop is done.
Files: `src/journey.js` (stages, rules, rivals, save), `src/stops.js` (names and card words), `src/journey-story.json` (all scenes and Farid's letters), `src/cast.js` (people, things, backdrops), `src/place.js` (map), `src/journeyui.js` (everything on the screen, on the shared `gx-journey.js` and `gx-story.js`).

## The question and the truth
**A year ago the Sultan rode into the desert at night. Only the camel came back. Where is the Sultan?** Everybody describes him differently, because nobody has ever looked behind the curtain.
**The truth:** Hadiya, who puts up our tent and makes the tea, is the Sultan. One night she found forty letters in her Advisor's cupboard, all about a dry well, and left out of shame to look for the water.
**The second truth:** the throne is a lid. Her grandfather sat down on the spring, so that he alone had water. Nobody may sit there again.
**The camel says so from the first scene.** Bulbul answers "Making tea" and, at stop 3, "Under a chair"; Farid, who "speaks Camel, nearly fluently", translates it wrong every time, until his very last translation is right.

| Who | Wants | Flaw | Speaks |
|---|---|---|---|
| You | to find the Sultan | believe Farid's translations | short questions |
| Bulbul, the camel (funny) | to be listened to | says it once, and drily | plain truth in few words |
| Farid | a well for his village | sure of everything | boasts, then learns to ask |
| Hadiya | to put it right | ran away instead of asking | warm and dry, "I have cold feet" |
| Marwan, the Grand Advisor | peace at breakfast | never passes on bad news (he changes: "I have bad news! That felt wonderful") | good news only |
| Qadira | the throne | says "we" | in the end "I have lost" |

Visitors: Layla counts, Tahir builds too big, Sabah sells ("darling"), Yusra weighs, Qays and Kamil (one always lies), Nimr robs politely, Zubaida keeps sleeping djinns.
Laid out early: letters close to our tent (2), opened letters (3), the hole in the bag (4), warm socks (5), wet shoes (6), no water since the throne was built (7), the lady with the teapot (15), the nose on a coin (18).
**Twist 1**, stop 12: the robe is neatly folded, the Sultan left of his own will. **Twist 2**, stop 19: Bulbul bows to Hadiya. What grows: Farid's letters on washing lines along the road, one per stop, to read under "Letters". The last one is an answer.

## The stops
Rules hold for everybody at the table; nobody starts ahead. Rivals differ only in how well they play.
| # | Stage | Region | Stop | Rivals | Rule for everybody | Goal |
|---|---|---|---|---|---|---|
| 1 | 1 | The Long Dunes | The First Tent | Farid | Five camels fewer for everybody. | Win the game. |
| 2 | 6 | The Long Dunes | The Coin Counter | Layla | Everybody starts with 20 extra coins. | Win the game. |
| 3 | 14 | The Long Dunes | The Dry Oasis | Farid | Every Oasis has a palm already. | Win and own 5 tiles or more. |
| 4 | 15 | The Long Dunes | White Salt | Tahir, Sabah | the published game | Win the game. |
| 5 | 20 | The Long Dunes | Half Price | Sabah | Everybody starts with three goods cards. | Win with goods worth 8 points or more. |
| 6 | 28 | The Long Dunes | The Gate of Scales, boss | Yusra | Every place in the bidding costs double. Yusra likes Traders best. | Win the game. |
| 7 | 29 | The Copper Canyon | The Big Hammer | Tahir | the published game | Win the game. |
| 8 | 34 | The Copper Canyon | One of Us Lies | Qays, Kamil | Two camels fewer for everybody. | Win the game. |
| 9 | 42 | The Copper Canyon | Rockfall | Tahir | The game stops after round 6. | Win the game. |
| 10 | 43 | The Copper Canyon | The Night Bazaar | Sabah | the published game | Win the game. |
| 11 | 48 | The Copper Canyon | Lanterns Out | Sabah, Tahir | Everybody starts with two Mystics. | Win the game. |
| 12 | 56 | The Copper Canyon | The Polite Thief, boss | Nimr | Everybody starts with 20 coins fewer. Nimr likes Shadows best. | Win the game. |
| 13 | 57 | The Sunken City | The Drowned Streets | Layla | the published game | Win the game. |
| 14 | 62 | The Sunken City | Low Water | Layla | the published game | Win and own 7 tiles or more. |
| 15 | 70 | The Sunken City | Two Ferrymen | Qays, Kamil | Every Hamlet has a palace already. | Win the game. |
| 16 | 71 | The Sunken City | The Valley of Lamps | Zubaida | Everybody starts with a djinn. | Win the game. |
| 17 | 76 | The Sunken City | Please and Thank You | Nimr | Everybody starts with two Sages. | Win with a djinn of your own. |
| 18 | 84 | The Sunken City | The Oldest Lamp, boss | Zubaida | Everybody starts with two Sages. Zubaida likes Sages best. | Win the game. |
| 19 | 85 | The Palace | The Mirage | Farid, Layla, Tahir | One camel fewer for everybody. | Win the game. |
| 20 | 90 | The Palace | The Queue | Sabah, Yusra, Nimr | Every place in the bidding is free, and the last to bid goes first. | Win the game. |
| 21 | 98 | The Palace | All Is Well | Marwan | Everybody starts with two Advisors. | Win the game. |
| 22 | 99 | The Palace | The Great Audience | Marwan, Sabah, Layla, Tahir | Two camels fewer for everybody. | Win the game. |
| 23 | 104 | The Palace | The Fountain | Qadira, Marwan | Everybody starts with 20 extra coins. | Win the game. |
| 24 | 112 | The Palace | The Empty Throne, boss | Qadira | Everybody starts with an Advisor. Qadira likes Advisors best. | Win the game. |

## Regrouping
Before: 8 regions of 14 numbered circles, each stage with coins as a head start for the player or the rival. Now stages 1, 6 and 14 of each old region are the stops; ids are unchanged, so stars, coins, things, chests and frames in `soq_journey1` stay.
An old player stands at the first stop behind everything already won, and every stage that was open stays open (test: "saves from before the regrouping").
Head starts are gone everywhere: more or fewer coins, goods and djinns are now given to everybody. Things from the camp are paid for: every rival gets their worth in coins.
Measured at stop 13 (120 games each, error about 9 points): 61 % without, 53 to 72 % with one of the 14 things that are not just coins, 61 % on average. Two Mystics (72 %) and the Bazaar Pact (71 %) may be a little strong.
After two losses: an easier game (two stars at most) or go on without the prize; a later win still brings it.

## Difficulty, measured
`node journey-sim.js 100 stops`, 23 Dec 2026, on the expansion rules of 22 Dec: 100 games per stop and level, 200 at the stops that were corrected (column "games"). The player is a sensible beginner: a computer that misjudges a walk by up to 4 points and takes a loose one every fourth turn.
"Win" includes the goal of the stop. Error about 9 points either way at 100 games, 7 at 200. Points on Medium. Rivals: 0 to 100 on our own scale, 100 is the Hard rival of the quick game; no rival ever eases off.

| Stop | Easy | Medium | Hard | points, best rival | rounds | rivals play at | games |
|---|---|---|---|---|---|---|---|
| 1 The First Tent | 96 % | 82 % | 67 % | 169, 141 | 5.2 | 24, 41, 56 | 100 |
| 2 The Coin Counter | 97 % | 81 % | 60 % | 246, 203 | 8.2 | 26, 43, 58 | 100 |
| 3 The Dry Oasis | 98 % | 75 % | 69 % | 232, 195 | 8.3 | 17, 43, 49 | 100 |
| 4 White Salt | 97 % | 78 % | 59 % | 174, 147 | 11 | 14, 31, 41 | 100 |
| 5 Half Price | 93 % | 76 % | 60 % | 244, 213 | 8.3 | 27, 47, 55 | 100 |
| 6 The Gate of Scales (boss) | 88 % | 76 % | 57 % | 226, 196 | 8.3 | 31, 43, 59 | 100 |
| 7 The Big Hammer | 90 % | 72 % | 60 % | 275, 245 | 9.4 | 37, 47, 59 | 200 |
| 8 One of Us Lies | 84 % | 69 % | 52 % | 191, 173 | 11.2 | 29, 37, 50 | 100 |
| 9 Rockfall | 89 % | 71 % | 61 % | 205, 183 | 7 | 31, 49, 58 | 200 |
| 10 The Night Bazaar | 84 % | 65 % | 49 % | 264, 247 | 9.5 | 44, 55, 70 | 200 |
| 11 Lanterns Out | 85 % | 65 % | 44 % | 209, 194 | 12.7 | 26, 40, 54 | 200 |
| 12 The Polite Thief (boss) | 81 % | 69 % | 44 % | 249, 231 | 9.5 | 45, 55, 70 | 200 |
| 13 The Drowned Streets | 86 % | 61 % | 51 % | 310, 291 | 10 | 42, 57, 66 | 100 |
| 14 Low Water | 79 % | 55 % | 42 % | 303, 299 | 9.9 | 45, 62, 67 | 200 |
| 15 Two Ferrymen | 80 % | 64 % | 43 % | 227, 215 | 13.7 | 35, 46, 58 | 200 |
| 16 The Valley of Lamps | 79 % | 63 % | 46 % | 333, 308 | 10.2 | 46, 55, 69 | 200 |
| 17 Please and Thank You | 79 % | 62 % | 47 % | 314, 293 | 10 | 48, 57, 67 | 200 |
| 18 The Oldest Lamp (boss) | 82 % | 59 % | 47 % | 310, 298 | 9.9 | 50, 68, 77 | 200 |
| 19 The Mirage | 75 % | 56 % | 37 % | 187, 180 | 11.1 | 24, 36, 49 | 200 |
| 20 The Queue | 64 % | 49 % | 35 % | 203, 198 | 11.3 | 30, 36, 48 | 100 |
| 21 All Is Well | 71 % | 52 % | 29 % | 309, 308 | 10.1 | 51, 64, 85 | 200 |
| 22 The Great Audience | 73 % | 51 % | 28 % | 161, 159 | 9 | 15, 32, 45 | 200 |
| 23 The Fountain | 67 % | 48 % | 28 % | 236, 237 | 13.6 | 43, 53, 68 | 200 |
| 24 The Empty Throne (boss) | 66 % | 40 % | 24 % | 300, 311 | 10 | 56, 70, 100 | 200 |

Easy is 19 points above Medium on average, Hard 17 below. Biggest step between neighbours on Medium: 9 points.
The 88 extra games (40 games a cell, error about 15 points, only a rough check): Medium 28 to 93 %, on average 60 %; Easy 76 %, Hard 46 %. Every one can be won on every level by this beginner: yes.
A person who learns on the way does better than this fixed beginner; how much is not measured.

## Tests
`node --test test/journey.test.js` (data, same rules for all seats, old saves, never stuck) · `node journey-test.js` (real taps, four screens, all 24 places and cards, every line of the story, the quick game unchanged) · `STOPS=1,43,112 node sweep.js` (whole stops by taps) · `node journey-sim.js 100 stops` · pictures: `node shots.js <folder> map5 kneel:3 ...`
