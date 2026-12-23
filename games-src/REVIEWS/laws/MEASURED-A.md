# Laws 1 to 3, nine games, measured 23 Dec 2026 (scripts/measure-laws.js; no game code changed)

Phone 402x724, laptop 2048x1146 (the tool's fixed laptop height; 2048x1085 was asked for, the tool was not changed).
Numbers stand in each game's laws.json. **Bold = red.** Eye = median px / jumps over the limit.

| Game (commit) | 1 laptop (median ≤350, 0 over 700) | 1 phone (median ≤181, 0 over 362) | 2 stranger (10/10) | 2 silent waits (0) | 3 random Normal (<10) | Easy (<20) | hint (<60) | one move only (<25) | 4 |
|---|---|---|---|---|---|---|---|---|---|
| twin-thrones (979e418f) | **373 / 3** | **177 / 4, only 28 touches** | 10 | **23 of 66** | 0 | 0 | **62.5** | 2.2 | yes |
| wildhaven (91e18213, old) | **758 / 37** | **207 / 6, only 17 touches** | **9** | **7 of 54** | 0 | 0 | **67.5** | 22.5 | yes |
| wildmark (472d146a) | **451 / 11** | **243 / 12** | 10 | 0 of 70 | 0 | 0 | **72.5** | 0 | yes |
| tidewake (656e49e9) | **486 / 9** | **172 / 4** | **9** | **22 of 76** | **27.5** | **27.5** | 42.5 | 1.1 | yes |
| thornbound (aa6419a6, old) | **813 / 32** | **366 / 23** | 10 | **29 of 70** | 0 | 10 | 57.5 | 8.1 | yes |
| vinegrave (656e49e9) | **585 / 29** | **171 / 2** | **9** | **58 of 70** | 0 | 0 | 50 | 2 | **2 boxes half built** |
| wickdeep (e687eea8) | **445 / 11** | **347 / 28** | **9** | **44 of 74** | 0 | 0 | **100** | 16.8 | yes |
| hoardbreakers (df9fa760) | **728 / 24** | **174 / 3** | **7** | **46 of 71** | **10** | **30** | **90** | **40.3** | **1 box half built** |
| lantern-dive (656e49e9) | **734 / 33** | **429 / 29** | 10 | **6 of 70** | **75** | **50** | **82.5** | **25** | yes |

"old": the game's code changed after the measured commit; not measured again here. Law 4 is from laws.py, not measured in this job.

## Cause per red law (what was seen)

| Game | 1 eye | 2 next | 3 random |
|---|---|---|---|
| twin-thrones | wonder draft: line top left, cards far off; phone: draft cards and the "Keep one plot" sheet | lines that give no order ("The other goes back.") | the hint is a strong one-move pick against a Normal rival that slips |
| wildhaven | line top right, hand at the bottom | card windows show card text and no instruction | hint (Hard AI) beats the Normal rival too often |
| wildmark | line in the bottom dock, far from Place and the board spots | passes (see note) | hint (Hard advisor) beats the Normal rival 29 of 40 |
| tidewake | line in the right panel, start squares and "Start here" on the board | "A 6, 7 or 8 wakes the leviathans." never says to roll; stranger: the "port 0/1/2" choices are not on the board | cause not found |
| thornbound | line top right, hand and board spots far off | card descriptions replace the instruction | passes |
| vinegrave | line bottom left, far from Pass, camps and stall | after "Your turn." it reports the rival's move, no order | passes |
| wickdeep | line at the top, lit hexes, cards and buttons far off | after one card is picked: "At 90. Likely before you: ..." and pickable cards not lit | the Hint planner won all 40 first-adventure games |
| hoardbreakers | line top centre, encounter pile and "Face it" at the bottom | the line states the situation without a verb | forced "Face it" cards; why hint and random win so often: not diagnosed |
| lantern-dive | line in the top bar, cards and "Tap to go on" far below | "Lead, or signal first." counts as no instruction (likely the tool's verb list) | first-dive jobs often come true by chance; follow-suit leaves one card |

## How far to trust it
- Stranger: one fresh reader per game saw only the ten pictures; a right guess from the glow counts, "cannot tell" or two competing next steps do not. Graded by the coordinator.
- wildmark: market cards have no lit style; the map counts them as lit, so its 0 silent waits is too kind.
- tidewake: measured on the deployed build (`--stage ../games`), because the tool's own build failed on a missing `three` package.
- thornbound: only the stranger reading is new; eye, silent waits and random were already in laws.json.
- Seen on the way, not reproduced: twin-thrones, phone, page error "reading 'tag'" (perhaps `setInstr(items[0].tag…)` in src/ui.js); the run stood still after 29 touches.
