# WAY: where to, why, what next; every action needed (28 Dec)
**Result: much better, not done.** Strangers' marks 7 / 6 / 4 / 5 and 7 / 7 / 4 / 6; the plan asks for 7 on all four. Before: 2 / 2 / 3 / 2 and 3 / 3 / 2 / 3.
Look at it: `?street=new` (both looks; WORLD, PEOPLE and WAY are joined).
Pictures: `after-new.jpg`, `after-cla.jpg` (exactly what the strangers saw), `way-phone.jpg`, `way-first-seconds.jpg` (one picture per second, after the last fixes).
Files: `parts/street/way-new.js`, one line in `parts/build.py`, `qa/street-way.js` (robots), `WHOLE=1` in `qa/stranger-sheet.js`, `qa/world-test.js` (knows my barriers and door now).

## What the player gets
- **Goal:** one line at the start ("You are the courier. The key to the ledger is behind the station door. Get it."), then metres, arrow and bar always at the top. Arrow pale = fight first; moving = the way is free. At the end: big man down, "The door is open. Walk in.", "You have the key."
- **First enemy** after 1 to 2 s. Then one new thing at a time, every 3 to 10 s for the good robot (the plan says 20 to 25; a person is slower, not measured): shoot, jump, punch, step aside, guard, bomb, dash. One white word at the thing itself (with the key on a computer; on the phone the button lights up), gone once it worked.
- **13 stops by place, not by clock.** A fight holds the camera until it is won. A good robot needs 92 s (laptop) and 97 s (phone).

## Three robots, whole street, 10 runs each: how many arrived
| Robot | Laptop 1280x720 | Phone 402x670 |
|---|---|---|
| holds fire and walks right | 0 | 0 |
| random presses | 0 | 0 |
| right action at the right enemy (0.2 to 0.35 s late, misses 1 in 8) | **9** | **10** |

The first robot never gets past the first barrier. One that also jumps falls to the first two runners (0 of 10, laptop). Its ten runs are nearly the same run, so count them as one.

**Is each action needed? The good robot without that one action:**
| Without | Laptop | Phone |
|---|---|---|
| guard | 0 | 1 |
| dash | 0 | 7 |
| step aside | 0 | 0 |
| bomb | 2 | 8 |
| punch | 6 | 8 |
| jump | cannot pass the barrier | same |

On the phone dash, bomb and punch help but are not yet needed.

## Numbers changed (only with the switch)
| What | Old -> new | Why |
|---|---|---|
| runner's hit points | 4.2 -> 10, one punch fells him; crouches at 120 (210), for .75 to 1.4 s (.75) | the punch is the answer, not the gun |
| punch | carries Kai up to 90 to the foe (0) | it missed although the figures touched |
| gunman | 2.7 -> 12 hit points, reloads in 1.3 s (3.1), line fixed when he aims | stepping aside must matter and must work |
| shield man | never lowers the shield by himself (after 4 s), turns in .35 s (1), walks 110 (60), strikes every 1.8 s (8), 8 hit points (5) | a blocked blow opens him for 3 s |
| guard | holds up to 1.5 s (.4) | raised at the warning it was down again before the blow |
| big man | 10 % through his front (55), charges from 300 (140); only a dash through him opens him, 2.4 s | dash is the answer |
| dash | untouchable all the way, .24 s (.13) | "through" must work every time |
| bomb | fells every runner and gunman in its ring; 0 at the start (2), 3 lie on the way | three gunmen in a group are its target |
| boss | 252 -> 90 hit points | he is the exam, not a wall |
| off in this street | calls for help, random drops, overdrive, hearts falling from the sky | too many things without a reason |

Things by the wall no longer stop shots: Kai cannot get behind them, and a gunman's shot died in mid-air there. Gold crate and red barrel can still be shot.

## Bugs found on the way and fixed (new street only)
- On a portrait phone Kai was pinned while the camera was held (`menus/tidy.js`), so a dash went nowhere.
- Two runners could strike for ever in step with his jumps; the big man could be pushed off the picture: both fights never ended.

## The strangers, word for word
Two fresh helpers (sonnet), one sheet each, the seven questions. Differences to the first test: the sheet shows the whole street (second 2, then every 12 s) played by the good robot, because the old sheet robot never guards and stands in front of the shield man for ever. The helpers were told to ignore project notes, but I cannot prove they had none.

### Stranger A, 3D look (`after-new.jpg`)
> 1. **Who, where, why:** A courier in a hooded jacket, going to a station door (the distance counter says so), to get "the key to the ledger". I only know this because a text box told me. What the ledger is, or why I care: no idea.
>
> 2. **Street things** (mostly guesses):
> - **Red-outlined people, big armoured brute:** shoot them; they hurt, presumably. Stand/hide: no.
> - **Metal and tech crates (green, pink, yellow):** probably smashable (the end screen counts crates). Stand on, hide behind: no idea.
> - **Striped barriers:** could be cover, block or decoration. No idea on everything.
> - **Dumpster, trash can:** maybe cover. No idea.
> - **Parked cars:** look like background. No idea.
> - **Red barrel:** probably shoot it to explode; hurts if close (guess).
> - **Vending machine or terminal:** no idea.
> - **Tall dark lockers or cabinets, one with an orange beacon:** no idea; maybe the station door, which I never recognised.
> - **Lamp posts, banners, signs:** scenery.
> - **Fast gun, heart, bomb icons:** pick up. No harm.
> - **Red target dots:** no idea (incoming fire? off-screen enemy?).
> - **Red floor rectangle, warning triangle:** danger zone; get out.
>
> 3. **Wrong or odd:**
> - Panels cover the area names: "SHOPS", "BUILDING SITE", "STATION" are cut off.
> - Objects look pasted on, at mismatched scales and angles; some seem to float on the pavement edge.
> - Big explosion stars sit on the courier, so I can't tell who is hit.
> - "Station door 0 m", but I see no door. Then "key found" just happens.
> - The dead boss turns grey and stands upright like a statue.
> - "FAST GUN" and "HEART" labels run together and their icons are faint.
> - Characters overlap into one blob in pictures 5 and 7.
> - Street repeats; reflections are muddy.
> - The pink bar in the weapon box is unexplained.
>
> 4. **Enemies:** 1. One, right, being hit. 2. One, right; red dots perhaps mark more. 3. Two or three overlapping, right. 4. None. 5. One or two, fused, right against me. 6. The brute, right. 7. The boss, overlapping me. 8. None alive; grey boss corpse/statue, centre. 9. None (results screen). They always come from the right, apart from possibly that left red dot.
>
> 5. **Ground:** The pale pavement/road band in the lower half. Feet range from roughly the far kerb to a bit above the near dark strip: a shallow lane, perhaps two or three body-widths deep. The exact limits are not clear; the glossy floor blurs into the background.
>
> 6. **Marks:** (a) Know what to do: **7** (walk right, shoot). (b) Friend, enemy, thing: **6**. Gold vs red outlines work well for people; objects are a mystery. (c) World makes sense: **4**. (d) Want to play on: **5**.
>
> 7. **First five changes:** 1. Make objects readable: one visual rule each for solid, breakable, explosive and decoration. 2. Stop the HUD covering signs and play; shrink hit effects so bodies stay visible. 3. Ground every object with consistent scale, perspective and shadow, with a clear walkable edge. 4. Show the goal: a real station door, the key, and a moment of taking it. 5. Vary encounters and street: enemies from both sides and depths, less identical clutter, clearer pickups.
>
> These are nine stills, so movement and feedback may read better in play.

### Stranger B, classic look (`after-cla.jpg`)
> 1. **Who/where/why:** I'm "the Courier", a person in a hooded orange jacket with a backpack. I'm heading right to the station door (the distance counter at the top) to get "the key to the ledger". What the ledger is, or why I want it, no idea.
>
> 2. **Things in the street** (stand / hide / shoot / pick up / hurts):
> - Crates and lockers (teal, purple, yellow, grey): stand no idea; hide maybe; shoot maybe (the yellow one looks special); pick up no; hurts no.
> - Red striped barrel: shoot probably, likely explodes; hide no idea; hurts probably.
> - Striped road barriers: stand, hide, shoot, hurt all no idea.
> - Dumpster, bins, parked cars: probably scenery or cover; no idea which.
> - Big cyan machine (vending or terminal?): no idea on everything.
> - Lamp posts, buildings, shop shutters: scenery.
> - Bomb hexagon, Heart box, "Fast Gun" disc: pick up yes; they don't hurt, although "BOMB" could.
> - Red-outlined men and the big brute: shoot yes, hurt yes.
> - Bullets: hurt probably; whose is unclear.
> - Red floor strips: danger zone, hurts.
> - Red/white target dot: no idea.
> - Big metal door with orange beacon: the goal, I assume.
>
> 3. **Wrong or broken:**
> - Zone titles (SHOPS, BUILDING SITE, FOOD MARKET, STATION) collide with the ammo/health box and become unreadable.
> - "DODGED!" is printed over "JUMP [K]" and the warning triangle. "PARRY" is doubled into mush.
> - The distance reads 0 m, then 3 m, then 7 m, and nothing happens at the door. It looks like the arrival failed.
> - Characters and props float on different lines. Many props sit on the pavement while fighters stand in the road, so I can't tell what is in my way.
> - The doors and machines all look like each other, so the goal doesn't stand out.
> - The hit starburst sits on my own face, so did I get hit or did I shoot?
> - Tiny HUD text. The pips, "×0" and the pink bar are unexplained.
> - The score is frozen at 7880 during the boss fight.
>
> 4. **Enemies:** 1: one, right of centre, running and being hit. 2: one gunman, far right. 3: one runner, far right. 4: none. 5: two, right next to me; one is mostly hidden behind the shield effect. 6: one big brute, right. 7: none. 8: the Big Heavy, centre. 9: the Big Heavy, right, overlapping the door.
>
> 5. **Ground:** The wet road with the dashed line, roughly the lower third below the kerb. My feet ring suggests I can move up and down a little, but every picture has me at nearly the same depth except 7–9. I'd guess a shallow band from the kerb to the red strips. Whether the pavement is walkable: no idea.
>
> 6. **Marks:** (a) 7. (b) 7: red versus yellow outlines work well, but things are a muddle. (c) 4. (d) 6.
>
> 7. **First five changes:**
> - Stop HUD, zone titles and combat pop-ups overlapping.
> - Make solid, breakable and decorative objects visibly different; push scenery back and dim it.
> - Put everything on one clear ground plane with contact shadows.
> - Make the station door unmistakable and have something happen at 0 m.
> - Tone down the outlines, rings and red strips, and separate my bullets from theirs by colour and shape.

**Plan's other conditions:** both name the goal: yes. Every enemy found: yes as far as I can see (A was unsure of the number where figures overlap). At most two kinds with "no idea": **no**, both have more.

## Changed after their answers, shown to no stranger again
- "0 m, 3 m, 7 m and nothing happens": during the boss fight the bar now says BEAT HIM, afterwards DOOR OPEN; a yellow arrow stands over the door.
- The narrow-phone start of a fight, and the two bugs above.

## Still weak
1. **The world (4 and 4):** nobody knows what crates, bins and machines are for. In fact they do nothing. Proposal: behind the kerb and darker, or out. WORLD.
2. The hearts panel covers the place boards; the boss's own words are printed over each other (`streetboss.js`); the hit star sits on the hero; the beaten boss stands like a grey statue. PEOPLE / WORLD.
3. The hero reaches the door before the boss does and then fights in front of it.
4. Not measured: a real phone, a real graphics card, a real beginner. Robots do not say whether it is fun.

## Checked
- Without the switch: the same six runs with the same dice as before all three parts.
- `qa/world-test.js` and `qa/people-same-rules.js`: all passed with everything joined. No page errors.
- Not built into `games/`, not published.
