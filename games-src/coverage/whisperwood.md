# whisperwood: what is in, what is missing (made by scripts/coverage.py)

### The base game (2018, always): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| What Play starts: plain wood, 3 keepers, new puzzle, 108 hexes | 1 | 1 | in | BOOK |
| Map tiles of 18 hexes | 6 | 6 | ours: Same number and size; the layouts are our own design, not the printed ones | BOOK |
| Kinds of land | 5 | 5 | in | BOOK |
| Kinds of beast ground | 2 | 2 | in | BOOK |
| Landmarks (2 kinds, 4 colours) | 8 | 8 | in | BOOK |
| Marker colours | 5 | 5 | in | BOOK |
| Kinds of clue, plain game | 23 | 23 | in | BOOK |
| Kinds of clue, advanced game, with coal and negatives | 48 | 48 | in | BOOK |
| Set-up cards (fixed puzzles) | 54 | 0 | ours: puzzle.js makes endless puzzles instead; 2,000 tested: one lair, no useless clue | BOOK |
| Pawn | 1 | 1 | in: walks to the hex that is asked or searched | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Opening: two refusals each |  | in | rules-test.js: opening |
| Ask: yes or no marker |  | in | rules-test.js: ask, answer yes |
| Price after a no |  | in | rules-test.js: ask, answer no |
| Refused hex is closed |  | in | rules-test.js: a refused hex is closed |
| Search and win |  | in | rules-test.js: search at the lair wins |
| Search ends at the first no |  | in | rules-test.js: search stops at the first no |
| Search over an own yes marker |  | in | rules-test.js: search where a yes of mine lies |
| Hint for a stuck table |  | in | rules-test.js: hint |
| Two players with two clues each |  | in | rules-test.js: two people |
| Repairing a wrong marker |  | ours: not needed: the engine refuses false markers | rules-test.js: - |
