# Reference: the prompts of the example, word for word, and ours made from them
Source: README of github.com/ezjones/cab-9-chase (MIT, copyright 2026 Ez Jones), read 28 Dec. The author says the prompts are trimmed and typos fixed; "[...]" is theirs. Pictures of every round: its `docs/` folder.
Use: every film look job starts from this page. The worker's brief quotes the prompt of its round and hands in what that round asks for, no more. Why it works and how it is built: `PLAYBOOK-FILM-LOOK.md`.

## Round 1: the world
> Make a 3D city in C++ with flying cars and a cab flying around at night with rain and realistic shaders, PBR materials, dense buildings and geometry and lots of traffic on the ground, rusty cars. Camera follows the cab as it flies in the city and around the buildings at fast speed. Motion blur, frantic chase with camera shake.

> Build it but run it on the Windows side. Doesn't have to be realtime.

Then: one image before anything else was rendered, after it a rough draft of the whole clip.
**What is in it:** tool (C++) / place (city) / hero (cab) / time and weather (night, rain) / quality (realistic shaders, PBR) / how full (dense, lots of traffic) / wear (rusty) / camera / speed / feeling (frantic) / what does NOT matter (realtime).
**Ours, round 1** (fill the brackets, send as it is):
> Make [the table of GAME] in our own code for the browser: [place], [time and weather], realistic shaders, PBR materials, dense [things around the table], worn [pieces]. The camera stands still over the table; all [spaces, lanes, numbers] exactly as the game has them and readable on the phone. [Hero piece] is the warmest thing in the picture. [Movement: who does what], [feeling]. It may take [two seconds] until the picture is perfect. Show me one image first, laptop size, then a rough draft of one whole turn.

## Round 2: the movement
> Render quality is good, only problem is the camera. It stays always behind the car like a videogame, we want it to feel more cinematic. [...] Also cop cars don't feel like they are chasing the car, they appear in sync and they don't try to fight or stop the car. They also hitch or are jumpy during turns.

> Render a grayscale render without effects so I can preview it and then we can iterate on it. Print frame numbers on it when rendering so I can comment.

**What came of it:** steering by formula was thrown away for a written chase, police with their own attacks; the worst jolts became more than 50 times smaller.
**What is in it:** praise first / one problem / a comparison everybody knows ("like a videogame") / what the others should WANT (chase, fight, stop) / a fault seen (jumpy in turns) / a cheap preview to talk about.
**Ours, round 2:**
> The picture is good, only the movement is not. [Piece] moves like [comparison]. The rivals do not feel as if they [want what: block, push, flee]. They [fault: start together, jump in corners]. Render it in grey without effects and print the picture number, the second and the name of the moment on it, so that I can comment.

## Round 3: weight, hits
> Overall it is better, just need to add more weight to the car movements. Now they turn too quickly without effort.

> We will also have to add realistic sparks when cop cars hit the cab. Also when the cop cars hit the cab add a realistic camera shake.

**What came of it:** mass, soft suspension, braking for corners; fastest turning from 149 to 86 degrees a second; the film grew from 30 to 37.5 seconds, because everybody drove slower.
**Ours, round 3:**
> Better. Now give it weight: [piece] [turns, lands, falls] too quickly without effort. When [A] hits [B], add realistic [sparks, crumbs, splash, dust] from the real point of the hit. Shake only in the short film, never over the table.

## Round 4: the end
> Render it

It crashed after 281 pictures (two heavy jobs on one graphics card), was split and went on where it had stopped.
**Ours, round 4:**
> Render it. Phone and laptop, keep finished pictures, go on after a stop. Then show me before and after side by side, the size, and pictures a second.

## Round 5: the name
From `3dcity` over Neon Rain Chase to "something cooler", "something cab related", and at last a name with the hero in it. Ours too: the hero or the joke is in the name.

## Ready to send, round 1, for our games
**Redline Rally**
> Make the night circuit of Redline Rally in our own code for the browser: an old town in heavy rain, realistic shaders, PBR materials, dense houses with lit windows and neon signs, full stands under umbrellas, rusty and muddy vintage cars. The camera stands still over the track; all spaces, lanes and corner numbers exactly as the game has them and readable on the phone. My car is the warmest thing in the picture. Six cars brake, lean and slide through the corners and fight for the inside, tense. It may take two seconds until the picture is perfect. Show me one image first, laptop size, then a rough draft of one whole turn.

**The Great Crumb Robbery**
> Make the train of The Great Crumb Robbery in our own code for the browser: a model railway on a hobby table at night, one desk lamp, realistic shaders, PBR materials, dense trees, houses, tools and dust around it, chipped enamel wagons lit from inside. The camera stands still in front of the train; every wagon, inside and roof, exactly as the game has them and readable on the phone. The raccoon whose plan runs is the warmest thing in the picture. They climb, grab, bonk and flee from a cross cat, clumsy and heavy, funny. It may take two seconds until the picture is perfect. Show me one image first, laptop size, then a rough draft of one whole round.

**Pancake Derby**
> Make the race track of Pancake Derby in our own code for the browser: a breakfast table in the morning sun, realistic shaders, PBR materials, soft light that shines through syrup and jam, dense crumbs, plates, steam, half eaten things. The camera stands still over the table; all 16 slices of toast exactly as the game has them and readable on the phone. The top pancake of a stack is the warmest thing in the picture. They hop, land on each other and wobble with real weight, two waffles walk backwards, silly. It may take two seconds until the picture is perfect. Show me one image first, laptop size, then a rough draft of one whole leg.

**Dome Sweet Dome**
> Make the snow globes of Dome Sweet Dome in our own code for the browser: an old desk in lamp light, realistic shaders, PBR materials, scratched glass that bends the light, brass, painted tin toys from the 1960s, moon dust that falls, dense small things on the desk. The camera stands still; my globe large, the rivals' on the shelf, all buildings and counters readable on the phone. The robot is the warmest thing in the picture. Buildings snap in, crack and fall, colonists float off waving, dry black humour. It may take two seconds until the picture is perfect. Show me one image first, laptop size, then a rough draft of one whole round.

**Mainhattan Nightrun** (owner, 28 Dec: "would be appropriate for this style"; the closest of all our games to the example)
> Make a 3D Frankfurt in the year 2099 in our own code for the browser, with a courier ship flying between the towers at night in heavy rain, realistic shaders, PBR materials, dense buildings with lit rooms, neon signs, wet streets far below and lots of traffic in the air and on the ground, rusty delivery drones. The world rushes past, the play stays in one plane: my ship, the enemies and every shot are the brightest and sharpest things in the picture and always readable on the phone. Ships are heavy, they lean into every turn; hits throw sparks and light up the walls. Frantic, but never confusing. It must run live. Show me one image first, laptop size, then ten seconds of flight.

# After round 1 (28 Dec): what we asked, what we got, what to ask next
**What the comparison shows.** Our round 1 prompts named place, weather, material and wear as the example does, and the pictures came out well. Then we asked for everything at once (surface, models, movement, speed) and never sent rounds 2 and 3. The example's author gave one note a round, by picture number, on a grey film. That is what we do from now on.

## Words that worked in our round 1
- "after the owner's own picture, sheet with picture, model, phone size and outline side by side": models kept his design.
- "first still in 30 minutes, beside today's picture": nobody ran for hours in a wrong direction.
- "say measured or estimated": honest numbers.
- "a real clay film under a lamp on a table, NOT a render with a finger print pattern": naming the wrong picture works as well as naming the right one.
## Words that failed
- "film quality" alone: means nothing. Say which material, which lamp, what is worn, what it must not look like.
- "make all 28 enemies": the first ones were good, the last ones tubes. At most ten things a job, each beside its picture.
- "readable": say the size, the text, the grey values.

## Block for every brief (copy it)
> Start from skill film-look, pages 10 and 11: take our own code, do not write it again. Hero of the picture (warmest): [ ]. Colour of danger (used by nothing else): [ ]. It must NOT look like: [ ]. Hand in round [1 still / 2 grey film / 3 weight / 4 full film], nothing beyond it.

## Round 2, ready to send
**Nightrun**
> The picture is very good, now only the movement. Render 15 seconds of real play in grey without effects: my ship nearly white, enemies nearly black, shots as plain lines; picture number, second and name of the moment on it ("A DIVES", "B COVERS", "BOSS OPENS HIS PLATE"). Enemies must not feel like targets on rails: each kind wants something (dive at me, cover the others, flee when hit). Paths, hit boxes and timing are the game's and stay; what may change is how they lean into it, look at me, prepare a shot, are thrown by a hit. Phone and laptop.

**Overdrive**
> The picture is very good, now only the movement. Render in grey: a race start, one hard bend with a rival beside me, one wreck; number, second and name of the moment on it. The rivals drive like toys on a string: they should want the inside, defend it, make a mistake, squeeze me to the kerb. The camera follows like a videogame: let it fall back when I accelerate, swing out in the drift, duck in the jump, without ever hiding the road.

**Rumpus Cup**
> The clay is good, now only the movement. Render one match in grey, number, second and name on it. The figures hop like chess pieces: the attacker should want the raft, the holder should be afraid of it, the bench should follow every blow. Which picture is the funniest? Hold that one.

**Redline Rally**
> The night is good, now only the movement. Render one round in grey with all six cars. They move one after the other like pieces: brake late, look for the inside, give way, touch wheels. The one who overheats must be seen to have gone too far before the text says so.

**Crumb Robbery**
> The railway is good, now only the movement. Render one whole round in grey. Each raccoon has a plan that goes wrong: show the plan, the moment they notice, and the consequence, each at least a third of a second.

## Round 3, ready to send (after the notes on round 2)
> Better. Now weight: does it cost them effort? [heavy piece] turns, stops and falls too quickly; it should lean before the turn, squat before the start and rock once when it stops. [light piece] may be twice as quick. When [A] hits [B]: push, wobble, and [sparks, bricks, crumbs, splash] from the real point of the hit, all from the same row. Old beside new, same seconds, still grey.

## Round 4
> Render it in full: phone and laptop, 15 seconds of real play, and put the running page on the test pages with the read-out of pictures a second. My piece is the warmest thing in every picture. The world behind the play may smear, nothing in the play may.

## For the great moments (3 to 6 s, may be skipped)
> [Boss, podium, champion, last lap]: plan it to the second as rows: who, where, when, what they want. The camera may go round here, and only here. It starts from the exact picture of the game and ends in the exact picture of the game.

# The ladder prompt (28 Dec, from the owner's three links; table of words: skill `wiki/12-words.md`)
> Improve how [GAME] looks, one technique at a time, in this order: [detailed geometry on ...], [noise and roughness on ...], [ambient occlusion where ... stands on ...], [volumetric light from ...], [reflections on ...], [bloom only on ...], film curve last. Each one gets its own switch. After each: same place, same second, before beside after, how many milliseconds it costs, and what I can see now that I could not see before. If I cannot see it at play size, take it out again. Never write "realistic".

**The same as six separate prompts** (third link: one prompt, one technique, one place; check the picture before the next):
1. Give [the main figure] its real shape: [parts one would notice]. Nothing else changes.
2. Put [bare rock, worn metal, wet stone] on [the exact place]. Nothing else changes.
3. Put dark contact where [things] stand on [ground], and one sun with soft shadows.
4. Low [warm, cold] light from [side], and haze in the air between [near thing] and [far thing].
5. Let [water, road, floor] move and mirror the light.
6. Glow only on [lamps, fire, shots]; film curve last.
(Our own wording and order; the film's prompts could not be read. Its steps 2 and 5 were seen: material on the cliffs, clouds.)

**Form of a step, as read in the films' pictures:** `[technique]: [verb] [exact place]`. Read there: "Ambient occlusion: shades every corner", "Volumetric fog: fills the canyon with dust", "Detailed geometry: swaps plain boxes for a real street", "PBR materials: put bare rock on the cliffs". Ours in the same form:
- Overdrive: "Ambient occlusion: darkens every joint where a brick meets the road." "Planar reflections: put the tail lamps of my car into the wet tiles."
- Hoardbreakers: "Volumetric light: lets the torch fill the cave with dust." "Ambient occlusion: sets every paper figure firmly on its tile."
- Nightrun: "Volumetric fog: lifts the towers off each other, three rows, one paler than the next."
- Rumpus Cup: "Water caustics: dance on the pond under the raft."
Order inside a job: the LARGEST surface of the phone picture first (road, water, ground), then the hero, then the rest.

# Before and after every look job (28 Dec, from two complete prompt guides: skill `wiki/13-step-prompts.md`)
> FIRST: Play, controls, camera, rules and saves stay exactly as they are. Change only what I name. After each change take a picture at 402x670, look at it, repair what looks wrong, then report.
> LAST: List the milliseconds of every effect, dearest first. Bring the dearest down (half size, fewer steps, fewer lights, worked out once and kept) with no change one can see. Then tell me what still looks computer made, and repair that first.

## Notes that work after a draft (from the space battle article, told in our words, 28 Dec; wiki page 16)
- Grey first: "Draw it in grey, with the picture number printed on it, so I can judge the movement first."
- Weight: "The main ship moves too quickly, it needs more weight. Let the camera fall behind now and then. Shake only when something bursts beside the picture."
- Surface: "Up close it looks flat and like plastic. More shape in the plates, uneven shine, wear at the edges and at the engines."
- Fire: "It looks like a sticker. Here is a picture: thick smoke in round lobes, fire only in the cracks."
- Size: "Let it break into several large pieces, slowly, because it is huge."
- Too much: "Around picture 637 I see swarm, shots and blasts at once. Keep one."
- Cuts: "108 goes, 114 longer, 480 one second longer."
- The answer we want back: every note one by one: done, how, and what is still not good enough.
