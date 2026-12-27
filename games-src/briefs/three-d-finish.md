# Finish a game: 3D as the normal look, and the second newcomer's faults
First: git fetch origin alex/brave-carson-rbpmlk && git merge --ff-only FETCH_HEAD (your copy may be older). Then games-src/briefs/own-machine.md; its rules hold.
For each game of your task:
1. proof/3d/VERDICT-2.md: repair what it names under "repair first" / "fix first", then its other weak points if small.
2. Nothing may be drawn while nothing moves: after 2 seconds without touch or animation the 3D table rests (0 draws; short idle life is allowed only for 20 seconds after a touch). This saves the phone's battery. Count the draws and write the number down.
3. Switch: DEFAULT_3D in the game's look3d.js through shell/gx-look3d.js (see wildhaven/src/look3d.js and wildhaven/proof/3d/DEFAULT.md): true = phone and laptop, 'laptop' = laptop only, as your task says. A game that has no GXL3 start yet gets it, with all ways out. Prove them: node scripts/look3d-ways.js <slug>.
4. proof/newcomer/REPORT-2.md, if there: repair the faults in the smallest way, worst first. No rule changes.
5. Pictures of your own turn at 402x724 and 2048x1085, before and after; look at them. Text at least 12 px, buttons at least 44 px on the phone, nothing jumps.
Hand in: proof/3d/FINISH.md (max 10 lines: what is repaired, what is not, draws at rest, tests), 2 pictures under 300 KB, commit, merge, push. Do not publish. Report in 5 lines and stop.
