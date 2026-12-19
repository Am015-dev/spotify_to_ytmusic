Act hooks, group G (GXDEV_ACT in each game's dev.js, ?dev=1 only; each built, node --check, Playwright: list, legal, move changed state, undefined without ?dev=1)
- meadowfold: done (list, legal, move via act(), newGame)
- via-tessera: done (list, legal, move via VTUI.move, refuses while the AI is to move; newGame via VTUI.startGame, learn:true makes the human start)
- rampart-and-vine: done (list, legal, move via performMove, newGame via setup + beginGame)
- sands-of-qamar: done (list, legal, move via go(), newGame via beginGame)
- shipwreck-isle: done, planning game with no single move list: legal = place a free pawn on a job (the rows the UI glows); also suggest and press (Start day / Continue)
- short-fuse: done (list, legal by seat, move via act(), newGame via startJob, briefing skipped)
Note: rampart-and-vine needs `three` in games-src/node_modules to build (installed locally, git-ignored, package.json untouched).
