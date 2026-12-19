# GXDEV_ACT hooks, group E
- twin-thrones: done (list, legal, move, newGame; move = engine apply, then render + after; checked: legal 4 at draft, move changed the summary, no ACT without ?dev=1)
- vale-of-banners: done (list, legal, move via doMove, newGame via startGame; checked the same way)
- wildmark: done (list, legal, move via act, newGame; a move on a rival's turn throws; checked the same way)
- vinegrave: done (list, legal, move via doMove, newGame via startGame; a move on a rival's turn throws; checked the same way)
Each build passes build.py and node --check x.js; only each game's src/dev.js was touched.
