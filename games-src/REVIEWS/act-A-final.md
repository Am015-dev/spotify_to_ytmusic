# act hooks, group A (GXDEV_ACT)
- cauldron-fair: done (legal = CF.moves, move via act(), newGame {players?, seed?}); verified ?dev=1 list/legal/move/summary changed, undefined without dev
- crown-city-smash: done (legal = taps for the human: die/reroll/resolve/card/sweep/end/actions/choice options, move via gameAct; newGame solo); verified
- doorkick-dungeon: done (legal = validMoves of the human seat, move via uiAct; newGame); verified
- emberclimb: done (legal = validMoves, move via performMove+render, End turn clicks the button so enemy phase runs; newGame); verified
- Note: games-src/node_modules was missing (npm install needed for kot build); the Crown City hook was appended with a heredoc before I re-read the no-heredoc rule.
