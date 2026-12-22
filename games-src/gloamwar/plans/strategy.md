# Strategy rebuild
Design: ../STRATEGY-DESIGN.md. Plain ES5 like the files around it. No new layer files in src/: change the owner of the code. No model names, no original game's names.

## s1 The war player (src/ai.js) for the free war
files: games-src/gloamwar/src/ai.js, games-src/gloamwar/load.js
difficulty: hard
kind: change
do: Add an object `WAR` to src/ai.js and use it for every decision of both sides when `!G.scn && !G.st` (the free war). Chapters (G.scn) and stages (G.st) keep the old code path untouched, move for move. Follow the section "Spec S1" of games-src/gloamwar/plans/strategy-spec.md exactly. All weights live in one table WAR.W so they can be tuned.
done-when: `cd games-src/gloamwar && node gauntlet.js 12 normal normal` and `cd games-src/gloamwar && node rules-test.js`
dont: change rules in engine.js, combat.js or effects.js; clone the whole game state per candidate march; leave the old top-level scoring reachable for the free war

## s2 The short war (src/data.js, src/engine.js) and its simulator
files: games-src/gloamwar/src/data.js, games-src/gloamwar/src/engine.js, games-src/gloamwar/tools/war-sim.js
needs: s1
difficulty: medium
kind: change
do: Follow the section "Spec S2" of games-src/gloamwar/plans/strategy-spec.md.
done-when: `cd games-src/gloamwar && node tools/war-sim.js --quick`
dont: change any rule of the war itself; the short war is only another starting position

## s3 Plans on the map and a rival you can read
files: games-src/gloamwar/src/ai.js, games-src/gloamwar/src/desk.js, games-src/gloamwar/src/desk.css
needs: s2
difficulty: hard
kind: change
do: Follow the section "Spec S3" of games-src/gloamwar/plans/strategy-spec.md.
done-when: `cd games-src/gloamwar && python3 build.py && node --check x.js && node tools/table-play.js 2048x1085 /tmp/gw-s3a 2 5 && node tools/table-play.js 402x724 /tmp/gw-s3b 2 5`
dont: add a new layer file; mark a plan as the best one; change the first game's stages (FG.on())

## s4 The journey and the battles are played
files: games-src/gloamwar/src/tab2.js, games-src/gloamwar/src/director.js, games-src/gloamwar/src/tab2.css
needs: s2
difficulty: hard
kind: change
do: Follow the section "Spec S4" of games-src/gloamwar/plans/strategy-spec.md.
done-when: `cd games-src/gloamwar && python3 build.py && node --check x.js && node tools/table-play.js 2048x1085 /tmp/gw-s4a 2 5 && node tools/table-play.js 402x724 /tmp/gw-s4b 2 5`
dont: change engine.js or combat.js; edit desk.js

## s5 Fewer taps, a tempting hand
files: games-src/gloamwar/src/desk.js, games-src/gloamwar/src/desk.css, games-src/gloamwar/src/tab2.js, games-src/gloamwar/src/director.js
needs: s3, s4
difficulty: medium
kind: change
do: Follow the section "Spec S5" of games-src/gloamwar/plans/strategy-spec.md.
done-when: `cd games-src/gloamwar && python3 build.py && node --check x.js && node tools/table-play.js 2048x1085 /tmp/gw-s5a 2 5 && node tools/table-play.js 402x724 /tmp/gw-s5b 2 5`
dont: change the engine

## s6 The short war on the title, its end and its rules
files: games-src/gloamwar/src/first.js, games-src/gloamwar/src/ui.js, games-src/gloamwar/src/body.html, games-src/gloamwar/src/book.js, games-src/gloamwar/src/simple.js, games-src/gloamwar/src/engine.js, games-src/gloamwar/src/desk.css, games-src/gloamwar/tools/story-test.js
needs: s2
difficulty: medium
kind: change
do: Follow the section "Spec S6" of games-src/gloamwar/plans/strategy-spec.md.
done-when: `cd games-src/gloamwar && python3 build.py && node --check x.js && node tools/story-test.js && node tools/first-play.js 1`
dont: change a rule of the war; edit desk.js

