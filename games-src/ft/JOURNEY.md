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
@STOPS@

## Regrouping
Before: 8 regions of 14 numbered circles, each stage with coins as a head start for the player or the rival. Now stages 1, 6 and 14 of each old region are the stops; ids are unchanged, so stars, coins, things, chests and frames in `soq_journey1` stay.
An old player stands at the first stop behind everything already won, and every stage that was open stays open (test: "saves from before the regrouping").
Head starts are gone everywhere: more or fewer coins, goods and djinns are now given to everybody. Things from the camp are paid for: every rival gets their worth in coins.
After two losses: an easier game (two stars at most) or go on without the prize; a later win still brings it.

## Difficulty, measured
@TABLE@

## Tests
`node --test test/journey.test.js` (data, same rules for all seats, old saves, never stuck) · `node journey-test.js` (real taps, four screens, all 24 places and cards, every line of the story, the quick game unchanged) · `STOPS=1,43,112 node sweep.js` (whole stops by taps) · `node journey-sim.js 100 stops` · pictures: `node shots.js <folder> map5 kneel:3 ...`
