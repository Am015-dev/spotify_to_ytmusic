# 3D look of a board game (three.js), for a worker on its own machine
The owner likes the 3D of redline-rally and hoardbreakers. Read CLAUDE.md, games-src/UI-BAR.md, your game's MODULES.md, the four laws at the top of games-src/PLAYBOOK-MISTAKES.md; skills fun-game-design, impeccable, karpathy-guidelines, ponytail.
Pattern: redline-rally/src/road3d.js + scenery3d.js + the last lines of redline-rally/build.py; hoardbreakers/src/look3d.js + dungeon3d.js + figures3d.js.
- First write ten lines for yourself: what the player looks at and decides, which 3D view helps that decision, what stays flat (cards, texts, numbers). If 3D would only decorate and make reading harder, report that with your reason and stop: a valid result.
- Reached with ?look=3d, off by default. Without it: same page, same seeded result, no extra download. The build writes the one lazy file to games/<slug>/models/.
- Drawing only, never the rules. No WebGL, missing file, lost context: today's view. Reduced motion respected. Everything released on leaving.
- The game's own colours and drawings, owner art never replaced; cards, dice and buttons stay on top, readable at 402x724 and 2048x1085. Clear at every moment what to do next. Calm camera: no flights, no shaking.
- At most 150 draw calls and 150k triangles, pixel ratio 2 on a phone when the player chooses, never under 1.5.
- guard.py: no function name reused from another file of the game, files under 120 KB. No original game's, publisher's or person's names, no AI attribution anywhere.
- LOOK after each step at phone and laptop pictures beside today's view. A row under 7 (readable, beautiful, feels like a game, clear next step, fits the style) is improved before you report.
- Tests: one game by taps in 3D on phone and laptop without a page error, same seeded result with and without, guard.py.
Handing in: commit ONLY games-src/<folder>/ and games/<slug>/models/ plus games-src/<folder>/proof/3d/ with at most 8 JPG pictures (today and 3D, phone and laptop, each under 300 KB) and one MP4 film of at most 30 seconds, phone size, under 6 MB (stepped clock, see games-src/scripts/film-step.js as a pattern). Never change games/<slug>/index.html (that publishes). Then git fetch + merge origin/alex/brave-carson-rbpmlk and push to alex/brave-carson-rbpmlk, never force. No pull request.
Report in 8 lines in games-src/<folder>/proof/3d/REPORT.md: what is in; scores with one reason; draw calls, triangles, download; hook lines; tests; what is not good yet.
