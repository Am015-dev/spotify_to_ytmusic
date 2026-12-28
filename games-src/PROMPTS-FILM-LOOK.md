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
