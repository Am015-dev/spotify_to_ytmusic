# 14. How the big open world of 2026 makes its picture, and what we take (28 Dec)
"The big one" = the open world game of 2026 the owner named; "the western" and "the game of 2013" = earlier games of the same makers. Names are only in the links.
**How sure:** M = said by the makers, T = measured by others, T2 = measured by others but read second hand, G = a guess. Our own numbers: SOFTWARE drawing, 4 cores, no graphics card.
## 1. In one minute
1. The big one does not reach 60 anywhere. It aims at 30, draws a SMALLER picture (1440p, on the weakest console 720p) and enlarges it cleverly. T2
2. Its frames drop when much happens at once (explosions, crowds, chases). The makers name the processor, not the picture, as the wall. M, second hand
3. The family's old trick is still the best one: full detail near, a cheap stand-in far away, and nobody sees the change.
4. Air, clouds and fog cost the western about 2.6 ms, because they are drawn small, a quarter of the rays at a time, and reused. M
5. For us: over half of a phone picture is spent on the SURFACES of what one sees. So fewer drawn points help at once. **Built: `next/60-frames.js`, 12 % less time on the phone size, 16 % on the laptop size.**
## 2. The tricks
| Trick | What it gives them | Source, how sure | Overdrive has it? | Here: how, effort, gain (ESTIMATE unless marked) |
|---|---|---|---|---|
| Draw small, enlarge | 1440p up to about 4K; weakest console 720p to about 1080p, at 30 | [a](#sources) [b](#sources) T2 | half: size falls when slow, but only blurred up by the browser | **done**, small; MEASURED 229 to 202 ms phone, 926 to 776 laptop |
| 30 as a fixed promise | no 40 or 60 mode on any console | [b](#sources) T2 | no: takes what comes | even 30 on weak phones looks calmer than 25 to 45; small; no ms |
| Far city = simple boxes | a whole hill district: 1 call, 2,500 triangles | [e](#sources) T | yes: far blocks from 190 to 220 m, far cars from 70 m | nothing to do |
| Each thing tested against the view | card picks detail or drops the thing | [d](#sources) T | cars yes; sets of houses, trees, wall parts only as a whole set | test each piece; small to middle; up to a third fewer triangles |
| Far cars = two lamps | moving lights long before there is a car | [e](#sources) T | no: beyond 900 m nothing, no lamps of their own seen in the code | one set of light points; small; beauty, about 1 call |
| Lamps far away as small cards | "tens of thousands" of triangles in few calls, 32x32 picture | [e](#sources) T | lamps yes, in tiles | join with the row above |
| Mirror from a small poor picture | 6 sides of 128x128, about 30 calls each, no cars, each frame | [d](#sources) T | better: one painted street, kept | keep; a fresh one for each district at load: small, beauty |
| Water mirror | 240x120, but 650 calls | [d](#sources) T | puddles look into the last picture | keep, no second drawing |
| Shadows in 4 rings | 1024x1024 each, about 1,000 of 4,155 calls | [d](#sources) [f](#sources) T | one ring, 2048, only at the best level, new in every picture | keep the still part; middle; MEASURED on the laptop size when the map is not redrawn: 10 % at full size, 17 % with .7 |
| Slow things in slices | cloud shadow: 1 of 16 rays a frame | [c](#sources) M | a few (city loading, far poses) | same idea as the row above |
| Air at half size | half size, 1 of 4 rays, rest from the last frame: 1.31 ms, putting together 0.23 | [c](#sources) M | haze is a formula, almost free | keep; real shafts of light only on the laptop |
| Occlusion, light shafts at half size | both half size | [d](#sources) T | far blur at 1/2 and 1/4; glow small | nothing to do |
| Change of detail by dots | a chessboard of holes, then smoothed | [d](#sources) T | not looked for | only if a jump is seen; small |
| Light and mirrors by rays | on all four consoles; ray shadows only on the strongest | [b](#sources) T2, partly one weak source | no | not in a browser, see 4 |
| Hair in strands | also on the weakest console | [b](#sources) T2 | no hair, brick people | not wanted |
| Weakest device gets less | softer mirrors, coarser shadows, flatter water; the WORLD is not smaller | [b](#sources) one weak source | yes: four levels, but the far view shrinks (3,400 to 1,500 m) | far blocks instead of a shorter view; middle; beauty |
| Traffic by street | each street has its own density; measured ALONG the streets, so a bridge does not count for the road below | [g](#sources) M, a patent: no proof that it is in the game | count follows the hour, mix of kinds; density by street not seen | with the next row |
| Every driver is someone | own braking, speed in bends, skill; slower in living streets | [g](#sources) M, same limit | cruise speeds by kind only | 4 characters from the car's number; small; no ms |
## 3. Where Overdrive's time goes (measured 28 Dec, start of the free ride, `?film=1&fq=2`, picture standing)
| Switched off | Phone 402x670, lowest level | Laptop 1024x576, best level |
|---|---|---|
| nothing | 225 to 235 ms, 295 calls, 0.91 million triangles | 933 to 945 ms, 736 calls, 3.57 million |
| shadow map not redrawn | (has none) | 848, 563 calls, 2.26 million |
| all passes after the scene | 218 | 710 (includes the far blur and smoothing of the edges) |
| glow | (has none) | 920 |
| every surface plain grey | **100** | **428** |
| half width and height | **149** | not taken |
| no scene at all | 42 | 173 |

Reading it: **surfaces are 55 % of the picture on both.** Passes are cheap on the phone (3 %). The game's own script takes 13 to 17 ms of each drawing. On the phone 0.86 million triangles are sent (second run) and about 0.53 million belong to things in view.
**Tried, no gain:** drawing near things first (219 to 215 ms, inside the noise). **Not needed:** removing cars behind the camera, the game does it already.
### The five to do first
| | What | For | Effort | Gain |
|---|---|---|---|---|
| 1 | **Small picture, sharp enlarging.** BUILT, `next/60-frames.js`: .7 x .7 = half the points, cubic filter inside the game's last pass | speed | done | MEASURED -12 % phone, -16 % laptop; a real phone probably more, because there points weigh more than corners (guess) |
| 2 | **Traffic with habits:** four characters (calm, hurried, lost, show-off) from the car's number: distance, speed in bends, blink early or late; brake lamps seen from afar; a horn when I cut in | beauty | small to middle | none in ms; a city one can read. Rules and races untouched: free ride only |
| 3 | **View test for every piece** of the still sets (houses, trees, wall parts) at .25 s steps, as the cars have it | speed | small to middle | up to -35 % triangles on the phone; ESTIMATE 3 to 8 % time |
| 4 | **Light at other hours:** at dusk far cars become pairs of white and red points on the real streets, windows come on street by street, lamps of the next 6 posts tint the road | beauty | middle | about 2 more calls; ESTIMATE +2 % |
| 5 | **Shadow of still things kept**, only cars and people new in each picture; then the middle level can have shadows too | speed, and beauty for weak devices | middle | MEASURED limit on the laptop size -10 % (-17 % together with number 1); ESTIMATE half of that |
### What makes a city feel alive (for 2 and 4)
- **People:** we have crowds, waving, cafes. Missing: they look at the loud car, step back from the kerb, open umbrellas when it rains. (idea, not tried)
- **Things that react:** pigeons fly up, bins fall, a puddle splashes, an awning swings behind a fast car. One reaction every 5 to 8 s of driving is enough. (idea, not tried)
- **Hours:** the count of cars follows the hour already; let the PLACES follow too: bakery early, bank at noon, bars at night.
- **Nothing pops up:** a far thing appears first as a light or a block, then as a thing. The game of 2013 lives from this.
## 4. What does not carry over, and why
- **Light by rays, hair in strands:** WebGL2 has no ray hardware. Our kept light and painted street do the job for toy bricks.
- **Enlarging with a trained net** (as on the strongest console): not reachable from a page. We only have the filter.
- **Rebuilding from earlier frames:** needs the way of every point since the last picture; our game does not keep it. Large job, danger of smears behind cars.
- **Work beside the picture** (a second queue on the card) and card-side dropping of things: WebGL2 has no compute step. WebGPU has, as a second version of every shader: not now.
- **Loading from a fast disc while driving:** we load tiles over the net and build them in slices; a whole city of theirs would not fit the memory of a phone page.
- **4,155 calls:** normal for them, for a phone browser far too many. We stay under 300.
## 5. Open
- Nobody has tried a real phone. First question for the owner's phone: `?frames=0` against `?frames=.7`, same street.
- .7 is a little softer on thin things (lamp posts, far windows): [picture](../../games-src/overdrive-film/next/proof/frames-sizes.jpg), left full size, middle ours, right the same without the filter. Looked at while standing, not in fast driving; shimmer in motion not judged.
- On phones the game never draws finer than one point for each point of the page. With .7 there may be room for a finer last pass (1.5): sharper edges for few ms. Not tried.
- Every-second-picture shadow is in the game, but only for the middle level, which has no shadow in the free ride. As far as read in the code, it never runs there.
- The original measurements of the big one could not be read (the site refuses automatic access). Reports differ: 75 or 50 hours of test, lowest 20 to 23 a second, which console is second.
- How the big one draws its crowds, water and loading: nothing solid found. Said by nobody we could read.
## Sources
- a [Report on the measurements, 19 Nov](https://www.gtaboom.com/digital-foundry-finds-that-gta-6-indeed-runs-best-on-ps5-pro-b72f), full
- b [Second report, 22 Nov](https://gta-vi.io/news/gta6-digital-foundry-30fps-all-consoles), full, looks partly machine written; [third, with the makers' word about the processor](https://novarexstudios.com/blog/gta-6-ps5-vs-ps5-pro-vs-xbox-series-x/), full; [fourth](https://leonidanews.com/gta-6-fps-ps5-pro/), full
- c [The makers' talk of 2019 on sky, clouds, fog](http://advances.realtimerendering.com/s2019/index.htm), text of all slides and speaker notes searched for numbers, read in part; pictures and film not seen; times on the console of 2013
- d [Picture study of the game of 2013, part 1](https://www.adriancourreges.com/blog/2015/11/02/gta-v-graphics-study/), full; [part 3](https://www.adriancourreges.com/blog/2015/11/02/gta-v-graphics-study-part-3/), full
- e [The same, part 2: far view and lamps](https://www.adriancourreges.com/blog/2015/11/02/gta-v-graphics-study-part-2/), full
- f [Picture study of the western](https://imgeself.github.io/posts/2020-06-19-graphics-study-rdr2/), full
- g [Patent on finding the way in traffic](https://patents.google.com/patent/US11684855B2/en), first third in full, the rest only as a summary

Back to [3D look](README.md).
