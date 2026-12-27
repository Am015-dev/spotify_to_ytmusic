# Tidewake journey: win rates on the printed game (100 games per stop and level, seed salt 900001)

`node game/tools/journey-sim.js 100 0/1 all on`; seat 0 is the "normal" computer. Target = JOURNEY.md, "Off" columns (no added pieces); stops 1-5 have only "On".

| Voyage | Target E/M/H | Before E/M/H | After E/M/H | More than 15 off now |
|---|---|---|---|---|
| 1 | 88 / 85 / 46 | 92.5 / 84.5 / 61 | same | - |
| 2 | 86 / 78 / 50 | 94.5 / 90 / 68.5 | 94.5 / 90 / 67.5 | Hard +18 |
| 3 | 80 / 71 / 44 | 91.5 / 87 / 58.5 | 91.5 / 72.5 / 54.5 | - |
| 4 | 90 / 75 / 34 | 81 / 76 / 42 | same | - |
| 5 | 84 / 72 / 38 | 84 / 76.5 / 62.5 | 84 / 76.5 / 52.5 | - |
| 6 | 83 / 71 / 39 | 87 / 81 / 58 | same | Hard +19 |
| 7 | 82 / 78 / 29 | 93 / 90.5 / 57 | 93 / 90.5 / 47.5 | Hard +18 |
| 8 | 74 / 70 / 30 | 81.8 / 72.3 / 41.5 | same | - |
| 9 | 86 / 62 / 42 | 83 / 60 / 39 | same | - |
| 10 | 85 / 70 / 45 | 84.5 / 80 / 57 | same | - |
| 11 | 82 / 67 / 29 | 94 / 81 / 59 | 94 / 81 / 49.5 | Hard +20 |
| 12 | 88 / 69 / 29 | 90 / 82 / 44.5 | same | Hard +16 |
| 13 | 81 / 58 / 32 | 88.5 / 85.5 / 56 | 88.5 / 71 / 56 | Hard +24 |
| 14 | 83 / 74 / 33 | 90 / 79 / 30 | same | - |
| 15 | 80 / 65 / 30 | 88.5 / 84 / 59 | 88.5 / 74.5 / 55 | Hard +25 |
| 16 | 71 / 54 / 24 | 81.5 / 73 / 34.8 | 81.5 / 52 / 32.5 | - |
| 17 | 68 / 52 / 32 | 76 / 58 / 32 | same | - |
| 18 | 74 / 52 / 28 | 84.5 / 64.5 / 37.5 | same | - |
| 19 | 70 / 64 / 36 | 75 / 54 / 27 | same | - |
| 20 | 73 / 49 / 22 | 77.5 / 64.5 / 40 | 77.5 / 57 / 40 | Hard +18 |

## Changes (`game/src/voyages.js`, rival carelessness `c` [Easy, Medium, Hard]; a boss plays at half of it)
There is no campaign.json here; `c` is our journey setting. No goal, rule, number of leviathans or text changed.
- v2: [75,60,10] -> [75,60,5]
- v3: [100,90,35] -> [100,25,25]
- v5: [95,95,25] -> [95,95,0]
- v7: [100,85,10] -> [100,85,0]
- v11: [85,50,15] -> [85,50,5]
- v13: [40,40,0] -> [40,5,0]
- v15: [95,65,25] -> [95,10,10]
- v16: [90,65,20] -> [90,5,5]
- v20: [75,40,5] -> [75,5,5]

## Left over
The Hard stops listed above stay too easy. At the lowest carelessness tried they did not reach the target; `push` did not lower them and `first` gave no consistent gain.
The printed game fixes the number of leviathans; changing the number of rivals would change the story words, so it was not tried. JOURNEY.md's table was not rewritten.
