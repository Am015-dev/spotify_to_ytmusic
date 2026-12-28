# LAPTOP: less work for the same picture, in a race (28 Dec, evening)
1. **Weakest: nobody has seen this on the owner's laptop.** Everything below is counted or timed here, without a graphics card. No picture rate is promised.
2. **Build the test page WITH `65-cull.js`.** Most of the saving is in it, and the page the owner tried did not contain it. I found no written reason for leaving it out (HANDOFF only says "not in the test page").

| Grand Prix, 7 rivals, day, quality high, 2560x1432, per picture | before | after |
|---|---|---|
| script, middle value (average) | 13.7 ms (15.1) | **7.8 to 8.0 ms** (7.9 to 8.6) |
| draw calls | 666 | **339** |
| triangles | 2.33 million | **0.64 million** |
| whole scene drawn | 2 times (once for the river) | **1 time** |
| copies of the 4-sample picture | 5, 15.2 million points | **1, 3.7 million** |
| squares over the screen | 17.6 million points | 17.6 million (two of them now write 1 sample a point instead of 4) |
| reading pixels back during the race | yes (car check) | **0** |

3. **"EMPTY 0/27" was a fault of the check, the rivals are there.** All seven bodies: 270 to 345 points of the same number expected. The check drew the plain shape from both sides, but the lamps on a car's back have one side, and it looked from the front. Repaired; it now runs in the city and the countdown, never in a race.
4. **What was wasted:** the river's mirror drew the whole race again with no river in sight (now the card says, without waiting, whether a point of the river was seen; in sight at 0 of 8 places on Grand Prix, 1 or 2 of 8 on the harbour track). 192 traffic places were sent, 48 are used. Hidden parts of the cars were moved several times a picture.
5. **Harbour track while the river IS in sight:** 663 calls, 1.41 million triangles, script 11.4 ms with a second test running. So the 8 ms are NOT reached there.
6. **Same picture:** `race-same.cjs`, the same frozen moment with and without `65-cull.js`: 0 % of points differ at all 8 places on Grand Prix and in three runs on the harbour track. The merged dark corners and haze (`60-ladder.js`) are not covered by that test: compared by eye only, `proof/laptop-race.jpg` (old, new, new at the last saving step; not the same second). A race ends the same as in the old game (`race-check.js`, 228 moments).
7. **Free city with cull:** 8 of 20 places tested. One failed once (.81 % of points; the city alone flickers by 1.44 % there), then passed three times.
8. **Why nothing happened at 15 a second:** both of the game's controls make the picture coarser first. With quality "high" the second one waits for a size the first never reaches, so nothing else was ever given up. 2048x1146 on a 2560x1432 screen fits exactly that; I could not look at the laptop's settings.
9. **Now** (`FILM.save` in `60-frames.js`): a computer keeps the window's own points. Under 45 a second it gives up, in this order: river mirror, haze and ray steps, dark corners, shadow size (only in the city, races have none), far small things. Imitated clock at 15 a second in a race: first step after .3 to .6 s, all five after 1.0 to 1.4 s, picture still 2560x1432. Fast again: one step back every 5 s. The box on the test page shows "saving step".
   If it is still slow after all five, quality "high" gives up nothing more; "Auto" goes on with the game's own levels.
10. **Start:** no large piece found. Imitated laptop: city after 19.5 s (20.8 in the start report). The 38 s on the laptop are not explained. Start list recorded anew, 127 programs, 0 missing.
11. **For the others** (what is left in the 339 calls): track (`20-track.js` and the game) about 92 single pieces and 46 small signs, one call each: merging them is the largest script saving left (a call costs about .009 ms here). Cars: about 54 calls and 134,000 triangles are only the ground shadows, as many triangles as the cars themselves. HUD (`pinPlace`, race marks) measures the page every picture, about .1 to .4 ms.
12. Phones: not run. Night, rain, split screen, boats, Athens: not run.
Tools: `laptop-check.cjs` (counts, `prof`, `slow`, `river`, `shot=`), `race-same.cjs`. Switches: `?cull=0`, `?save=0..5`.
**After joining the others' files (dry road, rivals, water; 20:51 UTC), Grand Prix, run beside a second test:** script 8.3 ms (average 9.0), 329 calls, .63 million triangles, 1 copy, no error, looked at. The start list was recorded BEFORE that: run `start-record.cjs` once more when all surfaces are finished, before publishing. The other checks above were not repeated on the joined build.
