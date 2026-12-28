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
| Overdrive garage | code inside the real game | workshop at evening light, part flies in and clicks | mark photo 7 |
| Overdrive city, 12 circuits, races, 167 vehicles | code laid over the finished page, five workers, a file each | light, haze and plastic everywhere, a landmark for every circuit, wrecks out of the real bricks | large plain walls; the parts together not yet judged |
| Nightrun street levels | code behind the owner's figures | six places, light of shots on walls | 26 to 38 % dearer in round two |
| Hoardbreakers figures | cut and folded by code from the game's own drawings | all 190 entries without hand work | washed out right beside a torch |
## The example's rounds against ours: where the next step lies
| Example | We did | So next |
|---|---|---|
| Round 1: one picture, then a rough draft | everywhere | keep |
| Round 2: **grey film with picture numbers, comments on it**, chase written by hand, every rival WANTS something | Nightrun has it (`?grey=1`, 28 Dec), waits for the owner's notes; Hoardbreakers has today's play in grey | Overdrive race next; the owner comments by number |
| Round 3: **weight**, only after round 2 | first own round in Nightrun (`?act=1`, off until the owner's yes) | same for the others: "does it cost them effort?" |
| Hero is the warmest thing | proposal ready in Nightrun (`?warm=1`, `warm.jpg`), not yet chosen | warm key light and warm engines on my ship, or cooler signs round it |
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
| a sign edit in `city-glsl.js` switched the whole 3D street off for hours, nobody saw it (28 Dec, Nightrun) | `street.js` patches the city shader by text: after every edit there run `qa/film-street-test.js`, a silent fallback looks like "works" |
| publish refused four times for one new game | own font unknown, title words overlap, heading 6 px from the edge | run the menu check alone at four sizes first |
## Second wave (28 Dec afternoon; numbers from the workers' reports, software drawing, no real device)
**Laying a look over a finished game**
- **Change the shared pieces once, not every material.** Overdrive's look sits in the shader library: every old material got it, +5 % time on the laptop size, +6 % on the phone size, no more draw calls.
- **One light, one owner.** BASE gives `FILM.mat`, `FILM.light`, `FILM.mood`, `FILM.q`; the others only call it. A place without fog in the scene (garage) gets no haze and no skin: ask for that first.
- **Prove that the rules did not move:** same dice, same race with and without the look, then compare place, speed, damage, times, saves number for number. Done for races, tracks, cars, street levels, ships. Every look job hands in such a test.
- **Wet ground without drawing the world twice:** look the mirror ray up in the last picture. A second drawing of the city was 104 of 504 ms. Right for houses, wrong close to the puddle.
**Movement**
- **Weight by numbers:** nose up 3.7 degrees at the start, down 6.4 when braking, up to 4.9 out of the bend, always from the REAL acceleration. My ship turns slowest of all (3.7 rad/s; boss 3.9, drone 6, swarm 12): heavy and calm is the hero, nervous is small.
- **Picture and hit box may part by a few points only:** 6 small, 9 boss, 3 mine.
- **The camera must not jump:** the old finish jumped 18.6 m and 149 degrees in ONE picture; now at most 0.4 m and 2.2 degrees, apart from one cut meant as a cut. Measure it over the whole race.
- **A wreck is made of the parts the thing is really built of** (106 to 223 bricks). Dust, no fireball.
- Bodies built in flat layers show gaps when they roll: only let them pitch, or close the sides first.
**Pictures**
- **Every place gets ONE landmark** one would name to a friend (crane over the road, windmill, lighthouse).
- **The way to go is louder than the scenery:** red arrows on the wall of every bend, brake boards, no advertising there; in a race a third of the haze.
- **Light of the fight reaches the place:** shots and blows light walls, ground and figures for .35 s, at most 2.5 a second, less or none by the setting.
- **From drawing to body without hand work:** read the svg shape by shape, find foot, body, head, arms, weapon, cut sheets with thickness and pale edge, hang them on pins. The flat card stays until the figure is ready.
- Things of the owner that the new look left out (steam, lanterns, taxi, hover props) had to be brought back in a second round. **Make a list of his props BEFORE building**, tick them off at the end.
**Play**
- **A press must be SEEN within a tenth of a second.** The owner said "buttons with actions don't work": a hidden rule ate the press, the message was switched off, and the first wave drawn in the new look was too faint. For every action: press it, take pictures at .05, .15 and .3 s, look at phone size. Old effect beside new effect: the new one may never be weaker.
- A test that only proves "nothing changed" does not find a rule that was bad before. Press every button once as a stranger.
## Faults, second wave
| Fault | Rule |
|---|---|
| on the phone a large prop (vending machine) hides much of the street | big things in front at two thirds and darker; hit box stays |
| figure beside a torch washed out | the lamp has an upper limit on figures |
| message cut off at the edge of the phone | longest text at 402 px in every sheet |
| names of real makers in a model's name or file | look through names, files and parts before a game is SOLD; the owner decides |
| "+38 %" found out at the end | speed before and after in every hand-in; first thing to take out is named there |
| **Owner's iPhone, 28 Dec: his own car was not drawn at all.** We first blamed the graphics chip and made the cars plain: WRONG. Real cause: 128 cars of the garage are built from a file of their own; after a restart the car was built before that file was there, the builder threw, 0 of 82 parts were on. Our tests always drove the standard car | test with a SAVED, unusual choice and after a reload, also with slow files (`overdrive-film/next/97-carload.js`). A box that shows the page's own faults on the owner's phone found it in one picture; guessing took three rounds. The self test of surfaces (`99-carcheck.js`) stays as a net |
| **Ships looked huge on the map** (Nebula, owner 28 Dec): a rule kept every ship at 84 points or more, a quarter of the phone's map | a piece is about as large as its base (now 50). Look at the smallest battle too, one ship each, not only the full one |
| **Overdrive lagged and hardly moved on a strong laptop** (28 Dec): a fix for the start time started the picture loop a second time; every picture was calculated and drawn twice. Tests had only looked at the first picture | after every change to the loop or the start: DRIVE for 12 s and compare metres with the old look (`overdrive-film/next/drive-check.cjs`). Two chips in a laptop: look at `chrome://gpu`, Chrome used the weak one |
| "all tests pass" on one kind of machine | first look on the owner's phone BEFORE five more parts are built on top |
