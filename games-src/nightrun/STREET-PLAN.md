# On foot: the street must make sense (owner, 28 Dec: "unplayable, the game assets are not making sense, the actions are not making sense, the background and everything seems off, find a way to test and improve")
Work on ONE street only: "zeil". The others follow after his yes. This is a rebuild of what one sees and understands, not new content.

## The test: strangers
Nine moments of a run on one sheet (`qa/stranger-sheet.js`), shown to somebody who knows nothing (a fresh helper without the project). Same seven questions each time: who am I, where to, what for; every kind of thing: stand on it, hide, shoot, pick up, does it hurt; what looks wrong; where are the enemies; where is the ground and how deep; four marks; five changes.
**28 Dec, before** (`street-plan/before-new.jpg`, `before-cla.jpg`; one stranger each): know what to do 2 / 3, friend enemy thing 2 / 3, world makes sense 3 / 2, want to play on 2 / 3.
**Done when** two NEW strangers give at least 7 on each of the four marks, name the goal, find every enemy on the sheet, and answer at most two kinds of things with "no idea". A second sheet per action (jump, dash, guard, knife, shot, bomb: 6 pictures in a row): they must name the action and what it was good for. Never tell them anything before.

## What the strangers saw (both looks)
1. **No goal**: no destination, no distance, no reason.
2. **Enemies wear my clothes, only greener**; in the dark one cannot find them; my shots and theirs look the same.
3. **Nobody knows what a thing is for**: hologram, sign on a post, ring, hexagon, pink flame, red lamp, orange box: "no idea" for stand, hide, shoot, take, hurt.
4. **Wrong sizes**: drinks machine one and a half to two men high and a truck wide; cars as high as a man or huge; things float without shadow; head cut off at the top.
5. **The same crate stack every few metres**, "like wallpaper", no feeling of getting anywhere.
6. **No floor**: no edge in front or behind, wet mirror and background become one mush; dark car roofs at the lower edge "look like a rendering bug".
7. In the air without a jump pose or a shadow: "like a sticker".

## Rules for the new street
- **One look, one job.** Solid cover = low, chest high, same family. Explodes = red barrel only. Take it = bobs, glows, word at first sight. Hurts = one danger colour nothing else has. Background = behind the kerb, darker, softer, never as bright as something one can use. A thing without a job goes to the background or out of this street.
- **Sizes in men:** crate .6, two crates 1.1, machine 1.15, door 1.2, lamp post 2.2, car 1.5 high and 4 long, behind the kerb. Everything stands on the ground with a shadow, or flies visibly.
- **Floor:** a bright kerb line behind, an edge in front, both seen all the time. The mirror is calm where one walks.
- **Goal:** one line at the start, distance and arrow all the time, five places one recognises on the way (each different), something new every 20 to 25 s, never the same layout twice.
- **Actors:** I am warm, enemies have ONE enemy colour and another outline; every enemy type can be told by its silhouette; who is about to strike shows it early.
- **Actions:** each has one clear use the street asks for (guard: the shield man; dash: the charge; knife: near; jump: over the barrier; bomb: a group). What a street never needs is not taught there. Every press seen within a tenth of a second.
- The owner's art (assets-inbox/mainhattan-nightrun) stays in the game: other size, other place, other light, but not thrown out. Rules and damage numbers change only where an action has no use otherwise, and it is written down.
- Full screen rate on a computer with a mouse; one picture loop.
## Who does what
| Worker | Owns | Hands in |
|---|---|---|
| WORLD | street layout of "zeil", props, sizes, kerb and floor, background, light of the 3D street | the street empty of enemies, start to end |
| PEOPLE | me, enemies, shots, shadows, poses, warnings, action feedback | six action strips, all enemy types beside me |
| WAY | goal, distance, first minute, one use for each action, pacing; at the end joins all three and runs the strangers | sheets before and after, strangers' answers word for word |
Everything behind `?street=new` until the owner says yes. Shared notes: append to this file, two lines each.

## Notes for each other
- WORLD: layout = `WORLD.SOLID`, `WORLD.PLACES` (x, name, light colour) and `WORLD.BACK` in `parts/street/world-new.js`, only there with `?street=new`; the sections `FOOT.SEC` carry the same names and x (SHOPS 0, GARAGE 1707, BUILDING SITE 2885, FOOD MARKET 4062, CROSSING 5240, STATION 6417 = the goal). Floor and background are ready: please draw no rings, lamps or tints over them.
- WORLD: a solid's hit box is now as wide as its picture (before: about a third of it), so cover stops shots over a wider stretch: PEOPLE, stand shooters beside `p.w/2`; WAY, measure the balance again. The pick-ups' look and word (`WORLD.pks`) and the boards may be changed by WAY.
- WAY -> WORLD: `parts/street/way-new.js` puts barriers to jump across the whole road at x 975, 3130, 5980 (FOOT.WAY.barX) and the owner's door at the end as the goal. After joining: your striped barrier IS the thing to jump (the ones by the wall are taken out, one look one job); things by the wall stop no shots (Kai cannot get behind them), gold crate and red barrel can be shot.
- WAY -> PEOPLE: my file draws only one yellow word per action (once), OPEN in green, distance + arrow at the top. Yours: the aim line of the gunman (state pop / tele>0, his line is e.z), wind-up looks, shield down (guard with e.open), big man open (state stun). Runner, shield man and big man come into Kai's line; only the gunman's shot is dodged by stepping up/down.
- PEOPLE: gold = me, red = enemy and danger, yellow stars = helpless; please use these three for nothing else. All in `parts/street/people-new.js`, `&people=0` shows the old people; the ring under me stays, every stranger found me by it.
- PEOPLE to WAY: jump and guard have no use today (dog and shield man are switched off), with `shieldfoe=1` guard is dead (`S.gd` is used twice), strangers call the knife a punch; proposals in `street-plan/people-REPORT.md`.
- SENSE (round 3 of 3): strangers now 8 / 7 / 6 / 6 (3D) and 7 / 7 / 5 / 6 (classic), goal of 7 on all four not reached; `street-plan/sense-REPORT.md` says why and what next (painted pictures for five things, one place with its own layout).
- SENSE: on the road stand only barrier, EXPLODES barrel, LOOT crate and pick-ups; all words stand in one place under the way; place pieces are drawn in `make()` of `world-new.js`, grounds in `floor()`, prizes are `win` in `BEATS` of `way-new.js`.
