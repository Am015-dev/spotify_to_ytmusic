# 10. What our own trials taught us (28 Dec, eight jobs; every speed measured in SOFTWARE, no real device yet)
## The trials
| Job | Way | Result | Weak |
|---|---|---|---|
| Overdrive street | code, three.js, bricks by instances | biggest jump of all; the crash is the best great moment | stiff people, wear not seen while driving, 1.26 million triangles |
| Redline night | code, own tracer + raster path, 116 KB | close-up nearest to the example; sharp at any zoom | one car shape, stiff crowd |
| Redline canyon | Blender set, live cars | most like a photo from far, 0.2 to 0.4 MB a view | soft when the camera comes near, one picture per view |
| Crumb train | Blender set AND Blender poses | looks like a real model railway | a new pose needs a bake; about 3 MB a size for a whole game |
| Nightrun city, Athens | code, raw WebGL2, blocks from a seed | endless flight, 5 places | houses plain up close, signs compete on the phone |
| Nightrun ships, enemies, bosses | code | bosses and ship at the level of the owner's pictures | twelve enemies were plain at the first try |
| Rumpus Cup clay | three.js, photographs added up | table film light, own eyes for every figure | set still a bit empty |
| Overdrive garage | code inside the real game | at once better than today's page | in work |
## The example's rounds against ours: where the next step lies
| Example | We did | So next |
|---|---|---|
| Round 1: one picture, then a rough draft | everywhere | keep |
| Round 2: **grey film with picture numbers, comments on it**, chase written by hand, every rival WANTS something | almost nowhere: only the ships had three grey seconds | make the grey film for every game and let the owner comment by number |
| Round 3: **weight**, only after round 2 | built in from formulas, never judged alone | own round: "does it cost them effort?" |
| Hero is the warmest thing | broken in Nightrun: a violet ship between violet signs | warm key light and warm engines on my ship, or cooler signs round it |
| Things smear past the hero | left out everywhere for fear of the board | allowed BEHIND the play in a flying or driving game, never on pieces, shots, road ahead |
| Moments planned to the second, camera goes round | only Overdrive and Redline have one | title, boss entrance, finish, podium: 3 to 6 s, may be skipped |
| Everything worn, water as second skin | weak on ships, bricks and clay (own marks 7 to 8) | wear has to be seen at PLAY size: bigger patches, fewer specks |
## Lessons with a number
- **The owner's picture is the model.** Free invention gave smooth tubes. Reading the areas between the ink lines of his picture and turning them into layered plates (`rich-trace.py`) made 10 of 12 good. Do this first, not after a failed round.
- **Outline before surface:** put the black outline of old and new beside each other at phone size on every sheet.
- **One colour belongs to danger.** Nightrun keeps hue 295 to 358 free for enemy shots. Choose it before anybody builds a sign.
- **Background in numbers:** grey 0..100 in the play band, half of it 13, brightest hundredth about 50; pieces and shots 55 / 100.
- **Prints, scratches, dots in true size and rare.** Clay prints five times too large, in rows, on every figure, were what the owner called "ai sloppy".
- **Letters are not decoration:** no texture behind text, one face for sentences, one for names and numbers, nothing under 15 px on a phone.
- **Same label shape everywhere = machine look.** What to do now stands in ONE strip that looks like nothing else.
- **A film look does not make a game.** Rumpus Cup is beautiful and two fresh players still said "mostly a film", 2 of 5. Count the real choices per minute before the look.
- Landmark row that moves slower (12 % of the way) keeps a city recognisable in every second.
- Models are built between fights, one a picture (30 to 160 ms each), never at first sight.
## Faults that cost us time
| Fault | Seen | Rule |
|---|---|---|
| city smeared from the second picture on | only when it RAN, every still was fine | `depthMask(true)` before `clear`; always look at a running page |
| a bracket lost when two helpers' work was merged | the whole game did not start | `node --check` on every file you touched AFTER the merge, then open the page |
| session closed while it still worked | pictures nearly lost | close only when every file of the report is on the branch |
| page judged itself too slow and went back to the old look | on machines without a graphics card | `?film=0..3` pins a step; say in Settings why |
| publish refused four times for one new game | own font unknown, title words overlap, heading 6 px from the edge | run the menu check alone at four sizes first |
