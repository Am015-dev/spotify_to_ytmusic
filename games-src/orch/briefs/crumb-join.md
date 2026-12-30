# [CRUMB] JOIN: tutorial, journey, all boxes and all trains as one game
BINDING, read first: games-src/orch/WORKER-PLAYBOOK.md and games-src/styles/quick.md; THE FOUR LAWS and 6.17 in PLAYBOOK-MISTAKES.md; `knowledge/testing.md`. Skills boardgame-builder, fun-game-design, karpathy-guidelines, ponytail, i-have-adhd. Model: OPUS (seven workers' parts, cross-system), one round, stop at 400k tokens.
SPEED: `scripts/turbo.js`, no wait over 300 ms. TEST: rules without a page, screen by scenes `?scn=`, never play it through.
Owner, 30 Dec 12:20: "Crumb robbery has no journey and tutorial also include any expansion".
Faults, each first a red scene or test, then the repair, ticked one by one:
- Play on the boxes page replaces a saved game without asking (journey stops ask since 14:39, check it); `keeps()` in `src/windows.js` is the question.
- Name signs cover each other and "You" when several stand in one car, in the coach or beside it (proof/x1 pictures 3 and 4, proof/x2 picture 4).
- "New game" is too long on the phone: the last lines slide under Play (proof/x2 picture 1). Boxes belong on one line with a way to the boxes page.
- Result: a prize for 0 hits names everybody. No hits = no such line.
- Scene `cr-box-turn` red at 375x553: the flying Draw card crosses a score.
- First visit: Play starts the printed base game; an extra box is on only when the player chose it. Each box is offered in one place, with what it brings.
- Learn to play: the end of a stage says it is finished; the box "Start new" says that the lesson starts (proof/tutorial-2 pictures 1 and 8).
- Journey: random taps reach the goal of stops 1 to 4 in 13 to 17 % (under 10 wanted); two seats ride three cars as printed (proof/journey/OPEN.md line 9), then tune only the stops that change; "Go on" after two losses says what it does.
- "Bramble whistled the cat" when it was a swap: the line says what happened (proof/boxes-small-3). x6 on the boxes page reads "not playable yet", no "Off".
- The boxes page says that only one extra raccoon can ride at a time (proof/boxes-small-2 picture 6). Whoever is thrown off the train sees no target on the Pop card.
- Scene `cr-tickets` needs 15 s at 2048x1146 and the test stops after 9: make the scene start closer to its moment, never a longer wait.
- `build.py` and `build-all.py` without a folder write into `games/`: always give a folder.
Not yours: new boxes, new looks, the train pictures.
Done when: ONE full run of all scenes at 402x874, 375x553, 2048x1146 is green (missing stored pictures are named, never approved by you); all rules tests green together; `node scripts/measure-laws.js crumb-robbery` run once and laws.json renewed (`right` stays out); `coverage.py` 0 missing or part in every box offered; one fresh judge, 8 pictures of scenes: "what is this, what do I do now, what makes me go on?" 7 or more. Build only into a folder outside `games/`: build-all copies pictures into it even without --deploy.
Report `crumb-robbery/proof/join/REPORT.md`. NEVER write into `games/`. Branch alex/brave-carson-rbpmlk only; fetch and merge FETCH_HEAD before each push, never force, explicit paths, no pull request; push after every step. No attribution, model names, session links or original names; the key of own names only in the last chat message. No scans or downloads in the repo; a site that refuses automatic access stays closed; what is not public is off and named, never made up. A refused action is never done another way. Never ask. Report: his sentence first, table of the 15 rules, `## PICTURES` (at most 8). Last act: 5 lines, faults first, pushed commit.
