# Playbook: film look (owner, 28 Dec: "try more advanced graphics 3d"; third version, with what eight trials of 28 Dec taught us)
> **Since 29 Dec free scans (CC0, MIT) and Blender by script are allowed ([film](playbook/film.md)); where this page says otherwise it is old.**
Example: github.com/ezjones/cab-9-chase (MIT), a taxi chase through neon rain, 37.5 s of film. Every source file read on 28 Dec, very long lines only in part. **No Blender, no models, no textures, no engine: all is code.**
**The full knowledge base (wiki and working code) is the skill `film-look`: `.claude/skills/film-look/`.** This file is the short way through it.
Numbers below are the example's own, as a starting point. Ours: skill page `wiki/10-what-we-learned.md`; our code to take over: `wiki/11-our-code.md`. How to build: `briefs/film-look.md`.

## 1. The ten things that make it good
1. **Everything is a function of time.** place(t), lean(t), sparks(t): any picture can be made alone, in any order, and is the same each time. For us: an animation is `f(event, t)`, never "add a bit every frame". Then pause, skip, 2x, reduced motion and tests come for free.
2. **The movement is a table, not a formula.** Each actor has rows `time: ahead, sideways, up`, measured FROM THE HERO, so "pull alongside, then slam" is three rows. Smooth curves through the rows that never overshoot. The first version steered by formula and looked "like a videogame".
3. **Hits are a list of their own:** when, which side, how strong, how long it scrapes. Knock, wobble, sparks, light flash, sound and shake all read the SAME row, so they always agree.
4. **Weight is worked out in a fixed order:** path -> speed from grip and brakes -> place -> keep clear of walls -> lean of the body -> knocks -> camera -> framing -> shake.
   Grip went from 74 to 43, throttle 42 to 26, brakes 55 to 34 (m/s2): that is what "needs more weight" meant.
5. **The body hangs on a soft spring:** it leans BEFORE the turn (0.24 s early), slides its tail, squats, rocks once when let go. The heavier car has a slower spring and leans later (0.10 s). Two characters, one formula.
6. **A hit has three parts:** a push that starts 0.06 s before the contact, a wobble that dies away in about 2 s, and what flies off.
7. **Materials are layers of dirt, not colours** (section 3). Nothing is clean, nothing is equal: some panels do not match, a tenth of the neon flickers, some blinds are half down.
8. **Water is a second skin** over everything: its own shine and its own bumps above the dry material. Puddles stand where water really stands: in the ruts, at the kerb, in low spots.
9. **One hero.** The taxi is the warmest and sharpest thing in every picture; the world smears past it, it does not. The lens opens by itself before the hero would leave the frame.
10. **It checks itself** before anything is rendered (section 5).

## 2. The way, step by step (stop at every gate)
**Owner, 28 Dec 18:3x: "all the images on 3d now look shitty and not as the cab example, you are not using the playbook?" True: step 2 was skipped, many workers built whole games at once, and pages went online although the audit gave no game 8 everywhere.** From now on:
- No new look work on any game before ONE real-time picture has his yes. First: Nightrun flight (`nightrun/film/still.html`, `proof/still/`). Only then the next game. (Owner 19:13 named Clockwork Cadets himself: it is at work too, playable from round 1.)
- **Owner, 28 Dec 19:0x: "i do not want films i want games."** The film is only a measure for light and material. A look job hands in something one PLAYS (steer, shoot, win or lose) from round 2 on; clips and scenes to watch are no result. Order: controls answer at once, one sees what to do, 60 pictures a second on the laptop, then beauty. What looks better and plays worse is thrown out.
- Every look picture is judged blind BESIDE a picture of the taxi film, not alone. 7 or more on hero, light, depth, material, colour, movement.
- Measure brightness (0 to 255). Film: mean 65 to 86, 12 to 33 % of the picture under 40. Our flight had 30 and 81 % (too black), Overdrive by day 145 and 0 % (no dark at all).
- Name honestly how a picture was made: calculated offline (minutes) or live.
| Step | What | Gate |
|---|---|---|
| 1 Idea | pictures from Flow or one good prompt (section 6) | owner picks one |
| 2 One still | the real table with its real spaces in that world | owner looks at ONE picture; nothing else is built before the yes |
| 3 Grey preview | no colours, no effects; hero nearly white, rivals nearly black; on every picture: number, seconds, name of the moment ("B SLAMS SIDE"); hits as plain white lines | notes by number: "212: too fast" |
| 4 Weight | brake, lean, slide, settle, in the preview, still grey | "does it cost them effort?" |
| 5 Sparks, shake, sound | read from the hit list | do they come from the real point? |
| 6 Full picture | materials, light, water, finishing | side by side with the still of step 2 |
| 7 On devices | size, first picture, work per picture, phone and laptop | then the gates of PLAYBOOK-MISTAKES.md |
**Steps 3 and 4 are where we are behind the example (28 Dec): we made eight beautiful pictures and hardly one grey film with his notes. No job skips them any more.**
One topic per round. The example needed four rounds: picture, camera, weight, render. A preview must take minutes, never the full quality.

## 3. Recipes (from its shaders)
- **Rust and worn paint:** three sizes of noise added up (about 1.7, 7 and 46 per metre) and one stretched downwards for drips. Where the sum passes a limit: paint -> brown stain -> grey primer -> rust, each with its own shine. More of it low down and round the wheels.
- **Wet road:** dark, uneven asphalt, patches, cracks, worn lines; puddle mask = big noise + ruts + kerb; puddles nearly a mirror (roughness 0.025), wet asphalt 0.11 to 0.19; two layers of rain rings, only near by.
- **Drops on paint and glass:** small beads that bend only the shine, only close to the eye.
- **Windows with rooms:** no models behind them: the shader works out where the look would meet the back wall, floor and ceiling of a box and paints a lamp, a picture, furniture and a person as shadows, curtains or blinds. Dirt on the glass. One flat pane, a whole flat behind it.
- **Neon:** white-hot core, coloured glow round it, thin frame; the glow in the damp air makes the mood.
- **Fog** is lit by every lamp near by: that gives the halos. A little extra warm light near the street stands for all the bounces nobody calculates.
- **Rain** takes its colour from the blurred picture behind each drop. Cheap, and it always fits: use it on the phone too.
- **Sparks:** about 600 a hit, 0.2 to 1.1 s long, they keep 80 to 100 % of the car's speed, air slows them, white-yellow -> orange -> red; every fourth bursts into a small star; the contact lights up its surroundings for that moment.
- **Finishing, in this order:** clean the noise, rain, spray, flames, sparks, bloom, slight colour fringe at the edges, darker corners, cooler shadows, film curve, grain. Rain and sparks come AFTER the cleaning, or it wipes them away.
- **Shake (films only):** a kick away from the hit within one picture, a ring that dies in about a second, harder when the camera is close.
- **Flashing lights** stay below three flashes a second (the example: 1.25). Always.

## 4. How it gets into a game
The example needs 1.5 to 2 s a picture on a strong graphics card: never live. In a board game the camera stands still, and that is our luck.
| Way | How | Good for |
|---|---|---|
| **A. Code in the page** (closest to the example; our first choice when the camera moves or comes near) | our own shaders on the player's graphics card; while the table stands still the light adds up to film quality; phones get the same materials with cheap mirrors | wet, shiny, glowing worlds; no picture files at all |
| **B. Painted once** (first choice when the camera never moves) | the still set calculated offline, shipped as a picture with depth; pieces live, in the same light. Our machines have no graphics card, so Blender's Cycles stands in for the example's renderer | worlds full of small things; weak phones |
| **C. Short film** | 2 to 5 s for a great moment, by A, by B or by Flow from our own first and last picture | at most three in a game; may be skipped |
What differs from a film, always: the camera stays (law 1), every space, number and piece can be read at 402x724, nothing is drawn at rest, reduced motion gets stills, no smear on anything I must read.

## 5. Check before you render (the example's `--check`, ours to build: `scripts/motion-check.js`)
Runs in seconds, without a picture: smallest gap between each pair of actors and to every wall; **worst jerk** of each actor with its time (its worst jolts fell more than fiftyfold); turning speed; hero and target always inside the picture; for us also: no figure in front of a number or of the space it must show, the line of text agrees with the hit list.
Long renders: finished pictures are kept and the next run goes on where it stopped; write to a side file, then rename; low priority; never two heavy jobs on one graphics card (that crashed the example's whole desktop).

## 6. Prompts
**The example's prompts word for word, round by round, what each one changed, and our four ready ones: `PROMPTS-FILM-LOOK.md`.** Every film look job starts from that page. In short: name place, time, weather, material, wear, how full, movement, feeling, and what does not matter; one picture first; one topic a round; say what you see and how it feels, not how to repair it.

**For Flow (ideas).** Form of a prompt: place and scale / the things / light / lens / material and wear / mood / what must not be there. One idea per picture. Add always:
`no text, no letters, no numbers, no logos, no known characters or brands`
Pictures for ideas: upright 9:16 for the phone, 16:9 for the laptop.

**The Great Crumb Robbery**
> Macro photograph of a handmade model railway at night on a hobby table. An old tin steam train with four wagons, side walls open like a doll's house, warm tiny bulbs inside. Small painted raccoon figurines with hats and sacks creep over the roofs, a cross orange cat figurine in a guard's uniform in the first wagon. Flocked grass, plaster rock with brush marks, a desk lamp as the moon, a huge coffee mug far out of focus. Shallow depth of field, a little dust in the light, chipped paint. Funny and cosy.

**Redline Rally**
> Low aerial view of a street circuit at night in heavy rain. Six small vintage racing cars with mud and worn paint, glowing tail lamps. Wet asphalt mirrors neon signs and warm windows, puddles with rings, spray behind the wheels, lit fog between old houses, a full grandstand under umbrellas. Long lens, cinematic, tense.

**Pancake Derby**
> Food photograph of a sunny breakfast table. Five fluffy pancakes with thin legs and silly faces, each with another topping: blueberry, strawberry, matcha, lemon, chocolate. They ride on each other's backs in a wobbly stack along a round track of toast slices around a teal coffee pot. Golden syrup, melting butter, steam, morning light through a window, crumbs everywhere. Mouth-watering, very funny.

**Dome Sweet Dome**
> Close photograph of an old souvenir snow globe on a messy desk. Inside a tiny moon colony of painted tin toys from the 1960s: domes, rocket, greenhouse, a grinning wind-up robot, many smiling colonists. One dome is cracked and five colonists float away waving. Moon dust as snow, brass foot, lamp light, scratches on the glass. Dry black humour.

**A great moment (frames to video).** Take OUR table picture as first AND last picture (ask the coordinator for it), 9:16:
> The camera does not move. The cat pushes the wagon door open, the raccoons jump in fright, scramble up the ladder and squeeze together on the roof. The wagon rocks and settles. Dust in the lamp light. Real weight, stop when everything is still again.
Good only if the first and the last picture really match and nothing in the set has changed; else Blender makes it.

## 7. Flow: what for, and how it comes to us
Ideas (world, light, material, faces), title films, and great moments between two pictures of ours. Never boards, spaces, cards, numbers, text, or anything that must look the same twice.
- Best way for the owner: send the picture or clip in the chat with the game's name and one sentence. Finished art with a slot name goes the old way (`ART-HOWTO.md`, `assets-inbox/`).
- Idea pictures are reference only: not in the repo, not on the site, never traced one to one. Never feed photos or scans of a printed game into Flow.
- A clip that goes into a game: cut, sound off, under 1.5 MB, listed in `credits.html`.
- Open, look it up at Google before a game with such a clip is SOLD: the commercial terms of the owner's plan. Several sites say every clip carries an invisible mark; a visible mark may have to be switched off.

## 8. What we know so far (28 Dec; details, faults and numbers: skill `wiki/10-what-we-learned.md`)
- Best so far: Overdrive's brick street, Redline's close-up in the rain, Nightrun's bosses, the model railway.
- Moving camera or endless world = code. Camera that never moves = Blender set. Nothing in between.
- The owner's own drawing is the model: trace its plates and outline first; free invention gave smooth tubes.
- Choose the colour of danger and the warmest thing (my piece) before anybody builds a sign.
- Look at the RUNNING page, not only at stills; `node --check` after every merge.
- Beauty does not replace choices: count the real choices per minute first.
- Not known: speed on the owner's phone and laptop. Test pages with a read-out: `games/test/` (`scripts/make-test-pages.py`).

- Never "realistic" or "film quality" in a brief: name the technique, one at a time, same view before and after (`wiki/12-words.md`, the ladder).

**Added 28 Dec, afternoon (second wave, details `wiki/10`):**
- Several workers on one game: one file each, one of them owns the light, a joiner at the end who plays it all together. Border pieces are written down before the start.
- Look over a finished game: change the shared shader pieces once (Overdrive: about +5 % for the whole city).
- Hand-in of every look job: before beside after at 402x670, speed before and after, a test with the same dice, list of the owner's props that must still be there, the weakest point first.
- Press every action and look at .05, .15 and .3 s: wave, shield, trail must be seen.
- One landmark a place; the way to go louder than the scenery; light of the fight on walls and ground.
- **Page 13** has two complete six-step ladders and the way a whole game was made (grey first, chaser that watches the player, one moment at the end): every new look brief names its step from there.
- **Page 14**, speed: over half of a picture goes into the surfaces one sees, so draw a smaller picture and enlarge it sharply first; full detail near, cheap stand-ins far; a city lives from drivers with habits and things that react.
- **Every link is in** `knowledge/sources/README.md`: what we learned, how far it was read, where it is used.
- Before a sale: look for real makers and protected names in models.

## 9. Next steps, in this order
1. Owner's numbers from `games/test/` (`?fps=1`) -> budgets in `wiki/7`. Still missing; every speed so far is software only.
2. Owner's notes on Nightrun's grey film by picture number; yes or no to the warm ship (`warm.jpg`) and the new movement (`?act=1`).
3. Grey films: Overdrive race (in work), Hoardbreakers (first one there), Rumpus Cup (one knock), Redline (one overtaking).
4. Overdrive: all parts together (in work). Hoardbreakers: join cave, figures, movement, moments.
5. The ladder (`wiki/12`) for ambient occlusion where it is missing: Overdrive, Rumpus Cup, Hoardbreakers.
6. Wear that is seen at play size; entrances and ends of 3 to 6 s.
