# Doorkick Dungeon journey: win rates (100 games per stop and level)

`node campsim.js 100` (seat 0 is a sensible beginner, skill 52). Target = the table in JOURNEY.md. Stops more than 15 points off: 0 of 20, so campaign.json is unchanged.

| Stop | Target E/M/H | Now E/M/H | Largest gap | More than 15 off |
|---|---|---|---|---|
| 1 | 83 / 74 / 63 | 80 / 75 / 63 | -3 | - |
| 2 | 83 / 81 / 59 | 90 / 79 / 65 | +7 | - |
| 3 | 87 / 71 / 62 | 77 / 71 / 50 | -12 | - |
| 4 | 85 / 72 / 61 | 75 / 75 / 60 | -10 | - |
| 5 | 87 / 70 / 54 | 89 / 70 / 53 | +2 | - |
| 6 | 91 / 68 / 53 | 82 / 71 / 56 | -9 | - |
| 7 | 76 / 64 / 53 | 75 / 58 / 51 | -6 | - |
| 8 | 83 / 60 / 51 | 81 / 56 / 46 | -5 | - |
| 9 | 77 / 60 / 46 | 79 / 63 / 52 | +6 | - |
| 10 | 77 / 61 / 52 | 69 / 52 / 52 | -9 | - |
| 11 | 76 / 62 / 43 | 64 / 61 / 42 | -12 | - |
| 12 | 70 / 58 / 43 | 70 / 50 / 47 | -8 | - |
| 13 | 70 / 53 / 42 | 74 / 52 / 51 | +9 | - |
| 14 | 69 / 55 / 48 | 69 / 57 / 47 | +2 | - |
| 15 | 67 / 52 / 37 | 62 / 58 / 38 | +6 | - |
| 16 | 60 / 50 / 36 | 61 / 51 / 49 | +13 | - |
| 17 | 62 / 53 / 31 | 59 / 51 / 33 | -3 | - |
| 18 | 52 / 44 / 36 | 54 / 49 / 24 | -12 | - |
| 19 | 55 / 43 / 33 | 58 / 45 / 25 | -8 | - |
| 20 | 59 / 42 / 31 | 58 / 41 / 31 | -1 | - |

## Engine fault found (not fixed: engine code is outside this task)
5 games threw on a "Count it as footgear" / "Count it as headgear" move and are left out of the figures. The two items hit (`xc-p-noggin`, `xc-p-tootsies`) have no "~" second face:
`wilds.js` builds those faces only for items defined before it, so switching a later one ("Weirdly Versatile" attached) crashes in `wildFlip`. A player would hit the same button. It can happen at stops 15 and 20 in these runs.
The stock `campsim.js` stops at the first such game; these figures come from a copy that records the error and plays on.

```
ERR stop 15 14:easy game 24 Cannot read properties of undefined (reading 'steed') last move [3,{"act":"Count it as footgear","card":288}]
ERR stop 15 14:easy game 74 Cannot read properties of undefined (reading 'steed') last move [1,{"act":"Count it as headgear","card":289}]
ERR stop 15 14:medium game 34 Cannot read properties of undefined (reading 'steed') last move [2,{"act":"Count it as footgear","card":288}]
ERR stop 20 19:easy game 47 Cannot read properties of undefined (reading 'steed') last move [1,{"act":"Count it as footgear","card":477}]
ERR stop 20 19:medium game 13 Cannot read properties of undefined (reading 'steed') last move [3,{"act":"Count it as headgear","card":478}]
```
