First: git fetch origin alex/brave-carson-rbpmlk && git merge. Read CLAUDE.md and the reports of tonight in games-src/overdrive-film/next/proof/: dry/REPORT.md, rivals-REPORT.md, laptop-REPORT.md, dynamics/REPORT.md, water/ (newest). You are alone in games-src/overdrive-film/next/, all files there are yours. Never write to games/, never publish: the coordinator does that.

STEP 1, URGENT, push within 20 minutes. THE OWNER, 28 Dec 21:40 UTC, free city on an iPhone 17 (402x874 at 3 = 1206x2622 real points): "Very bad resolution even on iPhone 17". Their report says: Apple GPU, 30 pictures a second, script 8.9 ms, quality "low", drawn at 402x874, memory 312 MB. And next/60-frames.js then takes .7 of that on phones (want = MOUSE ? 1 : .7), so the city was really drawn at about 281x612 points. The edges are stairs of three screen points.
- find out why this phone got "low" (first choice, the game's own speed control, a value kept from earlier: LK_lvl, GOV, GFX, SET.q) and why 30 pictures a second (a cap or slowness: script is only 8.9 ms)
- a strong phone (Apple GPU, 6 cores or more, or measured fast) starts at pixel ratio 2 with k = 1, about 804x1748 points, edges smoothed; weaker ones 1.5; nobody below 1.25. An old kept value "low" is thrown away once
- pay for it by doing less, not by a coarser picture, as laptop-REPORT.md did for computers (FILM.save: mirror, haze steps, dark corners, shadow size, far small things): the same order for phones, and only as the very last step the size, in small steps down to 1.25, and up again when it is fast
- cars on phones must no longer be the plain version if that was switched off because of an earlier wrong guess (see HANDOFF: 50-cars.js)
- memory of all buffers under 350 MB at that size, counted
- the text of the box (N.speed) must say the REAL size drawn (with k), and "phone" steps
Show a crop at real points before and after at 402x874 at 3: proof/phone/sharp-1.jpg. Then go on.

STEP 2: the race camera sinks at a crest: green strip and pale slab along the bottom (dry/final-race.jpg). Repair; check by code on all tracks and the city: never under or inside the ground, never through a wall.
STEP 3: rivals in city races have no sun shadow and look as if they float: cause, repair.
STEP 4: on the track nord a middling driver wins 0 of 20 (before 4): 3 to 6 of 20 with RV.top and RV.grip; a good driver 17 or more, random steering 0; other tracks may not move by more than 2 wins.
STEP 5: the player's paint is still a flat red: clear coat with a glint that moves, visible brick edges; tail lamps with depth.
STEP 6: by code three whole races and ten minutes of free city, look at 12 pictures yourself (half of them phone 402x874 at 3), write down what looks broken or silly, repair what takes under 5 minutes each, list the rest.
STEP 7, last: start-record.cjs, then once: race-same.cjs, drive-check.cjs, rivals-check.cjs, laptop-check.cjs. No test twice on the same code.
Then a fresh judge (a subagent that did not do the work) with games-src/JUDGE.md, the owner's two sentences ("horrible , enough with the wet roads everywhere , the dak muddy cars and low resolution crap , the enemies in the races acting like stupid cars, the water floating like its road , no dynamics" and "Very bad resolution even on iPhone 17") and your 12 pictures: which complaint is still true?
HOW: by code at machine speed, each run under a minute, split and parallel; on computers the draw calls may not go up (339 in the Grand Prix race). Never claim a speed for a real device. Commit with explicit paths, fetch, merge, push after each step. About 70 minutes. End with 5 report lines in proof/FINISH-REPORT.md and one clear line: may it go live, yes or no, and why.
