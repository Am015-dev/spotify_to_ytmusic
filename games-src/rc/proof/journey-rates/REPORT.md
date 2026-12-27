# Shipwreck Isle journey: win rates (100 games per stop and level)

`node journey-sim.js 100`, seeds 1000+. Code measured: a copy of `games-src/rc` at `ffa0f757`. Another worker was changing the computer player during this task; later commits are NOT in these figures.
Target: JOURNEY.md, "Medium now" for Medium and the older table for Easy and Hard. A rerun of the same level can move by about 8 points.

| Stop | Target E/M/H | Before E/M/H | After E/M/H | More than 15 off now |
|---|---|---|---|---|
| 1 | 98 / 94 / 74 | 99 / 89 / 90 | same | Hard +16 |
| 2 | 90 / 72 / 60 | 68 / 56 / 49 | 79 / 72 / 68 | - |
| 3 | 100 / 82 / 38 | 98 / 92 / 55 | same | Hard +17 |
| 4 | 96 / 69 / 38 | 59 / 64 / 32 | 71 / 70 / 26 | Easy -25 |
| 5 | 80 / 62 / 52 | 78 / 69 / 39 | same | - |
| 6 | 98 / 65 / 54 | 83 / 63 / 57 | same | - |
| 7 | 84 / 63 / 48 | 49 / 49 / 27 | 68 / 58 / 50 | Easy -16 |
| 8 | 100 / 70 / 56 | 98 / 64 / 59 | same | - |
| 9 | 76 / 69 / 46 | 76 / 61 / 69 | 82 / 62 / 35 | - |
| 10 | 90 / 62 / 42 | 85 / 73 / 74 | 86 / 72 / 57 | - |
| 11 | 84 / 63 / 28 | 50 / 56 / 44 | 56 / 55 / 32 | Easy -28 |
| 12 | 72 / 69 / 42 | 54 / 42 / 16 | 74 / 66 / 50 | - |
| 13 | 96 / 44 / 30 | 32 / 40 / 26 | 42 / 42 / 33 | Easy -54 |
| 14 | 84 / 63 / 52 | 91 / 73 / 58 | same | - |
| 15 | 66 / 69 / 28 | 90 / 92 / 83 | 74 / 71 / 49 | Hard +21 |

## Changes in `campaign.json` (stop number: setting)
- 2: goal {"byDay": 6} (goal text to match)
- 4: easy {"items": 6}
- 7: easy {"items": 6}; hard {"items": 6}; medium {"items": 6}
- 9: hard {"diff": "hard", "friday": false}
- 10: hard {"friday": false}
- 11: goal {"byDay": 8} (goal text to match)
- 12: goal {"pile": 6} (goal text to match)
- 13: goal {"byDay": 8} (goal text to match)
- 15: easy {"items": 0, "dog": false}; medium {"items": 0, "dog": false}; hard {"items": 0, "dog": false, "friday": false, "diff": "hard", "chars": ["carpenter", "cook", "soldier"]}
- Stars text to match the goals: stop 2 "by day 6", stop 12 "6 wood". One line in `journey-story.json` (stop 12): "eight wood" -> "six wood".

## Left over (7 stop/level cells)
Easy stays too hard at stops 4, 7, 11 and 13: the extra items and crew tried did not reach the target. Stop 15 Hard stays too easy without items, dog and Friday.
- Stop 1 Hard: taking the last item (and switching nothing else that helps) gave 93 and 91, so it is unchanged.
- Stop 3 Hard already has the hardest settings (no items, dog or Friday, harsher cards); a rerun gave 46 against the table's 55, inside 15 of the target.
- At stop 15 Hard the Soldier now sails instead of the Explorer and Friday; the scene before the stop still has Friday speaking.
- Stop 15 with 0 items: the thing chosen from the sea chest is not among the items there.
- Runs: 100 games per cell; settings were screened at 40.
- Checks: `journey-test.js road 402x724,2048x1085` 374 of 374 (on the branch head). JOURNEY.md's tables were not rewritten.
