# 19. Fixed references, so that no look job runs in a loop (owner's idea, 28 Dec 23:11)
"Maybe you should provide some reference videos images so you don't end up in a loop?" Until then the workers on the street had stills of a taxi and a spaceship, and no picture of a person in a street.

## The references for Nightrun on foot
Pictures stay in your scratch folder, never in the repo (public; other people's work). Load each once, one after the other with pauses (Wikimedia answers 429 when asked quickly). Pexels and Pixabay refuse automatic access: leave them.
| Name | What it fixes | Where |
|---|---|---|
| R1 TARGET STILL "Rainy night in San Francisco" (CC BY-SA 2.0) | composition and light: person from behind, a third from the left, wet pavement running into the depth, wall on one side, tram on the other; warm orange far, cold blue near, the person nearly a dark shape with one warm edge; mirror only in broken patches | commons.wikimedia.org, File:Rainy night in San Francisco (52768468996).jpg |
| R2 MOVEMENT, taxi film | camera and speed: github.com/ezjones/cab-9-chase, docs/4-final.gif, the same seconds in grey in docs/2-grey-choreography.gif | step through the frames |
| R3 DENSITY, space battle | how much flies about in a fight: github.com/ezjones/space-battle, docs/dogfight.gif | step through the frames |
| R4 PEOPLE | the owner's own frames, games-src/anims/mainhattan-nightrun/sheets | in the repo |
| R5 puddle at night: "DFC 0505 Neon-lit city street at night reflected in a rain puddle" (CC BY-SA 4.0) | the ground: mostly black, the mirror is torn, never a grey sheen | commons.wikimedia.org |

## Real games of the same kind (owner, 28 Dec 23:15: "find similar video games and take screenshots of the gameplay")
Load them, never into a repository: `python3 games-src/scripts/look-refs.py load <folder outside the repo>`; measure any picture with `look-refs.py measure`. The file knows only store page numbers; names of games stay out of repo and site. Stills of a store can be posed; the clips `G1-moving`, `G2-moving` are the real thing.
**The owner chose G1 for Nightrun on foot (28 Dec 23:20): for camera, size and fight ONLY. Surfaces, light and dirt after the taxi, the space battle and the twelve passes (29 Dec 00:15).**

| Set | What it fixes |
|---|---|
| **G1 fight, still and moving = TARGET FOR THE PLAY VIEW** | camera at chest height close behind the hero, who stands large at one third (60 to 80 % of the height when it fights near, about 45 % in a jump or a crowd); foes stay readable as dark shapes on a lighter ground; the WHOLE scene in two colours (blue and pink; orange and black; green); long shadows on the ground; strong outline (its clean planes are NOT for us) |
| G2 side street, still and moving | our drawn people in a lit 3D street seen from the side (`men=drawn`): people almost black against light, one beam of light through haze, black foreground that the camera passes |
| G3 street | wet ground and shops in ONE red, one green accent, light only where a lamp is |
| G4 rain city | far city lost in pale rain, near things sharp |
| G5 shot | a shot lights face, arm and room; case and smoke in the air; the hit man flies |
Colour strength: G1 .74 to .76 (one picture .34), G2 .50 to .67, G3 .53 to .57, **ours .23**. That is the one number that really separates us, and few colours at once, not more lamps.
**What this changes:** fewer THINGS in the picture, larger people, few colours of light, haze between the depths. It does NOT mean less detail on the surfaces (misread on 28 Dec, a cartoon came out).

## Real games for the flight (owner, 28 Dec 23:24)
`python3 games-src/scripts/look-refs.py load <folder outside the repo> flight`
| Set | What it fixes |
|---|---|
| **F1 speed, still and moving = TARGET** | camera low behind the ship, ship in the lower third, the point where all lines meet stands in the middle of the picture; ground and walls are smeared into lines that run to that point, only the ship is sharp; two or three strong colours a stretch; long bright engine trails; the picture stretches and shakes in a dash |
| F2 city, still and moving | a night city out of simple blocks: mass in haze, whole walls dark, a few strong lamps in one colour; layers above and below, other ships as lamps; a cone of light before the ship |
| F3 fight | a kill fills a third of the picture for a moment: white core, orange fire, pieces, blue smoke; shots as long beams; each battle has ONE colour |
| F4 forward shooter | smoke trails that draw the way of each missile, a sight before the ship, foes read as black shapes on a bright sky |
| F5 tall shooter | the same on a narrow picture: hits, beams and gems glow, the ground stays calm and dark |
Our flight, 22:37 on the phone: colour strength .37 (F1 .58 to .77, F3 .55 to .80, city F2 .32 to .48). Seen: we look steeply DOWN on the street, the horizon lies at the upper edge, so speed cannot be seen; every window is sharp; kills are small orange clouds; engine flames are two thin lines; yellow, blue, orange, red all at once.

## Real games for the race (28 Dec 23:30)
`python3 games-src/scripts/look-refs.py load <folder outside the repo> race`
| Set | What it fixes |
|---|---|
| **D5 = THE OWNER'S OWN REFERENCE (29 Dec 00:12), D5-owner-2 (two players) is the race picture to reach** | car low and close, a third of the width; each rear wheel draws a long bright trail in a slide and a boost; large glowing arrows and round signs stand close to the outer edge of every bend; the bend itself is tight; rails, kerbs, trees near; warm low light, dark road |
| D1 drive, still and moving | bright, simple shapes like ours, and still alive: the car stands ACROSS the road in a slide, smoke in lumps behind the wheels, black skid marks that stay, camera low, swinging out and rolling, rivals beside the car |
| **D2 toy cars** | our cars: small toys photographed close; deep colour, clear coat, thick tyres, blurred near and far ground |
| D3 light | low warm sun, long shadows, cool shade; crowd and trees as calm masses |
| D4 slide | smoke, light trails, smeared walls |
How D5 drives (reviews and guides, in our words): one button holds the slide, no steering against it needed; the slide fills a second meter that turns into boost the moment one lets go; small things beside the road burst when driven through, fill the boost and repair the car; a jump and a very quick turn are own buttons; boost held for more than three seconds pushes rivals away; the tank also fills slowly by itself. Known weakness there: rivals catch up by magic. We do not copy that.
Overdrive 23:03: median .60 to .65, **.50 to .72 of the picture brighter than .6; the games .27 to .51 and .03 to .32**. Ours is washed out: that is a measured fault, first to be repaired. Seen: the car always stands straight behind a level camera; no smoke, no marks, no lean; roadsides full of small things of the same brightness.

## What the measuring said (480x270, mean of frames)
| | median | black under .06 | bright over .6 | colour strength |
|---|---|---|---|---|
| taxi film | .32 | 0 % | 12 % | .29 |
| taxi, four stills | .20 to .38 | 0 to 9 % | 5 to 12 % | .18 to .45 |
| space battle film | .10 | 41 % | 5 % | .48 |
| R1, the target still | .25 | 1 % | 20 % | .58 |
| our street, six moments of 23:00 | .26 | 7 % | 6 % | .27 |
Brightness and colour strength are already the same as the taxi's: **"make it darker" is a loop, do not start it.** Beside R1 ours lacks strength in two colours (orange against blue, .58 to .27) and real bright lamps (20 to 6 %): few lamps, but strong ones. What else differs, seen frame by frame:
1. the horizon is never level: 10 to 25 degrees of roll, another angle every second; ours is level all the time
2. the hero is 35 to 50 percent of the width; ours 10
3. behind the hero nothing is sharp: lines of light along the way of the camera; ours is sharp to the last sign
4. each moment has ONE colour over the whole picture (red, then blue, then gold), given by a lamp that passes; ours has six colours at once
5. every frame has 50 and more small bright pieces in the air (sparks, rain, lights); ours has a few rain lines
In a game the roll stays under 6 degrees while the player aims, more only in a dash, a hit, a landing; "less movement" switches it off.

## The rule against loops
1. Before work: name the reference and the ONE difference of this round (from the list above, largest first).
2. After work: reference, before, after, same size, in one sheet. A fresh judge names the largest difference that is left.
3. Two rounds without a better mark, or the same difference named twice: STOP. Not a third try with other numbers; write what you tried and choose another way (other camera, other technique, less in the picture) or hand it back.
4. A fault that measuring shows as equal to the reference is closed.
5. The owner's own picture of what they want, if they send one, comes before all of these.

## THE TARGET FOR EVERY REAL LOOK, set G6 (owner, 29 Dec 01:03: his own choice, after "they are below 2, we live in 2027 not 1990")
`python3 games-src/scripts/look-refs.py load <folder OUTSIDE the repo> top`: twelve official store pictures. The maker's own site forbids AI programs: never load anything from there. blow = weight and effort in face, neck, shoulder; night-neon-men, night-lounge, night-alley-crowd = Nightrun on foot: ONE strong colour of light per side, deep but readable dark, skin with sweat, cloth with weave and folds, many people with a reason; day-car, evening-car, mud-car = Overdrive for light, reflection and dirt (the bricks stay bricks); dusk-city = far city for the flight.
It runs on a console with a hundred times the time and people; in a browser on a phone we aim at its LIGHT, SKIN, CLOTH, DENSITY and POSTURE in one near scene, never at its size.
**Corrected 29 Dec 01:35 (owner: "I meant to use these to help you generate the codes"):** free scans and photo textures are REFERENCES. They are loaded outside the repo, looked at, measured, and the code is fitted to the measures (`games-src/orch/briefs/nightrun-fit.md`). Nothing of them goes into a game. Everything stays code only, as in the taxi and the space example.
