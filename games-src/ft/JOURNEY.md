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
After two losses: an easier game (two stars at most) or go on without the prize; a later win still brings it.

## Difficulty, measured
`node journey-sim.js 100 stops`, 22 Dec 2026: 100 games per stop and level, 200 at the stops that were corrected (column "games"). The player is a sensible beginner: a computer that misjudges a walk by up to 4 points and takes a loose one every fourth turn.
"Win" includes the goal of the stop. Error about 7 points either way at 100 games, 5 at 200. Points on Medium. Rivals: 0 to 100 on our own scale, 100 is the Hard rival of the quick game; no rival ever eases off.

| Stop | Easy | Medium | Hard | points, best rival | rounds | rivals play at | games |
|---|---|---|---|---|---|---|---|
| 1 The First Tent | 96 % | 83 % | 65 % | 170, 142 | 5.3 | 24, 41, 56 | 200 |
| 2 The Coin Counter | 96 % | 80 % | 63 % | 245, 206 | 8.3 | 26, 43, 58 | 200 |
| 3 The Dry Oasis | 98 % | 77 % | 64 % | 232, 198 | 8.3 | 17, 43, 49 | 200 |
| 4 White Salt | 97 % | 78 % | 59 % | 174, 147 | 11 | 14, 31, 41 | 100 |
| 5 Half Price | 93 % | 76 % | 60 % | 244, 213 | 8.3 | 27, 47, 55 | 100 |
| 6 The Gate of Scales (boss) | 88 % | 76 % | 57 % | 226, 196 | 8.3 | 31, 43, 59 | 100 |
| 7 The Big Hammer | 88 % | 68 % | 60 % | 269, 245 | 9.5 | 37, 50, 59 | 200 |
| 8 One of Us Lies | 81 % | 69 % | 55 % | 187, 172 | 11 | 29, 37, 50 | 200 |
| 9 Rockfall | 91 % | 75 % | 60 % | 204, 175 | 7 | 31, 45, 54 | 100 |
| 10 The Night Bazaar | 80 % | 68 % | 44 % | 268, 249 | 9.6 | 44, 55, 66 | 100 |
| 11 Lanterns Out | 87 % | 66 % | 45 % | 207, 196 | 12.3 | 26, 40, 50 | 100 |
| 12 The Polite Thief (boss) | 81 % | 71 % | 47 % | 256, 230 | 9.5 | 45, 51, 70 | 200 |
| 13 The Drowned Streets | 81 % | 63 % | 51 % | 290, 273 | 9.9 | 42, 57, 66 | 200 |
| 14 Low Water | 76 % | 62 % | 47 % | 296, 275 | 9.9 | 47, 55, 64 | 100 |
| 15 Two Ferrymen | 76 % | 63 % | 45 % | 226, 213 | 13.5 | 39, 46, 54 | 100 |
| 16 The Valley of Lamps | 78 % | 58 % | 42 % | 300, 288 | 10 | 46, 55, 64 | 200 |
| 17 Please and Thank You | 80 % | 56 % | 43 % | 286, 282 | 9.8 | 48, 61, 67 | 200 |
| 18 The Oldest Lamp (boss) | 71 % | 56 % | 41 % | 290, 278 | 9.8 | 54, 66, 77 | 100 |
| 19 The Mirage | 81 % | 53 % | 39 % | 186, 181 | 10.9 | 24, 39, 49 | 100 |
| 20 The Queue | 70 % | 56 % | 31 % | 201, 196 | 11.3 | 30, 36, 48 | 200 |
| 21 All Is Well | 73 % | 48 % | 38 % | 285, 285 | 10 | 51, 64, 72 | 200 |
| 22 The Great Audience | 71 % | 45 % | 43 % | 155, 158 | 9.1 | 15, 29, 38 | 200 |
| 23 The Fountain | 66 % | 46 % | 32 % | 226, 234 | 13.6 | 43, 57, 68 | 200 |
| 24 The Empty Throne (boss) | 57 % | 44 % | 27 % | 281, 286 | 9.8 | 62, 70, 100 | 200 |

Easy is 17 points above Medium on average, Hard 16 below. Biggest step between neighbours on Medium: 8 points.
A person who learns on the way does better than this fixed beginner; how much is not measured.

## Tests
`node --test test/journey.test.js` (data, same rules for all seats, old saves, never stuck) · `node journey-test.js` (real taps, four screens, all 24 places and cards, every line of the story, the quick game unchanged) · `STOPS=1,43,112 node sweep.js` (whole stops by taps) · `node journey-sim.js 100 stops` · pictures: `node shots.js <folder> map5 kneel:3 ...`
