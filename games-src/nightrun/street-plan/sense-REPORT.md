# SENSE: the street makes sense, one look one job (28 Dec, evening)
**Result: better, goal NOT reached.** Asked for: 7 on all four marks in both looks. "I know what to do" and "I can tell things apart" are there. "The world makes sense" and "I want to play on" are not.
Look at it: `?street=new`. Not published, nothing built into `games/`.

| Marks (know what to do / tell apart / world makes sense / play on) | 3D look | classic look |
|---|---|---|
| before | 7 / 6 / 4 / 5 | 7 / 7 / 4 / 6 |
| round 1 | 7 / 6 / 4 / 5 | 7 / 7 / 6 / 6 |
| round 2 | 7 / 7 / 5 / 6 | 8 / 7 / 6 / 6 |
| **round 3 (kept)** | **8 / 7 / 6 / 6** | **7 / 7 / 5 / 6** |

One stranger per look and round, six in all, everyone new. One person's mark swings by about 1, so round 2 and round 3 are equal in sum (52 each). Round 3 stays because it has the best 3D marks and the fix for fights that never ended.

## Why it stops at 5 to 6 (what all three rounds have in common)
1. **Nine stills hide what the game answers.** "Can I stand on it, does it block me" is asked of every bin and stall behind the kerb; a player finds out in a second. "Similar street, one enemy at a time" is a fair point about the game itself.
2. **Two kinds of art side by side.** The owner's painted figures and car beside houses, stalls and train drawn by code (mine) or blurred by the 3D look. Texture, light and dirt helped (round 3), three of the last four strangers still say "pasted on". Needs painted pictures: shop front, market stall, scaffold, train, one barrier seen from the side.
3. **The road is one flat strip.** Every place now has its own houses and ground, but plays the same. "Play on" needs a different layout per place (height, real cover, foes from both sides): new content, not look.

**Next step I propose:** the owner's art prompts for the five pictures in 2, then one place (building site) with its own layout, then the strangers PLAY it or see a film strip instead of nine stills.

## What changed
- **On the road** stand only: striped barrier (jump), red barrel (EXPLODES), gold crate (LOOT), pick-up. 29 solid things became 7. Bins, boxes, machines stand small and dark behind the kerb. Not used in this street any more: drone, police lamp, hologram, beacon, small steel doors (still in the other streets).
- **Barrier:** one hurdle from kerb to edge with its shadow, drawn before and behind the hero by depth. Before, four heaps always behind him.
- **Words** in one place under the way at the top, never over hero or thing; the boss's words too. A thin dashed arc shows the leap.
- **Signs** hang on the houses below the top bar.
- **Places:** shops, garage, scaffold and sand, market stalls and cobbles, zebra and traffic lights, platform with clock and train.
- **Story in one line:** "Your ledger proves the city's debts are fake. It is locked. The key is in the station." At the end the door opens and he holds the key.
- **Reward:** the last foe of a fight leaves the prize, one line says what was won and which place is next; the bar shows the places as dots.
- **Panel:** hearts, gun, BOMBS with its key instead of dots, "x0" and a pink bar (the bar's boost is off here).
- **People:** the fallen lose the red line and fade; the beaten boss lies down (he froze like a statue); enemy shots are slim tracers and vanish behind the hero; a gap between the hero and big men.

## Rules changed (only with the switch)
| What | Old -> new | Why |
|---|---|---|
| dog, blade fighter (owner's art, were switched off) | one each, at 5080 and 6480 | "nine moments look alike"; the dog gives the jump a second use |
| shots at the dog | drop to his height | they flew over him, he could not be hit |
| shot at a foe right before the muzzle | starts in front of him | it started behind him: holding fire never ended the fight |
| pick-ups | lie on the road -> left by the last foe; one heart more after 5350 and one after 6480 | reward for a fight won |
| barrels | 3 -> 4, beside the gunmen | a use |
| fever boost | off | a bar nobody understood |
| hero before the boss | cannot walk to the door | he stood at "0 m" and nothing happened |

Damage and hit points are untouched.

## Robots, 10 runs each, final rules
| Robot | Laptop 1280x720 | Phone 402x670 |
|---|---|---|
| fire and walk right | 0 | 0 |
| random | 0 | 0 |
| good robot (median 119 s / 121 s) | **9** | **10** |

The good robot in the 3D look, very last state: also **9** and **10**. Honest note: of nine whole 3D runs played with pictures during the work three were lost (other dice, two of them before the last rules), so it may be a little harder than the table says. The classic table was made before the last drawing changes (sign height, book, colour when hit, a label). The good robot learned the two new foes. Not measured again: the good robot without one single action.

## Checked
- `qa/people-same-rules.js`: passed. `qa/world-test.js`: passed, both looks, laptop and phone. It now expects exactly 7 solid things (before: more than 20).
- Phone 402x670 looked at in the final state, both looks. The word STATION on the door is still cut by the top bar there.
- `qa/stranger-sheet.js` changed: it now draws the last .8 s before each picture (before, 12 s of hits burst into one picture and every fall stood at its first instant), `key` = the moment he has the key, `SEED` = the dice. I used dice 12240 for both looks because in the first 3D sheet the robot lost; the strangers saw won runs.
- Not measured: real phone, real graphics card, a person playing.

## The strangers, word for word
Six fresh helpers (sonnet), each only one sheet and the seven questions, told to ignore project notes (I cannot prove they had none). Left out below: file paths in their closing lines.

### Round 1, stranger A, 3D look (`sense-r1-new.jpg`): 7 / 6 / 4 / 5
> **1. Who, where, what for**
> You are "the courier". You're walking right to a station door (218 m at the start) to get the key to "the ledger". Picture one says so. I have no idea what the ledger is, why it matters, or who the enemies work for. The last picture says you have the key and must now find the ledger.
>
> **2. Things in the street** (stand / hide / shoot / pick up / hurt)
>
> | Thing | What I can tell |
> |---|---|
> | Striped barrier | Jump over it (the dashed arrow says so). Stand on, hide behind, shoot, hurts: no idea |
> | Gold crate | No idea on all. Looks like loot or something to break |
> | Red barrel | Seems shootable and exploding (flash on it). The rest: no idea |
> | Dark metal box, grey bins and cabinets | No idea; they look like decoration |
> | Parked cars | Probably background. Can't tell if they give cover |
> | Lamp posts, banners, signs | Background, I assume |
> | Grey body lying down | A dead or downed someone; no idea if it can hurt or be used |
> | Grey seated or floating figure (Garage) | No idea: ghost, corpse or enemy not yet active |
> | Grey big man with a shield (Crossing) | No idea: looks like a defeated or switched-off enemy, but he is upright |
> | Hexagon "BOMB" | Pick it up |
> | "HEAR..." item and case (heart, probably) | Pick up, probably heals; the word is cut off |
> | Red bullets and shots | Hurt me |
> | Red outlined men | Hurt me; I shoot or punch them |
> | Red floor strips and dashed lines | Danger zone or line of fire, I guess |
> | Smoke puff | No idea |
> | Key and lit door | Pick up the key, walk through |
>
> **3. What looks wrong**
> - Area signs (SHOPS, GARAGE, CROSSING, STATION) are huge and float over the action. CROSSING is half hidden behind the grey man.
> - Cars are cut off, sit on the pavement and seem to hover. They're a different scale from the people.
> - Barriers stand tilted steeply, like stairs or a ramp, not resting on the ground.
> - The ground is a mirror-like wet smear. Road, kerb and water look the same.
> - Grey figures look like unfinished art or glitches.
> - The big enemy changes from dark grey to white and pink with stars. I can't tell if it's the same character or a hit effect.
> - "HEAR" is hidden behind the player.
> - The STATION sign overlaps the door and the boss. In the last picture the key covers its letters, and the door opening is a flat yellow rectangle.
> - Thin unlabelled lines and arrows on the floor look like debug drawing.
> - Boss health bar, hint text and signs pile up at the top.
> - Bullets fly at head height with no visible shooter in picture two.
>
> **4. Enemies, picture by picture**
> 1. None. The grey body on the ground looks dead.
> 2. No clear one. A red bullet comes in from off screen or the middle. The grey figure may be one.
> 3. Two red gunmen on the right.
> 4. One big white and pink brute, red outline, stunned, just left of me.
> 5. None clearly alive. The grey shield man behind the BOMB may be beaten or an enemy.
> 6. Big brute and one gunman on the right.
> 7. The Big Heavy boss, right of me, against the door.
> 8. The Big Heavy, now white, left of me.
> 9. None. The boss lies grey on the ground.
>
> **5. Ground and depth**
> The wet strip below the pavement kerb, where the yellow ring is. It looks like there is some depth, from the kerb down to the dark bottom edge. The red strips sit at two different depths, which suggests lanes. I don't know if I can walk up and down or only left and right, or whether the pavement is walkable. The characters mostly stay on one line.
>
> **6. Marks**
> - (a) Know what to do: **7**. Walk right, beat things, get the key. The distance bar helps.
> - (b) Tell me, enemy, friend and thing apart: **6**. Yellow ring and red outline work. Grey figures and props are a muddle. I see no friends.
> - (c) World makes sense: **4**. The style is nice and moody, but sizes, floating signs and the floor don't hang together.
> - (d) Want to play on: **5**. The boss looks fun; the street looks empty and samey.
>
> **7. Five changes**
> 1. Make the ground solid and readable: a clear walkable band, clear kerb, weaker reflections, objects with proper contact shadows.
> 2. Make each object show what it does (cover, explosive, breakable, pickup, scenery), and fade or remove the grey figures.
> 3. Put area names small or on real shopfronts, never over fighters or pickups.
> 4. Fix scale and placement of cars and barriers so they stand on the ground at human size.
> 5. Give the places real differences (Garage, Market, Building site and Crossing look like the same street) and say in one line what the ledger is and why I want it.

### Round 1, stranger B, classic look (`sense-r1-cla.jpg`): 7 / 7 / 6 / 6
> **1. Who, where, what for**
> I'm "the courier", a hooded person with a backpack and a pistol. I'm heading right, about 218 m to the Station door, to get "the key to the ledger". What the ledger is or why I want it: no idea. The goal also muddles. First the key is "behind the station door", then I beat a big man to get the key, then I still have to "find the ledger".
>
> **2. Things in the street** (guesses from the pictures)
>
> | Thing | Stand on | Hide behind | Shoot | Pick up | Hurts me |
> |---|---|---|---|---|---|
> | Striped barrier | no idea, the arrow says jump over | maybe | no idea | no | maybe, if I walk into it |
> | Gold crate | no idea | maybe | probably, it looks like loot | no idea | no idea |
> | Red striped barrel | no | maybe | probably, it likely explodes | no | probably, if it blows |
> | Grey lying bodies | no idea | no | no | no idea | no |
> | Grey sitting or falling figure (picture 7) | no idea | no | no idea | no | no idea; it looks dead or like a statue |
> | Purple cars | no idea, they look like background | no idea | no idea | no | no |
> | Dark bins, boxes, machines | no idea | no idea | no idea | no | no |
> | Heart item and medical case | no | no | no | yes | no |
> | Red bullets | no | no idea | no idea | no | yes |
> | Red floor strip | yes, but get off it | no | no | no | yes, an attack is coming there |
> | Red warning triangle | no | no | no | no | a warning |
> | Ring with a triangle (picture 3, top) | no idea | no | no idea | no | probably, a bomb or drone |
> | Small pink-purple glow by my feet (picture 7) | no idea | no | no | maybe | no idea |
> | Station door | walk into it | no | no | no | no |
>
> **3. What looks wrong or odd**
> - In picture 8 the word "HEART" is cut off to "HEAR" behind my character.
> - The label "HEART" sits over what looks like a medical case or small gadget, not a heart.
> - In picture 8 stars or sparks clash with the boss health bar and the "HE IS OPEN: SHOOT" text.
> - In picture 5 the enemies and my muzzle flash pile into one blob. I can't count them or see who is hit.
> - In picture 5 the warning triangle covers the "CROSSING" sign.
> - The huge district signs float in mid-air and look like menu labels. They are louder than the enemies.
> - The gold crate is very bright and flat compared with everything else.
> - The cars sit on the pavement like wallpaper, and both have the same roof sign.
> - The distance reads 35 m in both picture 6 and picture 7, and the Station door only shows later.
> - Grey dead bodies look like stone statues.
> - There are small dark shapes in the sky (top corners, pictures 1 and 2) that I can't identify.
> - Bombs show "1", but I see no bomb used and no hint how to use it.
>
> **4. Enemies in each picture**
> 1. None alive. A grey body lies ahead of me.
> 2. None visible. A red bullet flies in from the right, so the shooter is off screen. There is a grey body.
> 3. Two red-outlined gunmen on the right, plus maybe the ringed thing above them.
> 4. One big brute on the right.
> 5. Right against me, just to my right. It looks like two or three overlapping.
> 6. One big brute on the right, behind the red barrel.
> 7. None alive that I can tell. A red bullet comes from the right, and there is a grey figure in the middle.
> 8. The boss ("BIG HEAVY") in the middle, to my left.
> 9. None. The beaten boss lies grey by the door.
>
> **5. Ground and depth**
> The wet road in the lower part, from the kerb down to the dark strip at the bottom. It looks about one character-height deep, so I assume I can move up and down a bit. The pictures almost always show me on the same line, so I'm not sure. I don't know if the pavement behind is walkable.
>
> **6. Marks**
> - (a) I know what to do: **7**. Go right, shoot the red ones, take the key.
> - (b) Me, enemy, friend, thing apart: **7**. The yellow and red outlines work well. Things are unclear, and I see no friends.
> - (c) World makes sense: **6**. The rain and street look good and consistent. Signs, crate and cars break it.
> - (d) Want to play on: **6**.
>
> **7. Five changes first**
> 1. Make objects readable: one clear look for cover, breakable, pickup and scenery.
> 2. Shrink the district signs or fix them onto buildings, so they don't compete with the action.
> 3. Stop enemies, flashes, warnings and text from stacking on each other, especially in close fights and the boss fight.
> 4. Tell one simple story: what the ledger is, and key, then door, then ledger, without contradiction.
> 5. Make the street feel less samey and empty: more varied places and enemies, and a station that really looks like a destination.
>
> This is from one still-image sheet, so movement and controls can't be judged.

### Round 2, stranger C, 3D look (`sense-r2-new.jpg`): 7 / 7 / 5 / 6
> **1. Who am I, where, what for?**
> A hooded person with a backpack, running right to a station. My "ledger" proves the city's debts are fake, but it is locked and the key is in the station. A "Doorman" guards it. I don't know my name or what a ledger is here (book, device?), or why the people in red want me.
>
> **2. Things in the street**
>
> | Thing | Stand on | Hide behind | Shoot | Pick up | Hurts me |
> |---|---|---|---|---|---|
> | Striped barrier | No, jump over (the dashed arrow says so) | No idea | No idea | No | No idea |
> | Gold "LOOT" crate | No idea | No idea | Probably, or touch it | Probably opens | No |
> | Body on the ground (picture 1) | No idea, maybe walk over | No | No idea | No | No idea, it has a red outline like a live enemy |
> | Purple car | No idea, looks like background | No idea | No idea | No | No idea |
> | Green dumpster | No idea | No idea | No idea | No | No idea |
> | Red barrel | No | No idea | Yes, probably explodes | No | Probably, if near |
> | Scaffolding, stalls, shopfronts, train | No, background | No idea | No | No | No |
> | Lamps, traffic lights, clock, signs, terminals | No | No | No idea | No | No |
> | Pink blob at my feet (picture 2) | No idea | No | No idea | Maybe | No idea |
> | Bomb and medkit (picture 5) | No | No | No | Yes | No |
> | Zebra crossing, cracks, drains | Yes | No | No | No | No |
> | Red bullets and red floor strips | n/a | n/a | n/a | n/a | Yes, I think |
> | Station door with key | No idea | No | No | Walk into it | No |
>
> **3. What looks wrong, odd or broken**
> - "BOMB" and "HEART" labels print on top of each other and read "BOMEHEART".
> - Dark enemy-like figures stand behind that pickup. I can't tell if they are dead, fading or waiting.
> - The dead or waiting enemy in picture 1 looks like a smear.
> - Enemies in shadow (picture 2) almost vanish into the car.
> - The barriers stand diagonally, at an angle nothing else in the flat street uses. They look pasted on.
> - The stall fronts, train and shop look flat and cartoonish next to the detailed, painted characters and car.
> - The train windows and doors are blank boxes, and the same train fills four pictures.
> - The "shops" window shows what looks like a bar chart.
> - The big white jump arrow is far louder than anything else.
> - Bullets are huge, and some look like floating icons. I can't tell whose a red one is or where it came from.
> - The health boxes and small grey text ("BOMBS 0", the time) are barely readable.
> - Background neon words are half cut and look like gibberish.
> - The boss health bar, stars, "HE IS OPEN" and his head all pile up.
> - The car is small next to the people, and the barrel and crate sizes feel arbitrary.
> - The score stays 6840 between pictures 7 and 8, then jumps to 11340. That may be fine.
>
> **4. Enemies in each picture**
> 1. None standing. One body or lying figure between me and the barrier.
> 2. One dark figure with a red edge, right of me, in front of the car. A red bullet is flying near my head.
> 3. Two gunmen on the right, firing, next to the barrel.
> 4. One big armoured brute just left of me, stunned (stars).
> 5. None that I am sure of. Two dim figures sit behind the pickups.
> 6. A big brute and one gunman on the right.
> 7. None.
> 8. The Doorman in the middle, stunned, left of me.
> 9. None alive. A dark fallen shape left of the door.
>
> **5. Ground**
> The wet grey road below the kerb. It looks like a shallow band, from about the kerb to just above the dark strip at the bottom, maybe two or three people-widths deep. The red lanes suggest I can move up and down, but I can't tell how far. I don't know if the pavement behind is walkable.
>
> **6. Marks**
> - (a) I know what to do: **7**
> - (b) Telling apart me, enemy, friend, thing: **7.** My yellow ring and their red outline work. Things and background are unclear, and I saw no friends.
> - (c) World makes sense: **5**
> - (d) Want to play on: **6**
>
> **7. Five changes, in order**
> 1. Make solid things look solid and different from scenery, with one consistent look and shadow. Right now I can't tell what blocks, covers or breaks.
> 2. Draw backdrops and street objects in the same style, perspective and scale as the characters, starting with the barriers, stalls and train.
> 3. Fix overlapping text and clutter: the pickup labels and the boss stack.
> 4. Make enemies and bodies read clearly. Live ones should be brighter against dark props, and dead ones should fade out with no red outline.
> 5. Make the ground and bullets readable: a clear walkable edge, smaller bullets that visibly leave a gun, and bigger HUD text.
>
> I judged from the one image only. It is still frames, so motion may answer some of the "no idea" points.

### Round 2, stranger D, classic look (`sense-r2-cla.jpg`): 8 / 7 / 6 / 6
> **1. Who, where, why**
> I'm a person in a yellow hooded jacket with a backpack. I'm walking right to the station door. I have a ledger that proves the city's debts are fake, but it's locked and the key is in the station. A "Doorman" boss guards it. I don't know who I am, who the enemies work for, or what happens once the ledger is open. I never see the ledger.
>
> **2. Things in the street**
>
> | Thing | Stand on | Hide behind | Shoot | Pick up | Hurts me |
> |---|---|---|---|---|---|
> | Striped barrier | no (the arrow says jump it) | maybe | no idea | no | no idea |
> | Gold "LOOT" crate | no idea | no idea | probably, to open it | its contents | no |
> | Purple car | no idea; looks like background | no idea | no idea | no | no idea |
> | Dumpster | no idea | no idea | no idea | no | no idea |
> | Red barrel with a flash | no | no idea | yes, probably explodes | no | probably |
> | White box with green cross | no | no | no | yes, health | no |
> | Street lamps, traffic lights | no | no idea | no idea | no | no |
> | Stalls, shop fronts, scaffolding, train, clock, cash machine or phone box | seem to be background | no idea | no idea | no | no |
> | Red bullet shapes | no | no | no idea | no | yes, I think |
> | Red floor strips with arrows | yes, but shouldn't | no | no | no | a charge is coming |
> | Red dashed and thin red lines | no idea | no | no | no | probably a line of fire |
> | Red "!" triangles | no | no | no | no | a warning |
> | Body on the floor | walk over it, I guess | no | no | no idea | no |
>
> **3. Wrong, odd or broken**
> - The dead or downed man in picture 1 is a faint red-edged smear. I can't tell if he is asleep, dead or about to get up.
> - The dark enemy in picture 2 floats above a shadow that is well below his feet. He looks like a ghost, or like part of the car.
> - The jump arrow in picture 1 starts in mid-air beside that body and ends on the road, not at the crate.
> - The barriers are drawn as slanted fences going into the screen. I can't tell what they block, or whether I can walk around them.
> - The crate and "LOOT" are cut off at the screen edge ("L" in picture 2).
> - The red bullets look like big icons or lipsticks, not bullets. Some have nobody visibly firing them.
> - In pictures 5, 7 and 8 the fighters overlap into one lump. In picture 5 a small enemy is hidden behind me and the explosion.
> - The "STATION" sign and boss sit on top of each other in picture 7.
> - "GUARD HIS FIST" floats across the train, and a second "GUARD" bar sits far from me.
> - The HUD text is tiny, especially the bombs, score and time.
> - The train has no wheels or platform. It reads as a painted wall that starts at street level.
> - "BUILDING SITE", "GARAGE" and "SHOPS" are floating labels, not signs that belong to the world.
> - The car is huge and flat against the wall, and the people's sizes don't quite match the doors and stalls.
> - "DASH THROUGH HIM" appears while the picture shows me shooting him.
>
> **4. Enemies per picture**
> 1. None alive. One body on the ground, ahead of me.
> 2. One dark figure to my right, in front of the car.
> 3. Two gunmen on the right, by the red barrel.
> 4. One big armoured brute to my right.
> 5. A big armoured one with a pink shield to my right, and one smaller one half hidden behind me and the blast.
> 6. A big brute and a red gunman, both to my right.
> 7. The Doorman, right in front of me, overlapping me, at the station door.
> 8. The Doorman, now on my left.
> 9. None standing. The Doorman lies fallen left of the door.
>
> **5. Walkable ground**
> It's the wet road, from the kerb line under the buildings down to the bottom kerb, above the black band. It looks about a third of the screen high, roughly two to three body widths of depth. The characters and red strips sit at slightly different heights, so I think I can move up and down, but nothing shows me how far. I'm not sure whether the upper pavement strip is walkable.
>
> **6. Marks**
> - (a) I know what to do: **8**. Go right, the distance counter and the on-screen prompts are clear.
> - (b) Telling me, enemy, friend and thing apart: **7**. The yellow ring and outline against red outlines work well. Dark enemies, overlaps and objects with unclear use pull it down. There's no friend to judge.
> - (c) The world makes sense: **6**. One consistent style and a good rainy mood, but flat backdrops, floating labels, odd barriers and weak depth.
> - (d) I want to play on: **6**. The boss and the ledger hook are fine, but the nine moments look much alike: same road, walk right, shoot.
>
> **7. Five changes, in order**
> 1. Stop fighters overlapping: keep a gap between me and big enemies, and fade or move signs that sit behind a fight.
> 2. Make every object's use readable. Solid cover, breakable and scenery should look different, and the barriers should be redrawn so I can see what they block.
> 3. Make enemies and bodies stand out from the background, with feet on their shadows and bullets that look like bullets and come from a visible gun.
> 4. Give each district real depth and its own ground (pavement, crossing, building-site dirt, platform), and attach the signs to buildings.
> 5. Make the HUD and prompts bigger, and put each prompt next to the thing it refers to, at the moment I need it.

### Round 3, stranger E, 3D look (`sense-r3-new.jpg`): 8 / 7 / 6 / 6
> **1. Who, where, what for**
> I'm someone in a brown hooded jacket with a backpack and a pistol. I'm heading right to the station door (218 m counting down). I have a locked ledger that proves the city's debts are fake, and the key is in the station. I don't know who locked it, who is after me, or what happens once it's open.
>
> **2. Things in the street**
>
> | Thing | Stand on | Hide behind | Shoot | Pick up | Hurts me |
> |---|---|---|---|---|---|
> | Striped barriers | no idea (the dashed arrow in picture 1 suggests I go round or jump) | no idea | no idea | no | no idea, probably blocks me |
> | Gold LOOT crates | no idea | no idea | probably (to open) | maybe what drops | no |
> | Bodies on the ground | looks walkable | no | no idea | no idea | probably not |
> | Purple car | no | maybe | no idea | no | no |
> | Black dumpster | no | maybe | no idea | no | no |
> | Red barrel (picture 3) | no | maybe | maybe it explodes, no idea | no | no idea |
> | HEART item (looks like a small canister) | walk onto it | no | no | yes | no |
> | Market stalls, shop stands | no | no idea | no idea | no | no |
> | Lamp posts, traffic lights, metal boxes | no | no idea | no idea | no | no |
> | Red arrow strip (picture 6) | don't, it's an attack warning | no | no | no | yes, probably |
> | Red bolt | no | no | no | no | yes |
> | Station door | walk into it | no | no | the key is there | no |
> | Train | no idea, looks like background | no | no | no | no |
>
> **3. What looks wrong or odd**
> - In picture 6 the sword enemy and I are drawn on top of each other, so I can't tell who is who.
> - "THE DOORMAN" name and stars sit on top of the health bar, and it's cramped with the "HE IS OPEN" text.
> - The HEART doesn't look like a heart.
> - The barriers are drawn at a different angle from the street and look pasted on.
> - The loot crates are huge, bright and flat, with a different finish from everything else.
> - The car, crates and some props look like stickers on the pavement, and I can't tell if they're in my way.
> - Section names (SHOPS, MARKET, CROSSING, STATION) float like UI boxes, and one covers an enemy or me in picture 6.
> - Bodies lie around before I've done anything, and they are dim and easy to mistake for things.
> - Background shop names are cut off or gibberish.
> - The strong reflections look like a second person under the road.
> - The last picture says "open the ledger", but I see no way to do it.
> - The small grey text (bombs, time) is hard to read.
>
> **4. Enemies, picture by picture**
> 1. None standing. One body lying by my feet.
> 2. None. A body lying behind me.
> 3. One on the right, red outline, shooting and being hit.
> 4. One big white armoured one on the left, being hit.
> 5. None alive that I can tell. A dead soldier lies behind the heart, and there is a dim green figure behind me that I can't judge.
> 6. One with a sword, right, overlapping me.
> 7. None.
> 8. The Doorman, centre.
> 9. None alive. A big body lies left of the door.
>
> **5. Ground and depth**
> The wet grey road and pavement band, from below the white kerb down to the dark strip at the bottom. It is about two to three body-widths of depth, roughly the lower third of the screen. I can apparently step up and down (the ↑ ↓ hint). I don't know whether I can go onto the light kerb or how far down I can really go.
>
> **6. Marks**
> - (a) I know what to do: **8**. Distance, arrow and short instructions are clear.
> - (b) Telling me, enemy, friend and thing apart: **7**. The yellow and red outlines work, but it fails when we overlap, and bodies blur into scenery. I saw no friends.
> - (c) World makes sense: **6**. Mood and light are good, but the props look pasted on and their sizes and angles don't agree.
> - (d) I want to play on: **6**. It looks nice, but it seems to be walk right and shoot one enemy at a time, on a similar street each time.
>
> **7. Five changes, in order**
> 1. Never let an enemy and me overlap unreadably: keep a gap, or fade whoever is in front.
> 2. Make all street props one perspective, scale and lighting, and make it obvious which ones block me or give cover.
> 3. Give more to do per screen: several enemies at once and real use of cover. The empty stretches feel like jogging.
> 4. Clean up the boss display, with name, health bar and hint on separate lines.
> 5. Make pickups and bodies read at once: a real heart shape, and bodies that fade or clearly look dead.
>
> These are stills, so I couldn't judge movement, timing or controls.

### Round 3, stranger F, classic look (`sense-r3-cla.jpg`): 7 / 7 / 5 / 6
> **1. Who, where, why**
> I'm a person in a brown hooded jacket with a backpack, walking to the station door. I have a ledger that proves the city's debts are fake. It's locked and the key is in the station, so I get the key and open it. That's clear, but only from the text. I have no idea who I am by name or who wants to stop me.
>
> **2. Things in the street**
>
> | Thing | Stand on | Hide behind | Shoot | Pick up | Hurts me |
> |---|---|---|---|---|---|
> | Gold "LOOT" crate | no idea | no idea | probably, to break it | what's inside, probably | no |
> | Striped barrier or fence | no idea (the dashed arrow says jump it) | no idea | no idea | no | no idea |
> | Red barrel "EXPLODES" | no idea | no, bad idea | yes | no | yes, if I'm close |
> | Bodies lying down | walk over, I think | no | no idea | no idea | no |
> | Parked flying car | no idea, looks like background | no idea | no idea | no | no |
> | Bin, stacked boxes | no idea | no idea | no idea | no | no |
> | Shop stalls, stalls with awnings | no | no | no idea | no | no |
> | Gunmen with red outline | no | no | yes | no idea | yes |
> | Robot "dog" | no, jump over it | no | yes | no | yes |
> | Big armoured man and the Doorman | no | no | yes | no | yes |
> | Small suitcase behind me in picture 8 | no idea | no idea | no idea | no idea | no idea |
> | Red stripes on the ground | walking there looks unsafe | no | no | no | yes, I guess |
> | Traffic lights, lamps, clock, signs, train | no | no | no idea | no | no |
>
> **3. What looks wrong or odd**
> - The barrier is drawn as a slanted fence running into the depth of the street. I can't tell if it blocks me, or if I jump it or go round it.
> - The bodies look like dead enemies from a fight I never had. In picture 1 one is there before anything happens. They're faint and could be trash or a pickup.
> - The dog is a small grey lump. I wouldn't know it was a dog without the text. "Jump over" it, but I'm shooting at it.
> - The LOOT crate is very bright and flat next to the muted world. It's huge, about half my height or more, and it floats on the back edge of the pavement.
> - The floating labels (SHOPS, FOOD MARKET, CROSSING, STATION, EXPLODES, LOOT) look like a debug or tutorial layer.
> - In picture 6 the warning triangles cover the STATION sign, and the gunmen overlap into one red mass.
> - The Doorman's health bar is a fat red slab across the screen. The tiny "GUARD" bar is unexplained, and there's a stray white block by "GUARD HIS FIST".
> - The "shield" arc in picture 8 looks like a giant blade or a banana.
> - The train has people in the windows that look like cut-outs, and it sits right behind the pavement with no platform.
> - The shops are tiny kiosks and the doors are small or absent. The station is one narrow lit doorway.
> - The HUD takes a lot of the top. Score and time are tiny. "BOMBS 0" doesn't say how I get bombs.
> - The red and white enemies look like a different, pinker art set from the street.
>
> **4. Enemies per picture**
> 1. None. There is a body on the ground.
> 2. None.
> 3. One gunman on the right, facing me, getting hit. A body lies beside them.
> 4. None. There is a body and the barrel.
> 5. One, the dog, in the middle right. Bullets on the far right may be mine.
> 6. Three gunmen on the right, bunched.
> 7. A big white armoured one and a smaller red one on the right.
> 8. The Doorman, on the right, right in front of me.
> 9. None.
>
> **5. Walkable ground**
> It's the wet grey or brown strip in the lower half, from the kerb line under the shops down to the dark edge at the bottom. It looks about one road wide, maybe two or three body-widths of depth. I don't know if I can move up and down in it. I'm at nearly the same height in every picture, so it could be a single line. The yellow ring under me and the red lanes hint that depth matters.
>
> **6. Marks**
> - (a) I know what to do: **7**. The distance, arrow and prompts are good.
> - (b) Me, enemy, friend and thing apart: **7**. Yellow me and red enemies work. Scenery versus usable objects is weak, and I saw no friends.
> - (c) World makes sense: **5**. The mood and rain are consistent. Scale, depth, and labels and crates pasted on top are not.
> - (d) Want to play on: **6**. The boss and ledger hook me a bit, but the middle looks like the same walk with new signs.
>
> **7. Five changes**
> 1. Make it obvious what is solid. Give barriers, crates, car and bins shadows and footprints on the walking floor, and a consistent behaviour for each.
> 2. Remove most floating name signs. Put the signs into the buildings.
> 3. Redraw the dog so it reads as a dog, and bigger.
> 4. Shrink and tone down the LOOT crate and put it properly on the ground.
> 5. Make each area look and play differently (layout, cover, height), not the same flat road with a new backdrop.
>
> I opened nothing else and ran nothing.
