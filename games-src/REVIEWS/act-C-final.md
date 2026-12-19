# act hooks, group C: final
- nebula (xw/dev.js): done. list, legal, move, newGame (mode solo/hot/ai; seed not settable). Verified with Playwright.
- perch-and-plume: done. Setup "keep" is a template in the engine, so legal returns the AI setup pick as a concrete move.
- redline-rally: done. move sets gear/boost/cards and calls the UI commit(); default cards are the first n non-heat cards, or pass idx. legal is empty outside the plan phase.
- deep-signal: done. Uses sideToAct, validMoves and the UI apply().
All four: build.py ok, node --check ok, GXDEV_ACT undefined without ?dev=1, one move changed the summary. Needed `npm install` in games-src for the nebula build (three).
