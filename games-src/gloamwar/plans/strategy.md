# Strategy rebuild
Design: ../STRATEGY-DESIGN.md. Plain ES5 like the files around it. No new layer files in src/: change the owner of the code. No model names, no original game's names.

## s2 The short war (src/data.js, src/engine.js) and its simulator
files: games-src/gloamwar/src/data.js, games-src/gloamwar/src/engine.js, games-src/gloamwar/tools/war-sim.js
difficulty: medium
kind: change
do: Follow the section "Spec S2" of games-src/gloamwar/plans/strategy-spec.md. Start writing files early: first the WARS data and warDeal, then the tool. The computer player it uses is WAR in src/ai.js (WAR.rank(G, s, validMoves(G)) returns the scored die moves, G.plan.D = {k} forces the Empire plan); do not change ai.js.
done-when: `cd games-src/gloamwar && node tools/war-sim.js --quick` and `cd games-src/gloamwar && node -e "const W=require('./load.js')();const G=W.newGame({seed:3,deal:W.warDeal('gold')});if(G.war!=='gold'||G.F.taint!==3||W.vpOf(G,'G')!==3)process.exit(1)"`
dont: change any rule of the war itself; the short war is only another starting position

## s3a Plans and threats, computed
files: games-src/gloamwar/src/ai.js, games-src/gloamwar/tools/plans-test.js
difficulty: medium
kind: change
do: Follow the section "Spec S3a" of games-src/gloamwar/plans/strategy-spec.md. Everything new goes right before `function aiMove(G, L)` in ai.js and reuses the WAR functions above it (WAR.fresh, WAR.marches, WAR.odds, WAR.attack, WAR.danger, WAR.nation, WAR.call, WAR.walk, WAR.raise1, WAR.swap).
done-when: `cd games-src/gloamwar && node tools/plans-test.js` and `cd games-src/gloamwar && node gauntlet.js 4 normal normal`
dont: change the existing WAR functions or their weights; change G inside WAR.plans or WAR.threats (restore what you try out)

## s3b Plans on the map and a rival you can read
files: games-src/gloamwar/src/desk.js, games-src/gloamwar/src/desk.css
needs: s2, s3a
difficulty: hard
kind: change
do: Follow the section "Spec S3b" of games-src/gloamwar/plans/strategy-spec.md. Write the code early, one bullet after the other.
done-when: `cd games-src/gloamwar && python3 build.py && node --check x.js && grep -q "WAR.plans" src/desk.js && ! grep -q "Best aim" src/desk.js && node tools/table-play.js 2048x1085 /tmp/gw-s3a 2 5 && node tools/table-play.js 402x724 /tmp/gw-s3b 2 5`
dont: add a new layer file; mark a plan as the best one; change the first game's stages (FG.on())

## s4a The battle scene
files: games-src/gloamwar/src/tab2.js, games-src/gloamwar/src/tab2.css
difficulty: medium
kind: change
do: Follow the section "Spec S4a" of games-src/gloamwar/plans/strategy-spec.md. Write the code early, then look at it with the game's own tools.
done-when: `cd games-src/gloamwar && python3 build.py && node --check x.js && grep -q bscene src/tab2.js && grep -q "WAR.here" src/tab2.js && node tools/table-play.js 2048x1085 /tmp/gw-s4a 2 5 && node tools/table-play.js 402x724 /tmp/gw-s4b 2 5`
dont: change engine.js, combat.js, ai.js, director.js or desk.js; delete the hunt tray (T2.huntTray)

## s4b The bag of tiles
files: games-src/gloamwar/src/tab2.js, games-src/gloamwar/src/director.js, games-src/gloamwar/src/tab2.css
needs: s4a
difficulty: medium
kind: change
do: Follow the section "Spec S4b" of games-src/gloamwar/plans/strategy-spec.md.
done-when: `cd games-src/gloamwar && python3 build.py && node --check x.js && grep -q bagtile src/tab2.js && node tools/table-play.js 2048x1085 /tmp/gw-s4c 2 5 && node tools/table-play.js 402x724 /tmp/gw-s4d 2 5`
dont: change engine.js or desk.js

## s5 Fewer taps, a tempting hand
files: games-src/gloamwar/src/desk.js, games-src/gloamwar/src/desk.css, games-src/gloamwar/src/tab2.js, games-src/gloamwar/src/director.js
needs: s3b, s4b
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

