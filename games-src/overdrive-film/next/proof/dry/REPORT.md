# DRY: dry road, clean cars, sharp picture (28 Dec)
**Not passed.** Two fresh judges, rounds 2 and 3: 5 / 5 / 4 / 5 both times (7 needed). Both say of the laptop: no longer wet, dark, muddy or low resolution. Phone: still low resolution. No judge saw the last repairs (tyres, rain film, rivals' ground spots, wheel patches).
1. **Done:** puddles, tiles, sheen, oil and brown dust are out of the normal road (code removed, wetness 0), in the city by day, evening and night. Wet, thin: only storm races and the rain track. Dirt code removed from all cars. No far blur, no speed smear, no colour fringe.
2. **Sharp:** 2048x1146 at pixel ratio 1.25 is drawn at 2560x1432 (seen). Fine lines and a grey veil over every road came from the dark-corner pass reading depth between two points: repaired.
3. **Load, same other files, mean of 16 pictures, 1024x573, software drawing:** city 693 to 681 draw calls, 929 to 890 ms; race 1198 to 1188, 878 to 837 ms. Three small full-screen passes fewer. Measured one small change before the last build. No real graphics card, no picture rate known.
4. **Weak:** rivals in city races have no sun shadow and look as if they float (switching it on had no effect, cause not found). The player's paint is still a fairly flat red. Grain is soft in the middle distance. The player's shadow can show stripes or a cut at road joints. Phone picture is coarse (`60-frames.js`, not my file).
5. **For the coordinator:** run `start-record.cjs` before publishing, the start list is old now. In races the camera sinks at a crest: green strip and pale slab along the bottom, since the merge with the other workers' files (`final-race.jpg`). `80-near.js` changes texts of `60-ladder.js` when loading and stops with a clear error if they move. `?night=1` is still the wet rain night, by design of `85-night.js`; it starts without errors.

| Pass | Result | Where, or why not |
|---|---|---|
| 1 film curve and light | SEEN | warm road, blue shadows, everywhere |
| 2 noise | SEEN, weak far off | grain and wheel tracks on the near road; trees and paint stay plain |
| 3 bumps | NOT SEEN | road bumps change nothing at this size (0.0 of 255); only the older brick joints show |
| 4 rough and shiny | WEAK | chrome pipes and dull tyres differ from paint; the road hardly changes |
| 5 dark corners | SEEN | under the car, foot of walls; also replaces the big dark blobs |
| 6 sun shadow | SEEN for the player, MISSING for rivals | beside the car, trees on the road |
| 7 light through thin things | WEAK | leaves at the kerb are lighter; both judges did not notice it |
| 8 mirror | DOES NOT FIT | a dry road mirrors nothing; the river is another worker's |
| 9 water light | DOES NOT FIT | no clear shallow water on the street |
| 10 rim light | WEAK | thin line on tyres and car edges (0.1 to 0.3 of 255) |
| 11 haze in layers | SEEN | hill and towers behind the race |
| 12 glow | WEAK | clouds and glints; tail lamps do not glow by day |

`passes.jpg`: old, then the state after each pass, three places (`?pass=1..12`). Drawn at the end from the code before the last small repairs, not while tuning: the passes were tuned together, not strictly one by one. Passes 6, 8 and 9 have no row, nothing of mine to switch. The old race picture shows another moment, the race itself has changed since.
Pictures: `round-1..3.jpg`, `final-race.jpg`, `phone-stand.jpg` (round 3), `rain-track.jpg`, `night-round-1.jpg` (22:30, state of round 1). Tool: `dry-shoot.cjs`. Not looked at: boats, Athens, split screen, storm races, a real phone, anything moving.
