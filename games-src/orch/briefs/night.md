First read `games-src/orch/WORKER-PLAYBOOK.md`: binding, its table belongs in the report. Then only your PART.
# NIGHT: next jobs, 29 Dec from 03:37 UTC. The owner sleeps; nobody answers. Push every step that is better, 75 minutes at most, report, stop.
Nightrun: source files only (never games/, never publish-nr.py on the live page). Fetch and merge before every push. Checks: one fast run of what you changed, under a minute.

## PART NR-LIVE-2 (nightrun, street of `?sky=live`)
List = `games-src/nightrun/proof/live/OPEN.md`, from the top; tick what is repaired. Order: 3 wrecks as solid pieces, 2 one colour kept for danger and taken out of the signs, 7 and 11 walls, 8 and 9 false reflections and ghost letters, 10 empty things, 13 a second piece of street. Wanted: `?sky=live` is better than `?sky=avenue` (the live game now) in a blind pair for a fresh judge on five different moments, with foes at least as easy to see; then say so in the report's first line, the coordinator switches. Foes and formations belong to NR-FOES, street pieces and landmarks to NR-STREET: read their last commits first, touch only what they do not. Files: parts/film or live/ sources of the walls, `avenue-game.js` only for wrecks. Report `games-src/nightrun/proof/live/REPORT-2.md`.

## PART NR-GUNS (nightrun, flight; new file, not in the look files of others)
Owner's notes from play: "Weapons and upgrade not doing anything", "Bullets make no sense", "The enemy bullets do nothing on the ship like they are transparent", "Buttons with actions don't work emp shield etc". By numbers first, in `?shot=1`, every weapon at levels 1 to top, every upgrade, EMP, dash, shield: seconds to break one drone, one turret, one gunship, a boss; share of shots that land; what differs in the picture (shape, speed, width, count, colour, muzzle, trail, mark on the hull) and in the ear. Red: two weapons or two levels that a player cannot tell apart in one second; an upgrade that changes no number by at least 20 %; a shot that passes through; a button without an answer in the same picture. Repair; power stays inside the balance checks of the game (no made-up weapons: only what the game has). A hit on my ship: seen, heard, felt (hull mark, sparks, short shake, the bar), where it hit. Strip of 8 for each weapon to a fresh judge: "which weapon, is it stronger?" Report `games-src/nightrun/proof/live/REPORT-guns.md`.

## PART REDLINE-3 (redline-rally, page redline-near)
List = `games-src/redline-rally/proof/live/OPEN.md`, from the top; 2, 6, 10, 5, 4 first (a rival's move that looks alive: lean, dust, passing; the start; the black slab; a driver with helmet, shoulders and hands; the crowd in groups that move). A fault named twice: another way, with Blender if it helps. The rules and the board stay readable. HUNT Redline works on the same game (what is broken): merge often. Renew games/test/redline-near. Report `REPORT-3.md` in the same folder.

## PART SHELF-NEW (dome-sweet-dome, crumb-robbery, pancake-derby: from the test page to the live shelf)
Owner: "other games you worked you have not even published", "you must publish, not that extensive testing". These three play on games/test/ but have no live page (`games/<slug>/` is missing). You are allowed to publish these three, nothing else. For each, the one with the fewest open faults first: entry in `games-src/scripts/build-all.py` (build and rules tests), cover from its own opening picture, entry on the shelf `games/index.html` like the other new games (own words, no name of the original), save keys, offline list, stamp. The page is the newest build of the game WITHOUT the test page's own save prefix and Tests button. Gate: rules tests green; one whole game by robot on 402x760 and 1280x720 without an error or missing file; first game, rules and settings open; the way back to the shelf works. Red = that one stays a test page, the reason in the report. Then `build-all.py --deploy <slug>`, guard, push, compare the online page. Look workers and hunters still work on these games: publish what is pushed and green, do not wait. Report `games-src/orch/reports/SHELF-NEW.md`: game | link | green | open.

## PART SHELF-LOOKS (clockwork-cadets, rumpus-cup, redline-rally: the new look from the test page into the live game)
Allowed to publish these three, nothing else. Compare test page and `games/<slug>/` first: start, first choice, crowded moment, end, on 402x760. New look goes live as the standard where it is better AND one still reads everything one needs to play; otherwise it stays on the test page and the report says what is in the way. The look of today stays as a choice in Settings (word: Classic) and comes by itself where the graphics fail or 3D cannot start. Saves of players stay valid. Gate as in SHELF-NEW, plus both looks opened once. `build-all.py --deploy <slug>`, guard, push, compare online; write the commit of the way back into the report. Look workers still work on these games: publish what is pushed and green, do not wait. Report `games-src/orch/reports/SHELF-LOOKS.md`.

## PART OD-GROUND (overdrive-film/next: city, things at the right height)
Source files only. Owner, with a photo: a person hangs in the air over a tree. Lead from the city hunt (`proof/hunt/REPORT-city.md`): one passer-by near x 360, z -463 has the stored height .3 and is DRAWN 3.5 m higher. Follow exactly that: which code draws him, which adds the height (44-people-sizes.js, 70-alive.js, 80-near.js, 89-live-city.js, a hill function that differs between drawing and driving), then the same rule for people, animals, trees, arches (sp2), coins, deliveries (quest q_cider lies 15.9 m under the ground), boats. ONE function says how high the ground is, everything uses it. Then: who cut the passers-by from 1832 looks to 6 in the check; the wall photographed; boats driven. Check on DRAWN positions of everything within 120 m on 40 places and 5 minutes of wild driving, under a minute, parts in parallel: nothing more than .3 m above or below its ground, green three times. Report `proof/hunt/REPORT-ground.md`.

## PART OD-DRIVERS-2 (overdrive-film/next)
Source files only. List = `proof/hunt/OPEN-drivers.md`: 2 (barge slides), 3 (brake before the bend, not inside; pace per circuit set with it), 6 (city field together), 5 (cars overlap at crossings, right lamp), 1. OD-FEEL (47-feel.js) works beside you: merge often, its forced mistakes at most one per rival and race. Fresh judge on a lap from above and from behind: "sober, a person drives this": 7. Report `proof/hunt/REPORT-drivers-2.md`.

## PART OD-HUD-2 (overdrive-film/next, 46-hud.js)
Source files only. List = `proof/hunt/OPEN-hud.md`, all seven: the mission clock stays, hints at most twice a race and never again once done, one layout for ride and race, no cut lines, "quick race" once, lap and damage and the arena, zone, duel modes seen by the check; a fresh judge gets a strip: "what do you do next?" in one second. Then the city's first minute: where do I go, why, what do I get; one goal, one way, seen on the road itself, not in text. Report `proof/hunt/REPORT-hud-2.md`.

## PART DOME-2 (dome-sweet-dome, test page of the same name)
List = `games-src/dome-sweet-dome/proof/faults/OPEN.md`, all eleven, another way where a way is named as tried. SHELF-NEW puts the game live meanwhile: merge often, keep its build green, renew the test page only. Report `proof/faults/REPORT-2.md`.

## HOLD, for SHELF-LOOKS and SHELF-NEW (04:14)
`build-all.py --approve-visual`, `publish-cloud.sh` and any push to `ui-baselines` are the owner's approval of a game's screens: do NOT run them and do not get round the picture check (`--no-check`, copying pages by hand into games/). When only the picture comparison is red: everything prepared, everything else green, one sheet with the screens to approve (start, choice, crowded, end; phone and laptop) as `games-src/orch/reports/approve-<slug>.jpg`, the exact commands for after the yes in the report, stop.

## PART NR-STEP (nightrun on foot, source files only)
List = `games-src/nightrun/proof/move/OPEN.md`, 1 first: the owner calls the movement "spaghetti", both judges name the missing braking step and push-off. Free recorded clips (CC0/MIT, SOURCES.md): run to stop, plant and turn 180, start to run, hit and catch oneself, laid over the legs with the foot held where it stands; or build them by hand from key poses in Blender. Then 6 (hand on the pistol), 4 (recoil goes through shoulder and trunk), 5 (rucksack swings), 7, 8. NR-BLOWS owns blows (2, 3), NR-MEN the bodies: merge often. `qa/foot-bones.js` and `qa/foot-strip.js` before and after; strips of 8 for turn, stop, start, shoot to a fresh judge: "a man of 80 kilos": 7. Report `proof/move/REPORT-2.md`.

## PART NR-FIGHTS (nightrun on foot, source files only)
List = "Faults that remain" in `games-src/nightrun/proof/distance/REPORT-foot.md`. 2 first: every fight looks alike. The foes, weapons and rules of the game stay; what changes is where, who, from which side and what stands there: a car to duck behind, a stair, a shop window that breaks, a pair that splits, one who runs from the garage at the side, a gunman on a van, light that goes out; each of the seven sections its own picture and its own best answer. Coordinator's decision on 3: Kai 30 to 34 % high, camera a little higher, blows and the free road seen above the buttons; change LIM in play-judge.cjs to that. Then 1 (time that reads: the walk slows, a threat pose held .8 s, a sound), 4, 5, 6; dying at the boss starts at the last section reached, not at the beginning (the code for checkpoints exists, S.cp stays empty in this street). `play-judge` five seeds green, `qa/hunt-foot.cjs` green, balance runs as in the report. Report `proof/distance/REPORT-fights.md`.

## PART OD-FEEL-2 (overdrive-film/next, source files only)
List = `proof/hunt/OPEN-feel.md`, from the top; owner: "races are not fun at all compared to similar games". 2 (a rival near all the time, attack in the last 5 s), 3 (driving badly costs places) and 1 (the first great moment) before all others. OD-DRIVERS-2 owns 32-rivals.js and the pace, OD-HUD-2 owns 46-hud.js: agree through commits, touch only 47-feel.js and 43-race-fun.js. Robots by place on six circuits, then two fresh judges: "another race?" 7. Report `proof/hunt/REPORT-feel-2.md`.

## PART OD-CITY-3 (overdrive-film/next, 89-live-city.js, source files only)
List = `proof/live/OPEN.md` and what stands under it. First: the first picture of the city shows a goal one can see without reading (blue arch 100 to 150 m ahead of the start, things to take on the way, a rival who waits); from there the next goal is always in sight. Then lawn, loose bricks after a hit, hollow tower, lamps that light, mirror, smoke. OD-GROUND owns heights. Report `proof/live/REPORT-city-3.md`.

## PART RUMPUS-2 (rumpus-cup, page rumpus-lamp)
List = `games-src/rumpus-cup/proof/judge/OPEN.md`, 2 to 7. 1 waits for the owner: rules stay. Report `REPORT-2.md` in the same folder, test page renewed.

## PART HOARD-3 (hoardbreakers, page hoardbreakers-new)
List = `games-src/hoardbreakers/proof/live/OPEN.md`: 1, 2, 7 first (one lit choice, nobody under a panel, a sentence one understands), then 3 and 4 (shadows, walls that meet the floor), 5, 9. Report `REPORT-3.md` in the same folder, test page renewed.

# Third set, 04:27 UTC. Every PART: its list is the OPEN file named; a way named as tried is not tried again; show the final state to a fresh judge; new open points into the same OPEN file.
## PART NR-FOES-3 (nightrun flight, source files only)
`nightrun/proof/distance/OPEN.md`, in the order 1, 3, 2, 5, 6. Nobody ever comes from behind or stands behind the ship (owner). 3 = one EVENT every 10 s that changes what I do: a low group between the cars, a carrier across the street, a tunnel, a chase of one marked foe, a light that fails. Foes at 80 m read as aircraft: solid engine and gun lights. Enemy shots at least 1.2 s on their way (measured 29 Dec 03:58: least .6). Pick-ups say what they are by shape.
## PART NR-GUNS-2 (nightrun flight, source files only)
`nightrun/proof/live/REPORT-guns.md`, "Faults first": 1 before all: the upgraded ship must be stronger but not have it easy: hits a minute of the strong ship at least 60 % of the plain one's in stages 3, 7, 11, clear rate as before the rule within 5 points (knobs LV, RUN, PERK in parts/weapons/guns.js, or tougher foes for a stronger ship if the game has that rule already). Then 3, 5, 6, 7 (each weapon recognised by a stranger in one second).
## PART NR-BLOWS-2 (nightrun on foot, source files only)
`nightrun/proof/foot-shot/OPEN.md`, 1, 2, 3, 5, 6, 8, 9. Decision on 5: the hit may come up to .15 s after the press. NR-STEP brings recorded clips, NR-FIGHTS places and camera.
## PART NR-MEN-2 (nightrun on foot, source files only)
The open list of "people round 3, end" (commit 8bfd8c127). Bodies, faces, clothes, weapons; not movement.
## PART NR-LIVE-3 (nightrun flight, `?sky=live`, source files only)
`nightrun/proof/live/OPEN.md` and the open lines in `REPORT-street.md`: 1 (no lit sign where the foes fly), 17, 15, 16, 3, 5, 12. Goal: wins the blind pair against `?sky=avenue` 4 of 5 with three judges; then line one of the report says SWITCH.
## PART OD-TRACKS-3 (overdrive-film/next, source files only)
`overdrive-film/next/proof/game/OPEN.md`, worst first. OD-CITY-3 works on 89-live-city.js, OD-FEEL-2 on 43 and 47.
## PART CADETS-2 (clockwork-cadets, page clockwork-night)
`clockwork-cadets/proof/live-2/OPEN.md`: 5, 4, 6, 10 (understanding) first, then 1 with Blender and 2 (weight), 3, 7, 8. SHELF-LOOKS prepares the same game for the shelf: merge often.
## PART CRUMB-2 (crumb-robbery, page of the same name)
`crumb-robbery/proof/light/OPEN.md`: 5 (which cars can I reach) first, then 1, 3, 4, 2, and the sentence "or more".
## PART DOME-3 (dome-sweet-dome, page of the same name)
`dome-sweet-dome/proof/faults/OPEN.md`: 1, 2, 7 (understanding) first, then 3, 5, 6, 4, 8, 9.

# Fourth set, 04:45 UTC. Same rules as the third set.
## PART NEBULA-2 (xw, page nebula-new)
`xw/proof/live/OPEN.md`: 1 first and with another way: the hulls of the six ships seen most, modelled in Blender by script (panels, vents, guns, bare metal, true bevels, normal maps, two texture sets), judged near by before anything else is touched. Then 2, 4, 6, 8, 10. The five hunt repairs (`xw/proof/hunt/REPORT.md`) stay green.
## PART PANCAKE-2 (pancake-derby, page of the same name)
`pancake-derby/proof/live/OPEN.md`: understanding first: 5, 9, 10, 11, 12, 4. Then 1 and 7: figures, cup and dice modelled and baked in Blender in ONE scene with the bread, so that nothing is laid on top. Then 13, 14, 15, 6.
## PART REDLINE-4 (redline-rally, page redline-near)
`redline-rally/proof/live/OPEN.md`: 11, 12, 20 (what do I do, what does he do) first, then 6, 15, 16, 18, 19 (things that hang or cut the picture: find by number, all circuits), 2, 17. Also the left faults of `proof/hunt/REPORT.md` except the shared shell file. Its sources are ready for the shelf (`orch/reports/SHELF-LOOKS.md`): keep the build and all tests green, publish nothing but the test page.
## PART OD-HUNT-2 (overdrive-film/next, source files only)
1. The camera: beside the road a slab, sign, wall or tree stands between camera and car (seen 04:29: mission "Checkpoint rush", 43 km/h, behind the fence). By number on 40 places in city and circuits and in 5 minutes of wild driving: how long is the car covered more than 30 %? Camera moves in or things in the way go clear; under 1 %. 2. The first line of `feel-touch.cjs` is BAD (kifi, no finger: 19 m/s after 5 s): why. 3. What REPORT-race.md lists as not done: garage opened, bought, built, raced; jumps; advice texts possible and good for me. 4. `qa/hunt-race.cjs` and `qa/hunt-city.cjs` under a minute each. Report `proof/hunt/REPORT-hunt-2.md`.

# Fifth set, 05:05 UTC. Same rules as the third set. Rule against loops: what three judges named three times is not tuned again; another way or left out, said in the first line of the report.
## PART NR-STEP-2 (nightrun on foot, source files only)
`nightrun/proof/move/OPEN.md` 1 and 2. Coordinator's decision: the RULES may change his speed over .12 to .18 s in a turn and a stop (not in dash, jump, guard), if the balance runs stay within 5 points and the stick still answers in the same picture (lean, head, foot). Then 3 (recorded pistol shot), 5, 9, 8.
## PART OD-CITY-4 (overdrive-film/next, source files only)
`proof/live/OPEN.md` 1, 2, 7, 4, 6, 8 and `proof/hunt/OPEN-hud.md` 1, 2, 7, 8, 9, 3. Also: the button TAP HERE (#rqAsk) stays on the screen while another mission runs (hud-check mission red): gone the moment anything runs.
## PART HOARD-4 (hoardbreakers, page hoardbreakers-new)
`hoardbreakers/proof/live/OPEN.md` 3, 5, 6, 7 (playing) first, then 2, 8, 9; 1 and 10 only by another way: scanned faces and cloth, the ten monsters met first.
## PART CRUMB-3 (crumb-robbery, page of the same name)
`crumb-robbery/proof/light/OPEN.md` 5, 6, 7, 4 first, then 3; 1 and 2 only by another way: robbers live in 3D in the traced car, one light.
## PART DOME-4 (dome-sweet-dome, page of the same name)
`dome-sweet-dome/proof/faults/OPEN.md` 1, 5, 6, 8 (what threatens me, what do I choose) first; then 2 in stages, 3 signs only when asked, 7.
## PART RUMPUS-3 (rumpus-cup, page rumpus-lamp)
`rumpus-cup/proof/judge/OPEN.md` 2, 3, 6, 5, 4, 7; first finish the figures of piles B and C in our own light (11 of 56 done, REPORT-2.md says how; in parts, push after every ten).

# Sixth set, 05:18 UTC. Same rules as the third set; loops: see the fifth set. Clone is shallow: `git fetch --deepen=500 origin alex/brave-carson-rbpmlk` before the first merge.
## PART NR-FOES-4 (nightrun flight, source files only; the street is `?sky=live` from 05:33 on)
`nightrun/proof/distance/OPEN.md` 1 (targets of another kind: something to protect, to chase through, to shoot open, that shoots back only when I miss), 2 (a hull that reads as a plane from the front at 80 m: nose, two wings, tail, own colours, not orange scraps), 3 (frame colours explained once, by the game itself), 4, 5, 8, 6 (all ten bosses looked at). Nobody comes from behind.
## PART NR-LIVE-4 (nightrun flight, `?sky=live`, source files only)
1 before all: START AND COST. What does a phone load before the first picture, in MB and files, what of it before the first shot; the live game must start as fast as with `?sky=avenue` (measure both with a 20 Mbit/s line, processor slowed 4 times): small pictures first, the rest while one flies; when the graphics fail or stay under 25 pictures a second for 5 s, the lighter street comes by itself without a break. Then `nightrun/proof/live/OPEN.md`: 3, 18, near cars, pavements, black walls, ship "pasted on".
## PART OD-RIVALS-3 (overdrive-film/next: 32-rivals.js, 35-race-feel.js, 47-feel.js, source files only; joins drivers and feel)
`proof/hunt/OPEN-drivers.md` 1, 2, 3 and `OPEN-feel.md` 1, 2, 3, 4, 6. Six other drivers one can tell apart from behind: own braking point, own lane, own kind of attack; one of them always in the picture; the last 5 s are a duel I can see. One pace table at the end, all circuits. Strips to fresh judges: "another race?" 7.
## PART CADETS-3 (clockwork-cadets, page clockwork-night)
`clockwork-cadets/proof/live-2/OPEN.md` 3, 4, 5 and brightness (beetles dark on dark, named by the shelf worker) first; then 1 (own baked map for each suit, three materials) and 2 (recorded human push).

# Seventh set, 05:38 UTC. Same rules as the third and fifth set; clone: see the sixth set.
## PART NR-MEN-3 (nightrun on foot, source files only)
`nightrun/proof/scan/OPEN.md`. First the shield man: he reads as a blue toy; a big man in worn riot gear, matt, scuffed, in the light of the street, his way of attack seen from his stance. Then the faces, worst first, by another way than tuning colours (other scans, other light).
## PART NR-FIGHTS-2 (nightrun on foot, source files only; joins fights and blows)
`nightrun/proof/distance/OPEN-fights.md` and `proof/foot-shot/OPEN.md`, the three lines each named by most judges. First: no foe hidden behind Kai (play-judge "a foe over Kai", seeds 1 to 5, under 5 %; seed 1 has 10 %) and the shield man: the honest robot stands before him for 20 s; a newcomer must see in 3 s what to do and be able to do it.
## PART NR-GUNS-3 (nightrun flight, source files only)
`nightrun/proof/live/OPEN-guns.md`, worst first; stages 7, 9, 10 set together with the foes of NR-FOES-4.
## PART OD-TRACKS-4 (overdrive-film/next, source files only)
`overdrive-film/next/proof/game/OPEN.md`, worst first, by the ways named there as next; one circuit to 7 before the others.
## PART REDLINE-5 (redline-rally, page redline-near)
Another way than round 1 to 4: three fresh judges PLAY by pictures as newcomers (first race, every step: what do I do, why, what happened?) and the six lines left of the long hunt. Look only where it hinders understanding. `redline-rally/proof/live/OPEN.md`.
## PART CRUMB-4 (crumb-robbery, page of the same name)
Another way than the light rounds: three fresh judges PLAY by pictures as newcomers (first game, all four stages): plan, chaos, laugh? What is not understood or not funny is repaired: timing, faces, sound, the one great mishap per round. Look only where it hinders. `crumb-robbery/proof/light/OPEN.md` stays the list for the look.

# Eighth set, 05:48 UTC. NEWCOMERS PLAY: three fresh judges play by pictures (first game, every stage, then one normal game): at each step "what do I do, why, what happened, do I want to go on?". Every "I do not know" is a fault with a number; repair, show again. The look only where it hinders. Rules of the game stay.
## PART NEBULA-3 (xw, page nebula-new)
Newcomers play; also `xw/proof/live/OPEN.md` 9 (one style of panel, at most a quarter of the phone's height, "1 ship", Fly brighter than Auto), 7. Hulls and planet rest.
## PART PANCAKE-3 (pancake-derby, page of the same name)
Newcomers play; also `pancake-derby/proof/live/OPEN.md` 5, 6, 2, 3.
## PART DOME-5 (dome-sweet-dome, page of the same name)
Newcomers play; also `dome-sweet-dome/proof/faults/OPEN.md` 1 to 5. Building and houses rest.

# Ninth set, 06:10 UTC. Same rules as before (third, fifth, sixth set).
## PART NR-LIVE-5 (nightrun flight, `?sky=live`, source files only)
`nightrun/proof/live/OPEN.md`, what all three judges of REPORT-4 name first: MY SHIP ("noisy purple crust, pasted on"): modelled in Blender by script like the six hulls of Nebula Aces (large calm surfaces, few true panels, bare metal at the edges, canopy, one main colour, lit by the street, own shadow on the road), judged beside a real reference picture before anything else. Then near cars, pavements with kerb and people, signs that light wall and road.
## PART OD-CITY-5 (overdrive-film/next, source files only)
`overdrive-film/next/proof/live/OPEN.md` 2 (pavement before the shops), 3 (arrows painted on the road, flat, not things), 4 (one style of ground), 5, 8, 9, 1.
## PART OD-SPEED (overdrive-film/next, source files only)
Nobody has measured a phone; count what a picture costs: script time (OPEN-hunt-2.md 6: names over the rivals ask for the page layout in every picture, half of the script time), calls, triangles, card memory, size and order of loading, in city and three circuits, processor slowed 4 times; before and after. Goal: script under 4 ms slowed, start under 6 s on 20 Mbit/s, the lighter picture comes by itself under 30 pictures a second and goes back. Nothing seen may get worse (same pictures before and after). Report `proof/hunt/REPORT-speed.md`.
## PART RUMPUS-4 (rumpus-cup, page rumpus-lamp) and PART HOARD-5 (hoardbreakers, page hoardbreakers-new): two workers
NEWCOMERS PLAY as in the eighth set. RUMPUS-4 also OPEN.md 2, 3, 5 (not 1: owner's word). HOARD-5 also OPEN.md 2, 5, 6, 7, 4. Figures and faces rest.

# Tenth set, 06:20 UTC. Same rules as before.
## PART NR-FOES-5 (nightrun flight, source files only)
`nightrun/proof/distance/OPEN.md` 1 (later stages hard again: laser walls between the events, 30 runs each), 4, 5, 2, 3, 6. Coordinator's decision on 4: a foe may be up to 40 % of my ship's width in the picture, but by a LARGER HULL at the SAME distance, never by coming nearer; room to shoot and time to see it first must not shrink (first foe seen 3 s before its first danger, play-judge). Boss fights played to the end by the robot, looked at in strips.
## PART OD-TRACKS-5 (overdrive-film/next, source files only)
First split `45-race-town.js` (121 KB) by function into two files, both under 90 KB, MODULES.md renewed. Then `overdrive-film/next/proof/game/OPEN.md` 4 (speed seen on straights: strips of 8), 1 (people near the lens: footbridge, stand at the end of a straight), 2, 3, 5. No new tuning of camera and figures. Triangles may not grow: worker OD-SPEED counts them.
## PART OD-RIVALS-4 (overdrive-film/next, source files only)
`overdrive-film/next/proof/hunt/OPEN-drivers.md`. Coordinator's decision: in the last ten seconds the duel must be SEEN, also when I lead: he comes beside me, not behind me. But no hidden push or turbo for him or me: replace the help of point 4 of REPORT-rivals-3.md by a rule the player sees and can use too (tow, a turbo kept for the end). Then A (spread the field along the road), C and 4 (turns back on straights at most 1 per 10 s), wall hits on sachs. Owner's words: "drivers drive like drunk", "races are not fun". Good robot wins about 60 %, worst rival at most 1.5 turns back per 10 s.
## PART CADETS-4 (clockwork-cadets, test page only)
NEWCOMERS PLAY as in the eighth set; then `clockwork-cadets/proof/live-2/OPEN.md` 3, 4, 7, 5, 8, 9, 11, 13; last 1 (own body and stance for each suit). Look file back under 2.5 MB.
## PART REDLINE-6 (redline-rally, page redline-near only)
`redline-rally/proof/live/OPEN.md` from the newest lines up. First 33 by another way than words: Boost is SHOWN once on a staged turn (the card turns over, the car jumps, heat goes up, then the spin that too much heat gives), and boost, throwing away and the way of the heat come one at a time, each in the turn where it is first needed (rules unchanged, nothing invented). Then 2 (recorded or real driving data, free licence only; if none is found: a simple car on springs, not formulas for each angle), 6 and 21 (my car larger at the start), 23. Newcomers play as in the eighth set, three judges at most.

# Eleventh set, 06:40 UTC. Same rules as before. Three judges at most; what is not better after two tries goes another way, not another number.
## PART NR-GUNS-4 (nightrun flight, source files only)
`nightrun/proof/live/OPEN-guns.md` 1 first (owner: "The enemy bullets do nothing", "Bullets make no sense"): a hit takes a real PART off the foe (wing, engine) that falls into the street and stays gone, smoke from that place, he flies crooked; judged from strips of 8. Then 4, 2, 3, 6, 7. Then 9 (stage 3 cleared in 100 % by all ships). Tests red before (15): find the cause, repair the code or a wrong test number with proof; never skip one.
## PART NR-MEN-4 (nightrun on foot, source files only)
`nightrun/proof/scan/OPEN.md` 1 (the ram of the shield man: a CC0 / MIT recorded clip or keyed body by body, planted foot, seen in strips of 8), 4 (second hand on the rim), 6 (hair cards of the library with alpha to coverage), 2 (a cold light against the yellow shop lamp), 8, 10. Faces rest.
## PART CRUMB-5 (crumb-robbery, test page only)
`crumb-robbery/proof/light/OPEN.md` P1 (cut-in of the victim's live head, one second), P4 (cork stays on the nose, ticket on the forehead), P3, P2, P6, P5; then 3 (what stands still outside the train passes by). Goal: laugh 7.
## PART DOME-6 (dome-sweet-dome, test page only)
`dome-sweet-dome/proof/faults/OPEN.md` 1 (one stretch = ONE picture with one sum), 3, 5, 6, 4, 7, 8. 2: "Helper" is OUR name for the card: decide a better word, action unchanged, keep one list of the old and new word in the report. Then the two worst of the old list (houses that cover each other, scaffold in the snow).
## PART RUMPUS-5 (rumpus-cup, page rumpus-lamp)
`rumpus-cup/proof/newcomer/OPEN.md` 2 to 11 in that order; 1 only as a switch that is OFF by default (`?hand=1`: my own hand turns the cards), prepared for the owner's yes, with pictures of both ways side by side.

# Twelfth set, 07:05 UTC. Same rules as before. Three judges at most; not better after two tries = another way, not another number.
Nightrun, judge pictures: the page opened from a file draws MY SHIP BLACK (its map does not load); take pictures over http (a small server) or the judge marks a fault that no player sees. If your check needs the file way, repair that first.
## PART NR-LIVE-6 (nightrun flight, `?sky=live`, source files only)
`nightrun/proof/live/OPEN.md`: every OPEN and HALF line, REPORT-5's worst first. Plus the two numbers play-judge has red: first danger 3 s or more after the first foe is seen (2.5 now), hulls over each other at most 5 % of the looks (40 % seen once). Plus the file way of the ship (above).
## PART NR-FIGHTS-3 (nightrun on foot, source files only)
`nightrun/proof/foot-shot/OPEN.md` 2 (fall: recorded knock-out until the hips are at .5 m, then the muscles), 3, 1, 6, 5; then `nightrun/proof/distance/OPEN-fights.md` 1, 2, 4, 6. Owner: "npc and main character move like spaghetti".
## PART OD-TRACKS-6 (overdrive-film/next, source files only)
`overdrive-film/next/proof/game/OPEN.md` 5 (rival never under the buttons), 4 (shadow of the flying car, a ramp with thickness), 2, 1, 3, 6, 7. Triangles may not grow.
## PART OD-CITY-6 (overdrive-film/next, source files only)
`overdrive-film/next/proof/live/OPEN.md` 2, 3, 6 (the way: one source, one arrow, always clear what next), then the goal line that touches the Garage sign on the phone (hud: one of them gives way), then 1 (window frames and ledges near the road), 5, 4, 7, 8, 9.
## PART PANCAKE-4 (pancake-derby, test page only)
`pancake-derby/proof/live/OPEN.md` from the top; newcomers as in the eighth set. Rules unchanged.
## PART NEBULA-4 (nebula-aces, test page only)
Newest OPEN.md under `xw/proof` (or where round 3 put it), from the top; newcomers as in the eighth set. Rules unchanged.

# Thirteenth set, 07:15 UTC. Same rules as before. Three judges at most; not better after two tries = another way, not another number.
## PART RUMPUS-6 (rumpus-cup, page rumpus-lamp)
`rumpus-cup/proof/newcomer/OPEN.md` 3, 2, 4, 5, 6, 7, 8, 9, 10, 11. Fewer words, not more: a line that two judges did not believe or understand goes out, its place takes what was SEEN. Line 1 stays a switch, OFF.
## PART HOARD-6 (hoardbreakers, page hoardbreakers-new)
`hoardbreakers/proof/live/OPEN.md` 2 by the way not tried (push neighbours apart when drawing, fade what stands before a figure), 3, 5, 7, 6, 8, 9, 12 (at most 70 drawings a picture). 4: rules stay, warn when the companion is low. 1 rests. Run touch.js after every change of the camera.
## PART NR-FOES-6 (nightrun flight, source files only)
`nightrun/proof/distance/OPEN.md` from the top, newest report REPORT-flight-5.md. First what the PLAYER does in a stage: three stages in a row must ask for three different answers of the thumb (dodge, wait, stand in the way, fly through, chase), shown in strips of 8 with no words in the picture to a fresh judge: "what must I do now?". Not another tuning of foe size.

# Fourteenth set, 07:32 UTC. Same rules as before. Three judges at most; not better after two tries = another way, not another number.
## PART NR-STAGE5 (nightrun flight, source files only). FIRST OF ALL
**Stage 5 is cleared by NO robot: 0 of 66 flights.** Find out in the first 15 minutes whether a person can clear it: fly it with a robot that knows everything, then step by step without hull loss; when does the end come, does the boss open, can his lamp be reached, does the clock end? Repair the cause (game or robot, say which, with proof). Then the same for all fifteen stages on Easy, Normal, Hard, once each with a plain ship: a table "stage | cleared | what stops it". No stage that cannot be won may stay. Then stage 4 (100 % for all) and 7 (plain 42 %).
## PART NR-GUNS-5 (nightrun flight, source files only)
`nightrun/proof/live/OPEN-guns.md` 1 (big foes: my own rockets hide the wound; torn wing from Blender), 7, 3, 2, 5, 8, 11. Stage numbers belong to NR-STAGE5.
## PART NR-MEN-5 (nightrun on foot, source files only)
`nightrun/proof/scan/OPEN.md` 1, 2 together with the street code (NR-FIGHTS-3 works in the same files: fetch before every push, touch only the shield man's way to his blow), 5 (foot shadows for everybody), 3, 7, 8, 9 (cloth simulated in Blender), 10.
## PART OD-RIVALS-5 (overdrive-film/next, source files only)
`overdrive-film/next/proof/hunt/OPEN-drivers.md` a by the mirror strip at the upper edge in the last kilometre (phone: does not touch the numbers), b (one rival, one name until the line), c, d (turns back at most 1 per 10 s, worst rival 1.5), e, f. Owner: "drivers drive like drunk".
## PART REDLINE-7 (redline-rally, page redline-near only)
`redline-rally/proof/live/OPEN.md` 41 (at most 10 s from Ready to my next choice in the first rounds: rivals move together, one line), 34, 35, 39, 40, 42, 43, 44, 45, 36. Rules unchanged.

# Fifteenth set, 07:40 UTC. Same rules as before.
## PART OD-FUN (overdrive-film/next, source files only)
The look rests on the circuits (3 of 10 four times: more tuning does not lift it). Owner: "races are not fun at all compared to similar games", "I can win without clicking anything". One circuit (nord), first race of a new player: what does the thumb do in every second, and why? Measure with the robots: doing nothing, gas only, steering without boost and box, everything: places and time gaps; doing nothing must be last, gas only in the last two, each skill (line, slide, jump, box, slipstream) worth at least 1.5 s a lap and SEEN on the screen the moment it pays. Then a fresh judge plays by strips of 8: "what do I do now, what did it bring?". Repair what fails, roll out to all circuits, all robots again. Then the open points of `proof/game/OPEN.md` that a player notices (buttons, what a sign means), not surfaces. Report `proof/game/REPORT-fun.md`.
## PART DOME-7 (dome-sweet-dome, test page only)
`dome-sweet-dome/proof/faults/OPEN.md` from the top. Newcomers as in the eighth set.

# Sixteenth set, 07:55 UTC. Same rules as before. Three judges at most; not better after two tries = another way, not another number.
## PART NR-FIGHTS-4 (nightrun on foot, source files only)
`nightrun/proof/foot-shot/OPEN.md` R (ram: a recorded shove as goal of Kai's muscles; the camera waits .3 s so that his way back is SEEN; the barrier dissolves), W (weapon leaves the hand of a man out cold and lies on the road), K (a second and third recorded fall, free licence), C; then `nightrun/proof/distance/OPEN-fights.md` 1 (his line seen, the control lit), 2 (ring that closes round the GUARD button), 3. Test `hunt-foot`: "seconds of words about a foe nobody sees" was red once (.9, limit .5): cause. NR-MEN-5 works on the shield man in the same files: fetch before every push.
## PART CRUMB-6 (crumb-robbery, test page only)
`crumb-robbery/proof/light/OPEN.md` and `REPORT-5.md`: laugh is 5, 5, 4. What makes one laugh is what goes wrong BECAUSE of the plans: name the five funniest things the rules can bring about (shot at nobody, robbed the empty car, two jump on one roof, hit by the own friend, the guard comes where all hide) and give each its own short scene of 1.5 s with set-up, beat, face; the rest of the round gets faster. Rules unchanged. Then 5, 6, 7, 8.
## PART PANCAKE-5 (pancake-derby, test page only)
`pancake-derby/proof/live/OPEN.md` 1, 5, 2 (look 2: stacked bodies .60), 4, 7, 3, 6, 8, 9, 10; then look 1 (bodies, eyes and shoes from Blender, matt eyes, shade at the feet).
## PART NEBULA-5 (nebula-aces, test page only)
`xw/proof/live/OPEN.md` 17 and what newcomers named in REPORT-5.md first, then 4, 15, 13, 7. Page weight not above 5.3 MB.
## PART RUMPUS-7 (rumpus-cup, page rumpus-lamp)
`rumpus-cup/proof/newcomer/OPEN.md` 2 (the two piles: show, not say), 4 and 5 (rounds 6, 7 and the final before a fresh judge), 3, 6, 9, 10, 7, 8, 11. 1 stays a switch, OFF.

# Seventeenth set, 08:27 UTC. Same rules as before. Two judges at most. What three rounds did not lift is NOT tuned again: another way or leave it.
Lesson of 08:10 (coordinator): a change of poses and places made the shield man unhurtable for anyone who lets go of GUARD early, and the street could not be won. EVERY Nightrun worker runs before his last push: `qa/hunt-foot.cjs` with SEED 99 and 7 (on foot) or `qa/stages.cjs` STAGES=1,5,8,13 DIFFS=normal RUNS=4 (flight), and pushes nothing that wins less than before.
## PART NR-ACTS (nightrun flight, source files only)
`nightrun/proof/distance/OPEN.md` 1 (transport: seen beside my ship, not under it; line on it must not read as a target; mirror; the chase has a danger), 3 (the group before an act prepares its thumb), 10, 11; first danger at least 3 s after the first foe is seen (play-judge says 2.5); then `nightrun/proof/live/OPEN-stages.md`. Stage 8 and 13 stay won by the robot at least 3 of 4.
## PART NR-GUNS-6 (nightrun flight, source files only)
`nightrun/proof/live/OPEN-guns.md` 1 (small foe), 3, 2, 7, 5 (each: what does the player SEE it do to the foe), then the garage: does every weapon and upgrade there do what its text says, seen and measured (owner: "Weapons and upgrade not doing anything")? A table "weapon | text | measured | seen in the picture", no row may stay "no". Test `qa/volley-test.js` red: cause.
## PART NR-MEN-6 (nightrun on foot, source files only)
The shield man rests (four rounds). The other men: knife man, bat man, gunman, kiosk man: does one know in half a second WHO he is and WHAT he does next? Outline, colour of the whole body, way of walking, wind-up of his own. "Gunmen contrast got worse" (REPORT of round 7): repair first. Measured +25 against the street for each.
## PART OD-CITY-7 (overdrive-film/next, source files only)
`overdrive-film/next/proof/live/OPEN.md` 4, 4d, 4c, 4b, 5 (the way), the goal line that covers half of the Garage sign on the phone (hud-check says green, the picture says no: repair the check too), then 1, 3.
## PART OD-FUN-2 (overdrive-film/next, source files only)
The part OD-FUN goes on from its report and open list (`proof/game/REPORT-fun.md` or the newest in proof/game): skills that never fire (inside line), skills nobody sees paying, then all circuits by the four robots.
## PART HOARD-7 (hoardbreakers, page hoardbreakers-new)
`hoardbreakers/proof/live/OPEN.md` 2 by pictures (who, on whom, how much) and at most three events shown after End, the rest folded; then 3 before two fresh judges, 6, 7, 8, 9. Figures rest.
## PART REDLINE-8 (redline-rally, page redline-near only)
REPORT-7.md 2 (heat 5 from all: not words; heat as ONE thing seen on the car itself, engine glow that rises and sinks with the number), 4 (what nobody has seen), then parts 3 and 4 of the first game and the first normal game before a fresh judge.
## PART DOME-8 (dome-sweet-dome, test page only)
`dome-sweet-dome/proof/faults/OPEN.md` 1, 2, 3, 4, 6, 7, 5, 9. Rules unchanged.
## PART RUMPUS-8 (rumpus-cup, page rumpus-lamp)
The new-player way is near its goal (6 to 7). Now the whole cup: a robot of each kind (random, greedy, thinking) plays 200 cups: random at most 3 %, thinking at least 45 %, no team kind above 60 %; what decides a match? Table in the report; numbers that differ from the real rules are never changed, faults in the rules are repaired. Then `rumpus-cup/proof/newcomer/OPEN.md` 5, 6, 7, 2, 3, 9.
